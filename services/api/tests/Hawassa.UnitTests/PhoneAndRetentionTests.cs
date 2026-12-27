using Hawassa.Domain;
using Xunit;

namespace Hawassa.UnitTests;

public sealed class PhoneAndRetentionTests
{
    [Theory]
    [InlineData("+251 911 223344", "+251911223344")]
    [InlineData("0911223344", "+251911223344")]
    [InlineData("911223344", "+251911223344")]
    [InlineData("251711223344", "+251711223344")]
    public void Normalizes_ethiopian_mobiles(string input, string expected)
    {
        Assert.True(PhoneNumbers.TryNormalizeEthiopia(input, out var e164));
        Assert.Equal(expected, e164);
    }

    [Theory]
    [InlineData("12345")]
    [InlineData("+1 202 555 0100")]
    [InlineData("")]
    public void Rejects_invalid_phones(string input)
    {
        Assert.False(PhoneNumbers.TryNormalizeEthiopia(input, out _));
    }

    [Fact]
    public void Code_hash_is_stable_and_salted()
    {
        var id = Guid.Parse("aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee");
        var hash = PhoneNumbers.HashCode(id, "123456");
        Assert.Equal(64, hash.Length);
        Assert.Equal(hash, PhoneNumbers.HashCode(id, "123456"));
        Assert.NotEqual(hash, PhoneNumbers.HashCode(id, "123457"));
        Assert.NotEqual(hash, PhoneNumbers.HashCode(Guid.NewGuid(), "123456"));
    }
}

internal sealed class FrozenClock(DateTimeOffset now) : IClock
{
    public DateTimeOffset UtcNow { get; } = now;
}
