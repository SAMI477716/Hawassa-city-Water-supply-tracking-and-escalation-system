using System.Net.Http.Json;
using System.Security.Claims;
using System.Text.Json;
using Hawassa.Domain;
using Hawassa.Infrastructure;
using Microsoft.EntityFrameworkCore;

namespace Hawassa.Api;

internal static class RemainingEndpoints
{
    private static readonly HashSet<string> AllowedTypes = ["image/jpeg", "image/png", "application/pdf"];
    private const long MaxFileBytes = 5 * 1024 * 1024;
    private const int MaxFilesPerCase = 3;

    public static void Map(RouteGroupBuilder api)
    {
        api.MapGet("/catalog/categories", async (bool? includeInactive, ClaimsPrincipal principal, HawassaDbContext db, CancellationToken ct) =>
        {
            IQueryable<ServiceCategory> query = db.ServiceCategories.AsNoTracking();
            if (includeInactive == true)
            {
                var account = await principal.Account(db, ct);
                if (account is null || !StaffRoles.Is(account, StaffRoles.SystemAdmin))
                    return Problems.Forbidden("role_forbidden", "Inactive categories are limited to System Admin.");
            }
            else query = query.Where(x => x.IsActive);
            var rows = await query.OrderBy(x => x.SortOrder).ThenBy(x => x.Code).ToListAsync(ct);
            return Results.Ok(rows.Select(Catalog.ToDto));
        }).AllowAnonymous();

        api.MapGet("/catalog/branches", async (HawassaDbContext db, CancellationToken ct) =>
            Results.Ok(await db.Branches.AsNoTracking().Where(x => x.IsActive).OrderBy(x => x.Name).Select(x => new { x.Id, x.Code, x.Name }).ToListAsync(ct))
        ).RequireAuthorization();

        api.MapPost("/attachments", async (HttpRequest http, ClaimsPrincipal principal, HawassaDbContext db, EvidenceStore store, CancellationToken ct) =>
        {
            var account = await principal.Account(db, ct); if (account is null) return Problems.Forbidden("account_not_onboarded", "Account not found.");
            if (!http.HasFormContentType) return Problems.Validation("file_required", "file", "Upload a JPEG, PNG, or PDF file.");
            var form = await http.ReadFormAsync(ct);
            var file = form.Files["file"] ?? form.Files.FirstOrDefault();
            if (file is null || file.Length == 0) return Problems.Validation("file_required", "file", "Upload a JPEG, PNG, or PDF file.");
            if (file.Length > MaxFileBytes) return Problems.Validation("file_too_large", "file", "Each file must be 5 MiB or smaller.");
            var contentType = (file.ContentType ?? "").ToLowerInvariant();
            if (contentType == "image/jpg") contentType = "image/jpeg";
            if (!AllowedTypes.Contains(contentType)) return Problems.Validation("file_type_invalid", "file", "Use JPEG, PNG, or PDF.");
            var pending = await db.Attachments.CountAsync(x => x.UploaderAccountId == account.Id && x.CaseId == null && x.ConsumedAt == null, ct);
            if (pending >= MaxFilesPerCase) return Problems.Validation("too_many_files", "file", "Stage at most 3 files, then submit the request.");
            var attachment = new Attachment
            {
                UploaderAccountId = account.Id,
                FileName = Path.GetFileName(file.FileName) is { Length: > 0 } name ? name[..Math.Min(name.Length, 200)] : "evidence",
                ContentType = contentType,
                SizeBytes = file.Length,
                StorageKey = Guid.NewGuid().ToString("N")
            };
            await using var stream = file.OpenReadStream();
            await store.SaveAsync(attachment.StorageKey, stream, ct);
            db.Attachments.Add(attachment);
            await db.SaveChangesAsync(ct);
            return Results.Created($"/api/v1/attachments/{attachment.Id}", new { attachment.Id, attachment.FileName, attachment.ContentType, attachment.SizeBytes, attachment.CreatedAt });
        }).RequireAuthorization().DisableAntiforgery();

        api.MapGet("/attachments/{id:guid}", async (Guid id, ClaimsPrincipal principal, HawassaDbContext db, EvidenceStore store, CancellationToken ct) =>
        {
            var scope = await principal.Scope(db, ct); if (scope.Account is null) return Problems.Forbidden("account_not_onboarded", "Account not found.");
            var file = await db.Attachments.AsNoTracking().SingleOrDefaultAsync(x => x.Id == id, ct); if (file is null) return Results.NotFound();
            if (scope.Account.Kind == AccountKind.Citizen)
            {
                if (file.UploaderAccountId != scope.Account.Id)
                {
                    if (file.CaseId is null) return Results.NotFound();
                    var owned = await db.Cases.AnyAsync(x => x.Id == file.CaseId && x.HouseholdId == scope.HouseholdId, ct);
                    if (!owned) return Results.NotFound();
                }
            }
            else
            {
                if (file.CaseId is Guid caseId)
                {
                    var item = await db.Cases.AsNoTracking().SingleOrDefaultAsync(x => x.Id == caseId, ct);
                    if (item is null || !await StaffAccess.CanViewCase(scope.Account, item, db, ct)) return Results.NotFound();
                }
                else if (file.UploaderAccountId != scope.Account.Id) return Results.NotFound();
            }
            var stream = store.Open(file.StorageKey); if (stream is null) return Results.NotFound();
            return Results.File(stream, file.ContentType, file.FileName);
        }).RequireAuthorization();

        api.MapPost("/property-claims", async (PropertyClaimRequest request, ClaimsPrincipal principal, HawassaDbContext db, CancellationToken ct) =>
        {
            var scope = await principal.Scope(db, ct);
            if (scope.Account is null || scope.Account.Kind != AccountKind.Citizen || scope.HouseholdId is null)
                return Problems.Forbidden("citizen_required", "A linked citizen household is required.");
            var label = request.Label?.Trim() ?? "";
            var address = request.Address?.Trim() ?? "";
            var note = request.Note?.Trim() ?? "";
            var customer = string.IsNullOrWhiteSpace(request.WaterCustomerNumber) ? null : request.WaterCustomerNumber.Trim();
            if (label.Length is < 2 or > 100) return Problems.Validation("invalid_label", "label", "Enter a short property label.");
            if (address.Length is < 8 or > 500) return Problems.Validation("invalid_address", "address", "Enter the property address.");
            if (!await db.Branches.AnyAsync(x => x.Id == request.BranchId && x.IsActive, ct))
                return Problems.Validation("invalid_branch", "branchId", "Choose an active Hawassa Water branch.");
            if (customer is { Length: > 80 }) return Problems.Validation("invalid_customer_number", "waterCustomerNumber", "Customer number is too long.");
            if (!string.IsNullOrEmpty(customer) &&
                await db.PropertyClaims.AnyAsync(x => x.Status == PropertyClaimStatus.Pending && x.BranchId == request.BranchId && x.WaterCustomerNumber == customer, ct))
                return Problems.Conflict("claim_pending", "A pending claim already exists for that customer number.");
            var branch = await db.Branches.AsNoTracking().SingleAsync(x => x.Id == request.BranchId, ct);
            var claim = new PropertyClaim
            {
                Reference = $"CLM-{branch.Code}-{DateTime.UtcNow:yyMMdd}-{Random.Shared.Next(0x1000, 0xFFFF):X4}",
                HouseholdId = scope.HouseholdId.Value,
                RequestedByAccountId = scope.Account.Id,
                BranchId = request.BranchId,
                Label = label,
                Address = address,
                WaterCustomerNumber = customer,
                Note = note.Length > 2000 ? note[..2000] : note
            };
            db.PropertyClaims.Add(claim);
            db.AuditEvents.Add(new AuditEvent { ActorAccountId = scope.Account.Id, EventType = "property_claim_submitted", ResourceType = "property_claim", ResourceId = claim.Reference, MetadataJson = JsonSerializer.Serialize(new { claim.BranchId, claim.WaterCustomerNumber }) });
            await db.SaveChangesAsync(ct);
            return Results.Created($"/api/v1/property-claims/{claim.Id}", ClaimDto(claim, branch.Code, branch.Name));
        }).RequireAuthorization();

        api.MapGet("/property-claims", async (ClaimsPrincipal principal, HawassaDbContext db, CancellationToken ct) =>
        {
            var scope = await principal.Scope(db, ct);
            if (scope.Account is null || scope.Account.Kind != AccountKind.Citizen || scope.HouseholdId is null)
                return Problems.Forbidden("citizen_required", "Citizen account required.");
            var rows = await (from claim in db.PropertyClaims.AsNoTracking()
                              join branch in db.Branches on claim.BranchId equals branch.Id
                              where claim.HouseholdId == scope.HouseholdId
                              orderby claim.CreatedAt descending
                              select new { claim, branch.Code, branch.Name }).ToListAsync(ct);
            return Results.Ok(rows.Select(x => ClaimDto(x.claim, x.Code, x.Name)));
        }).RequireAuthorization();

        api.MapPost("/auth/telegram/challenges", async (TelegramChallengeRequest request, HawassaDbContext db, IConfiguration config, HttpClient http, IHostEnvironment environment, CancellationToken ct) =>
        {
            if (!PhoneNumbers.TryNormalizeEthiopia(request.PhoneNumber, out var phone))
                return Problems.Validation("invalid_phone", "phoneNumber", "Use an Ethiopian mobile number such as +251 9…");
            var token = config["Telegram:Token"]?.Trim();
            var returnDev = config.GetValue("Telegram:ReturnDevCode", false) || environment.IsEnvironment("IntegrationTesting");
            var fixedCode = config["Telegram:FixedCode"]?.Trim();
            if (string.IsNullOrWhiteSpace(token) && !returnDev && !environment.IsDevelopment())
                return Problems.Unavailable("telegram_not_configured", "Telegram delivery is not configured. Register with Clerk email instead.");
            var recent = await db.TelegramChallenges.Where(x => x.PhoneE164 == phone).OrderByDescending(x => x.CreatedAt).FirstOrDefaultAsync(ct);
            if (recent is { LastSentAt: not null } && recent.LastSentAt > DateTimeOffset.UtcNow.AddSeconds(-60) && recent.ConsumedAt is null)
                return Problems.Conflict("resend_cooldown", "Wait one minute before requesting another code.");
            var challengeId = Guid.NewGuid();
            var code = string.IsNullOrWhiteSpace(fixedCode) ? PhoneNumbers.NewCode() : fixedCode;
            var challenge = new TelegramChallenge
            {
                Id = challengeId,
                PhoneE164 = phone,
                CodeHash = PhoneNumbers.HashCode(challengeId, code),
                ExpiresAt = DateTimeOffset.UtcNow.AddMinutes(10),
                LastSentAt = DateTimeOffset.UtcNow
            };
            if (!string.IsNullOrWhiteSpace(token))
            {
                using var message = new HttpRequestMessage(HttpMethod.Post, "https://gatewayapi.telegram.org/sendVerificationMessage");
                message.Headers.Authorization = new System.Net.Http.Headers.AuthenticationHeaderValue("Bearer", token);
                message.Content = JsonContent.Create(new { phone_number = phone, code, ttl = 600, code_length = 6 });
                using var response = await http.SendAsync(message, ct);
                if (!response.IsSuccessStatusCode)
                    return Problems.Unavailable("telegram_delivery_failed", "Telegram could not deliver a code. Use Clerk email instead.");
            }
            db.TelegramChallenges.Add(challenge);
            await db.SaveChangesAsync(ct);
            return Results.Json(new { challenge.Id, challenge.ExpiresAt, delivery = string.IsNullOrWhiteSpace(token) ? "local" : "telegram", devCode = returnDev ? code : null });
        }).AllowAnonymous();

        api.MapPost("/auth/telegram/challenges/{id:guid}/verify", async (Guid id, TelegramVerifyRequest request, ClaimsPrincipal principal, HawassaDbContext db, CancellationToken ct) =>
        {
            var challenge = await db.TelegramChallenges.SingleOrDefaultAsync(x => x.Id == id, ct);
            if (challenge is null) return Results.NotFound();
            if (challenge.ConsumedAt is not null) return Problems.Conflict("code_consumed", "This code was already used.");
            if (challenge.ExpiresAt < DateTimeOffset.UtcNow) return Problems.Conflict("code_expired", "This code has expired. Request a new one.");
            if (challenge.Attempts >= 5) return Problems.Conflict("too_many_attempts", "Too many attempts. Request a new code.");
            challenge.Attempts++;
            var code = request.Code?.Trim() ?? "";
            if (code.Length != 6 || PhoneNumbers.HashCode(challenge.Id, code) != challenge.CodeHash)
            {
                await db.SaveChangesAsync(ct);
                return Problems.Validation("invalid_code", "code", "That code is not correct.");
            }
            challenge.ConsumedAt = DateTimeOffset.UtcNow;
            var account = await principal.Account(db, ct);
            if (account is not null)
            {
                if (await db.Accounts.AnyAsync(x => x.PhoneE164 == challenge.PhoneE164 && x.Id != account.Id, ct))
                    return Problems.Conflict("phone_in_use", "That phone number is already linked to another account.");
                account.PhoneE164 = challenge.PhoneE164;
            }
            await db.SaveChangesAsync(ct);
            return Results.Ok(new { verified = true, phoneNumber = challenge.PhoneE164, boundToAccount = account is not null, next = account is null ? "continue_clerk_email" : "phone_bound" });
        }).AllowAnonymous();
    }

    public static async Task<IResult?> BindAttachments(HawassaDbContext db, Account account, ServiceCase item, Guid[]? attachmentIds, CancellationToken ct)
    {
        if (attachmentIds is not { Length: > 0 }) return null;
        if (attachmentIds.Length > MaxFilesPerCase) return Problems.Validation("too_many_files", "attachmentIds", "Attach at most 3 files.");
        var files = await db.Attachments.Where(x => attachmentIds.Contains(x.Id)).ToListAsync(ct);
        if (files.Count != attachmentIds.Distinct().Count()) return Problems.Validation("invalid_attachment", "attachmentIds", "One or more files are not available.");
        if (files.Any(x => x.UploaderAccountId != account.Id || x.ConsumedAt is not null || x.CaseId is not null))
            return Problems.Validation("invalid_attachment", "attachmentIds", "Files must be staged by you and unused.");
        var now = DateTimeOffset.UtcNow;
        foreach (var file in files)
        {
            file.CaseId = item.Id;
            file.ConsumedAt = now;
        }
        return null;
    }

    public static object ClaimDto(PropertyClaim claim, string branchCode, string branchName) => new
    {
        claim.Id,
        claim.Reference,
        claim.HouseholdId,
        claim.BranchId,
        branchCode,
        branchName,
        claim.Label,
        claim.Address,
        claim.WaterCustomerNumber,
        claim.Note,
        claim.Status,
        claim.ReviewerId,
        claim.DecisionNote,
        claim.CreatedAt,
        claim.DecidedAt,
        claim.ResultingPropertyId
    };
}

internal record PropertyClaimRequest(string Label, string Address, Guid BranchId, string? WaterCustomerNumber, string? Note);
internal record PropertyClaimDecisionRequest(string Action, string? Note);
internal record TelegramChallengeRequest(string PhoneNumber);
internal record TelegramVerifyRequest(string Code);
internal record CategoryUpdateRequest(string? NameEn, string? NameAm, string? NameSid, string? DescriptionEn, string? DescriptionAm, string? DescriptionSid, string? Icon, string? Domain, string? DefaultTaskKind, bool? IsActive, int? SortOrder);
internal record CategoryCreateRequest(string Code, CaseKind Kind, string Domain, string Icon, string NameEn, string NameAm, string NameSid, string DescriptionEn, string DescriptionAm, string DescriptionSid, string? DefaultTaskKind, bool IsActive = true, int SortOrder = 200);
