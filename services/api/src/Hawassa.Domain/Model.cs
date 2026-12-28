namespace Hawassa.Domain;

public enum AccountKind { Citizen, Staff }
public enum CaseKind { ServiceRequest, Complaint }
public enum CaseStatus { Submitted, UnderReview, AwaitingInformation, Assigned, InProgress, Resolved, Closed, Rejected }
public enum Visibility { Citizen, Staff }
public enum EscalationStatus { PendingReview, UnderReview, Referred, Resolved }
public enum TaskKind { Survey, Plumbing }
public enum TechnicalTaskStatus { Assigned, Accepted, InProgress, Completed, Returned, Verified }
public enum PropertyClaimStatus { Pending, Approved, Rejected }

public sealed class Branch
{
    public Guid Id { get; init; } = Guid.NewGuid();
    public required string Code { get; init; }
    public required string Name { get; set; }
    public bool IsActive { get; set; } = true;
}

public sealed class Account
{
    public Guid Id { get; init; } = Guid.NewGuid();
    public required string ClerkSubject { get; set; }
    public required string DisplayName { get; set; }
    public AccountKind Kind { get; init; }
    public bool IsActive { get; set; } = true;
    public string PreferredLocale { get; set; } = "en";
    public Guid? BranchId { get; set; }
    public string? RoleCode { get; set; }
    public string? PhoneE164 { get; set; }
}

public sealed class Household
{
    public Guid Id { get; init; } = Guid.NewGuid();
    public Guid? CitizenAccountId { get; set; }
    public DateTimeOffset CreatedAt { get; init; } = DateTimeOffset.UtcNow;
}

public sealed class Property
{
    public Guid Id { get; init; } = Guid.NewGuid();
    public required Guid HouseholdId { get; set; }
    public required Guid BranchId { get; init; }
    public required string Label { get; set; }
    public required string Address { get; set; }
    public string? WaterCustomerNumber { get; set; }
}

public sealed class ServiceCase
{
    public Guid Id { get; init; } = Guid.NewGuid();
    public required string Reference { get; init; }
    public required CaseKind Kind { get; init; }
    public required string CategoryCode { get; init; }
    public required Guid HouseholdId { get; init; }
    public required Guid PropertyId { get; init; }
    public required Guid BranchId { get; init; }
    public required string LocationSnapshot { get; init; }
    public required string Description { get; init; }
    public string DetailsJson { get; init; } = "{}";
    public string Source { get; init; } = "citizen_web";
    public Guid? RelatedRequestId { get; init; }
    public CaseStatus Status { get; private set; } = CaseStatus.Submitted;
    public DateTimeOffset SubmittedAt { get; init; } = DateTimeOffset.UtcNow;
    public DateTimeOffset? AcceptedAt { get; private set; }
    public DateTimeOffset? ResolvedAt { get; private set; }
    public Guid? AssignedStaffId { get; private set; }
    public int Version { get; private set; } = 1;
    public byte[] RowVersion { get; set; } = [];
    public List<CaseActivity> Activities { get; } = [];

    public void Transition(CaseStatus target, Guid actorId, string note, Visibility visibility, DateTimeOffset now)
    {
        if (!AllowedTransitions.TryGetValue(Status, out var allowed) || !allowed.Contains(target))
            throw new DomainRuleException("invalid_status_transition", $"Cannot move {Status} to {target}.");
        if (target is CaseStatus.Closed or CaseStatus.Rejected && note.Trim().Length < 8)
            throw new DomainRuleException("explanation_required", "Closure and rejection require a citizen-visible explanation.");
        if (target == CaseStatus.AwaitingInformation && note.Trim().Length < 12)
            throw new DomainRuleException("information_request_required", "Explain what information is needed from the citizen.");

        Status = target;
        Version++;
        if (target == CaseStatus.UnderReview && AcceptedAt is null) AcceptedAt = now;
        if (target == CaseStatus.Resolved) ResolvedAt = now;
        Activities.Add(new CaseActivity { CaseId = Id, ActorAccountId = actorId, Type = "status", Status = target, Note = note.Trim(), Visibility = visibility, CreatedAt = now });
    }

    public void Assign(Guid staffId, Guid actorId, string note, DateTimeOffset now)
    {
        if (Status is not (CaseStatus.UnderReview or CaseStatus.Assigned))
            throw new DomainRuleException("invalid_status_transition", "Only a case under review can be assigned.");
        AssignedStaffId = staffId;
        if (Status != CaseStatus.Assigned) Transition(CaseStatus.Assigned, actorId, note, Visibility.Citizen, now);
    }

    public void PublishUpdate(Guid actorId, string note, Visibility visibility, DateTimeOffset now)
    {
        if (Status is CaseStatus.Closed or CaseStatus.Rejected)
            throw new DomainRuleException("case_not_mutable", "Closed and rejected cases cannot receive progress updates.");
        if (note.Trim().Length < 3)
            throw new DomainRuleException("note_required", "A progress note is required.");
        Version++;
        Activities.Add(new CaseActivity { CaseId = Id, ActorAccountId = actorId, Type = "progress", Status = Status, Note = note.Trim(), Visibility = visibility, CreatedAt = now });
    }

    public void CorrectActivityNote(Guid activityId, string note)
    {
        var activity = Activities.SingleOrDefault(x => x.Id == activityId)
            ?? throw new DomainRuleException("activity_not_found", "That timeline entry was not found.");
        if (activity.Type is not ("status" or "progress"))
            throw new DomainRuleException("activity_not_editable", "Only status and progress messages can be edited.");
        if (activity.Type == "status" && activity.Status == CaseStatus.Submitted)
            throw new DomainRuleException("activity_not_editable", "The original submission message cannot be edited.");
        var trimmed = note.Trim();
        if (trimmed.Length < 3)
            throw new DomainRuleException("note_required", "Enter the corrected citizen-visible message.");
        activity.Note = trimmed;
        Version++;
    }

    private static readonly IReadOnlyDictionary<CaseStatus, CaseStatus[]> AllowedTransitions = new Dictionary<CaseStatus, CaseStatus[]>
    {
        [CaseStatus.Submitted] = [CaseStatus.UnderReview, CaseStatus.Rejected],
        [CaseStatus.UnderReview] = [CaseStatus.AwaitingInformation, CaseStatus.Assigned, CaseStatus.InProgress, CaseStatus.Resolved, CaseStatus.Rejected],
        [CaseStatus.AwaitingInformation] = [CaseStatus.UnderReview, CaseStatus.Assigned],
        [CaseStatus.Assigned] = [CaseStatus.AwaitingInformation, CaseStatus.InProgress],
        [CaseStatus.InProgress] = [CaseStatus.AwaitingInformation, CaseStatus.Resolved],
        [CaseStatus.Resolved] = [CaseStatus.Closed],
        [CaseStatus.Closed] = [],
        [CaseStatus.Rejected] = []
    };
}

public sealed class CaseActivity
{
    public Guid Id { get; init; } = Guid.NewGuid();
    public required Guid CaseId { get; init; }
    public required Guid ActorAccountId { get; init; }
    public required string Type { get; init; }
    public CaseStatus? Status { get; init; }
    public required string Note { get; set; }
    public Visibility Visibility { get; init; }
    public DateTimeOffset CreatedAt { get; init; } = DateTimeOffset.UtcNow;
}

public sealed class Escalation
{
    public Guid Id { get; init; } = Guid.NewGuid();
    public required Guid CaseId { get; init; }
    public required Guid InitiatedById { get; init; }
    public required string Reason { get; init; }
    public EscalationStatus Status { get; set; } = EscalationStatus.PendingReview;
    public Guid? ReviewerId { get; set; }
    public string? Response { get; set; }
    public DateTimeOffset CreatedAt { get; init; } = DateTimeOffset.UtcNow;
    public DateTimeOffset? ResolvedAt { get; set; }
    public byte[] RowVersion { get; set; } = [];
}

public sealed class Notification
{
    public Guid Id { get; init; } = Guid.NewGuid();
    public required Guid RecipientAccountId { get; init; }
    public Guid? CaseId { get; init; }
    public required string EventType { get; init; }
    public required string Title { get; init; }
    public required string Body { get; init; }
    public DateTimeOffset CreatedAt { get; init; } = DateTimeOffset.UtcNow;
    public DateTimeOffset? ReadAt { get; set; }
}

public sealed class IdempotencyRecord
{
    public Guid Id { get; init; } = Guid.NewGuid();
    public required Guid AccountId { get; init; }
    public required string Key { get; init; }
    public required string RequestHash { get; init; }
    public required Guid CaseId { get; init; }
    public DateTimeOffset CreatedAt { get; init; } = DateTimeOffset.UtcNow;
}

public sealed class AuditEvent
{
    public Guid Id { get; init; } = Guid.NewGuid();
    public required Guid ActorAccountId { get; init; }
    public required string EventType { get; init; }
    public required string ResourceType { get; init; }
    public required string ResourceId { get; init; }
    public string MetadataJson { get; init; } = "{}";
    public DateTimeOffset CreatedAt { get; init; } = DateTimeOffset.UtcNow;
}

public sealed class TechnicalTask
{
    public Guid Id { get; init; } = Guid.NewGuid();
    public required Guid CaseId { get; init; }
    public required TaskKind Kind { get; init; }
    public required Guid AssignedToAccountId { get; set; }
    public required Guid AssignedByAccountId { get; init; }
    public required string Instructions { get; set; }
    public TechnicalTaskStatus Status { get; set; } = TechnicalTaskStatus.Assigned;
    public string? Findings { get; set; }
    public string? ReturnReason { get; set; }
    public DateTimeOffset? DueAt { get; set; }
    public DateTimeOffset CreatedAt { get; init; } = DateTimeOffset.UtcNow;
    public DateTimeOffset? CompletedAt { get; set; }
    public DateTimeOffset? VerifiedAt { get; set; }
    public Guid? VerifiedById { get; set; }
    public byte[] RowVersion { get; set; } = [];
}

public sealed class DelayRule
{
    public Guid Id { get; init; } = Guid.NewGuid();
    public required Guid BranchId { get; init; }
    public required int ThresholdDays { get; init; }
    public required string EscalationRoute { get; init; }
    public required int Version { get; init; }
    public required Guid CreatedById { get; init; }
    public DateTimeOffset CreatedAt { get; init; } = DateTimeOffset.UtcNow;
    public bool IsCurrent { get; set; } = true;
}

public sealed class ServiceCategory
{
    public Guid Id { get; init; } = Guid.NewGuid();
    public required string Code { get; set; }
    public required CaseKind Kind { get; set; }
    public required string Domain { get; set; }
    public string? DefaultTaskKind { get; set; }
    public required string Icon { get; set; }
    public required string NameEn { get; set; }
    public required string NameAm { get; set; }
    public required string NameSid { get; set; }
    public required string DescriptionEn { get; set; }
    public required string DescriptionAm { get; set; }
    public required string DescriptionSid { get; set; }
    public bool IsActive { get; set; } = true;
    public int SortOrder { get; set; }
}

public sealed class PropertyClaim
{
    public Guid Id { get; init; } = Guid.NewGuid();
    public required string Reference { get; init; }
    public required Guid HouseholdId { get; init; }
    public required Guid RequestedByAccountId { get; init; }
    public required Guid BranchId { get; init; }
    public required string Label { get; set; }
    public required string Address { get; set; }
    public string? WaterCustomerNumber { get; set; }
    public string Note { get; set; } = "";
    public PropertyClaimStatus Status { get; set; } = PropertyClaimStatus.Pending;
    public Guid? ReviewerId { get; set; }
    public string? DecisionNote { get; set; }
    public DateTimeOffset CreatedAt { get; init; } = DateTimeOffset.UtcNow;
    public DateTimeOffset? DecidedAt { get; set; }
    public Guid? ResultingPropertyId { get; set; }
}

public sealed class Attachment
{
    public Guid Id { get; init; } = Guid.NewGuid();
    public required Guid UploaderAccountId { get; init; }
    public Guid? CaseId { get; set; }
    public required string FileName { get; init; }
    public required string ContentType { get; init; }
    public required long SizeBytes { get; init; }
    public required string StorageKey { get; init; }
    public DateTimeOffset CreatedAt { get; init; } = DateTimeOffset.UtcNow;
    public DateTimeOffset? ConsumedAt { get; set; }
}

public sealed class TelegramChallenge
{
    public Guid Id { get; init; } = Guid.NewGuid();
    public required string PhoneE164 { get; init; }
    public required string CodeHash { get; init; }
    public int Attempts { get; set; }
    public DateTimeOffset ExpiresAt { get; init; }
    public DateTimeOffset CreatedAt { get; init; } = DateTimeOffset.UtcNow;
    public DateTimeOffset? ConsumedAt { get; set; }
    public DateTimeOffset? LastSentAt { get; set; }
}

public sealed class RetentionRun
{
    public Guid Id { get; init; } = Guid.NewGuid();
    public DateTimeOffset StartedAt { get; init; } = DateTimeOffset.UtcNow;
    public DateTimeOffset? FinishedAt { get; set; }
    public int CasesPurged { get; set; }
    public int AttachmentsPurged { get; set; }
    public string Status { get; set; } = "running";
    public string SummaryJson { get; set; } = "{}";
}

public sealed class DomainRuleException(string code, string message) : Exception(message)
{
    public string Code { get; } = code;
}

public interface IClock
{
    DateTimeOffset UtcNow { get; }
}

public sealed class SystemClock : IClock
{
    public DateTimeOffset UtcNow => DateTimeOffset.UtcNow;
}
