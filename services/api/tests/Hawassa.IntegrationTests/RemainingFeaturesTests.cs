using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text.Json;
using Hawassa.Domain;
using Hawassa.Infrastructure;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.AspNetCore.TestHost;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Xunit;

namespace Hawassa.IntegrationTests;

public sealed class RemainingFeaturesTests : IAsyncLifetime
{
    private readonly string _connectionString =
        Environment.GetEnvironmentVariable("HAWASSA_TEST_SQL")
        ?? "Server=localhost\\MSSQLSERVER01;Database=HawassaWaterRemainingTests;Trusted_Connection=True;TrustServerCertificate=True;";
    private WebApplicationFactory<Program>? _factory;
    private HttpClient? _client;
    private readonly Guid _accountId = Guid.Parse("21000000-0000-0000-0000-000000000021");
    private readonly Guid _staffId = Guid.Parse("21000000-0000-0000-0000-000000000022");
    private readonly Guid _adminId = Guid.Parse("21000000-0000-0000-0000-000000000023");
    private readonly Guid _householdId = Guid.Parse("31000000-0000-0000-0000-000000000021");
    private readonly Guid _propertyId = Guid.Parse("41000000-0000-0000-0000-000000000021");
    private const string Subject = "remaining_citizen";
    private const string StaffSubject = "remaining_staff";
    private const string AdminSubject = "remaining_admin";

    public async Task InitializeAsync()
    {
        var options = new DbContextOptionsBuilder<HawassaDbContext>().UseSqlServer(_connectionString).Options;
        await using (var db = new HawassaDbContext(options))
        {
            await db.Database.EnsureDeletedAsync();
            await db.Database.MigrateAsync();
            db.Accounts.Add(new Account { Id = _accountId, ClerkSubject = Subject, DisplayName = "Remaining Citizen", Kind = AccountKind.Citizen, PreferredLocale = "en" });
            db.Accounts.Add(new Account { Id = _staffId, ClerkSubject = StaffSubject, DisplayName = "Remaining CSH", Kind = AccountKind.Staff, PreferredLocale = "en", BranchId = DemoIds.DatoOdahe, RoleCode = StaffRoles.CustomerServiceHead });
            db.Accounts.Add(new Account { Id = _adminId, ClerkSubject = AdminSubject, DisplayName = "Remaining Admin", Kind = AccountKind.Staff, PreferredLocale = "en", RoleCode = StaffRoles.SystemAdmin });
            db.Households.Add(new Household { Id = _householdId, CitizenAccountId = _accountId });
            db.Properties.Add(new Property { Id = _propertyId, HouseholdId = _householdId, BranchId = DemoIds.DatoOdahe, Label = "Remaining home", Address = "Dato Odahe remaining" });
            await db.SaveChangesAsync();
        }

        _factory = new WebApplicationFactory<Program>().WithWebHostBuilder(builder =>
        {
            builder.UseSetting("ConnectionStrings:Hawassa", _connectionString);
            builder.UseSetting("Clerk:Issuer", "");
            builder.UseSetting("Retention:StagedUploadHours", "0");
            builder.UseSetting(WebHostDefaults.EnvironmentKey, "IntegrationTesting");
            builder.ConfigureTestServices(services =>
            {
                services.AddAuthentication(auth =>
                {
                    auth.DefaultAuthenticateScheme = "Test";
                    auth.DefaultChallengeScheme = "Test";
                }).AddScheme<AuthenticationSchemeOptions, TestAuthHandler>("Test", _ => { });
            });
        });
        _client = _factory.CreateClient();
        _client.DefaultRequestHeaders.Add("X-Test-Subject", Subject);
    }

    public async Task DisposeAsync()
    {
        _client?.Dispose();
        if (_factory is not null) await _factory.DisposeAsync();
    }

    [Fact]
    public async Task Catalog_includes_sewerage_and_citizen_can_submit()
    {
        using var catalog = await _client!.GetAsync("/api/v1/catalog/categories");
        Assert.Equal(HttpStatusCode.OK, catalog.StatusCode);
        var rows = await catalog.Content.ReadFromJsonAsync<JsonElement>();
        var codes = rows.EnumerateArray().Select(x => x.GetProperty("code").GetString()).ToHashSet();
        Assert.Contains("new_sewerage_connection", codes);
        Assert.Contains("sewerage_blockage", codes);
        Assert.Contains("sewerage_line_inspection", codes);

        using var created = await PostCase(new
        {
            kind = "service_request",
            categoryCode = "new_sewerage_connection",
            propertyId = _propertyId,
            description = "Please connect this household to the sewerage network.",
            details = new { },
            relatedRequestReference = (string?)null
        }, "remain-sewerage");
        Assert.Equal(HttpStatusCode.Created, created.StatusCode);
        var body = await created.Content.ReadFromJsonAsync<JsonElement>();
        Assert.Equal("new_sewerage_connection", body.GetProperty("categoryCode").GetString());
    }

    [Fact]
    public async Task Complaint_can_link_related_request_and_service_request_cannot()
    {
        using var service = await PostCase(NewPayload("Need a household water connection for related complaints."), "remain-related-src");
        var created = await service.Content.ReadFromJsonAsync<JsonElement>();
        var reference = created.GetProperty("reference").GetString();

        using var invalid = await PostCase(new
        {
            kind = "service_request",
            categoryCode = "meter_inspection",
            propertyId = _propertyId,
            description = "Trying to link a related request from a service case.",
            details = new { },
            relatedRequestReference = reference
        }, "remain-related-bad");
        Assert.Equal(HttpStatusCode.UnprocessableEntity, invalid.StatusCode);

        using var complaint = await PostCase(new
        {
            kind = "complaint",
            categoryCode = "service_delay",
            propertyId = _propertyId,
            description = "The linked water connection is taking too long to complete.",
            details = new { },
            relatedRequestReference = reference
        }, "remain-related-ok");
        Assert.Equal(HttpStatusCode.Created, complaint.StatusCode);
        var complaintBody = await complaint.Content.ReadFromJsonAsync<JsonElement>();
        using var detail = await _client!.GetAsync($"/api/v1/cases/{complaintBody.GetProperty("reference").GetString()}");
        var payload = await detail.Content.ReadFromJsonAsync<JsonElement>();
        Assert.Equal(reference, payload.GetProperty("relatedRequestReference").GetString());
    }

    [Fact]
    public async Task Telegram_challenge_returns_dev_code_and_binds_signed_in_account()
    {
        using var start = await _client!.PostAsJsonAsync("/api/v1/auth/telegram/challenges", new { phoneNumber = "+251 911 223301" });
        Assert.Equal(HttpStatusCode.OK, start.StatusCode);
        var issued = await start.Content.ReadFromJsonAsync<JsonElement>();
        var id = issued.GetProperty("id").GetGuid();
        var code = issued.GetProperty("devCode").GetString();
        Assert.Equal(6, code!.Length);

        using var verify = await _client.PostAsJsonAsync($"/api/v1/auth/telegram/challenges/{id}/verify", new { code });
        Assert.Equal(HttpStatusCode.OK, verify.StatusCode);
        var bound = await verify.Content.ReadFromJsonAsync<JsonElement>();
        Assert.True(bound.GetProperty("boundToAccount").GetBoolean());
        Assert.Equal("+251911223301", bound.GetProperty("phoneNumber").GetString());
    }

    [Fact]
    public async Task Property_claim_is_approved_into_a_linked_property()
    {
        using var submitted = await _client!.PostAsJsonAsync("/api/v1/property-claims", new
        {
            label = "Family annex",
            address = "Kebele 05, near Tabor school",
            branchId = DemoIds.DatoOdahe,
            waterCustomerNumber = "DO-CLAIM-21",
            note = "Title documents available at the branch."
        });
        Assert.Equal(HttpStatusCode.Created, submitted.StatusCode);
        var claim = await submitted.Content.ReadFromJsonAsync<JsonElement>();
        var claimId = claim.GetProperty("id").GetGuid();
        Assert.Equal("pending", claim.GetProperty("status").GetString());

        using var staff = StaffClient(StaffSubject);
        using var decided = await staff.PostAsJsonAsync($"/api/v1/staff/property-claims/{claimId}/decision", new
        {
            action = "approve",
            note = "Customer number matches branch records."
        });
        Assert.Equal(HttpStatusCode.OK, decided.StatusCode);
        var approved = await decided.Content.ReadFromJsonAsync<JsonElement>();
        Assert.Equal("approved", approved.GetProperty("status").GetString());
        Assert.False(approved.GetProperty("resultingPropertyId").ValueKind is JsonValueKind.Null or JsonValueKind.Undefined);

        using var properties = await _client.GetAsync("/api/v1/properties");
        var rows = await properties.Content.ReadFromJsonAsync<JsonElement>();
        Assert.Equal(2, rows.GetArrayLength());
    }

    [Fact]
    public async Task Evidence_upload_binds_to_case_and_admin_can_toggle_category()
    {
        using var form = new MultipartFormDataContent();
        var file = new ByteArrayContent([0xFF, 0xD8, 0xFF, 0xD9]);
        file.Headers.ContentType = new MediaTypeHeaderValue("image/jpeg");
        form.Add(file, "file", "meter.jpg");
        using var uploaded = await _client!.PostAsync("/api/v1/attachments", form);
        Assert.Equal(HttpStatusCode.Created, uploaded.StatusCode);
        var staged = await uploaded.Content.ReadFromJsonAsync<JsonElement>();
        var attachmentId = staged.GetProperty("id").GetGuid();

        using var created = await PostCase(new
        {
            kind = "service_request",
            categoryCode = "meter_inspection",
            propertyId = _propertyId,
            description = "Please inspect the household meter shown in the photo.",
            details = new { },
            relatedRequestReference = (string?)null,
            attachmentIds = new[] { attachmentId }
        }, "remain-evidence");
        Assert.Equal(HttpStatusCode.Created, created.StatusCode);
        var body = await created.Content.ReadFromJsonAsync<JsonElement>();
        using var detail = await _client.GetAsync($"/api/v1/cases/{body.GetProperty("reference").GetString()}");
        var payload = await detail.Content.ReadFromJsonAsync<JsonElement>();
        Assert.Equal(1, payload.GetProperty("attachments").GetArrayLength());
        Assert.Equal("meter.jpg", payload.GetProperty("attachments")[0].GetProperty("fileName").GetString());

        using var admin = StaffClient(AdminSubject);
        using var createdCategory = await admin.PostAsJsonAsync("/api/v1/staff/admin/categories", new
        {
            code = "sewerage_odour_test",
            kind = "complaint",
            domain = "sewerage",
            icon = "alert",
            nameEn = "Sewerage odour",
            nameAm = "Sewerage odour",
            nameSid = "Sewerage odour",
            descriptionEn = "Report a sewerage odour.",
            descriptionAm = "Report a sewerage odour.",
            descriptionSid = "Report a sewerage odour."
        });
        Assert.Equal(HttpStatusCode.Created, createdCategory.StatusCode);
        var category = await createdCategory.Content.ReadFromJsonAsync<JsonElement>();
        using var patched = await admin.PatchAsJsonAsync($"/api/v1/staff/admin/categories/{category.GetProperty("id").GetGuid()}", new { isActive = false });
        Assert.Equal(HttpStatusCode.OK, patched.StatusCode);

        using var publicCatalog = await _client.GetAsync("/api/v1/catalog/categories");
        var publicRows = await publicCatalog.Content.ReadFromJsonAsync<JsonElement>();
        Assert.DoesNotContain(publicRows.EnumerateArray(), x => x.GetProperty("code").GetString() == "sewerage_odour_test");
    }

    [Fact]
    public async Task Admin_retention_purges_staged_uploads()
    {
        using var form = new MultipartFormDataContent();
        var file = new ByteArrayContent([0xFF, 0xD8, 0xFF, 0xD9]);
        file.Headers.ContentType = new MediaTypeHeaderValue("image/jpeg");
        form.Add(file, "file", "draft.jpg");
        using var uploaded = await _client!.PostAsync("/api/v1/attachments", form);
        Assert.Equal(HttpStatusCode.Created, uploaded.StatusCode);
        var staged = await uploaded.Content.ReadFromJsonAsync<JsonElement>();
        var attachmentId = staged.GetProperty("id").GetGuid();

        using var admin = StaffClient(AdminSubject);
        using var run = await admin.PostAsJsonAsync("/api/v1/staff/admin/retention/run", new { });
        Assert.Equal(HttpStatusCode.OK, run.StatusCode);
        var summary = await run.Content.ReadFromJsonAsync<JsonElement>();
        Assert.Equal("completed", summary.GetProperty("status").GetString());
        Assert.True(summary.GetProperty("attachmentsPurged").GetInt32() >= 1);

        using var missing = await _client.GetAsync($"/api/v1/attachments/{attachmentId}");
        Assert.Equal(HttpStatusCode.NotFound, missing.StatusCode);
    }

    private object NewPayload(string description) => new
    {
        kind = "service_request",
        categoryCode = "new_connection",
        propertyId = _propertyId,
        description,
        details = new { },
        relatedRequestReference = (string?)null
    };

    private Task<HttpResponseMessage> PostCase(object payload, string key)
    {
        var request = new HttpRequestMessage(HttpMethod.Post, "/api/v1/cases")
        {
            Content = JsonContent.Create(payload)
        };
        request.Headers.Add("Idempotency-Key", key);
        return _client!.SendAsync(request);
    }

    private HttpClient StaffClient(string subject)
    {
        var client = _factory!.CreateClient();
        client.DefaultRequestHeaders.Add("X-Test-Subject", subject);
        return client;
    }
}
