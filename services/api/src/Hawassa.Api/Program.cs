using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using System.Text.Json.Serialization;
using Hawassa.Api;
using Hawassa.Domain;
using Hawassa.Infrastructure;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.HttpOverrides;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;

var builder = WebApplication.CreateBuilder(args);
var hosted = !builder.Environment.IsDevelopment() && !builder.Environment.IsEnvironment("IntegrationTesting");
var connectionString = builder.Configuration.GetConnectionString("Hawassa");
if (string.IsNullOrWhiteSpace(connectionString))
{
    if (hosted) throw new InvalidOperationException("ConnectionStrings:Hawassa is required outside Development.");
    connectionString = "Server=localhost,1433;Database=HawassaWater;User Id=sa;Password=Replace_me_123!;TrustServerCertificate=True";
}
var clerkIssuer = builder.Configuration["Clerk:Issuer"]?.TrimEnd('/');
if (hosted && string.IsNullOrWhiteSpace(clerkIssuer)) throw new InvalidOperationException("Clerk:Issuer is required outside Development.");
var corsOrigins = builder.Configuration["Cors:AllowedOrigins"];
if (string.IsNullOrWhiteSpace(corsOrigins))
{
    if (hosted) throw new InvalidOperationException("Cors:AllowedOrigins is required outside Development.");
    corsOrigins = "http://localhost:5173,http://localhost:5174";
}
var origins = corsOrigins.Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries);
var azureIngressHandlesHttps = builder.Configuration.GetValue("Azure:IngressHandlesHttps", hosted);
var authorizedParties = (builder.Configuration["Clerk:AuthorizedParties"] ?? "")
    .Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries);

builder.Services.AddDbContext<HawassaDbContext>(options => options.UseSqlServer(connectionString, sql => sql.EnableRetryOnFailure()));
builder.Services.ConfigureHttpJsonOptions(options =>
{
    options.SerializerOptions.PropertyNamingPolicy = JsonNamingPolicy.CamelCase;
    options.SerializerOptions.Converters.Add(new JsonStringEnumConverter(JsonNamingPolicy.SnakeCaseLower));
});
builder.Services.Configure<ForwardedHeadersOptions>(options =>
{
    options.ForwardedHeaders = ForwardedHeaders.XForwardedFor | ForwardedHeaders.XForwardedProto;
    options.KnownIPNetworks.Clear();
    options.KnownProxies.Clear();
});
builder.Services.AddOpenApi();
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme).AddJwtBearer(options =>
{
    options.Authority = string.IsNullOrWhiteSpace(clerkIssuer) ? null : clerkIssuer;
    options.RequireHttpsMetadata = hosted;
    options.TokenValidationParameters = new TokenValidationParameters
    {
        ValidateIssuer = !string.IsNullOrWhiteSpace(clerkIssuer),
        ValidIssuer = clerkIssuer,
        ValidateAudience = false,
        ValidateLifetime = true,
        ValidateIssuerSigningKey = true,
        NameClaimType = ClaimTypes.NameIdentifier
    };
    options.Events = new JwtBearerEvents
    {
        OnTokenValidated = context =>
        {
            if (authorizedParties.Length == 0) return Task.CompletedTask;
            var azp = context.Principal?.FindFirstValue("azp");
            if (!string.IsNullOrWhiteSpace(azp) && !authorizedParties.Contains(azp, StringComparer.OrdinalIgnoreCase))
                context.Fail("The token authorized party is not allowed.");
            return Task.CompletedTask;
        },
        OnAuthenticationFailed = context =>
        {
            if (builder.Environment.IsDevelopment())
            {
                var logger = context.HttpContext.RequestServices.GetRequiredService<ILoggerFactory>().CreateLogger("Hawassa.Auth");
                logger.LogWarning("JWT authentication failed ({ExceptionType}): {Message}", context.Exception.GetType().Name, context.Exception.Message);
            }
            return Task.CompletedTask;
        }
    };
});
builder.Services.AddAuthorization();
builder.Services.AddCors(options => options.AddDefaultPolicy(policy => policy.WithOrigins(origins).AllowAnyHeader().AllowAnyMethod()));

var app = builder.Build();
using (var migrateScope = app.Services.CreateScope())
{
    migrateScope.ServiceProvider.GetRequiredService<HawassaDbContext>().Database.Migrate();
}
app.UseForwardedHeaders();
app.UseExceptionHandler(exception => exception.Run(async context =>
{
    var error = context.Features.Get<Microsoft.AspNetCore.Diagnostics.IExceptionHandlerFeature>()?.Error;
    var logger = context.RequestServices.GetRequiredService<ILoggerFactory>().CreateLogger("Hawassa.Errors");
    var (status, code) = error switch
    {
        DomainRuleException domain => (StatusCodes.Status422UnprocessableEntity, domain.Code),
        DbUpdateConcurrencyException => (StatusCodes.Status409Conflict, "concurrency_conflict"),
        _ => (StatusCodes.Status500InternalServerError, "unexpected_error")
    };
    if (status == StatusCodes.Status500InternalServerError) logger.LogError(error, "Unexpected error {TraceId}", context.TraceIdentifier);
    var title = status == StatusCodes.Status500InternalServerError ? "Unexpected error" : error?.Message ?? "Unexpected error";
    context.Response.StatusCode = status; context.Response.ContentType = "application/problem+json";
    await context.Response.WriteAsJsonAsync(new { type = $"https://hawassawater.example/problems/{code}", title, status, code, traceId = context.TraceIdentifier });
}));
if (!azureIngressHandlesHttps) app.UseHttpsRedirection();
app.UseCors(); app.UseAuthentication(); app.UseAuthorization();
if (app.Environment.IsDevelopment()) app.MapOpenApi();
app.MapGet("/healthz", () => Results.Ok(new { status = "healthy", time = DateTimeOffset.UtcNow })).AllowAnonymous();

var api = app.MapGroup("/api/v1");
api.MapGet("/catalog/categories", () => Results.Ok(Catalog.All)).AllowAnonymous();

api.MapGet("/me", async (ClaimsPrincipal principal, HawassaDbContext db, CancellationToken ct) =>
{
    var account = await principal.Account(db, ct); if (account is null) return Problems.Forbidden("account_not_onboarded", "This Clerk identity is not linked to a local account.");
    string? branchName = null; string? branchCode = null;
    if (account.BranchId is Guid branchId)
    {
        var branch = await db.Branches.AsNoTracking().SingleOrDefaultAsync(x => x.Id == branchId, ct);
        branchName = branch?.Name; branchCode = branch?.Code;
    }
    return Results.Ok(new { account.Id, account.DisplayName, kind = account.Kind, account.PreferredLocale, account.BranchId, account.RoleCode, branchName, branchCode });
}).RequireAuthorization();

api.MapPatch("/me/preferences", async (PreferencesRequest request, ClaimsPrincipal principal, HawassaDbContext db, CancellationToken ct) =>
{
    if (request.Locale is not ("en" or "am" or "sid")) return Problems.Validation("invalid_locale", "locale", "Use en, am, or sid.");
    var account = await principal.Account(db, ct); if (account is null) return Problems.Forbidden("account_not_onboarded", "Account not found.");
    account.PreferredLocale = request.Locale; await db.SaveChangesAsync(ct); return Results.Ok(new { account.PreferredLocale });
}).RequireAuthorization();

api.MapPost("/households", async (HouseholdRequest request, ClaimsPrincipal principal, HawassaDbContext db, CancellationToken ct) =>
{
    var subject = principal.FindFirstValue("sub") ?? principal.FindFirstValue(ClaimTypes.NameIdentifier); if (string.IsNullOrWhiteSpace(subject)) return Problems.Forbidden("identity_missing", "Authenticated subject is missing.");
    var displayName = request.DisplayName?.Trim() ?? "";
    if (displayName.Length < 2 || displayName.Length > 160) return Problems.Validation("invalid_display_name", "displayName", "Display name must be between 2 and 160 characters.");
    if (request.Locale is not ("en" or "am" or "sid")) return Problems.Validation("invalid_locale", "locale", "Use en, am, or sid.");
    if (await db.Accounts.AnyAsync(x => x.ClerkSubject == subject, ct)) return Problems.Conflict("account_exists", "This identity is already onboarded.");
    var account = new Account { ClerkSubject = subject, DisplayName = displayName, Kind = AccountKind.Citizen, PreferredLocale = request.Locale };
    var household = new Household { CitizenAccountId = account.Id };
    db.AddRange(account, household);
    try { await db.SaveChangesAsync(ct); }
    catch (DbUpdateException)
    {
        if (await db.Accounts.AnyAsync(x => x.ClerkSubject == subject, ct)) return Problems.Conflict("account_exists", "This identity is already onboarded.");
        throw;
    }
    return Results.Created("/api/v1/me", new { householdId = household.Id, accountId = account.Id });
}).RequireAuthorization();

api.MapGet("/properties", async (ClaimsPrincipal principal, HawassaDbContext db, CancellationToken ct) =>
{
    var scope = await principal.Scope(db, ct); if (scope.Account is null) return Problems.Forbidden("account_not_onboarded", "Account not found.");
    IQueryable<Property> query = db.Properties.AsNoTracking();
    if (scope.Account.Kind == AccountKind.Citizen) query = query.Where(x => x.HouseholdId == scope.HouseholdId);
    else if (StaffRoles.Is(scope.Account, StaffRoles.SystemAdmin, StaffRoles.Surveyor, StaffRoles.Plumber))
        return Problems.Forbidden("role_forbidden", "Property directory is limited to customer service and branch operations roles.");
    else query = query.Where(x => x.BranchId == scope.Account.BranchId);
    return Results.Ok(await query.OrderBy(x => x.Label).ToListAsync(ct));
}).RequireAuthorization();

api.MapPost("/cases", async (CreateCaseRequest request, HttpRequest http, ClaimsPrincipal principal, HawassaDbContext db, CancellationToken ct) =>
{
    var scope = await principal.Scope(db, ct); if (scope.Account is null || scope.Account.Kind != AccountKind.Citizen || scope.HouseholdId is null) return Problems.Forbidden("citizen_required", "A linked citizen household is required.");
    if (!http.Headers.TryGetValue("Idempotency-Key", out var keyValues) || string.IsNullOrWhiteSpace(keyValues)) return Problems.Validation("idempotency_key_required", "Idempotency-Key", "A stable submission key is required.");
    var key = keyValues.ToString(); if (key.Length > 100) return Problems.Validation("idempotency_key_invalid", "Idempotency-Key", "Maximum length is 100 characters.");
    var payload = JsonSerializer.Serialize(request); var hash = Convert.ToHexString(SHA256.HashData(Encoding.UTF8.GetBytes(payload)));
    var prior = await db.IdempotencyRecords.FirstOrDefaultAsync(x => x.AccountId == scope.Account.Id && x.Key == key, ct);
    if (prior is not null)
    {
        if (prior.RequestHash != hash) return Problems.Conflict("idempotency_payload_mismatch", "The key was already used for a different payload.");
        var priorCase = await db.Cases.AsNoTracking().SingleAsync(x => x.Id == prior.CaseId, ct); return Results.Ok(CaseDto.From(priorCase));
    }
    var property = await db.Properties.SingleOrDefaultAsync(x => x.Id == request.PropertyId && x.HouseholdId == scope.HouseholdId, ct); if (property is null) return Problems.Forbidden("property_not_owned", "Property is not linked to this household.");
    var category = Catalog.All.SingleOrDefault(x => x.Code == request.CategoryCode); if (category is null || category.Kind != request.Kind) return Problems.Validation("invalid_category", "categoryCode", "Category does not match case kind.");
    if (request.Description.Trim().Length < 12) return Problems.Validation("description_too_short", "description", "Provide at least 12 characters.");
    ServiceCase? related = null;
    if (!string.IsNullOrWhiteSpace(request.RelatedRequestReference))
    {
        related = await db.Cases.SingleOrDefaultAsync(x => x.Reference == request.RelatedRequestReference && x.HouseholdId == scope.HouseholdId && x.PropertyId == property.Id && x.Kind == CaseKind.ServiceRequest, ct);
        if (related is null) return Problems.Validation("invalid_related_request", "relatedRequestReference", "Related request must belong to the same household and property.");
    }
    var item = new ServiceCase { Reference = References.New(request.Kind, property.BranchId == DemoIds.DatoOdahe ? "DO" : "BR"), Kind = request.Kind, CategoryCode = request.CategoryCode, HouseholdId = scope.HouseholdId.Value, PropertyId = property.Id, BranchId = property.BranchId, LocationSnapshot = property.Address, Description = request.Description.Trim(), DetailsJson = request.Details.ValueKind is JsonValueKind.Undefined or JsonValueKind.Null ? "{}" : request.Details.GetRawText(), RelatedRequestId = related?.Id };
    item.Activities.Add(new CaseActivity { CaseId = item.Id, ActorAccountId = scope.Account.Id, Type = "status", Status = CaseStatus.Submitted, Note = "Application received.", Visibility = Visibility.Citizen });
    db.Cases.Add(item); db.IdempotencyRecords.Add(new IdempotencyRecord { AccountId = scope.Account.Id, Key = key, RequestHash = hash, CaseId = item.Id });
    db.Notifications.Add(new Notification { RecipientAccountId = scope.Account.Id, CaseId = item.Id, EventType = "case_submitted", Title = "Submission received", Body = $"{item.Reference} was submitted successfully." });
    try { await db.SaveChangesAsync(ct); }
    catch (DbUpdateException)
    {
        db.ChangeTracker.Clear();
        var committed = await db.IdempotencyRecords.AsNoTracking().FirstOrDefaultAsync(x => x.AccountId == scope.Account.Id && x.Key == key, ct);
        if (committed is null) throw;
        if (committed.RequestHash != hash) return Problems.Conflict("idempotency_payload_mismatch", "The key was already used for a different payload.");
        var priorCase = await db.Cases.AsNoTracking().SingleAsync(x => x.Id == committed.CaseId, ct); return Results.Ok(CaseDto.From(priorCase));
    }
    return Results.Created($"/api/v1/cases/{item.Reference}", CaseDto.From(item));
}).RequireAuthorization();

api.MapGet("/cases", async (int? page, int? pageSize, ClaimsPrincipal principal, HawassaDbContext db, CancellationToken ct) =>
{
    var scope = await principal.Scope(db, ct); if (scope.Account is null) return Problems.Forbidden("account_not_onboarded", "Account not found.");
    var size = Math.Clamp(pageSize ?? 20, 1, 100); var current = Math.Max(page ?? 1, 1); IQueryable<ServiceCase> query = db.Cases.AsNoTracking();
    query = scope.Account.Kind == AccountKind.Citizen
        ? query.Where(x => x.HouseholdId == scope.HouseholdId)
        : StaffAccess.VisibleCases(scope.Account, db);
    var count = await query.CountAsync(ct); var entities = await query.OrderByDescending(x => x.SubmittedAt).ThenBy(x => x.Id).Skip((current - 1) * size).Take(size).ToListAsync(ct); var items = entities.Select(item => CaseDto.From(item)).ToList();
    return Results.Ok(new { items, page = current, pageSize = size, total = count });
}).RequireAuthorization();

api.MapGet("/cases/{reference}", async (string reference, ClaimsPrincipal principal, HawassaDbContext db, CancellationToken ct) =>
{
    var scope = await principal.Scope(db, ct); if (scope.Account is null) return Problems.Forbidden("account_not_onboarded", "Account not found.");
    var item = await db.Cases.AsNoTracking().Include(x => x.Activities).SingleOrDefaultAsync(x => x.Reference == reference, ct); if (item is null) return Results.NotFound();
    if (scope.Account.Kind == AccountKind.Citizen && item.HouseholdId != scope.HouseholdId) return Results.NotFound();
    if (scope.Account.Kind == AccountKind.Staff && !await StaffAccess.CanViewCase(scope.Account, item, db, ct)) return Results.NotFound();
    return Results.Ok(CaseDetailDto.From(item, scope.Account.Kind == AccountKind.Staff));
}).RequireAuthorization();

api.MapGet("/escalations", async (ClaimsPrincipal principal, HawassaDbContext db, CancellationToken ct) =>
{
    var scope = await principal.Scope(db, ct); if (scope.Account is null || scope.Account.Kind != AccountKind.Citizen || scope.HouseholdId is null) return Problems.Forbidden("citizen_required", "Citizen account required.");
    var query = from escalation in db.Escalations.AsNoTracking()
                join item in db.Cases on escalation.CaseId equals item.Id
                where item.HouseholdId == scope.HouseholdId
                orderby escalation.CreatedAt descending
                select new { escalation.Id, item.Reference, escalation.Reason, escalation.Status, escalation.CreatedAt, escalation.ReviewerId, escalation.Response, escalation.ResolvedAt };
    return Results.Ok(await query.ToListAsync(ct));
}).RequireAuthorization();

api.MapPost("/cases/{reference}/follow-ups", async (string reference, FollowUpRequest request, ClaimsPrincipal principal, HawassaDbContext db, CancellationToken ct) =>
{
    var scope = await principal.Scope(db, ct); if (scope.Account is null || scope.Account.Kind != AccountKind.Citizen || scope.HouseholdId is null) return Problems.Forbidden("citizen_required", "Citizen account required.");
    var item = await db.Cases.Include(x => x.Activities).SingleOrDefaultAsync(x => x.Reference == reference && x.HouseholdId == scope.HouseholdId, ct); if (item is null) return Results.NotFound();
    if (item.Status is CaseStatus.Closed or CaseStatus.Rejected) return Problems.Conflict("case_not_eligible", "Closed or rejected cases cannot receive a follow-up.");
    var reason = request.Reason?.Trim() ?? "";
    var message = request.Message?.Trim() ?? "";
    if (reason.Length < 3) return Problems.Validation("reason_required", "reason", "Provide a short follow-up reason.");
    if (message.Length < 10) return Problems.Validation("message_required", "message", "Enter a message of at least 10 characters.");
    var note = $"{reason}: {message}";
    item.Activities.Add(new CaseActivity { CaseId = item.Id, ActorAccountId = scope.Account.Id, Type = "follow_up", Status = item.Status, Note = note, Visibility = Visibility.Citizen });
    db.Notifications.Add(new Notification { RecipientAccountId = scope.Account.Id, CaseId = item.Id, EventType = "follow_up_sent", Title = "Follow-up sent", Body = $"{item.Reference} follow-up was added to the request." });
    var staffIds = await db.Accounts.Where(x => x.Kind == AccountKind.Staff && x.IsActive && x.BranchId == item.BranchId).Select(x => x.Id).ToListAsync(ct);
    foreach (var staffId in staffIds)
        db.Notifications.Add(new Notification { RecipientAccountId = staffId, CaseId = item.Id, EventType = "follow_up_received", Title = "Citizen follow-up received", Body = $"{item.Reference}: {reason}" });
    await db.SaveChangesAsync(ct);
    return Results.Ok(CaseDetailDto.From(item, false));
}).RequireAuthorization();

api.MapPost("/cases/{reference}/escalations", async (string reference, EscalationRequest request, ClaimsPrincipal principal, HawassaDbContext db, CancellationToken ct) =>
{
    var scope = await principal.Scope(db, ct); if (scope.Account is null || scope.Account.Kind != AccountKind.Citizen || scope.HouseholdId is null) return Problems.Forbidden("citizen_required", "Citizen account required.");
    var item = await db.Cases.Include(x => x.Activities).SingleOrDefaultAsync(x => x.Reference == reference && x.HouseholdId == scope.HouseholdId, ct); if (item is null) return Results.NotFound();
    if (item.Status is CaseStatus.Closed or CaseStatus.Rejected) return Problems.Conflict("case_not_eligible", "Closed or rejected cases cannot be escalated.");
    if (await db.Escalations.AnyAsync(x => x.CaseId == item.Id && x.Status != EscalationStatus.Resolved, ct)) return Problems.Conflict("open_escalation_exists", "This case already has an open escalation.");
    var reason = request.Reason?.Trim() ?? "";
    if (reason.Length < 12) return Problems.Validation("reason_required", "reason", "Explain why this request needs branch review.");
    var escalation = new Escalation { CaseId = item.Id, InitiatedById = scope.Account.Id, Reason = reason };
    db.Escalations.Add(escalation);
    item.Activities.Add(new CaseActivity { CaseId = item.Id, ActorAccountId = scope.Account.Id, Type = "escalation", Status = item.Status, Note = reason, Visibility = Visibility.Citizen });
    db.Notifications.Add(new Notification { RecipientAccountId = scope.Account.Id, CaseId = item.Id, EventType = "escalation_requested", Title = "Escalation requested", Body = $"{item.Reference} was sent for branch review." });
    var staffIds = await db.Accounts.Where(x => x.Kind == AccountKind.Staff && x.IsActive && x.BranchId == item.BranchId).Select(x => x.Id).ToListAsync(ct);
    foreach (var staffId in staffIds)
        db.Notifications.Add(new Notification { RecipientAccountId = staffId, CaseId = item.Id, EventType = "escalation_received", Title = "Escalation received", Body = $"{item.Reference} needs branch review." });
    await db.SaveChangesAsync(ct);
    return Results.Created($"/api/v1/escalations", new { escalation.Id, item.Reference, escalation.Reason, escalation.Status, escalation.CreatedAt });
}).RequireAuthorization();

api.MapPost("/cases/{reference}/information-responses", async (string reference, InformationResponseRequest request, ClaimsPrincipal principal, HawassaDbContext db, CancellationToken ct) =>
{
    var scope = await principal.Scope(db, ct); if (scope.Account is null || scope.Account.Kind != AccountKind.Citizen) return Problems.Forbidden("citizen_required", "Citizen account required.");
    var item = await db.Cases.Include(x => x.Activities).SingleOrDefaultAsync(x => x.Reference == reference && x.HouseholdId == scope.HouseholdId, ct); if (item is null) return Results.NotFound();
    if (item.Status != CaseStatus.AwaitingInformation) return Problems.Conflict("no_open_information_request", "This case has no open information request.");
    item.Transition(CaseStatus.UnderReview, scope.Account.Id, request.Response, Visibility.Citizen, DateTimeOffset.UtcNow);
    db.Notifications.Add(new Notification { RecipientAccountId = scope.Account.Id, CaseId = item.Id, EventType = "information_sent", Title = "Information sent", Body = $"{item.Reference} additional information was received." });
    var staffIds = await db.Accounts.Where(x => x.Kind == AccountKind.Staff && x.IsActive && x.BranchId == item.BranchId).Select(x => x.Id).ToListAsync(ct);
    foreach (var staffId in staffIds)
        db.Notifications.Add(new Notification { RecipientAccountId = staffId, CaseId = item.Id, EventType = "information_received", Title = "Citizen information received", Body = $"{item.Reference} has a new information response." });
    await db.SaveChangesAsync(ct); return Results.Ok(CaseDetailDto.From(item, false));
}).RequireAuthorization();

api.MapGet("/notifications", async (ClaimsPrincipal principal, HawassaDbContext db, CancellationToken ct) =>
{
    var account = await principal.Account(db, ct); if (account is null) return Problems.Forbidden("account_not_onboarded", "Account not found.");
    return Results.Ok(await db.Notifications.AsNoTracking().Where(x => x.RecipientAccountId == account.Id).OrderByDescending(x => x.CreatedAt).Take(100).ToListAsync(ct));
}).RequireAuthorization();

api.MapPatch("/notifications/{id:guid}", async (Guid id, ClaimsPrincipal principal, HawassaDbContext db, CancellationToken ct) =>
{
    var account = await principal.Account(db, ct); if (account is null) return Problems.Forbidden("account_not_onboarded", "Account not found.");
    var note = await db.Notifications.SingleOrDefaultAsync(x => x.Id == id && x.RecipientAccountId == account.Id, ct); if (note is null) return Results.NotFound();
    note.ReadAt ??= DateTimeOffset.UtcNow; await db.SaveChangesAsync(ct); return Results.NoContent();
}).RequireAuthorization();

var staff = api.MapGroup("/staff").RequireAuthorization();
StaffEndpoints.Map(staff);

api.MapPost("/auth/telegram/challenges", () => Problems.Unavailable("telegram_not_configured", "Telegram Gateway proof requires server credentials and an approved returning sign-in design.")).AllowAnonymous();
api.MapPost("/auth/telegram/challenges/{id:guid}/verify", (Guid id) => Problems.Unavailable("telegram_not_configured", "Telegram verification is unavailable until provider configuration is complete.")).AllowAnonymous();

app.Run();

record PreferencesRequest(string Locale);
record HouseholdRequest(string DisplayName, string Locale = "en");
record CreateCaseRequest(CaseKind Kind, string CategoryCode, Guid PropertyId, string Description, JsonElement Details, string? RelatedRequestReference);
record FollowUpRequest(string Reason, string Message);
record EscalationRequest(string Reason);
record InformationResponseRequest(string Response);
record StaffActionRequest(string Action, int ExpectedVersion, string Note, bool Internal = false, Guid? AssignedStaffId = null);
record WalkInRequest(CaseKind Kind, string CategoryCode, Guid PropertyId, string Description, JsonElement Details = default);
record EscalationReviewRequest(string Action, string? Response);
record CaseDto(Guid Id, string Reference, CaseKind Kind, string CategoryCode, Guid PropertyId, Guid BranchId, CaseStatus Status, DateTimeOffset SubmittedAt, DateTimeOffset? AcceptedAt, DateTimeOffset? ResolvedAt, int Version, Guid? AssignedStaffId = null, string? AssignedStaffName = null, string LocationSnapshot = "")
{
    public static CaseDto From(ServiceCase item, string? assignedStaffName = null) =>
        new(item.Id, item.Reference, item.Kind, item.CategoryCode, item.PropertyId, item.BranchId, item.Status, item.SubmittedAt, item.AcceptedAt, item.ResolvedAt, item.Version, item.AssignedStaffId, assignedStaffName, item.LocationSnapshot);
}
record CaseDetailDto(CaseDto Case, string Description, IReadOnlyList<object> Timeline)
{
    public static CaseDetailDto From(ServiceCase item, bool staff) => new(CaseDto.From(item), item.Description, item.Activities.Where(x => staff || x.Visibility == Visibility.Citizen).OrderBy(x => x.CreatedAt).Select(x => (object)new { x.Id, x.Type, x.Status, x.Note, x.Visibility, x.CreatedAt }).ToList());
}
record CategoryDto(string Code, CaseKind Kind, string NameKey, bool Active = true);

static class Catalog
{
    public static readonly CategoryDto[] All =
    [
        new("new_connection", CaseKind.ServiceRequest, "category.new_connection"), new("meter_inspection", CaseKind.ServiceRequest, "category.meter_inspection"),
        new("meter_replacement", CaseKind.ServiceRequest, "category.meter_replacement"), new("reconnection", CaseKind.ServiceRequest, "category.reconnection"),
        new("service_delay", CaseKind.Complaint, "category.service_delay"), new("unusual_meter_reading", CaseKind.Complaint, "category.unusual_meter_reading"),
        new("payment_discrepancy", CaseKind.Complaint, "category.payment_discrepancy"), new("other_complaint", CaseKind.Complaint, "category.other_complaint")
    ];
}
static class References
{
    public static string New(CaseKind kind, string branch) => kind == CaseKind.Complaint ? $"CMP-{branch}-{DateTime.UtcNow:yyMMdd}-{RandomNumberGenerator.GetHexString(4)}" : $"HWS-{DateTime.UtcNow:yyyy}-{RandomNumberGenerator.GetHexString(6)}";
}
static class PrincipalExtensions
{
    public static async Task<Account?> Account(this ClaimsPrincipal principal, HawassaDbContext db, CancellationToken ct)
    {
        var subject = principal.FindFirstValue("sub") ?? principal.FindFirstValue(ClaimTypes.NameIdentifier); return string.IsNullOrWhiteSpace(subject) ? null : await db.Accounts.SingleOrDefaultAsync(x => x.ClerkSubject == subject && x.IsActive, ct);
    }
    public static async Task<(Account? Account, Guid? HouseholdId)> Scope(this ClaimsPrincipal principal, HawassaDbContext db, CancellationToken ct)
    {
        var account = await principal.Account(db, ct); if (account is null) return (null, null); var household = account.Kind == AccountKind.Citizen ? await db.Households.Where(x => x.CitizenAccountId == account.Id).Select(x => (Guid?)x.Id).SingleOrDefaultAsync(ct) : null; return (account, household);
    }
    public static async Task<Account?> Staff(this ClaimsPrincipal principal, HawassaDbContext db, CancellationToken ct)
    {
        var account = await principal.Account(db, ct);
        if (account is not { Kind: AccountKind.Staff, RoleCode: not null }) return null;
        if (StaffRoles.Is(account, StaffRoles.SystemAdmin)) return account;
        return account.BranchId is not null ? account : null;
    }
}
static class Problems
{
    public static IResult Forbidden(string code, string detail) => Results.Json(new { type = $"https://hawassawater.example/problems/{code}", title = "Forbidden", status = 403, code, detail }, statusCode: 403, contentType: "application/problem+json");
    public static IResult Conflict(string code, string detail) => Results.Json(new { type = $"https://hawassawater.example/problems/{code}", title = "Conflict", status = 409, code, detail }, statusCode: 409, contentType: "application/problem+json");
    public static IResult Validation(string code, string field, string detail) => Results.Json(new { type = $"https://hawassawater.example/problems/{code}", title = "Validation failed", status = 422, code, errors = new Dictionary<string, string[]> { [field] = [detail] } }, statusCode: 422, contentType: "application/problem+json");
    public static IResult Unavailable(string code, string detail) => Results.Json(new { type = $"https://hawassawater.example/problems/{code}", title = "Service unavailable", status = 503, code, detail }, statusCode: 503, contentType: "application/problem+json");
}

public partial class Program { }
