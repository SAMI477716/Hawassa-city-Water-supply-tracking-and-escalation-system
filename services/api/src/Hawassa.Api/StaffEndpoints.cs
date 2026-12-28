using System.Security.Claims;
using System.Text;
using System.Text.Json;
using Hawassa.Domain;
using Hawassa.Infrastructure;
using Microsoft.EntityFrameworkCore;

namespace Hawassa.Api;

internal static class StaffEndpoints
{
    public static void Map(RouteGroupBuilder staff)
    {
        staff.MapGet("/permissions", async (ClaimsPrincipal principal, HawassaDbContext db, CancellationToken ct) =>
        {
            var account = await principal.Staff(db, ct); if (account is null) return Problems.Forbidden("staff_required", "Active staff grant required.");
            string? branchName = null; string? branchCode = null;
            if (account.BranchId is Guid branchId)
            {
                var branch = await db.Branches.AsNoTracking().SingleOrDefaultAsync(x => x.Id == branchId, ct);
                branchName = branch?.Name; branchCode = branch?.Code;
            }
            return Results.Ok(new { account.Id, account.DisplayName, account.RoleCode, account.BranchId, branchName, branchCode, permissions = StaffAccess.PermissionsFor(account.RoleCode) });
        });

        staff.MapGet("/directory", async (string? roleCode, ClaimsPrincipal principal, HawassaDbContext db, CancellationToken ct) =>
        {
            var account = await principal.Staff(db, ct);
            if (StaffAccess.Require(account, StaffRoles.CustomerServiceHead, StaffRoles.TechnicalServiceHead, StaffRoles.BranchManager) is { } denied) return denied;
            var query = db.Accounts.AsNoTracking().Where(x => x.Kind == AccountKind.Staff && x.IsActive && x.BranchId == account!.BranchId);
            if (!string.IsNullOrWhiteSpace(roleCode)) query = query.Where(x => x.RoleCode == roleCode);
            var rows = await query.OrderBy(x => x.DisplayName).Select(x => new { x.Id, x.DisplayName, x.RoleCode }).ToListAsync(ct);
            return Results.Ok(rows);
        });

        staff.MapGet("/cases", async (string? status, ClaimsPrincipal principal, HawassaDbContext db, CancellationToken ct) =>
        {
            var account = await principal.Staff(db, ct);
            if (StaffAccess.Require(account, StaffRoles.CustomerServiceHead, StaffRoles.TechnicalServiceHead, StaffRoles.Surveyor, StaffRoles.Plumber, StaffRoles.BranchManager) is { } denied) return denied;
            var query = StaffAccess.VisibleCases(account!, db);
            if (Enum.TryParse<CaseStatus>(status, true, out var parsed)) query = query.Where(x => x.Status == parsed);
            var entities = await query.OrderByDescending(x => x.SubmittedAt).Take(200).ToListAsync(ct);
            var names = await AssigneeNames(db, entities.Select(x => x.AssignedStaffId), ct);
            return Results.Ok(entities.Select(item => CaseDto.From(item, Name(names, item.AssignedStaffId))));
        });

        staff.MapPost("/cases/{reference}/actions", async (string reference, StaffActionRequest request, ClaimsPrincipal principal, HawassaDbContext db, CancellationToken ct) =>
        {
            var account = await principal.Staff(db, ct); if (account is null) return Problems.Forbidden("staff_required", "Active staff grant required.");
            if (request.Action == "assign") return Problems.Validation("use_task_assignment", "action", "Assign surveyor or plumber tasks from the technical workspace.");
            if (!StaffAccess.CanCaseAction(account, request.Action)) return Problems.Forbidden("role_forbidden", "Your role cannot perform this case action.");
            var item = await db.Cases.Include(x => x.Activities).SingleOrDefaultAsync(x => x.Reference == reference, ct);
            if (item is null || !await StaffAccess.CanViewCase(account, item, db, ct)) return Results.NotFound();
            if (item.Version != request.ExpectedVersion) return Problems.Conflict("version_conflict", "The case was changed by another staff member. Refresh and retry.");
            var target = request.Action switch { "accept" => CaseStatus.UnderReview, "request_information" => CaseStatus.AwaitingInformation, "record_milestone" => CaseStatus.InProgress, "resolve" => CaseStatus.Resolved, "close" => CaseStatus.Closed, "reject" => CaseStatus.Rejected, "publish_update" => item.Status, _ => (CaseStatus?)null };
            if (target is null) return Problems.Validation("invalid_action", "action", "Unknown case action.");
            var note = request.Note?.Trim() ?? "";
            if (note.Length == 0)
            {
                note = request.Action switch
                {
                    "accept" => "Your request was accepted and is now under review at the branch.",
                    "resolve" => "The requested work has been completed.",
                    "close" => "This request is now closed.",
                    "record_milestone" => "Technical work is in progress.",
                    _ => note
                };
            }
            if (request.Action == "request_information")
            {
                if (note.Length < 12) return Problems.Validation("information_request_required", "note", "Explain what information is needed from the citizen.");
                if (note.Equals("Citizen-visible progress update.", StringComparison.OrdinalIgnoreCase))
                    return Problems.Validation("information_request_required", "note", "Explain what is missing or what the citizen must send.");
                item.Transition(CaseStatus.AwaitingInformation, account.Id, note, Visibility.Citizen, DateTimeOffset.UtcNow);
                if (item.HouseholdId is Guid householdId)
                {
                    var citizenId = await db.Households.Where(x => x.Id == householdId).Select(x => x.CitizenAccountId).SingleOrDefaultAsync(ct);
                    if (citizenId is Guid recipient)
                        db.Notifications.Add(new Notification { RecipientAccountId = recipient, CaseId = item.Id, EventType = "information_requested", Title = "Additional information needed", Body = note });
                }
            }
            else if (request.Action == "publish_update") item.PublishUpdate(account.Id, note, request.Internal ? Visibility.Staff : Visibility.Citizen, DateTimeOffset.UtcNow);
            else item.Transition(target.Value, account.Id, note, request.Internal ? Visibility.Staff : Visibility.Citizen, DateTimeOffset.UtcNow);
            db.AuditEvents.Add(new AuditEvent { ActorAccountId = account.Id, EventType = $"case_{request.Action}", ResourceType = "case", ResourceId = item.Reference, MetadataJson = JsonSerializer.Serialize(new { request.ExpectedVersion, NewVersion = item.Version }) });
            await db.SaveChangesAsync(ct); return Results.Ok(CaseDetailDto.From(item, true));
        });

        staff.MapPatch("/cases/{reference}/activities/{id:guid}", async (string reference, Guid id, ActivityNoteRequest request, ClaimsPrincipal principal, HawassaDbContext db, CancellationToken ct) =>
        {
            var account = await principal.Staff(db, ct); if (account is null) return Problems.Forbidden("staff_required", "Active staff grant required.");
            if (StaffAccess.Require(account, StaffRoles.CustomerServiceHead, StaffRoles.TechnicalServiceHead, StaffRoles.BranchManager) is { } denied) return denied;
            var item = await db.Cases.Include(x => x.Activities).SingleOrDefaultAsync(x => x.Reference == reference, ct);
            if (item is null || !await StaffAccess.CanViewCase(account, item, db, ct)) return Results.NotFound();
            if (item.Version != request.ExpectedVersion) return Problems.Conflict("version_conflict", "The case was changed by another staff member. Refresh and retry.");
            item.CorrectActivityNote(id, request.Note ?? "");
            db.AuditEvents.Add(new AuditEvent { ActorAccountId = account.Id, EventType = "case_note_corrected", ResourceType = "case", ResourceId = item.Reference, MetadataJson = JsonSerializer.Serialize(new { ActivityId = id }) });
            await db.SaveChangesAsync(ct);
            return Results.Ok(CaseDetailDto.From(item, true));
        });

        staff.MapPost("/walk-ins", async (WalkInRequest request, ClaimsPrincipal principal, HawassaDbContext db, CancellationToken ct) =>
        {
            var account = await principal.Staff(db, ct);
            if (StaffAccess.Require(account, StaffRoles.CustomerServiceHead) is { } denied) return denied;
            var property = await db.Properties.SingleOrDefaultAsync(x => x.Id == request.PropertyId && x.BranchId == account!.BranchId, ct);
            if (property is null) return Problems.Forbidden("property_out_of_scope", "Property is not in this staff branch.");
            var category = await Catalog.Find(db, request.CategoryCode, ct);
            if (category is null || !category.IsActive || category.Kind != request.Kind) return Problems.Validation("invalid_category", "categoryCode", "Category does not match case kind.");
            if ((request.Description?.Trim().Length ?? 0) < 12) return Problems.Validation("description_too_short", "description", "Provide at least 12 characters.");
            var branch = await db.Branches.SingleAsync(x => x.Id == property.BranchId, ct);
            var detailsJson = request.Details.ValueKind is JsonValueKind.Undefined or JsonValueKind.Null ? "{}" : request.Details.GetRawText();
            var item = new ServiceCase
            {
                Reference = References.New(request.Kind, branch.Code),
                Kind = request.Kind,
                CategoryCode = request.CategoryCode,
                HouseholdId = property.HouseholdId,
                PropertyId = property.Id,
                BranchId = property.BranchId,
                LocationSnapshot = property.Address,
                Description = request.Description!.Trim(),
                DetailsJson = detailsJson,
                Source = "walk_in"
            };
            item.Activities.Add(new CaseActivity { CaseId = item.Id, ActorAccountId = account!.Id, Type = "status", Status = CaseStatus.Submitted, Note = "Walk-in application recorded by staff.", Visibility = Visibility.Citizen });
            db.Cases.Add(item);
            var household = await db.Households.SingleAsync(x => x.Id == property.HouseholdId, ct);
            if (household.CitizenAccountId is Guid citizenId)
                db.Notifications.Add(new Notification { RecipientAccountId = citizenId, CaseId = item.Id, EventType = "case_submitted", Title = "Walk-in submission recorded", Body = $"{item.Reference} was recorded at the branch." });
            db.AuditEvents.Add(new AuditEvent { ActorAccountId = account.Id, EventType = "walk_in_created", ResourceType = "case", ResourceId = item.Reference, MetadataJson = JsonSerializer.Serialize(new { property.Id, request.Kind, request.CategoryCode }) });
            await db.SaveChangesAsync(ct);
            return Results.Created($"/api/v1/cases/{item.Reference}", CaseDto.From(item));
        });

        staff.MapGet("/escalations", async (ClaimsPrincipal principal, HawassaDbContext db, CancellationToken ct) =>
        {
            var account = await principal.Staff(db, ct);
            if (StaffAccess.Require(account, StaffRoles.CustomerServiceHead, StaffRoles.BranchManager) is { } denied) return denied;
            var manager = StaffRoles.Is(account!, StaffRoles.BranchManager);
            var query = from escalation in db.Escalations.AsNoTracking()
                        join item in db.Cases on escalation.CaseId equals item.Id
                        where item.BranchId == account!.BranchId
                              && (!manager || escalation.Status == EscalationStatus.Referred || escalation.Status == EscalationStatus.Resolved)
                        orderby escalation.CreatedAt descending
                        select new { escalation.Id, item.Reference, escalation.Reason, escalation.Status, escalation.CreatedAt, escalation.ReviewerId, escalation.Response };
            return Results.Ok(await query.ToListAsync(ct));
        });

        staff.MapPost("/escalations/{id:guid}/review", async (Guid id, EscalationReviewRequest request, ClaimsPrincipal principal, HawassaDbContext db, CancellationToken ct) =>
        {
            var account = await principal.Staff(db, ct);
            if (StaffAccess.Require(account, StaffRoles.CustomerServiceHead, StaffRoles.BranchManager) is { } denied) return denied;
            var escalation = await db.Escalations.SingleOrDefaultAsync(x => x.Id == id, ct); if (escalation is null) return Results.NotFound();
            var item = await db.Cases.SingleOrDefaultAsync(x => x.Id == escalation.CaseId && x.BranchId == account!.BranchId, ct); if (item is null) return Results.NotFound();
            if (escalation.Status == EscalationStatus.Resolved) return Problems.Conflict("escalation_closed", "This escalation is already resolved.");
            var action = request.Action?.Trim().ToLowerInvariant();
            if (action is not ("acknowledge" or "refer" or "resolve")) return Problems.Validation("invalid_action", "action", "Use acknowledge, refer, or resolve.");
            if (StaffRoles.Is(account!, StaffRoles.CustomerServiceHead))
            {
                if (escalation.Status == EscalationStatus.Referred) return Problems.Forbidden("role_forbidden", "First-level review cannot decide a referred escalation. The Branch Manager handles final review.");
                if (action is not ("acknowledge" or "refer" or "resolve")) return Problems.Forbidden("role_forbidden", "Customer Service Head can acknowledge, resolve, or refer.");
            }
            if (StaffRoles.Is(account!, StaffRoles.BranchManager))
            {
                if (escalation.Status != EscalationStatus.Referred) return Problems.Forbidden("role_forbidden", "Branch Manager final review applies to escalations referred by Customer Service Head.");
                if (action == "refer") return Problems.Forbidden("role_forbidden", "There is no further referral after Branch Manager review.");
            }
            var response = request.Response?.Trim() ?? "";
            if (action == "resolve" && response.Length < 8) return Problems.Validation("response_required", "response", "A resolution response of at least 8 characters is required.");
            escalation.ReviewerId = account!.Id;
            escalation.Status = action switch
            {
                "acknowledge" => EscalationStatus.UnderReview,
                "refer" => EscalationStatus.Referred,
                _ => EscalationStatus.Resolved
            };
            if (!string.IsNullOrWhiteSpace(response)) escalation.Response = response;
            if (escalation.Status == EscalationStatus.Resolved) escalation.ResolvedAt = DateTimeOffset.UtcNow;
            var household = await db.Households.SingleAsync(x => x.Id == item.HouseholdId, ct);
            if (household.CitizenAccountId is Guid citizenId)
            {
                db.Notifications.Add(new Notification
                {
                    RecipientAccountId = citizenId,
                    CaseId = item.Id,
                    EventType = "escalation_updated",
                    Title = "Escalation updated",
                    Body = $"{item.Reference} escalation is now {escalation.Status}."
                });
            }
            db.AuditEvents.Add(new AuditEvent { ActorAccountId = account.Id, EventType = $"escalation_{action}", ResourceType = "escalation", ResourceId = escalation.Id.ToString(), MetadataJson = JsonSerializer.Serialize(new { item.Reference, escalation.Status }) });
            await db.SaveChangesAsync(ct);
            return Results.Ok(new { escalation.Id, item.Reference, escalation.Reason, escalation.Status, escalation.CreatedAt, escalation.ReviewerId, escalation.Response, escalation.ResolvedAt });
        });

        staff.MapGet("/reports/summary", async (ClaimsPrincipal principal, HawassaDbContext db, CancellationToken ct) =>
        {
            var account = await principal.Staff(db, ct);
            if (StaffAccess.Require(account, StaffRoles.BranchManager) is { } denied) return denied;
            var query = db.Cases.AsNoTracking().Where(x => x.BranchId == account!.BranchId);
            return Results.Ok(new
            {
                total = await query.CountAsync(ct),
                open = await query.CountAsync(x => x.Status != CaseStatus.Closed && x.Status != CaseStatus.Rejected, ct),
                pending = await query.CountAsync(x => x.Status == CaseStatus.Submitted || x.Status == CaseStatus.UnderReview, ct),
                inProgress = await query.CountAsync(x => x.Status == CaseStatus.Assigned || x.Status == CaseStatus.InProgress, ct),
                resolved = await query.CountAsync(x => x.Status == CaseStatus.Resolved || x.Status == CaseStatus.Closed, ct),
                complaints = await query.CountAsync(x => x.Kind == CaseKind.Complaint, ct)
            });
        });

        staff.MapGet("/reports/cases.csv", async (ClaimsPrincipal principal, HawassaDbContext db, CancellationToken ct) =>
        {
            var account = await principal.Staff(db, ct);
            if (StaffAccess.Require(account, StaffRoles.BranchManager) is { } denied) return denied;
            var staff = account!;
            var branch = await db.Branches.AsNoTracking().SingleAsync(x => x.Id == staff.BranchId, ct);
            var rows = await db.Cases.AsNoTracking().Where(x => x.BranchId == staff.BranchId).OrderByDescending(x => x.SubmittedAt).ToListAsync(ct);
            static string Cell(object? value) { var text = Convert.ToString(value, System.Globalization.CultureInfo.InvariantCulture) ?? ""; if (text.Length > 0 && "=+-@".Contains(text[0])) text = "'" + text; return $"\"{text.Replace("\"", "\"\"")}\""; }
            var csv = new StringBuilder("\uFEFF\"Reference\",\"Kind\",\"Category\",\"Branch\",\"Submitted UTC\",\"Accepted UTC\",\"Status\",\"Resolution UTC\"\r\n");
            foreach (var row in rows) csv.AppendLine(string.Join(',', Cell(row.Reference), Cell(row.Kind), Cell(row.CategoryCode), Cell(branch.Code), Cell(row.SubmittedAt), Cell(row.AcceptedAt), Cell(row.Status), Cell(row.ResolvedAt)));
            db.AuditEvents.Add(new AuditEvent { ActorAccountId = staff.Id, EventType = "report_exported", ResourceType = "report", ResourceId = DateTimeOffset.UtcNow.ToString("O"), MetadataJson = JsonSerializer.Serialize(new { count = rows.Count, branchId = staff.BranchId }) });
            await db.SaveChangesAsync(ct);
            return Results.File(Encoding.UTF8.GetBytes(csv.ToString()), "text/csv; charset=utf-8", $"hawassa-cases-{DateTime.UtcNow:yyyy-MM-dd}.csv");
        });

        staff.MapGet("/tasks", async (bool? mine, ClaimsPrincipal principal, HawassaDbContext db, CancellationToken ct) =>
        {
            var account = await principal.Staff(db, ct);
            if (StaffAccess.Require(account, StaffRoles.TechnicalServiceHead, StaffRoles.Surveyor, StaffRoles.Plumber, StaffRoles.BranchManager) is { } denied) return denied;
            var query = from task in db.TechnicalTasks.AsNoTracking()
                        join item in db.Cases on task.CaseId equals item.Id
                        select new { task, item };
            if (StaffRoles.Is(account!, StaffRoles.Surveyor, StaffRoles.Plumber) || mine == true)
            {
                query = query.Where(x => x.task.AssignedToAccountId == account!.Id);
                if (StaffRoles.Is(account!, StaffRoles.Surveyor)) query = query.Where(x => x.task.Kind == TaskKind.Survey);
                if (StaffRoles.Is(account!, StaffRoles.Plumber)) query = query.Where(x => x.task.Kind == TaskKind.Plumbing);
            }
            else query = query.Where(x => x.item.BranchId == account!.BranchId);
            var rows = await query.OrderByDescending(x => x.task.CreatedAt).Take(200).ToListAsync(ct);
            var assigneeIds = rows.Select(x => x.task.AssignedToAccountId).Distinct().ToList();
            var names = await db.Accounts.AsNoTracking().Where(x => assigneeIds.Contains(x.Id)).ToDictionaryAsync(x => x.Id, x => x.DisplayName, ct);
            return Results.Ok(rows.Select(x => TaskDto(x.task, x.item, Name(names, x.task.AssignedToAccountId))));
        });

        staff.MapPost("/cases/{reference}/tasks", async (string reference, AssignTaskRequest request, ClaimsPrincipal principal, HawassaDbContext db, CancellationToken ct) =>
        {
            var account = await principal.Staff(db, ct);
            if (StaffAccess.Require(account, StaffRoles.TechnicalServiceHead) is { } denied) return denied;
            var item = await db.Cases.Include(x => x.Activities).SingleOrDefaultAsync(x => x.Reference == reference && x.BranchId == account!.BranchId, ct);
            if (item is null) return Results.NotFound();
            if (item.Status is CaseStatus.Submitted or CaseStatus.AwaitingInformation)
                return Problems.Conflict("case_not_eligible", "Accept the case for review before assigning technical work.");
            if (item.Status is CaseStatus.Closed or CaseStatus.Rejected or CaseStatus.Resolved)
                return Problems.Conflict("case_not_eligible", "Closed or resolved cases cannot receive technical tasks.");
            var assignee = await db.Accounts.SingleOrDefaultAsync(x => x.Id == request.AssignedToAccountId && x.Kind == AccountKind.Staff && x.IsActive && x.BranchId == account!.BranchId, ct);
            if (assignee is null) return Problems.Validation("invalid_assignee", "assignedToAccountId", "Choose an active staff member in this branch.");
            var expectedRole = request.Kind == TaskKind.Survey ? StaffRoles.Surveyor : StaffRoles.Plumber;
            if (assignee.RoleCode != expectedRole) return Problems.Validation("invalid_assignee", "assignedToAccountId", $"Assign {request.Kind} work to a {expectedRole.Replace('_', ' ')}.");
            var instructions = request.Instructions?.Trim() ?? "";
            if (instructions.Length < 8) return Problems.Validation("instructions_required", "instructions", "Add work instructions of at least 8 characters.");
            if (await db.TechnicalTasks.AnyAsync(x => x.CaseId == item.Id && x.Kind == request.Kind && x.Status != TechnicalTaskStatus.Verified, ct))
                return Problems.Conflict("open_task_exists", "This case already has an open task of that type.");
            var task = new TechnicalTask
            {
                CaseId = item.Id,
                Kind = request.Kind,
                AssignedToAccountId = assignee.Id,
                AssignedByAccountId = account!.Id,
                Instructions = instructions,
                DueAt = request.DueAt
            };
            db.TechnicalTasks.Add(task);
            if (item.Status is CaseStatus.UnderReview or CaseStatus.Assigned)
                item.Assign(assignee.Id, account.Id, $"{request.Kind} task assigned to {assignee.DisplayName}.", DateTimeOffset.UtcNow);
            item.Activities.Add(new CaseActivity { CaseId = item.Id, ActorAccountId = account.Id, Type = "task_assigned", Status = item.Status, Note = $"{request.Kind} task assigned to {assignee.DisplayName}: {instructions}", Visibility = Visibility.Staff, CreatedAt = DateTimeOffset.UtcNow });
            db.Notifications.Add(new Notification { RecipientAccountId = assignee.Id, CaseId = item.Id, EventType = "task_assigned", Title = "Technical task assigned", Body = $"{item.Reference}: {instructions}" });
            db.AuditEvents.Add(new AuditEvent { ActorAccountId = account.Id, EventType = "task_assigned", ResourceType = "task", ResourceId = task.Id.ToString(), MetadataJson = JsonSerializer.Serialize(new { item.Reference, request.Kind, assignee.Id }) });
            await db.SaveChangesAsync(ct);
            return Results.Created($"/api/v1/staff/tasks/{task.Id}", TaskDto(task, item, assignee.DisplayName));
        });

        staff.MapPost("/tasks/{id:guid}/actions", async (Guid id, TaskActionRequest request, ClaimsPrincipal principal, HawassaDbContext db, CancellationToken ct) =>
        {
            var account = await principal.Staff(db, ct); if (account is null) return Problems.Forbidden("staff_required", "Active staff grant required.");
            var task = await db.TechnicalTasks.SingleOrDefaultAsync(x => x.Id == id, ct); if (task is null) return Results.NotFound();
            var item = await db.Cases.Include(x => x.Activities).SingleOrDefaultAsync(x => x.Id == task.CaseId, ct); if (item is null) return Results.NotFound();
            var action = request.Action?.Trim().ToLowerInvariant();
            var note = request.Note?.Trim() ?? request.Findings?.Trim() ?? "";
            if (action is "accept" or "start" or "complete")
            {
                if (task.AssignedToAccountId != account.Id) return Problems.Forbidden("role_forbidden", "Only the assigned field staff can update this task.");
                if (task.Kind == TaskKind.Survey && !StaffRoles.Is(account, StaffRoles.Surveyor)) return Problems.Forbidden("role_forbidden", "Survey tasks are updated by Surveyors.");
                if (task.Kind == TaskKind.Plumbing && !StaffRoles.Is(account, StaffRoles.Plumber)) return Problems.Forbidden("role_forbidden", "Plumbing tasks are updated by Plumbers.");
                if (action == "accept")
                {
                    if (task.Status != TechnicalTaskStatus.Assigned && task.Status != TechnicalTaskStatus.Returned) return Problems.Conflict("invalid_task_state", "Only assigned or returned tasks can be accepted.");
                    task.Status = TechnicalTaskStatus.Accepted;
                }
                else if (action == "start")
                {
                    if (task.Status is not (TechnicalTaskStatus.Assigned or TechnicalTaskStatus.Accepted or TechnicalTaskStatus.Returned)) return Problems.Conflict("invalid_task_state", "This task cannot be started.");
                    task.Status = TechnicalTaskStatus.InProgress;
                    if (item.Status == CaseStatus.Assigned) item.Transition(CaseStatus.InProgress, account.Id, "Technical field work started.", Visibility.Citizen, DateTimeOffset.UtcNow);
                }
                else
                {
                    if (task.Status is not (TechnicalTaskStatus.InProgress or TechnicalTaskStatus.Accepted or TechnicalTaskStatus.Assigned)) return Problems.Conflict("invalid_task_state", "This task cannot be completed yet.");
                    if (note.Length < 10) return Problems.Validation("findings_required", "findings", "Enter findings or completion notes of at least 10 characters.");
                    task.Status = TechnicalTaskStatus.Completed;
                    task.Findings = note;
                    task.CompletedAt = DateTimeOffset.UtcNow;
                }
            }
            else if (action is "verify" or "return")
            {
                if (!StaffRoles.Is(account, StaffRoles.TechnicalServiceHead) || item.BranchId != account.BranchId)
                    return Problems.Forbidden("role_forbidden", "Only the Technical Service Head of this branch can verify or return field work.");
                if (task.Status != TechnicalTaskStatus.Completed) return Problems.Conflict("invalid_task_state", "Only completed tasks can be verified or returned.");
                if (action == "verify")
                {
                    task.Status = TechnicalTaskStatus.Verified;
                    task.VerifiedAt = DateTimeOffset.UtcNow;
                    task.VerifiedById = account.Id;
                    item.Activities.Add(new CaseActivity { CaseId = item.Id, ActorAccountId = account.Id, Type = "task_verified", Status = item.Status, Note = note.Length > 0 ? note : $"{task.Kind} work verified. The parent case remains open until customer-service closure.", Visibility = Visibility.Staff, CreatedAt = DateTimeOffset.UtcNow });
                }
                else
                {
                    if (note.Length < 8) return Problems.Validation("return_reason_required", "note", "Explain what further action is required.");
                    task.Status = TechnicalTaskStatus.Returned;
                    task.ReturnReason = note;
                    task.CompletedAt = null;
                    db.Notifications.Add(new Notification { RecipientAccountId = task.AssignedToAccountId, CaseId = item.Id, EventType = "task_returned", Title = "Task returned for further action", Body = $"{item.Reference}: {note}" });
                }
            }
            else return Problems.Validation("invalid_action", "action", "Use accept, start, complete, return, or verify.");

            db.AuditEvents.Add(new AuditEvent { ActorAccountId = account.Id, EventType = $"task_{action}", ResourceType = "task", ResourceId = task.Id.ToString(), MetadataJson = JsonSerializer.Serialize(new { item.Reference, task.Status }) });
            await db.SaveChangesAsync(ct);
            var assigneeName = await db.Accounts.Where(x => x.Id == task.AssignedToAccountId).Select(x => x.DisplayName).SingleAsync(ct);
            return Results.Ok(TaskDto(task, item, assigneeName));
        });

        var admin = staff.MapGroup("/admin");
        admin.MapGet("/accounts", async (ClaimsPrincipal principal, HawassaDbContext db, CancellationToken ct) =>
        {
            var account = await principal.Staff(db, ct);
            if (StaffAccess.Require(account, StaffRoles.SystemAdmin) is { } denied) return denied;
            var rows = await db.Accounts.AsNoTracking().Where(x => x.Kind == AccountKind.Staff).OrderBy(x => x.DisplayName)
                .Select(x => new { x.Id, x.DisplayName, x.ClerkSubject, x.RoleCode, x.BranchId, x.IsActive }).ToListAsync(ct);
            return Results.Ok(rows);
        });
        admin.MapPost("/accounts", async (StaffAccountRequest request, ClaimsPrincipal principal, HawassaDbContext db, CancellationToken ct) =>
        {
            var account = await principal.Staff(db, ct);
            if (StaffAccess.Require(account, StaffRoles.SystemAdmin) is { } denied) return denied;
            var created = ValidateStaffAccount(request); if (created.Error is not null) return created.Error;
            var (displayName, clerkSubject, roleCode, branchId) = created.Value;
            if (await db.Accounts.AnyAsync(x => x.ClerkSubject == clerkSubject, ct)) return Problems.Conflict("account_exists", "That Clerk identity is already linked.");
            var staffAccount = new Account { ClerkSubject = clerkSubject, DisplayName = displayName, Kind = AccountKind.Staff, RoleCode = roleCode, BranchId = branchId, IsActive = request.IsActive };
            db.Accounts.Add(staffAccount);
            db.AuditEvents.Add(new AuditEvent { ActorAccountId = account!.Id, EventType = "staff_created", ResourceType = "account", ResourceId = staffAccount.Id.ToString(), MetadataJson = JsonSerializer.Serialize(new { roleCode, branchId }) });
            await db.SaveChangesAsync(ct);
            return Results.Created($"/api/v1/staff/admin/accounts/{staffAccount.Id}", new { staffAccount.Id, staffAccount.DisplayName, staffAccount.ClerkSubject, staffAccount.RoleCode, staffAccount.BranchId, staffAccount.IsActive });
        });
        admin.MapPatch("/accounts/{id:guid}", async (Guid id, StaffAccountRequest request, ClaimsPrincipal principal, HawassaDbContext db, CancellationToken ct) =>
        {
            var account = await principal.Staff(db, ct);
            if (StaffAccess.Require(account, StaffRoles.SystemAdmin) is { } denied) return denied;
            var target = await db.Accounts.SingleOrDefaultAsync(x => x.Id == id && x.Kind == AccountKind.Staff, ct); if (target is null) return Results.NotFound();
            var validated = ValidateStaffAccount(request); if (validated.Error is not null) return validated.Error;
            var (displayName, clerkSubject, roleCode, branchId) = validated.Value;
            if (clerkSubject != target.ClerkSubject && await db.Accounts.AnyAsync(x => x.ClerkSubject == clerkSubject && x.Id != id, ct))
                return Problems.Conflict("account_exists", "That Clerk identity is already linked.");
            var previous = JsonSerializer.Serialize(new { target.DisplayName, target.RoleCode, target.BranchId, target.IsActive, target.ClerkSubject });
            target.DisplayName = displayName; target.ClerkSubject = clerkSubject; target.RoleCode = roleCode; target.BranchId = branchId; target.IsActive = request.IsActive;
            db.AuditEvents.Add(new AuditEvent { ActorAccountId = account!.Id, EventType = "staff_updated", ResourceType = "account", ResourceId = target.Id.ToString(), MetadataJson = previous });
            await db.SaveChangesAsync(ct);
            return Results.Ok(new { target.Id, target.DisplayName, target.ClerkSubject, target.RoleCode, target.BranchId, target.IsActive });
        });
        admin.MapGet("/branches", async (ClaimsPrincipal principal, HawassaDbContext db, CancellationToken ct) =>
        {
            var account = await principal.Staff(db, ct);
            if (StaffAccess.Require(account, StaffRoles.SystemAdmin) is { } denied) return denied;
            return Results.Ok(await db.Branches.AsNoTracking().OrderBy(x => x.Name).Select(x => new { x.Id, x.Code, x.Name, x.IsActive }).ToListAsync(ct));
        });
        admin.MapPatch("/branches/{id:guid}", async (Guid id, BranchUpdateRequest request, ClaimsPrincipal principal, HawassaDbContext db, CancellationToken ct) =>
        {
            var account = await principal.Staff(db, ct);
            if (StaffAccess.Require(account, StaffRoles.SystemAdmin) is { } denied) return denied;
            var branch = await db.Branches.SingleOrDefaultAsync(x => x.Id == id, ct); if (branch is null) return Results.NotFound();
            var name = request.Name?.Trim();
            if (name is { Length: > 0 } && name.Length is < 2 or > 120) return Problems.Validation("invalid_name", "name", "Branch name must be between 2 and 120 characters.");
            var previous = JsonSerializer.Serialize(new { branch.Name, branch.IsActive });
            if (!string.IsNullOrWhiteSpace(name)) branch.Name = name;
            if (request.IsActive is bool active) branch.IsActive = active;
            db.AuditEvents.Add(new AuditEvent { ActorAccountId = account!.Id, EventType = "branch_updated", ResourceType = "branch", ResourceId = branch.Id.ToString(), MetadataJson = previous });
            await db.SaveChangesAsync(ct);
            return Results.Ok(new { branch.Id, branch.Code, branch.Name, branch.IsActive });
        });
        admin.MapGet("/delay-rules", async (ClaimsPrincipal principal, HawassaDbContext db, CancellationToken ct) =>
        {
            var account = await principal.Staff(db, ct);
            if (StaffAccess.Require(account, StaffRoles.SystemAdmin) is { } denied) return denied;
            var rows = await db.DelayRules.AsNoTracking().OrderByDescending(x => x.CreatedAt).Select(x => new { x.Id, x.BranchId, x.ThresholdDays, x.EscalationRoute, x.Version, x.CreatedById, x.CreatedAt, x.IsCurrent }).ToListAsync(ct);
            return Results.Ok(rows);
        });
        admin.MapPost("/delay-rules", async (DelayRuleRequest request, ClaimsPrincipal principal, HawassaDbContext db, CancellationToken ct) =>
        {
            var account = await principal.Staff(db, ct);
            if (StaffAccess.Require(account, StaffRoles.SystemAdmin) is { } denied) return denied;
            if (!await db.Branches.AnyAsync(x => x.Id == request.BranchId, ct)) return Problems.Validation("invalid_branch", "branchId", "Unknown branch.");
            if (request.ThresholdDays is < 1 or > 30) return Problems.Validation("invalid_threshold", "thresholdDays", "Use a delay threshold between 1 and 30 days.");
            var route = request.EscalationRoute?.Trim() ?? "";
            if (route.Length < 8) return Problems.Validation("invalid_route", "escalationRoute", "Describe the escalation route.");
            var current = await db.DelayRules.Where(x => x.BranchId == request.BranchId && x.IsCurrent).ToListAsync(ct);
            var nextVersion = current.Count == 0 ? 1 : current.Max(x => x.Version) + 1;
            foreach (var item in current) item.IsCurrent = false;
            var rule = new DelayRule { BranchId = request.BranchId, ThresholdDays = request.ThresholdDays, EscalationRoute = route, Version = nextVersion, CreatedById = account!.Id };
            db.DelayRules.Add(rule);
            db.AuditEvents.Add(new AuditEvent { ActorAccountId = account.Id, EventType = "delay_rule_versioned", ResourceType = "delay_rule", ResourceId = rule.Id.ToString(), MetadataJson = JsonSerializer.Serialize(new { request.BranchId, previous = current.Select(x => new { x.Version, x.ThresholdDays, x.EscalationRoute }), nextVersion, request.ThresholdDays, route }) });
            await db.SaveChangesAsync(ct);
            return Results.Created($"/api/v1/staff/admin/delay-rules/{rule.Id}", new { rule.Id, rule.BranchId, rule.ThresholdDays, rule.EscalationRoute, rule.Version, rule.CreatedById, rule.CreatedAt, rule.IsCurrent });
        });
        staff.MapGet("/property-claims", async (ClaimsPrincipal principal, HawassaDbContext db, CancellationToken ct) =>
        {
            var account = await principal.Staff(db, ct);
            if (StaffAccess.Require(account, StaffRoles.CustomerServiceHead, StaffRoles.BranchManager) is { } denied) return denied;
            var rows = await (from claim in db.PropertyClaims.AsNoTracking()
                              join branch in db.Branches on claim.BranchId equals branch.Id
                              where claim.BranchId == account!.BranchId
                              orderby claim.CreatedAt descending
                              select new { claim, branch.Code, branch.Name }).ToListAsync(ct);
            return Results.Ok(rows.Select(x => RemainingEndpoints.ClaimDto(x.claim, x.Code, x.Name)));
        });
        staff.MapPost("/property-claims/{id:guid}/decision", async (Guid id, PropertyClaimDecisionRequest request, ClaimsPrincipal principal, HawassaDbContext db, CancellationToken ct) =>
        {
            var account = await principal.Staff(db, ct);
            if (StaffAccess.Require(account, StaffRoles.CustomerServiceHead, StaffRoles.BranchManager) is { } denied) return denied;
            var claim = await db.PropertyClaims.SingleOrDefaultAsync(x => x.Id == id && x.BranchId == account!.BranchId, ct);
            if (claim is null) return Results.NotFound();
            if (claim.Status != PropertyClaimStatus.Pending) return Problems.Conflict("claim_decided", "This claim already has a decision.");
            var action = request.Action?.Trim().ToLowerInvariant();
            if (action is not ("approve" or "reject")) return Problems.Validation("invalid_action", "action", "Use approve or reject.");
            var note = request.Note?.Trim() ?? "";
            if (action == "reject" && note.Length < 8) return Problems.Validation("decision_note_required", "note", "Explain why the claim is rejected.");
            if (action == "approve")
            {
                if (!string.IsNullOrWhiteSpace(claim.WaterCustomerNumber) &&
                    await db.Properties.AnyAsync(x => x.BranchId == claim.BranchId && x.WaterCustomerNumber == claim.WaterCustomerNumber, ct))
                    return Problems.Conflict("property_owned", "That customer number is already linked to a household.");
                var property = new Property
                {
                    HouseholdId = claim.HouseholdId,
                    BranchId = claim.BranchId,
                    Label = claim.Label,
                    Address = claim.Address,
                    WaterCustomerNumber = claim.WaterCustomerNumber
                };
                db.Properties.Add(property);
                claim.ResultingPropertyId = property.Id;
                claim.Status = PropertyClaimStatus.Approved;
            }
            else claim.Status = PropertyClaimStatus.Rejected;
            claim.ReviewerId = account!.Id;
            claim.DecisionNote = note.Length > 0 ? note : null;
            claim.DecidedAt = DateTimeOffset.UtcNow;
            var household = await db.Households.SingleAsync(x => x.Id == claim.HouseholdId, ct);
            if (household.CitizenAccountId is Guid citizenId)
                db.Notifications.Add(new Notification { RecipientAccountId = citizenId, EventType = "property_claim_decided", Title = "Property claim updated", Body = $"{claim.Reference} was {claim.Status}." });
            db.AuditEvents.Add(new AuditEvent { ActorAccountId = account.Id, EventType = $"property_claim_{action}", ResourceType = "property_claim", ResourceId = claim.Reference, MetadataJson = JsonSerializer.Serialize(new { claim.Status, claim.ResultingPropertyId }) });
            await db.SaveChangesAsync(ct);
            var branch = await db.Branches.AsNoTracking().SingleAsync(x => x.Id == claim.BranchId, ct);
            return Results.Ok(RemainingEndpoints.ClaimDto(claim, branch.Code, branch.Name));
        });

        admin.MapGet("/categories", async (ClaimsPrincipal principal, HawassaDbContext db, CancellationToken ct) =>
        {
            var account = await principal.Staff(db, ct);
            if (StaffAccess.Require(account, StaffRoles.SystemAdmin) is { } denied) return denied;
            var rows = await db.ServiceCategories.AsNoTracking().OrderBy(x => x.SortOrder).ThenBy(x => x.Code).ToListAsync(ct);
            return Results.Ok(rows.Select(Catalog.ToDto));
        });
        admin.MapPost("/categories", async (CategoryCreateRequest request, ClaimsPrincipal principal, HawassaDbContext db, CancellationToken ct) =>
        {
            var account = await principal.Staff(db, ct);
            if (StaffAccess.Require(account, StaffRoles.SystemAdmin) is { } denied) return denied;
            var code = request.Code?.Trim().ToLowerInvariant() ?? "";
            if (!System.Text.RegularExpressions.Regex.IsMatch(code, "^[a-z0-9_]{3,80}$")) return Problems.Validation("invalid_code", "code", "Use lowercase letters, numbers, and underscores.");
            if (await db.ServiceCategories.AnyAsync(x => x.Code == code, ct)) return Problems.Conflict("category_exists", "That category code already exists.");
            var nameEn = request.NameEn?.Trim() ?? "";
            if (nameEn.Length is < 3 or > 200) return Problems.Validation("invalid_name", "nameEn", "Enter an English name.");
            var category = new ServiceCategory
            {
                Code = code,
                Kind = request.Kind,
                Domain = string.IsNullOrWhiteSpace(request.Domain) ? "water" : request.Domain.Trim(),
                DefaultTaskKind = string.IsNullOrWhiteSpace(request.DefaultTaskKind) ? null : request.DefaultTaskKind.Trim(),
                Icon = string.IsNullOrWhiteSpace(request.Icon) ? "drop" : request.Icon.Trim(),
                NameEn = nameEn,
                NameAm = string.IsNullOrWhiteSpace(request.NameAm) ? nameEn : request.NameAm.Trim(),
                NameSid = string.IsNullOrWhiteSpace(request.NameSid) ? nameEn : request.NameSid.Trim(),
                DescriptionEn = request.DescriptionEn?.Trim() ?? "",
                DescriptionAm = request.DescriptionAm?.Trim() ?? request.DescriptionEn?.Trim() ?? "",
                DescriptionSid = request.DescriptionSid?.Trim() ?? request.DescriptionEn?.Trim() ?? "",
                IsActive = request.IsActive,
                SortOrder = request.SortOrder
            };
            db.ServiceCategories.Add(category);
            db.AuditEvents.Add(new AuditEvent { ActorAccountId = account!.Id, EventType = "category_created", ResourceType = "category", ResourceId = category.Code });
            await db.SaveChangesAsync(ct);
            return Results.Created($"/api/v1/staff/admin/categories/{category.Id}", Catalog.ToDto(category));
        });
        admin.MapPatch("/categories/{id:guid}", async (Guid id, CategoryUpdateRequest request, ClaimsPrincipal principal, HawassaDbContext db, CancellationToken ct) =>
        {
            var account = await principal.Staff(db, ct);
            if (StaffAccess.Require(account, StaffRoles.SystemAdmin) is { } denied) return denied;
            var category = await db.ServiceCategories.SingleOrDefaultAsync(x => x.Id == id, ct); if (category is null) return Results.NotFound();
            if (request.NameEn is { Length: > 0 }) category.NameEn = request.NameEn.Trim();
            if (request.NameAm is { Length: > 0 }) category.NameAm = request.NameAm.Trim();
            if (request.NameSid is { Length: > 0 }) category.NameSid = request.NameSid.Trim();
            if (request.DescriptionEn is not null) category.DescriptionEn = request.DescriptionEn.Trim();
            if (request.DescriptionAm is not null) category.DescriptionAm = request.DescriptionAm.Trim();
            if (request.DescriptionSid is not null) category.DescriptionSid = request.DescriptionSid.Trim();
            if (request.Icon is { Length: > 0 }) category.Icon = request.Icon.Trim();
            if (request.Domain is { Length: > 0 }) category.Domain = request.Domain.Trim();
            if (request.DefaultTaskKind is not null) category.DefaultTaskKind = string.IsNullOrWhiteSpace(request.DefaultTaskKind) ? null : request.DefaultTaskKind.Trim();
            if (request.IsActive is bool active) category.IsActive = active;
            if (request.SortOrder is int sort) category.SortOrder = sort;
            db.AuditEvents.Add(new AuditEvent { ActorAccountId = account!.Id, EventType = "category_updated", ResourceType = "category", ResourceId = category.Code, MetadataJson = JsonSerializer.Serialize(new { category.IsActive, category.SortOrder }) });
            await db.SaveChangesAsync(ct);
            return Results.Ok(Catalog.ToDto(category));
        });
        admin.MapGet("/retention", async (ClaimsPrincipal principal, HawassaDbContext db, CancellationToken ct) =>
        {
            var account = await principal.Staff(db, ct);
            if (StaffAccess.Require(account, StaffRoles.SystemAdmin) is { } denied) return denied;
            var last = await db.RetentionRuns.AsNoTracking().OrderByDescending(x => x.StartedAt).FirstOrDefaultAsync(ct);
            return Results.Ok(new { last });
        });
        admin.MapPost("/retention/run", async (ClaimsPrincipal principal, HawassaDbContext db, EvidenceStore store, IClock clock, IConfiguration config, CancellationToken ct) =>
        {
            var account = await principal.Staff(db, ct);
            if (StaffAccess.Require(account, StaffRoles.SystemAdmin) is { } denied) return denied;
            var days = config.GetValue("Retention:CaseDays", 90);
            var hours = config.GetValue("Retention:StagedUploadHours", 24);
            var run = await RetentionPurge.Execute(db, store, clock, days, hours, ct);
            db.AuditEvents.Add(new AuditEvent { ActorAccountId = account!.Id, EventType = "retention_run", ResourceType = "retention", ResourceId = run.Id.ToString(), MetadataJson = run.SummaryJson });
            await db.SaveChangesAsync(ct);
            return Results.Ok(run);
        });

        admin.MapGet("/audit", async (ClaimsPrincipal principal, HawassaDbContext db, CancellationToken ct) =>
        {
            var account = await principal.Staff(db, ct);
            if (StaffAccess.Require(account, StaffRoles.SystemAdmin) is { } denied) return denied;
            var rows = await db.AuditEvents.AsNoTracking().OrderByDescending(x => x.CreatedAt).Take(200)
                .Select(x => new { x.Id, x.ActorAccountId, x.EventType, x.ResourceType, x.ResourceId, x.MetadataJson, x.CreatedAt }).ToListAsync(ct);
            return Results.Ok(rows);
        });
    }

    private static (IResult? Error, (string DisplayName, string ClerkSubject, string RoleCode, Guid? BranchId) Value) ValidateStaffAccount(StaffAccountRequest request)
    {
        var displayName = request.DisplayName?.Trim() ?? "";
        var clerkSubject = request.ClerkSubject?.Trim() ?? "";
        var roleCode = request.RoleCode?.Trim() ?? "";
        if (displayName.Length is < 2 or > 160) return (Problems.Validation("invalid_display_name", "displayName", "Display name must be between 2 and 160 characters."), default);
        if (clerkSubject.Length is < 4 or > 200) return (Problems.Validation("invalid_clerk_subject", "clerkSubject", "Paste the Clerk user id for this staff member."), default);
        if (!StaffRoles.IsKnown(roleCode)) return (Problems.Validation("invalid_role", "roleCode", "Use one of the six approved staff roles."), default);
        Guid? branchId = request.BranchId;
        if (roleCode == StaffRoles.SystemAdmin) branchId = null;
        else if (branchId is null) return (Problems.Validation("branch_required", "branchId", "Branch-scoped roles require a branch."), default);
        return (null, (displayName, clerkSubject, roleCode, branchId));
    }

    private static async Task<Dictionary<Guid, string>> AssigneeNames(HawassaDbContext db, IEnumerable<Guid?> ids, CancellationToken ct)
    {
        var values = ids.Where(x => x.HasValue).Select(x => x!.Value).Distinct().ToList();
        if (values.Count == 0) return [];
        return await db.Accounts.AsNoTracking().Where(x => values.Contains(x.Id)).ToDictionaryAsync(x => x.Id, x => x.DisplayName, ct);
    }

    private static string? Name(IReadOnlyDictionary<Guid, string> names, Guid? id) => id is Guid value && names.TryGetValue(value, out var name) ? name : null;

    private static object TaskDto(TechnicalTask task, ServiceCase item, string? assigneeName) => new
    {
        task.Id,
        task.CaseId,
        item.Reference,
        item.CategoryCode,
        item.LocationSnapshot,
        task.Kind,
        task.Status,
        task.AssignedToAccountId,
        assignedToName = assigneeName,
        task.AssignedByAccountId,
        task.Instructions,
        task.Findings,
        task.ReturnReason,
        task.DueAt,
        task.CreatedAt,
        task.CompletedAt,
        task.VerifiedAt
    };
}

internal record AssignTaskRequest(TaskKind Kind, Guid AssignedToAccountId, string Instructions, DateTimeOffset? DueAt);
internal record TaskActionRequest(string Action, string? Note, string? Findings);
internal record StaffAccountRequest(string DisplayName, string ClerkSubject, string RoleCode, Guid? BranchId, bool IsActive = true);
internal record BranchUpdateRequest(string? Name, bool? IsActive);
internal record DelayRuleRequest(Guid BranchId, int ThresholdDays, string EscalationRoute);
