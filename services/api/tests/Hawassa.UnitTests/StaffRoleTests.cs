using Hawassa.Domain;
using Xunit;

namespace Hawassa.UnitTests;

public sealed class StaffRoleTests
{
    [Fact]
    public void Known_roles_match_the_approved_use_case_set()
    {
        Assert.Equal(6, StaffRoles.All.Length);
        Assert.Contains(StaffRoles.CustomerServiceHead, StaffRoles.All);
        Assert.Contains(StaffRoles.Surveyor, StaffRoles.All);
        Assert.False(StaffRoles.IsKnown("head_office"));
        Assert.True(StaffRoles.IsKnown("branch_manager"));
    }
}
