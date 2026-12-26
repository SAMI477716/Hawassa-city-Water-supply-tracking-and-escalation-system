namespace Hawassa.Domain;

public static class StaffRoles
{
    public const string CustomerServiceHead = "customer_service_head";
    public const string TechnicalServiceHead = "technical_service_head";
    public const string Surveyor = "surveyor";
    public const string Plumber = "plumber";
    public const string BranchManager = "branch_manager";
    public const string SystemAdmin = "system_admin";

    public static readonly string[] All =
    [
        CustomerServiceHead, TechnicalServiceHead, Surveyor, Plumber, BranchManager, SystemAdmin
    ];

    public static readonly string[] BranchScoped =
    [
        CustomerServiceHead, TechnicalServiceHead, Surveyor, Plumber, BranchManager
    ];

    public static bool IsKnown(string? role) => role is not null && All.Contains(role);
    public static bool Is(Account account, params string[] roles) => account.RoleCode is string code && roles.Contains(code);
}
