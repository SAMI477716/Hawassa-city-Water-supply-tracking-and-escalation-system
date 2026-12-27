using Hawassa.Domain;
using Microsoft.EntityFrameworkCore;

namespace Hawassa.Infrastructure;

public sealed class HawassaDbContext(DbContextOptions<HawassaDbContext> options) : DbContext(options)
{
    public DbSet<Account> Accounts => Set<Account>();
    public DbSet<Branch> Branches => Set<Branch>();
    public DbSet<Household> Households => Set<Household>();
    public DbSet<Property> Properties => Set<Property>();
    public DbSet<ServiceCase> Cases => Set<ServiceCase>();
    public DbSet<CaseActivity> CaseActivities => Set<CaseActivity>();
    public DbSet<Escalation> Escalations => Set<Escalation>();
    public DbSet<Notification> Notifications => Set<Notification>();
    public DbSet<IdempotencyRecord> IdempotencyRecords => Set<IdempotencyRecord>();
    public DbSet<AuditEvent> AuditEvents => Set<AuditEvent>();
    public DbSet<TechnicalTask> TechnicalTasks => Set<TechnicalTask>();
    public DbSet<DelayRule> DelayRules => Set<DelayRule>();
    public DbSet<ServiceCategory> ServiceCategories => Set<ServiceCategory>();
    public DbSet<PropertyClaim> PropertyClaims => Set<PropertyClaim>();
    public DbSet<Attachment> Attachments => Set<Attachment>();
    public DbSet<TelegramChallenge> TelegramChallenges => Set<TelegramChallenge>();
    public DbSet<RetentionRun> RetentionRuns => Set<RetentionRun>();

    protected override void OnModelCreating(ModelBuilder model)
    {
        model.Entity<Branch>(entity =>
        {
            entity.ToTable("Branches"); entity.HasKey(x => x.Id); entity.Property(x => x.Id).ValueGeneratedNever(); entity.HasIndex(x => x.Code).IsUnique();
            entity.Property(x => x.Code).HasMaxLength(12); entity.Property(x => x.Name).HasMaxLength(120);
        });
        model.Entity<Account>(entity =>
        {
            entity.ToTable("Accounts"); entity.HasKey(x => x.Id); entity.Property(x => x.Id).ValueGeneratedNever(); entity.HasIndex(x => x.ClerkSubject).IsUnique();
            entity.Property(x => x.ClerkSubject).HasMaxLength(200); entity.Property(x => x.DisplayName).HasMaxLength(160);
            entity.Property(x => x.PreferredLocale).HasMaxLength(8); entity.Property(x => x.RoleCode).HasMaxLength(60);
            entity.Property(x => x.PhoneE164).HasMaxLength(20);
            entity.HasIndex(x => x.PhoneE164).IsUnique().HasFilter("[PhoneE164] IS NOT NULL");
            entity.HasOne<Branch>().WithMany().HasForeignKey(x => x.BranchId).OnDelete(DeleteBehavior.Restrict);
        });
        model.Entity<Household>(entity =>
        {
            entity.ToTable("Households"); entity.HasKey(x => x.Id); entity.Property(x => x.Id).ValueGeneratedNever(); entity.HasIndex(x => x.CitizenAccountId).IsUnique().HasFilter("[CitizenAccountId] IS NOT NULL");
            entity.HasOne<Account>().WithMany().HasForeignKey(x => x.CitizenAccountId).OnDelete(DeleteBehavior.Restrict);
        });
        model.Entity<Property>(entity =>
        {
            entity.ToTable("Properties"); entity.HasKey(x => x.Id); entity.Property(x => x.Id).ValueGeneratedNever(); entity.HasIndex(x => new { x.HouseholdId, x.BranchId });
            entity.HasIndex(x => new { x.BranchId, x.WaterCustomerNumber }).IsUnique().HasFilter("[WaterCustomerNumber] IS NOT NULL");
            entity.Property(x => x.Label).HasMaxLength(100); entity.Property(x => x.Address).HasMaxLength(500); entity.Property(x => x.WaterCustomerNumber).HasMaxLength(80);
            entity.HasOne<Household>().WithMany().HasForeignKey(x => x.HouseholdId).OnDelete(DeleteBehavior.Restrict);
            entity.HasOne<Branch>().WithMany().HasForeignKey(x => x.BranchId).OnDelete(DeleteBehavior.Restrict);
        });
        model.Entity<ServiceCase>(entity =>
        {
            entity.ToTable("Cases"); entity.HasKey(x => x.Id); entity.Property(x => x.Id).ValueGeneratedNever(); entity.HasIndex(x => x.Reference).IsUnique();
            entity.HasIndex(x => new { x.BranchId, x.Status, x.SubmittedAt }); entity.HasIndex(x => new { x.HouseholdId, x.SubmittedAt }); entity.HasIndex(x => x.AssignedStaffId);
            entity.Property(x => x.Reference).HasMaxLength(32); entity.Property(x => x.CategoryCode).HasMaxLength(80); entity.Property(x => x.Description).HasMaxLength(4000);
            entity.Property(x => x.LocationSnapshot).HasMaxLength(500); entity.Property(x => x.Source).HasMaxLength(30); entity.Property(x => x.RowVersion).IsRowVersion();
            entity.HasOne<Household>().WithMany().HasForeignKey(x => x.HouseholdId).OnDelete(DeleteBehavior.Restrict);
            entity.HasOne<Property>().WithMany().HasForeignKey(x => x.PropertyId).OnDelete(DeleteBehavior.Restrict);
            entity.HasOne<Branch>().WithMany().HasForeignKey(x => x.BranchId).OnDelete(DeleteBehavior.Restrict);
            entity.HasOne<Account>().WithMany().HasForeignKey(x => x.AssignedStaffId).OnDelete(DeleteBehavior.Restrict);
            entity.HasOne<ServiceCase>().WithMany().HasForeignKey(x => x.RelatedRequestId).OnDelete(DeleteBehavior.Restrict);
            entity.HasMany(x => x.Activities).WithOne().HasForeignKey(x => x.CaseId).OnDelete(DeleteBehavior.Cascade);
        });
        model.Entity<CaseActivity>(entity =>
        {
            entity.ToTable("CaseActivities"); entity.HasKey(x => x.Id); entity.Property(x => x.Id).ValueGeneratedNever(); entity.HasIndex(x => new { x.CaseId, x.CreatedAt });
            entity.Property(x => x.Type).HasMaxLength(40); entity.Property(x => x.Note).HasMaxLength(3000);
            entity.HasOne<Account>().WithMany().HasForeignKey(x => x.ActorAccountId).OnDelete(DeleteBehavior.Restrict);
        });
        model.Entity<Escalation>(entity =>
        {
            entity.ToTable("Escalations"); entity.HasKey(x => x.Id); entity.Property(x => x.Id).ValueGeneratedNever(); entity.HasIndex(x => new { x.CaseId, x.Status }); entity.Property(x => x.RowVersion).IsRowVersion();
            entity.Property(x => x.Reason).HasMaxLength(2000); entity.Property(x => x.Response).HasMaxLength(3000);
            entity.HasOne<ServiceCase>().WithMany().HasForeignKey(x => x.CaseId).OnDelete(DeleteBehavior.Cascade);
            entity.HasOne<Account>().WithMany().HasForeignKey(x => x.InitiatedById).OnDelete(DeleteBehavior.Restrict);
            entity.HasOne<Account>().WithMany().HasForeignKey(x => x.ReviewerId).OnDelete(DeleteBehavior.Restrict);
        });
        model.Entity<Notification>(entity =>
        {
            entity.ToTable("Notifications"); entity.HasKey(x => x.Id); entity.Property(x => x.Id).ValueGeneratedNever(); entity.HasIndex(x => new { x.RecipientAccountId, x.ReadAt });
            entity.Property(x => x.EventType).HasMaxLength(60); entity.Property(x => x.Title).HasMaxLength(200); entity.Property(x => x.Body).HasMaxLength(1000);
            entity.HasOne<Account>().WithMany().HasForeignKey(x => x.RecipientAccountId).OnDelete(DeleteBehavior.Cascade);
            entity.HasOne<ServiceCase>().WithMany().HasForeignKey(x => x.CaseId).OnDelete(DeleteBehavior.Cascade);
        });
        model.Entity<IdempotencyRecord>(entity =>
        {
            entity.ToTable("IdempotencyRecords"); entity.HasKey(x => x.Id); entity.Property(x => x.Id).ValueGeneratedNever(); entity.HasIndex(x => new { x.AccountId, x.Key }).IsUnique();
            entity.Property(x => x.Key).HasMaxLength(100); entity.Property(x => x.RequestHash).HasMaxLength(64);
            entity.HasOne<Account>().WithMany().HasForeignKey(x => x.AccountId).OnDelete(DeleteBehavior.Cascade);
        });
        model.Entity<AuditEvent>(entity =>
        {
            entity.ToTable("AuditEvents"); entity.HasKey(x => x.Id); entity.Property(x => x.Id).ValueGeneratedNever(); entity.HasIndex(x => x.CreatedAt);
            entity.Property(x => x.EventType).HasMaxLength(80); entity.Property(x => x.ResourceType).HasMaxLength(60); entity.Property(x => x.ResourceId).HasMaxLength(100);
            entity.HasOne<Account>().WithMany().HasForeignKey(x => x.ActorAccountId).OnDelete(DeleteBehavior.Restrict);
        });
        model.Entity<TechnicalTask>(entity =>
        {
            entity.ToTable("TechnicalTasks"); entity.HasKey(x => x.Id); entity.Property(x => x.Id).ValueGeneratedNever();
            entity.HasIndex(x => new { x.AssignedToAccountId, x.Status }); entity.HasIndex(x => x.CaseId);
            entity.Property(x => x.Instructions).HasMaxLength(2000); entity.Property(x => x.Findings).HasMaxLength(4000);
            entity.Property(x => x.ReturnReason).HasMaxLength(2000); entity.Property(x => x.RowVersion).IsRowVersion();
            entity.HasOne<ServiceCase>().WithMany().HasForeignKey(x => x.CaseId).OnDelete(DeleteBehavior.Cascade);
            entity.HasOne<Account>().WithMany().HasForeignKey(x => x.AssignedToAccountId).OnDelete(DeleteBehavior.Restrict);
            entity.HasOne<Account>().WithMany().HasForeignKey(x => x.AssignedByAccountId).OnDelete(DeleteBehavior.Restrict);
            entity.HasOne<Account>().WithMany().HasForeignKey(x => x.VerifiedById).OnDelete(DeleteBehavior.Restrict);
        });
        model.Entity<DelayRule>(entity =>
        {
            entity.ToTable("DelayRules"); entity.HasKey(x => x.Id); entity.Property(x => x.Id).ValueGeneratedNever();
            entity.HasIndex(x => new { x.BranchId, x.IsCurrent });
            entity.Property(x => x.EscalationRoute).HasMaxLength(240);
            entity.HasOne<Branch>().WithMany().HasForeignKey(x => x.BranchId).OnDelete(DeleteBehavior.Restrict);
            entity.HasOne<Account>().WithMany().HasForeignKey(x => x.CreatedById).OnDelete(DeleteBehavior.Restrict);
        });
        model.Entity<ServiceCategory>(entity =>
        {
            entity.ToTable("ServiceCategories"); entity.HasKey(x => x.Id); entity.Property(x => x.Id).ValueGeneratedNever();
            entity.HasIndex(x => x.Code).IsUnique();
            entity.Property(x => x.Code).HasMaxLength(80); entity.Property(x => x.Domain).HasMaxLength(20);
            entity.Property(x => x.DefaultTaskKind).HasMaxLength(20); entity.Property(x => x.Icon).HasMaxLength(40);
            entity.Property(x => x.NameEn).HasMaxLength(200); entity.Property(x => x.NameAm).HasMaxLength(200); entity.Property(x => x.NameSid).HasMaxLength(200);
            entity.Property(x => x.DescriptionEn).HasMaxLength(500); entity.Property(x => x.DescriptionAm).HasMaxLength(500); entity.Property(x => x.DescriptionSid).HasMaxLength(500);
        });
        model.Entity<PropertyClaim>(entity =>
        {
            entity.ToTable("PropertyClaims"); entity.HasKey(x => x.Id); entity.Property(x => x.Id).ValueGeneratedNever();
            entity.HasIndex(x => x.Reference).IsUnique();
            entity.HasIndex(x => new { x.BranchId, x.Status });
            entity.Property(x => x.Reference).HasMaxLength(32); entity.Property(x => x.Label).HasMaxLength(100);
            entity.Property(x => x.Address).HasMaxLength(500); entity.Property(x => x.WaterCustomerNumber).HasMaxLength(80);
            entity.Property(x => x.Note).HasMaxLength(2000); entity.Property(x => x.DecisionNote).HasMaxLength(2000);
            entity.HasOne<Household>().WithMany().HasForeignKey(x => x.HouseholdId).OnDelete(DeleteBehavior.Restrict);
            entity.HasOne<Account>().WithMany().HasForeignKey(x => x.RequestedByAccountId).OnDelete(DeleteBehavior.Restrict);
            entity.HasOne<Branch>().WithMany().HasForeignKey(x => x.BranchId).OnDelete(DeleteBehavior.Restrict);
            entity.HasOne<Account>().WithMany().HasForeignKey(x => x.ReviewerId).OnDelete(DeleteBehavior.Restrict);
            entity.HasOne<Property>().WithMany().HasForeignKey(x => x.ResultingPropertyId).OnDelete(DeleteBehavior.Restrict);
        });
        model.Entity<Attachment>(entity =>
        {
            entity.ToTable("Attachments"); entity.HasKey(x => x.Id); entity.Property(x => x.Id).ValueGeneratedNever();
            entity.HasIndex(x => new { x.UploaderAccountId, x.ConsumedAt });
            entity.Property(x => x.FileName).HasMaxLength(200); entity.Property(x => x.ContentType).HasMaxLength(100);
            entity.Property(x => x.StorageKey).HasMaxLength(260);
            entity.HasOne<Account>().WithMany().HasForeignKey(x => x.UploaderAccountId).OnDelete(DeleteBehavior.Restrict);
            entity.HasOne<ServiceCase>().WithMany().HasForeignKey(x => x.CaseId).OnDelete(DeleteBehavior.SetNull);
        });
        model.Entity<TelegramChallenge>(entity =>
        {
            entity.ToTable("TelegramChallenges"); entity.HasKey(x => x.Id); entity.Property(x => x.Id).ValueGeneratedNever();
            entity.HasIndex(x => new { x.PhoneE164, x.CreatedAt });
            entity.Property(x => x.PhoneE164).HasMaxLength(20); entity.Property(x => x.CodeHash).HasMaxLength(64);
        });
        model.Entity<RetentionRun>(entity =>
        {
            entity.ToTable("RetentionRuns"); entity.HasKey(x => x.Id); entity.Property(x => x.Id).ValueGeneratedNever();
            entity.Property(x => x.Status).HasMaxLength(20);
        });

        Seed(model);
    }

    private static void Seed(ModelBuilder model)
    {
        var branches = new[]
        {
            new { Id = DemoIds.DatoOdahe, Code = "DO", Name = "Dato Odahe", IsActive = true },
            new { Id = DemoIds.HawelaTula, Code = "HA", Name = "Hawela Tula", IsActive = true },
            new { Id = Guid.Parse("10000000-0000-0000-0000-000000000003"), Code = "AD", Name = "Addis Ketema", IsActive = true },
            new { Id = Guid.Parse("10000000-0000-0000-0000-000000000004"), Code = "ME", Name = "Menaharia", IsActive = true },
            new { Id = Guid.Parse("10000000-0000-0000-0000-000000000005"), Code = "TA", Name = "Tabor", IsActive = true },
            new { Id = Guid.Parse("10000000-0000-0000-0000-000000000006"), Code = "MI", Name = "Misrak", IsActive = true }
        };
        model.Entity<Branch>().HasData(branches);
        model.Entity<Account>().HasData(
            new { Id = DemoIds.Citizen, ClerkSubject = "demo_citizen_hana", DisplayName = "Hana Tesfaye", Kind = AccountKind.Citizen, IsActive = true, PreferredLocale = "en", BranchId = (Guid?)null, RoleCode = (string?)null },
            new { Id = DemoIds.Staff, ClerkSubject = "demo_staff_bekele", DisplayName = "Bekele Tesfaye", Kind = AccountKind.Staff, IsActive = true, PreferredLocale = "en", BranchId = (Guid?)DemoIds.DatoOdahe, RoleCode = "customer_service_head" });
        model.Entity<Household>().HasData(new { Id = DemoIds.Household, CitizenAccountId = (Guid?)DemoIds.Citizen, CreatedAt = DateTimeOffset.Parse("2026-01-01T00:00:00Z") });
        model.Entity<Property>().HasData(
            new { Id = DemoIds.PrimaryHome, HouseholdId = DemoIds.Household, BranchId = DemoIds.DatoOdahe, Label = "Primary home", Address = "Dato Odahe, Tabor sub-city", WaterCustomerNumber = "DO-10482" },
            new { Id = DemoIds.FamilyShop, HouseholdId = DemoIds.Household, BranchId = DemoIds.DatoOdahe, Label = "Family shop", Address = "Piazza Road, Dato Odahe", WaterCustomerNumber = "DO-22109" });
        model.Entity<ServiceCategory>().HasData(CategorySeed.Rows());
    }
}

public static class DemoIds
{
    public static readonly Guid DatoOdahe = Guid.Parse("10000000-0000-0000-0000-000000000001");
    public static readonly Guid HawelaTula = Guid.Parse("10000000-0000-0000-0000-000000000002");
    public static readonly Guid Citizen = Guid.Parse("20000000-0000-0000-0000-000000000001");
    public static readonly Guid Staff = Guid.Parse("20000000-0000-0000-0000-000000000002");
    public static readonly Guid Household = Guid.Parse("30000000-0000-0000-0000-000000000001");
    public static readonly Guid PrimaryHome = Guid.Parse("40000000-0000-0000-0000-000000000001");
    public static readonly Guid FamilyShop = Guid.Parse("40000000-0000-0000-0000-000000000002");
}
