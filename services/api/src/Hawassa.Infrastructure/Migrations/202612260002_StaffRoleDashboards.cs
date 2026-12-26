using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;

namespace Hawassa.Infrastructure.Migrations;

[DbContext(typeof(HawassaDbContext))]
[Migration("202612260002_StaffRoleDashboards")]
public sealed class StaffRoleDashboards : Migration
{
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.Sql("""
CREATE TABLE [TechnicalTasks] (
  [Id] uniqueidentifier NOT NULL PRIMARY KEY,
  [CaseId] uniqueidentifier NOT NULL,
  [Kind] int NOT NULL,
  [AssignedToAccountId] uniqueidentifier NOT NULL,
  [AssignedByAccountId] uniqueidentifier NOT NULL,
  [Instructions] nvarchar(2000) NOT NULL,
  [Status] int NOT NULL,
  [Findings] nvarchar(4000) NULL,
  [ReturnReason] nvarchar(2000) NULL,
  [DueAt] datetimeoffset NULL,
  [CreatedAt] datetimeoffset NOT NULL,
  [CompletedAt] datetimeoffset NULL,
  [VerifiedAt] datetimeoffset NULL,
  [VerifiedById] uniqueidentifier NULL,
  [RowVersion] rowversion NOT NULL,
  CONSTRAINT [FK_TechnicalTasks_Cases] FOREIGN KEY ([CaseId]) REFERENCES [Cases]([Id]) ON DELETE CASCADE,
  CONSTRAINT [FK_TechnicalTasks_Assignee] FOREIGN KEY ([AssignedToAccountId]) REFERENCES [Accounts]([Id]),
  CONSTRAINT [FK_TechnicalTasks_Assigner] FOREIGN KEY ([AssignedByAccountId]) REFERENCES [Accounts]([Id]),
  CONSTRAINT [FK_TechnicalTasks_Verifier] FOREIGN KEY ([VerifiedById]) REFERENCES [Accounts]([Id])
);
CREATE INDEX [IX_TechnicalTasks_Assignee_Status] ON [TechnicalTasks]([AssignedToAccountId],[Status]);
CREATE INDEX [IX_TechnicalTasks_CaseId] ON [TechnicalTasks]([CaseId]);
CREATE TABLE [DelayRules] (
  [Id] uniqueidentifier NOT NULL PRIMARY KEY,
  [BranchId] uniqueidentifier NOT NULL,
  [ThresholdDays] int NOT NULL,
  [EscalationRoute] nvarchar(240) NOT NULL,
  [Version] int NOT NULL,
  [CreatedById] uniqueidentifier NOT NULL,
  [CreatedAt] datetimeoffset NOT NULL,
  [IsCurrent] bit NOT NULL,
  CONSTRAINT [FK_DelayRules_Branches] FOREIGN KEY ([BranchId]) REFERENCES [Branches]([Id]),
  CONSTRAINT [FK_DelayRules_Accounts] FOREIGN KEY ([CreatedById]) REFERENCES [Accounts]([Id])
);
CREATE INDEX [IX_DelayRules_Branch_Current] ON [DelayRules]([BranchId],[IsCurrent]);
""");
    }

    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.Sql("DROP TABLE [DelayRules]; DROP TABLE [TechnicalTasks];");
    }
}
