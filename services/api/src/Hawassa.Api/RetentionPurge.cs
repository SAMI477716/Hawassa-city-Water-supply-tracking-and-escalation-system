using Hawassa.Domain;
using Hawassa.Infrastructure;
using Microsoft.EntityFrameworkCore;

namespace Hawassa.Api;

internal static class RetentionPurge
{
    public static async Task<RetentionRun> Execute(HawassaDbContext db, EvidenceStore store, IClock clock, int caseDays, int stagedHours, CancellationToken ct)
    {
        var run = new RetentionRun { Status = "running" };
        db.RetentionRuns.Add(run);
        await db.SaveChangesAsync(ct);
        try
        {
            var now = clock.UtcNow;
            var stagedCutoff = now.AddHours(-stagedHours);
            var staged = await db.Attachments.Where(x => x.CaseId == null && x.ConsumedAt == null && x.CreatedAt <= stagedCutoff).ToListAsync(ct);
            foreach (var file in staged) store.Delete(file.StorageKey);
            db.Attachments.RemoveRange(staged);

            var caseCutoff = now.AddDays(-caseDays);
            var expired = await db.Cases.Where(x =>
                (x.Status == CaseStatus.Closed || x.Status == CaseStatus.Rejected) &&
                (x.ResolvedAt ?? x.SubmittedAt) <= caseCutoff).ToListAsync(ct);
            var caseIds = expired.Select(x => x.Id).ToList();
            var bound = await db.Attachments.Where(x => x.CaseId != null && caseIds.Contains(x.CaseId.Value)).ToListAsync(ct);
            foreach (var file in bound) store.Delete(file.StorageKey);
            db.Attachments.RemoveRange(bound);
            if (caseIds.Count > 0)
                db.IdempotencyRecords.RemoveRange(await db.IdempotencyRecords.Where(x => caseIds.Contains(x.CaseId)).ToListAsync(ct));
            db.Cases.RemoveRange(expired);

            run.CasesPurged = expired.Count;
            run.AttachmentsPurged = staged.Count + bound.Count;
            run.Status = "completed";
            run.FinishedAt = clock.UtcNow;
            run.SummaryJson = System.Text.Json.JsonSerializer.Serialize(new { run.CasesPurged, run.AttachmentsPurged, caseDays, stagedHours });
            await db.SaveChangesAsync(ct);
            return run;
        }
        catch
        {
            run.Status = "failed";
            run.FinishedAt = clock.UtcNow;
            await db.SaveChangesAsync(ct);
            throw;
        }
    }
}

internal sealed class RetentionWorker(IServiceScopeFactory scopes, IConfiguration configuration, IHostEnvironment environment) : BackgroundService
{
    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        if (environment.IsEnvironment("IntegrationTesting")) return;
        if (!configuration.GetValue("Retention:Enabled", false)) return;
        while (!stoppingToken.IsCancellationRequested)
        {
            try
            {
                using var scope = scopes.CreateScope();
                var db = scope.ServiceProvider.GetRequiredService<HawassaDbContext>();
                var store = scope.ServiceProvider.GetRequiredService<EvidenceStore>();
                var clock = scope.ServiceProvider.GetRequiredService<IClock>();
                var days = configuration.GetValue("Retention:CaseDays", 90);
                var hours = configuration.GetValue("Retention:StagedUploadHours", 24);
                await RetentionPurge.Execute(db, store, clock, days, hours, stoppingToken);
            }
            catch (OperationCanceledException) when (stoppingToken.IsCancellationRequested)
            {
                return;
            }
            catch
            {
                // Next cycle retries. Last failed RetentionRun is stored when Execute catches internally.
            }
            await Task.Delay(TimeSpan.FromHours(6), stoppingToken);
        }
    }
}
