using System.Net;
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

public sealed class CaseSubmissionTests : IAsyncLifetime
{
    private readonly string _connectionString =
        Environment.GetEnvironmentVariable("HAWASSA_TEST_SQL")
        ?? "Server=localhost\\MSSQLSERVER01;Database=HawassaWaterTests;Trusted_Connection=True;TrustServerCertificate=True;";
    private WebApplicationFactory<Program>? _factory;
    private HttpClient? _client;
    private readonly Guid _accountId = Guid.Parse("21000000-0000-0000-0000-000000000001");
    private readonly Guid _staffId = Guid.Parse("21000000-0000-0000-0000-000000000002");
    private readonly Guid _householdId = Guid.Parse("31000000-0000-0000-0000-000000000001");
    private readonly Guid _propertyId = Guid.Parse("41000000-0000-0000-0000-000000000001");
    private const string Subject = "integration_citizen";
    private const string StaffSubject = "integration_staff";

    public async Task InitializeAsync()
    {
        var options = new DbContextOptionsBuilder<HawassaDbContext>().UseSqlServer(_connectionString).Options;
        await using (var db = new HawassaDbContext(options))
        {
            await db.Database.EnsureDeletedAsync();
            await db.Database.MigrateAsync();
            db.Accounts.Add(new Account { Id = _accountId, ClerkSubject = Subject, DisplayName = "Integration Citizen", Kind = AccountKind.Citizen, PreferredLocale = "en" });
            db.Accounts.Add(new Account { Id = _staffId, ClerkSubject = StaffSubject, DisplayName = "Integration Staff", Kind = AccountKind.Staff, PreferredLocale = "en", BranchId = DemoIds.DatoOdahe, RoleCode = "customer_service_head" });
            db.Households.Add(new Household { Id = _householdId, CitizenAccountId = _accountId });
            db.Properties.Add(new Property { Id = _propertyId, HouseholdId = _householdId, BranchId = DemoIds.DatoOdahe, Label = "Integration home", Address = "Dato Odahe, Hawassa" });
            await db.SaveChangesAsync();
        }

        _factory = new WebApplicationFactory<Program>().WithWebHostBuilder(builder =>
        {
            builder.UseSetting("ConnectionStrings:Hawassa", _connectionString);
            builder.UseSetting("Clerk:Issuer", "");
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
    public async Task First_submission_replay_and_payload_mismatch_follow_idempotency_contract()
    {
        var payload = NewPayload("Need a new household water connection.");
        using var first = await PostCase(payload, "idem-1");
        Assert.Equal(HttpStatusCode.Created, first.StatusCode);
        var created = await first.Content.ReadFromJsonAsync<JsonElement>();
        var reference = created.GetProperty("reference").GetString();
        Assert.False(string.IsNullOrWhiteSpace(reference));

        using var replay = await PostCase(payload, "idem-1");
        Assert.Equal(HttpStatusCode.OK, replay.StatusCode);
        var replayed = await replay.Content.ReadFromJsonAsync<JsonElement>();
        Assert.Equal(reference, replayed.GetProperty("reference").GetString());

        using var mismatch = await PostCase(NewPayload("A different description for the same key."), "idem-1");
        Assert.Equal(HttpStatusCode.Conflict, mismatch.StatusCode);

        await using var db = CreateDb();
        Assert.Equal(1, await db.Cases.CountAsync());
        Assert.Equal(1, await db.CaseActivities.CountAsync());
        Assert.Equal(1, await db.Notifications.CountAsync());
        Assert.Equal(1, await db.IdempotencyRecords.CountAsync());
    }

    [Fact]
    public async Task Concurrent_identical_submissions_create_one_case()
    {
        var payload = NewPayload("Concurrent submission for a meter inspection.");
        var first = PostCase(payload, "idem-concurrent");
        var second = PostCase(payload, "idem-concurrent");
        var responses = await Task.WhenAll(first, second);
        Assert.All(responses, response => Assert.True(response.StatusCode is HttpStatusCode.Created or HttpStatusCode.OK));
        var references = new List<string?>();
        foreach (var response in responses)
        {
            var body = await response.Content.ReadFromJsonAsync<JsonElement>();
            references.Add(body.GetProperty("reference").GetString());
            response.Dispose();
        }
        Assert.Equal(references[0], references[1]);

        await using var db = CreateDb();
        Assert.Equal(1, await db.Cases.CountAsync(x => x.HouseholdId == _householdId));
        Assert.Equal(1, await db.IdempotencyRecords.CountAsync(x => x.Key == "idem-concurrent"));
        Assert.Equal(1, await db.Notifications.CountAsync());
    }

    [Fact]
    public async Task Staff_accept_inserts_timeline_activity_and_moves_case_under_review()
    {
        using var created = await PostCase(NewPayload("Need a new household water connection for staff review."), "idem-accept");
        Assert.Equal(HttpStatusCode.Created, created.StatusCode);
        var body = await created.Content.ReadFromJsonAsync<JsonElement>();
        var reference = body.GetProperty("reference").GetString();
        var version = body.GetProperty("version").GetInt32();

        using var staffClient = _factory!.CreateClient();
        staffClient.DefaultRequestHeaders.Add("X-Test-Subject", StaffSubject);
        using var accepted = await staffClient.PostAsJsonAsync($"/api/v1/staff/cases/{reference}/actions", new
        {
            action = "accept",
            expectedVersion = version,
            note = "Accepted for review.",
            @internal = false
        });
        Assert.Equal(HttpStatusCode.OK, accepted.StatusCode);
        var detail = await accepted.Content.ReadFromJsonAsync<JsonElement>();
        Assert.Equal("under_review", detail.GetProperty("case").GetProperty("status").GetString());
        Assert.Equal(version + 1, detail.GetProperty("case").GetProperty("version").GetInt32());

        await using var db = CreateDb();
        Assert.Equal(2, await db.CaseActivities.CountAsync());
        Assert.Equal(CaseStatus.UnderReview, (await db.Cases.SingleAsync()).Status);
    }

    [Fact]
    public async Task Citizen_follow_up_and_escalation_are_recorded_for_the_household()
    {
        using var created = await PostCase(NewPayload("Need a new household water connection for follow-up."), "idem-follow");
        var body = await created.Content.ReadFromJsonAsync<JsonElement>();
        var reference = body.GetProperty("reference").GetString();

        using var followUp = await _client!.PostAsJsonAsync($"/api/v1/cases/{reference}/follow-ups", new
        {
            reason = "Expected update date has passed",
            message = "Please share an update on my connection request."
        });
        Assert.Equal(HttpStatusCode.OK, followUp.StatusCode);

        using var escalation = await _client!.PostAsJsonAsync($"/api/v1/cases/{reference}/escalations", new
        {
            reason = "Expected update date has passed. Please review this delayed request."
        });
        Assert.Equal(HttpStatusCode.Created, escalation.StatusCode);

        using var listed = await _client!.GetAsync("/api/v1/escalations");
        Assert.Equal(HttpStatusCode.OK, listed.StatusCode);
        var escalations = await listed.Content.ReadFromJsonAsync<JsonElement>();
        Assert.Equal(1, escalations.GetArrayLength());
        Assert.Equal(reference, escalations[0].GetProperty("reference").GetString());
    }

    [Fact]
    public async Task Request_information_requires_a_specific_citizen_message()
    {
        using var created = await PostCase(NewPayload("Need a meter inspection for the family home."), "idem-info");
        var body = await created.Content.ReadFromJsonAsync<JsonElement>();
        var reference = body.GetProperty("reference").GetString();

        using var staffClient = _factory!.CreateClient();
        staffClient.DefaultRequestHeaders.Add("X-Test-Subject", StaffSubject);
        using var accepted = await staffClient.PostAsJsonAsync($"/api/v1/staff/cases/{reference}/actions", new
        {
            action = "accept",
            expectedVersion = 1,
            note = "Documents received."
        });
        Assert.Equal(HttpStatusCode.OK, accepted.StatusCode);

        using var generic = await staffClient.PostAsJsonAsync($"/api/v1/staff/cases/{reference}/actions", new
        {
            action = "request_information",
            expectedVersion = 2,
            note = "Citizen-visible progress update."
        });
        Assert.Equal(HttpStatusCode.UnprocessableEntity, generic.StatusCode);

        const string requestNote = "Please upload a clear photo of the meter face and serial number.";
        using var requested = await staffClient.PostAsJsonAsync($"/api/v1/staff/cases/{reference}/actions", new
        {
            action = "request_information",
            expectedVersion = 2,
            note = requestNote
        });
        Assert.Equal(HttpStatusCode.OK, requested.StatusCode);

        using var detail = await _client!.GetAsync($"/api/v1/cases/{reference}");
        var payload = await detail.Content.ReadFromJsonAsync<JsonElement>();
        var timeline = payload.GetProperty("timeline");
        Assert.Equal(requestNote, timeline[timeline.GetArrayLength() - 1].GetProperty("note").GetString());
        Assert.Equal("awaiting_information", payload.GetProperty("case").GetProperty("status").GetString());
    }

    [Fact]
    public async Task Staff_can_correct_a_posted_timeline_note()
    {
        using var created = await PostCase(NewPayload("Need a meter inspection for the family home."), "idem-edit-note");
        var body = await created.Content.ReadFromJsonAsync<JsonElement>();
        var reference = body.GetProperty("reference").GetString();

        using var staffClient = _factory!.CreateClient();
        staffClient.DefaultRequestHeaders.Add("X-Test-Subject", StaffSubject);
        using var accepted = await staffClient.PostAsJsonAsync($"/api/v1/staff/cases/{reference}/actions", new
        {
            action = "accept",
            expectedVersion = 1,
            note = "Wrong message."
        });
        Assert.Equal(HttpStatusCode.OK, accepted.StatusCode);
        var acceptedBody = await accepted.Content.ReadFromJsonAsync<JsonElement>();
        var activities = acceptedBody.GetProperty("timeline");
        var last = activities[activities.GetArrayLength() - 1];
        var activityId = last.GetProperty("id").GetGuid();

        using var edited = await staffClient.PatchAsJsonAsync($"/api/v1/staff/cases/{reference}/activities/{activityId}", new
        {
            note = "Documents look complete. Review continues at the branch.",
            expectedVersion = 2
        });
        Assert.Equal(HttpStatusCode.OK, edited.StatusCode);
        var editedBody = await edited.Content.ReadFromJsonAsync<JsonElement>();
        var notes = editedBody.GetProperty("timeline").EnumerateArray().Select(x => x.GetProperty("note").GetString()).ToList();
        Assert.Contains("Documents look complete. Review continues at the branch.", notes);
        Assert.DoesNotContain("Wrong message.", notes);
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

    private HawassaDbContext CreateDb() =>
        new(new DbContextOptionsBuilder<HawassaDbContext>().UseSqlServer(_connectionString).Options);
}
