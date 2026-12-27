using Hawassa.Domain;
using Hawassa.Infrastructure;
using Microsoft.EntityFrameworkCore;

namespace Hawassa.Api;

internal static class StaffAccess
{
    public static IResult? Require(Account? account, params string[] roles)
    {
        if (account is null) return Problems.Forbidden("staff_required", "Active staff grant required.");
        if (!StaffRoles.Is(account, roles)) return Problems.Forbidden("role_forbidden", "Your role cannot perform this action.");
        return null;
    }

    public static bool CanCaseAction(Account account, string action) => action switch
    {
        "accept" or "request_information" or "reject" => StaffRoles.Is(account, StaffRoles.CustomerServiceHead),
        "resolve" or "close" => StaffRoles.Is(account, StaffRoles.CustomerServiceHead, StaffRoles.BranchManager),
        "publish_update" => StaffRoles.Is(account, StaffRoles.CustomerServiceHead, StaffRoles.TechnicalServiceHead, StaffRoles.BranchManager),
        "record_milestone" => StaffRoles.Is(account, StaffRoles.TechnicalServiceHead),
        _ => false
    };

    public static async Task<bool> CanViewCase(Account account, ServiceCase item, HawassaDbContext db, CancellationToken ct)
    {
        if (StaffRoles.Is(account, StaffRoles.SystemAdmin)) return false;
        if (account.BranchId != item.BranchId) return false;
        if (StaffRoles.Is(account, StaffRoles.CustomerServiceHead, StaffRoles.TechnicalServiceHead, StaffRoles.BranchManager)) return true;
        if (StaffRoles.Is(account, StaffRoles.Surveyor))
            return await db.TechnicalTasks.AnyAsync(x => x.CaseId == item.Id && x.AssignedToAccountId == account.Id && x.Kind == TaskKind.Survey, ct);
        if (StaffRoles.Is(account, StaffRoles.Plumber))
            return await db.TechnicalTasks.AnyAsync(x => x.CaseId == item.Id && x.AssignedToAccountId == account.Id && x.Kind == TaskKind.Plumbing, ct);
        return false;
    }

    public static IQueryable<ServiceCase> VisibleCases(Account account, HawassaDbContext db)
    {
        var query = db.Cases.AsNoTracking();
        if (StaffRoles.Is(account, StaffRoles.Surveyor, StaffRoles.Plumber))
        {
            var kind = StaffRoles.Is(account, StaffRoles.Surveyor) ? TaskKind.Survey : TaskKind.Plumbing;
            var caseIds = db.TechnicalTasks.Where(x => x.AssignedToAccountId == account.Id && x.Kind == kind).Select(x => x.CaseId);
            return query.Where(x => caseIds.Contains(x.Id));
        }
        return query.Where(x => x.BranchId == account.BranchId);
    }

    public static string[] PermissionsFor(string? role) => role switch
    {
        StaffRoles.CustomerServiceHead => ["dashboard", "cases.view", "cases.review", "cases.walkin", "claims.review", "escalations.first", "notifications", "profile"],
        StaffRoles.TechnicalServiceHead => ["dashboard", "technical.queue", "technical.assign", "technical.monitor", "technical.verify", "notifications", "profile"],
        StaffRoles.Surveyor => ["dashboard", "tasks.survey", "tasks.history", "notifications", "profile"],
        StaffRoles.Plumber => ["dashboard", "tasks.plumbing", "tasks.history", "notifications", "profile"],
        StaffRoles.BranchManager => ["dashboard", "cases.monitor", "claims.review", "escalations.final", "reports", "notifications", "profile"],
        StaffRoles.SystemAdmin => ["dashboard", "admin.accounts", "admin.branches", "admin.categories", "admin.delay_rules", "admin.audit", "profile"],
        _ => ["profile"]
    };
}
