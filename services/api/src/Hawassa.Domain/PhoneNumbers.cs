using System.Security.Cryptography;
using System.Text;
using System.Text.RegularExpressions;

namespace Hawassa.Domain;

public static class PhoneNumbers
{
    public static bool TryNormalizeEthiopia(string? raw, out string e164)
    {
        e164 = "";
        if (string.IsNullOrWhiteSpace(raw)) return false;
        var digits = Regex.Replace(raw, @"\D", "");
        if (digits.StartsWith("251") && digits.Length == 12) digits = digits[3..];
        if (digits.StartsWith("0") && digits.Length == 10) digits = digits[1..];
        if (digits.Length != 9 || digits[0] is not ('9' or '7')) return false;
        e164 = "+251" + digits;
        return true;
    }

    public static string HashCode(Guid challengeId, string code)
    {
        var bytes = SHA256.HashData(Encoding.UTF8.GetBytes($"{challengeId:N}:{code.Trim()}"));
        return Convert.ToHexString(bytes);
    }

    public static string NewCode() => RandomNumberGenerator.GetInt32(100000, 1000000).ToString("D6");
}
