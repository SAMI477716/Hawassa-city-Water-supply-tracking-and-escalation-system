using System.Net;
using System.Net.Http.Json;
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

public sealed class StaffRoleTests : IAsyncLifetime
{
    private readonly string _connectionString =
        Environment.GetEnvironmentVariable("HAWASSA_TEST_SQL")
        ?? "Server=localhost\\MSSQLSERVER01;Database=HawassaWaterRoleTests;Trusted_Connection=True;TrustServerCertificate=True;";
    private WebApplicationFactory<Program>? _factory;
    private readonly Guid _citizenId = Guid.Parse("21000000-0000-0000-0000-000000000011");
    private readonly Guid _cshId = Guid.Parse("21000000-0000-0000-0000-000000000012");
    private readonly Guid _surveyorId = Guid.Parse("21000000-0000-0000-0000-000000000013");
    private readonly Guid _householdId = Guid.Parse("31000000-0000-0000-0000-000000000011");
    private readonly Guid _propertyId = Guid.Parse("41000000-0000-0000-0000-000000000011");

    public async Task InitializeAsync()
    {
        var options = new DbContextOptionsBuilder<HawassaDbContext>().UseSqlServer(_connectionString).Options;
        await using (var db = new HawassaDbContext(options))
        {
            await db.Database.EnsureDeletedAsync();
            await db.Database.MigrateAsync();
            db.Accounts.Add(new Account { Id = _citizenId, ClerkSubject = "role_citizen", DisplayName = "Citizen", Kind = AccountKind.Citizen, PreferredLocale = "en" });
            db.Accounts.Add(new Account { Id = _cshId, ClerkSubject = "role_csh", DisplayName = "CSH", Kind = AccountKind.Staff, PreferredLocale = "en", BranchId = DemoIds.DatoOdahe, RoleCode = StaffRoles.CustomerServiceHead });
            db.Accounts.Add(new Account { Id = _surveyorId, ClerkSubject = "role_surveyor", DisplayName = "Surveyor", Kind = AccountKind.Staff, PreferredLocale = "en", BranchId = DemoIds.DatoOdahe, RoleCode = StaffRoles.Surveyor });
            db.Households.Add(new Household { Id = _householdId, CitizenAccountId = _citizenId });
            db.Properties.Add(new Property { Id = _propertyId, HouseholdId = _householdId, BranchId = DemoIds.DatoOdahe, Label = "Home", Address = "Dato Odahe" });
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
    }

    public async Task DisposeAsync()
    {
        if (_factory is not null) await _factory.DisposeAsync();
    }

    [Fact]
    public async Task Surveyor_cannot_record_walk_in_or_accept_cases()
    {
        using var citizen = Client("role_citizen");
        var request = new HttpRequestMessage(HttpMethod.Post, "/api/v1/cases")
        {
            Content = JsonContent.Create(new
            {
                kind = "service_request",
                categoryCode = "new_connection",
                propertyId = _propertyId,
                description = "Need a household water connection for role tests.",
                details = new { },
                relatedRequestReference = (string?)null
            })
        };
        request.Headers.Add("Idempotency-Key", "role-1");
        using var created = await citizen.SendAsync(request);
        Assert.Equal(HttpStatusCode.Created, created.StatusCode);
        var body = await created.Content.ReadFromJsonAsync<System.Text.Json.JsonElement>();
        var reference = body.GetProperty("reference").GetString();

        using var surveyor = Client("role_surveyor");
        using var walkIn = await surveyor.PostAsJsonAsync("/api/v1/staff/walk-ins", new
        {
            kind = "service_request",
            categoryCode = "new_connection",
            propertyId = _propertyId,
            description = "Surveyor should not record a walk-in case."
        });
        Assert.Equal(HttpStatusCode.Forbidden, walkIn.StatusCode);

        using var accept = await surveyor.PostAsJsonAsync($"/api/v1/staff/cases/{reference}/actions", new
        {
            action = "accept",
            expectedVersion = 1,
            note = "Should be denied."
        });
        Assert.Equal(HttpStatusCode.Forbidden, accept.StatusCode);

        using var csh = Client("role_csh");
        using var allowed = await csh.PostAsJsonAsync($"/api/v1/staff/cases/{reference}/actions", new
        {
            action = "accept",
            expectedVersion = 1,
            note = "Accepted by customer service."
        });
        Assert.Equal(HttpStatusCode.OK, allowed.StatusCode);
    }

    private HttpClient Client(string subject)
    {
        var client = _factory!.CreateClient();
        client.DefaultRequestHeaders.Add("X-Test-Subject", subject);
        return client;
    }
}
