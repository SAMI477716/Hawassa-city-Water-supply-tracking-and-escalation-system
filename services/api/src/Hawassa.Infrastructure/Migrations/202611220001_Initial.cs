using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;

namespace Hawassa.Infrastructure.Migrations;

[DbContext(typeof(HawassaDbContext))]
[Migration("202611220001_Initial")]
public sealed class Initial : Migration
{
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.Sql("""
CREATE TABLE [Branches] (
  [Id] uniqueidentifier NOT NULL PRIMARY KEY, [Code] nvarchar(12) NOT NULL, [Name] nvarchar(120) NOT NULL, [IsActive] bit NOT NULL,
  CONSTRAINT [AK_Branches_Code] UNIQUE ([Code])
);
CREATE TABLE [Accounts] (
  [Id] uniqueidentifier NOT NULL PRIMARY KEY, [ClerkSubject] nvarchar(200) NOT NULL, [DisplayName] nvarchar(160) NOT NULL,
  [Kind] int NOT NULL, [IsActive] bit NOT NULL, [PreferredLocale] nvarchar(8) NOT NULL, [BranchId] uniqueidentifier NULL, [RoleCode] nvarchar(60) NULL,
  CONSTRAINT [AK_Accounts_ClerkSubject] UNIQUE ([ClerkSubject]), CONSTRAINT [FK_Accounts_Branches] FOREIGN KEY ([BranchId]) REFERENCES [Branches]([Id])
);
CREATE TABLE [Households] (
  [Id] uniqueidentifier NOT NULL PRIMARY KEY, [CitizenAccountId] uniqueidentifier NULL, [CreatedAt] datetimeoffset NOT NULL,
  CONSTRAINT [FK_Households_Accounts] FOREIGN KEY ([CitizenAccountId]) REFERENCES [Accounts]([Id])
);
CREATE UNIQUE INDEX [IX_Households_CitizenAccountId] ON [Households]([CitizenAccountId]) WHERE [CitizenAccountId] IS NOT NULL;
CREATE TABLE [Properties] (
  [Id] uniqueidentifier NOT NULL PRIMARY KEY, [HouseholdId] uniqueidentifier NOT NULL, [BranchId] uniqueidentifier NOT NULL,
  [Label] nvarchar(100) NOT NULL, [Address] nvarchar(500) NOT NULL, [WaterCustomerNumber] nvarchar(80) NULL,
  CONSTRAINT [FK_Properties_Households] FOREIGN KEY ([HouseholdId]) REFERENCES [Households]([Id]),
  CONSTRAINT [FK_Properties_Branches] FOREIGN KEY ([BranchId]) REFERENCES [Branches]([Id])
);
CREATE UNIQUE INDEX [IX_Properties_Branch_Customer] ON [Properties]([BranchId],[WaterCustomerNumber]) WHERE [WaterCustomerNumber] IS NOT NULL;
CREATE TABLE [Cases] (
  [Id] uniqueidentifier NOT NULL PRIMARY KEY, [Reference] nvarchar(32) NOT NULL, [Kind] int NOT NULL, [CategoryCode] nvarchar(80) NOT NULL,
  [HouseholdId] uniqueidentifier NOT NULL, [PropertyId] uniqueidentifier NOT NULL, [BranchId] uniqueidentifier NOT NULL,
  [LocationSnapshot] nvarchar(500) NOT NULL, [Description] nvarchar(4000) NOT NULL, [DetailsJson] nvarchar(max) NOT NULL,
  [Source] nvarchar(30) NOT NULL, [RelatedRequestId] uniqueidentifier NULL, [Status] int NOT NULL, [SubmittedAt] datetimeoffset NOT NULL,
  [AcceptedAt] datetimeoffset NULL, [ResolvedAt] datetimeoffset NULL, [AssignedStaffId] uniqueidentifier NULL, [Version] int NOT NULL,
  [RowVersion] rowversion NOT NULL,
  CONSTRAINT [AK_Cases_Reference] UNIQUE ([Reference]),
  CONSTRAINT [FK_Cases_Households] FOREIGN KEY ([HouseholdId]) REFERENCES [Households]([Id]),
  CONSTRAINT [FK_Cases_Properties] FOREIGN KEY ([PropertyId]) REFERENCES [Properties]([Id]),
  CONSTRAINT [FK_Cases_Branches] FOREIGN KEY ([BranchId]) REFERENCES [Branches]([Id]),
  CONSTRAINT [FK_Cases_Assignee] FOREIGN KEY ([AssignedStaffId]) REFERENCES [Accounts]([Id]),
  CONSTRAINT [FK_Cases_Related] FOREIGN KEY ([RelatedRequestId]) REFERENCES [Cases]([Id])
);
CREATE INDEX [IX_Cases_Branch_Status_Submitted] ON [Cases]([BranchId],[Status],[SubmittedAt]);
CREATE INDEX [IX_Cases_Household_Submitted] ON [Cases]([HouseholdId],[SubmittedAt]);
CREATE INDEX [IX_Cases_AssignedStaffId] ON [Cases]([AssignedStaffId]);
CREATE TABLE [CaseActivities] (
  [Id] uniqueidentifier NOT NULL PRIMARY KEY, [CaseId] uniqueidentifier NOT NULL, [ActorAccountId] uniqueidentifier NOT NULL,
  [Type] nvarchar(40) NOT NULL, [Status] int NULL, [Note] nvarchar(3000) NOT NULL, [Visibility] int NOT NULL, [CreatedAt] datetimeoffset NOT NULL,
  CONSTRAINT [FK_CaseActivities_Cases] FOREIGN KEY ([CaseId]) REFERENCES [Cases]([Id]) ON DELETE CASCADE,
  CONSTRAINT [FK_CaseActivities_Accounts] FOREIGN KEY ([ActorAccountId]) REFERENCES [Accounts]([Id])
);
CREATE INDEX [IX_CaseActivities_Case_Created] ON [CaseActivities]([CaseId],[CreatedAt]);
CREATE TABLE [Escalations] (
  [Id] uniqueidentifier NOT NULL PRIMARY KEY, [CaseId] uniqueidentifier NOT NULL, [InitiatedById] uniqueidentifier NOT NULL,
  [Reason] nvarchar(2000) NOT NULL, [Status] int NOT NULL, [ReviewerId] uniqueidentifier NULL, [Response] nvarchar(3000) NULL,
  [CreatedAt] datetimeoffset NOT NULL, [ResolvedAt] datetimeoffset NULL, [RowVersion] rowversion NOT NULL,
  CONSTRAINT [FK_Escalations_Cases] FOREIGN KEY ([CaseId]) REFERENCES [Cases]([Id]) ON DELETE CASCADE,
  CONSTRAINT [FK_Escalations_Initiator] FOREIGN KEY ([InitiatedById]) REFERENCES [Accounts]([Id]),
  CONSTRAINT [FK_Escalations_Reviewer] FOREIGN KEY ([ReviewerId]) REFERENCES [Accounts]([Id])
);
CREATE INDEX [IX_Escalations_Case_Status] ON [Escalations]([CaseId],[Status]);
CREATE TABLE [Notifications] (
  [Id] uniqueidentifier NOT NULL PRIMARY KEY, [RecipientAccountId] uniqueidentifier NOT NULL, [CaseId] uniqueidentifier NULL,
  [EventType] nvarchar(60) NOT NULL, [Title] nvarchar(200) NOT NULL, [Body] nvarchar(1000) NOT NULL, [CreatedAt] datetimeoffset NOT NULL, [ReadAt] datetimeoffset NULL,
  CONSTRAINT [FK_Notifications_Accounts] FOREIGN KEY ([RecipientAccountId]) REFERENCES [Accounts]([Id]) ON DELETE CASCADE,
  CONSTRAINT [FK_Notifications_Cases] FOREIGN KEY ([CaseId]) REFERENCES [Cases]([Id]) ON DELETE CASCADE
);
CREATE INDEX [IX_Notifications_Recipient_Read] ON [Notifications]([RecipientAccountId],[ReadAt]);
CREATE TABLE [IdempotencyRecords] (
  [Id] uniqueidentifier NOT NULL PRIMARY KEY, [AccountId] uniqueidentifier NOT NULL, [Key] nvarchar(100) NOT NULL,
  [RequestHash] nvarchar(64) NOT NULL, [CaseId] uniqueidentifier NOT NULL, [CreatedAt] datetimeoffset NOT NULL,
  CONSTRAINT [FK_Idempotency_Accounts] FOREIGN KEY ([AccountId]) REFERENCES [Accounts]([Id]) ON DELETE CASCADE,
  CONSTRAINT [FK_Idempotency_Cases] FOREIGN KEY ([CaseId]) REFERENCES [Cases]([Id])
);
CREATE UNIQUE INDEX [IX_Idempotency_Account_Key] ON [IdempotencyRecords]([AccountId],[Key]);
CREATE TABLE [AuditEvents] (
  [Id] uniqueidentifier NOT NULL PRIMARY KEY, [ActorAccountId] uniqueidentifier NOT NULL, [EventType] nvarchar(80) NOT NULL,
  [ResourceType] nvarchar(60) NOT NULL, [ResourceId] nvarchar(100) NOT NULL, [MetadataJson] nvarchar(max) NOT NULL, [CreatedAt] datetimeoffset NOT NULL,
  CONSTRAINT [FK_AuditEvents_Accounts] FOREIGN KEY ([ActorAccountId]) REFERENCES [Accounts]([Id])
);
CREATE INDEX [IX_AuditEvents_CreatedAt] ON [AuditEvents]([CreatedAt]);

INSERT INTO [Branches] ([Id],[Code],[Name],[IsActive]) VALUES
('10000000-0000-0000-0000-000000000001','DO','Dato Odahe',1),('10000000-0000-0000-0000-000000000002','HA','Hawela Tula',1),
('10000000-0000-0000-0000-000000000003','AD','Addis Ketema',1),('10000000-0000-0000-0000-000000000004','ME','Menaharia',1),
('10000000-0000-0000-0000-000000000005','TA','Tabor',1),('10000000-0000-0000-0000-000000000006','MI','Misrak',1);
INSERT INTO [Accounts] ([Id],[ClerkSubject],[DisplayName],[Kind],[IsActive],[PreferredLocale],[BranchId],[RoleCode]) VALUES
('20000000-0000-0000-0000-000000000001','demo_citizen_hana','Hana Tesfaye',0,1,'en',NULL,NULL),
('20000000-0000-0000-0000-000000000002','demo_staff_bekele','Bekele Tesfaye',1,1,'en','10000000-0000-0000-0000-000000000001','customer_service_head');
INSERT INTO [Households] ([Id],[CitizenAccountId],[CreatedAt]) VALUES ('30000000-0000-0000-0000-000000000001','20000000-0000-0000-0000-000000000001','2026-01-01T00:00:00+00:00');
INSERT INTO [Properties] ([Id],[HouseholdId],[BranchId],[Label],[Address],[WaterCustomerNumber]) VALUES
('40000000-0000-0000-0000-000000000001','30000000-0000-0000-0000-000000000001','10000000-0000-0000-0000-000000000001','Primary home','Dato Odahe, Tabor sub-city','DO-10482'),
('40000000-0000-0000-0000-000000000002','30000000-0000-0000-0000-000000000001','10000000-0000-0000-0000-000000000001','Family shop','Piazza Road, Dato Odahe','DO-22109');
""");
    }

    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.Sql("""
DROP TABLE [AuditEvents]; DROP TABLE [IdempotencyRecords]; DROP TABLE [Notifications]; DROP TABLE [Escalations];
DROP TABLE [CaseActivities]; DROP TABLE [Cases]; DROP TABLE [Properties]; DROP TABLE [Households]; DROP TABLE [Accounts]; DROP TABLE [Branches];
""");
    }
}
