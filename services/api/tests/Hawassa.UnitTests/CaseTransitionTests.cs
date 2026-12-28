using Hawassa.Domain;
using Xunit;

namespace Hawassa.UnitTests;

public sealed class CaseTransitionTests
{
    private readonly Guid _actor = Guid.NewGuid();

    [Fact]
    public void Submitted_case_can_be_accepted()
    {
        var item = NewCase(); var now = DateTimeOffset.UtcNow;
        item.Transition(CaseStatus.UnderReview, _actor, "Review started.", Visibility.Citizen, now);
        Assert.Equal(CaseStatus.UnderReview, item.Status); Assert.Equal(now, item.AcceptedAt); Assert.Equal(2, item.Version);
    }

    [Fact]
    public void Submitted_case_cannot_be_closed_directly()
    {
        var item = NewCase(); var error = Assert.Throws<DomainRuleException>(() => item.Transition(CaseStatus.Closed, _actor, "Closing case.", Visibility.Citizen, DateTimeOffset.UtcNow));
        Assert.Equal("invalid_status_transition", error.Code);
    }

    [Fact]
    public void Closure_requires_a_visible_explanation()
    {
        var item = NewCase(); item.Transition(CaseStatus.UnderReview, _actor, "Review started.", Visibility.Citizen, DateTimeOffset.UtcNow); item.Transition(CaseStatus.Resolved, _actor, "Issue resolved.", Visibility.Citizen, DateTimeOffset.UtcNow);
        var error = Assert.Throws<DomainRuleException>(() => item.Transition(CaseStatus.Closed, _actor, "Done", Visibility.Citizen, DateTimeOffset.UtcNow));
        Assert.Equal("explanation_required", error.Code);
    }

    [Fact]
    public void Staff_can_correct_a_posted_status_note()
    {
        var item = NewCase();
        item.Transition(CaseStatus.UnderReview, _actor, "Wrong note.", Visibility.Citizen, DateTimeOffset.UtcNow);
        var activity = item.Activities.Single(x => x.Status == CaseStatus.UnderReview);
        item.CorrectActivityNote(activity.Id, "Documents received. Review continues.");
        Assert.Equal("Documents received. Review continues.", activity.Note);
        Assert.Equal(3, item.Version);
    }

    [Fact]
    public void Original_submission_note_cannot_be_edited()
    {
        var item = NewCase();
        item.Activities.Add(new CaseActivity
        {
            CaseId = item.Id,
            ActorAccountId = _actor,
            Type = "status",
            Status = CaseStatus.Submitted,
            Note = "Application received.",
            Visibility = Visibility.Citizen
        });
        var error = Assert.Throws<DomainRuleException>(() => item.CorrectActivityNote(item.Activities[0].Id, "Changed."));
        Assert.Equal("activity_not_editable", error.Code);
    }

    private static ServiceCase NewCase() => new()
    {
        Reference = "HWS-TEST-0001", Kind = CaseKind.ServiceRequest, CategoryCode = "new_connection",
        HouseholdId = Guid.NewGuid(), PropertyId = Guid.NewGuid(), BranchId = Guid.NewGuid(),
        LocationSnapshot = "Synthetic address", Description = "Synthetic test request"
    };
}
