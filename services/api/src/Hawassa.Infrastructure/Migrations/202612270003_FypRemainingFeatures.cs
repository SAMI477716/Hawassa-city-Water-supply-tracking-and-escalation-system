using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.EntityFrameworkCore.Migrations;

namespace Hawassa.Infrastructure.Migrations;

[DbContext(typeof(HawassaDbContext))]
[Migration("202612270003_FypRemainingFeatures")]
public sealed class FypRemainingFeatures : Migration
{
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.Sql("ALTER TABLE [Accounts] ADD [PhoneE164] nvarchar(20) NULL;");
        migrationBuilder.Sql("CREATE UNIQUE INDEX [IX_Accounts_PhoneE164] ON [Accounts]([PhoneE164]) WHERE [PhoneE164] IS NOT NULL;");
        migrationBuilder.Sql("""
CREATE TABLE [ServiceCategories] (
  [Id] uniqueidentifier NOT NULL PRIMARY KEY,
  [Code] nvarchar(80) NOT NULL,
  [Kind] int NOT NULL,
  [Domain] nvarchar(20) NOT NULL,
  [DefaultTaskKind] nvarchar(20) NULL,
  [Icon] nvarchar(40) NOT NULL,
  [NameEn] nvarchar(200) NOT NULL,
  [NameAm] nvarchar(200) NOT NULL,
  [NameSid] nvarchar(200) NOT NULL,
  [DescriptionEn] nvarchar(500) NOT NULL,
  [DescriptionAm] nvarchar(500) NOT NULL,
  [DescriptionSid] nvarchar(500) NOT NULL,
  [IsActive] bit NOT NULL,
  [SortOrder] int NOT NULL
);
""");
        migrationBuilder.Sql("CREATE UNIQUE INDEX [IX_ServiceCategories_Code] ON [ServiceCategories]([Code]);");
        migrationBuilder.Sql("""
CREATE TABLE [PropertyClaims] (
  [Id] uniqueidentifier NOT NULL PRIMARY KEY,
  [Reference] nvarchar(32) NOT NULL,
  [HouseholdId] uniqueidentifier NOT NULL,
  [RequestedByAccountId] uniqueidentifier NOT NULL,
  [BranchId] uniqueidentifier NOT NULL,
  [Label] nvarchar(100) NOT NULL,
  [Address] nvarchar(500) NOT NULL,
  [WaterCustomerNumber] nvarchar(80) NULL,
  [Note] nvarchar(2000) NOT NULL,
  [Status] int NOT NULL,
  [ReviewerId] uniqueidentifier NULL,
  [DecisionNote] nvarchar(2000) NULL,
  [CreatedAt] datetimeoffset NOT NULL,
  [DecidedAt] datetimeoffset NULL,
  [ResultingPropertyId] uniqueidentifier NULL,
  CONSTRAINT [AK_PropertyClaims_Reference] UNIQUE ([Reference]),
  CONSTRAINT [FK_PropertyClaims_Households] FOREIGN KEY ([HouseholdId]) REFERENCES [Households]([Id]),
  CONSTRAINT [FK_PropertyClaims_Requester] FOREIGN KEY ([RequestedByAccountId]) REFERENCES [Accounts]([Id]),
  CONSTRAINT [FK_PropertyClaims_Branches] FOREIGN KEY ([BranchId]) REFERENCES [Branches]([Id]),
  CONSTRAINT [FK_PropertyClaims_Reviewer] FOREIGN KEY ([ReviewerId]) REFERENCES [Accounts]([Id]),
  CONSTRAINT [FK_PropertyClaims_Property] FOREIGN KEY ([ResultingPropertyId]) REFERENCES [Properties]([Id])
);
""");
        migrationBuilder.Sql("CREATE INDEX [IX_PropertyClaims_Branch_Status] ON [PropertyClaims]([BranchId],[Status]);");
        migrationBuilder.Sql("""
CREATE TABLE [Attachments] (
  [Id] uniqueidentifier NOT NULL PRIMARY KEY,
  [UploaderAccountId] uniqueidentifier NOT NULL,
  [CaseId] uniqueidentifier NULL,
  [FileName] nvarchar(200) NOT NULL,
  [ContentType] nvarchar(100) NOT NULL,
  [SizeBytes] bigint NOT NULL,
  [StorageKey] nvarchar(260) NOT NULL,
  [CreatedAt] datetimeoffset NOT NULL,
  [ConsumedAt] datetimeoffset NULL,
  CONSTRAINT [FK_Attachments_Uploader] FOREIGN KEY ([UploaderAccountId]) REFERENCES [Accounts]([Id]),
  CONSTRAINT [FK_Attachments_Cases] FOREIGN KEY ([CaseId]) REFERENCES [Cases]([Id]) ON DELETE SET NULL
);
""");
        migrationBuilder.Sql("CREATE INDEX [IX_Attachments_Uploader_Consumed] ON [Attachments]([UploaderAccountId],[ConsumedAt]);");
        migrationBuilder.Sql("""
CREATE TABLE [TelegramChallenges] (
  [Id] uniqueidentifier NOT NULL PRIMARY KEY,
  [PhoneE164] nvarchar(20) NOT NULL,
  [CodeHash] nvarchar(64) NOT NULL,
  [Attempts] int NOT NULL,
  [ExpiresAt] datetimeoffset NOT NULL,
  [CreatedAt] datetimeoffset NOT NULL,
  [ConsumedAt] datetimeoffset NULL,
  [LastSentAt] datetimeoffset NULL
);
""");
        migrationBuilder.Sql("CREATE INDEX [IX_TelegramChallenges_Phone_Created] ON [TelegramChallenges]([PhoneE164],[CreatedAt]);");
        migrationBuilder.Sql("""
CREATE TABLE [RetentionRuns] (
  [Id] uniqueidentifier NOT NULL PRIMARY KEY,
  [StartedAt] datetimeoffset NOT NULL,
  [FinishedAt] datetimeoffset NULL,
  [CasesPurged] int NOT NULL,
  [AttachmentsPurged] int NOT NULL,
  [Status] nvarchar(20) NOT NULL,
  [SummaryJson] nvarchar(max) NOT NULL
);
""");
        migrationBuilder.Sql("""
INSERT INTO [ServiceCategories] ([Id],[Code],[Kind],[Domain],[DefaultTaskKind],[Icon],[NameEn],[NameAm],[NameSid],[DescriptionEn],[DescriptionAm],[DescriptionSid],[IsActive],[SortOrder]) VALUES
('50000000-0000-0000-0000-000000000001', N'new_connection', 0, N'water', N'survey', N'home', N'New water connection', N'አዲስ የውሃ ግንኙነት', N'Haaro dancha xaado', N'Connect a new home or property.', N'አዲስ ቤት ወይም ንብረት ያገናኙ።', N'Haaro mine woy uurrinsha xaadisi.', 1, 10),
('50000000-0000-0000-0000-000000000002', N'meter_inspection', 0, N'water', N'survey', N'gauge', N'Meter inspection', N'የቆጣሪ ምርመራ', N'Meetire qorowo', N'Request a check for meter faults.', N'የቆጣሪ ችግኝ እንዲመረመር ይጠይቁ።', N'Meetire xibbi qoratama gaafadhu.', 1, 20),
('50000000-0000-0000-0000-000000000003', N'meter_replacement', 0, N'water', N'plumbing', N'refresh', N'Meter replacement', N'የቆጣሪ መቀየር', N'Meetire soorro', N'Replace a damaged or old meter.', N'የተበላሸ ወይም ያረጀ ቆጣሪ ይቀይሩ።', N'Meetire hooggino soorri.', 1, 30),
('50000000-0000-0000-0000-000000000004', N'reconnection', 0, N'water', N'plumbing', N'drop', N'Water reconnection', N'የውሃ ዳግም ግንኙነት', N'Dancha galagalte xaado', N'Restore service to a connected property.', N'የተቋረጠ አገልግሎት መልሰው ያገናኙ።', N'Tiniqantino owaante galagalte xaadisi.', 1, 40),
('50000000-0000-0000-0000-000000000005', N'new_sewerage_connection', 0, N'sewerage', N'survey', N'pipe', N'New sewerage connection', N'አዲስ የፍሳሽ ግንኙነት', N'Haaro finca xaado', N'Connect a property to the sewerage network.', N'ንብረትን ከፍሳሽ መስመር ጋር ያገናኙ።', N'Uurrinsha finca sare xaadisi.', 1, 50),
('50000000-0000-0000-0000-000000000006', N'sewerage_blockage', 0, N'sewerage', N'plumbing', N'alert', N'Sewerage blockage / overflow', N'የፍሳሽ መዘጋት ወይም መፍሰስ', N'Finca cufama woy bu''a', N'Report a blocked or overflowing sewerage line.', N'የተዘጋ ወይም የሚፈስ የፍሳሽ መስመር ያሳውቁ።', N'Cufamino woy bu''antino finca riporte assi.', 1, 60),
('50000000-0000-0000-0000-000000000007', N'sewerage_line_inspection', 0, N'sewerage', N'survey', N'search', N'Sewerage line inspection', N'የፍሳሽ መስመር ምርመራ', N'Finca sare qorowo', N'Request an inspection of a sewerage line.', N'የፍሳሽ መስመር እንዲመረመር ይጠይቁ።', N'Finca sare qoratama gaafadhu.', 1, 70),
('50000000-0000-0000-0000-000000000008', N'service_delay', 1, N'water', NULL, N'clock', N'Service delay', N'የአገልግሎት መዘግየት', N'Owaante seerama', N'Report a request taking too long.', N'የዘገየ ጥያቄ ሪፖርት ያድርጉ።', N'Seerantino owaante riporte assi.', 1, 80),
('50000000-0000-0000-0000-000000000009', N'unusual_meter_reading', 1, N'water', NULL, N'gauge', N'Unusual meter reading', N'ያልተለመደ የቆጣሪ ንባብ', N'Mithe meetire nabbawa', N'Question a meter reading.', N'የቆጣሪ ንባብን ያስመርምሩ።', N'Meetire nabbawa worooga gaafadhu.', 1, 90),
('50000000-0000-0000-0000-000000000010', N'payment_discrepancy', 1, N'water', NULL, N'receipt', N'Payment discrepancy', N'የክፍያ ልዩነት', N'Baasi badooshshe', N'Report a receipt or payment mismatch.', N'የደረሰኝ ወይም የክፍያ ልዩነት ያሳውቁ።', N'Risiite woy baasi badooshshe riporte assi.', 1, 100),
('50000000-0000-0000-0000-000000000011', N'other_complaint', 1, N'water', NULL, N'message', N'Other complaint', N'ሌላ ቅሬታ', N'Wole daafo', N'Tell us about another service issue.', N'ስለ ሌላ የአገልግሎት ችግኝ ይንገሩን።', N'Wole owaante daafira ane noo yite.', 1, 110);
""");
    }

    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.Sql("DROP TABLE [RetentionRuns];");
        migrationBuilder.Sql("DROP TABLE [TelegramChallenges];");
        migrationBuilder.Sql("DROP TABLE [Attachments];");
        migrationBuilder.Sql("DROP TABLE [PropertyClaims];");
        migrationBuilder.Sql("DROP TABLE [ServiceCategories];");
        migrationBuilder.Sql("DROP INDEX [IX_Accounts_PhoneE164] ON [Accounts];");
        migrationBuilder.Sql("ALTER TABLE [Accounts] DROP COLUMN [PhoneE164];");
    }
}
