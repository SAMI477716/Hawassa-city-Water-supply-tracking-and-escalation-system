using Hawassa.Domain;

namespace Hawassa.Infrastructure;

public static class CategorySeed
{
    public static readonly Guid NewConnection = Guid.Parse("50000000-0000-0000-0000-000000000001");
    public static readonly Guid MeterInspection = Guid.Parse("50000000-0000-0000-0000-000000000002");
    public static readonly Guid MeterReplacement = Guid.Parse("50000000-0000-0000-0000-000000000003");
    public static readonly Guid Reconnection = Guid.Parse("50000000-0000-0000-0000-000000000004");
    public static readonly Guid NewSewerage = Guid.Parse("50000000-0000-0000-0000-000000000005");
    public static readonly Guid SewerageBlockage = Guid.Parse("50000000-0000-0000-0000-000000000006");
    public static readonly Guid SewerageInspection = Guid.Parse("50000000-0000-0000-0000-000000000007");
    public static readonly Guid ServiceDelay = Guid.Parse("50000000-0000-0000-0000-000000000008");
    public static readonly Guid UnusualMeter = Guid.Parse("50000000-0000-0000-0000-000000000009");
    public static readonly Guid PaymentDiscrepancy = Guid.Parse("50000000-0000-0000-0000-000000000010");
    public static readonly Guid OtherComplaint = Guid.Parse("50000000-0000-0000-0000-000000000011");

    public static object[] Rows() =>
    [
        Row(NewConnection, "new_connection", CaseKind.ServiceRequest, "water", "survey", "home", 10,
            "New water connection", "አዲስ የውሃ ግንኙነት", "Haaro dancha xaado",
            "Connect a new home or property.", "አዲስ ቤት ወይም ንብረት ያገናኙ።", "Haaro mine woy uurrinsha xaadisi."),
        Row(MeterInspection, "meter_inspection", CaseKind.ServiceRequest, "water", "survey", "gauge", 20,
            "Meter inspection", "የቆጣሪ ምርመራ", "Meetire qorowo",
            "Request a check for meter faults.", "የቆጣሪ ችግኝ እንዲመረመር ይጠይቁ።", "Meetire xibbi qoratama gaafadhu."),
        Row(MeterReplacement, "meter_replacement", CaseKind.ServiceRequest, "water", "plumbing", "refresh", 30,
            "Meter replacement", "የቆጣሪ መቀየር", "Meetire soorro",
            "Replace a damaged or old meter.", "የተበላሸ ወይም ያረጀ ቆጣሪ ይቀይሩ።", "Meetire hooggino soorri."),
        Row(Reconnection, "reconnection", CaseKind.ServiceRequest, "water", "plumbing", "drop", 40,
            "Water reconnection", "የውሃ ዳግም ግንኙነት", "Dancha galagalte xaado",
            "Restore service to a connected property.", "የተቋረጠ አገልግሎት መልሰው ያገናኙ።", "Tiniqantino owaante galagalte xaadisi."),
        Row(NewSewerage, "new_sewerage_connection", CaseKind.ServiceRequest, "sewerage", "survey", "pipe", 50,
            "New sewerage connection", "አዲስ የፍሳሽ ግንኙነት", "Haaro finca xaado",
            "Connect a property to the sewerage network.", "ንብረትን ከፍሳሽ መስመር ጋር ያገናኙ።", "Uurrinsha finca sare xaadisi."),
        Row(SewerageBlockage, "sewerage_blockage", CaseKind.ServiceRequest, "sewerage", "plumbing", "alert", 60,
            "Sewerage blockage / overflow", "የፍሳሽ መዘጋት ወይም መፍሰስ", "Finca cufama woy bu'a",
            "Report a blocked or overflowing sewerage line.", "የተዘጋ ወይም የሚፈስ የፍሳሽ መስመር ያሳውቁ።", "Cufamino woy bu'antino finca riporte assi."),
        Row(SewerageInspection, "sewerage_line_inspection", CaseKind.ServiceRequest, "sewerage", "survey", "search", 70,
            "Sewerage line inspection", "የፍሳሽ መስመር ምርመራ", "Finca sare qorowo",
            "Request an inspection of a sewerage line.", "የፍሳሽ መስመር እንዲመረመር ይጠይቁ።", "Finca sare qoratama gaafadhu."),
        Row(ServiceDelay, "service_delay", CaseKind.Complaint, "water", null, "clock", 80,
            "Service delay", "የአገልግሎት መዘግየት", "Owaante seerama",
            "Report a request taking too long.", "የዘገየ ጥያቄ ሪፖርት ያድርጉ።", "Seerantino owaante riporte assi."),
        Row(UnusualMeter, "unusual_meter_reading", CaseKind.Complaint, "water", null, "gauge", 90,
            "Unusual meter reading", "ያልተለመደ የቆጣሪ ንባብ", "Mithe meetire nabbawa",
            "Question a meter reading.", "የቆጣሪ ንባብን ያስመርምሩ።", "Meetire nabbawa worooga gaafadhu."),
        Row(PaymentDiscrepancy, "payment_discrepancy", CaseKind.Complaint, "water", null, "receipt", 100,
            "Payment discrepancy", "የክፍያ ልዩነት", "Baasi badooshshe",
            "Report a receipt or payment mismatch.", "የደረሰኝ ወይም የክፍያ ልዩነት ያሳውቁ።", "Risiite woy baasi badooshshe riporte assi."),
        Row(OtherComplaint, "other_complaint", CaseKind.Complaint, "water", null, "message", 110,
            "Other complaint", "ሌላ ቅሬታ", "Wole daafo",
            "Tell us about another service issue.", "ስለ ሌላ የአገልግሎት ችግኝ ይንገሩን።", "Wole owaante daafira ane noo yite.")
    ];

    private static object Row(
        Guid id, string code, CaseKind kind, string domain, string? defaultTaskKind, string icon, int sort,
        string nameEn, string nameAm, string nameSid,
        string descriptionEn, string descriptionAm, string descriptionSid) => new
    {
        Id = id,
        Code = code,
        Kind = kind,
        Domain = domain,
        DefaultTaskKind = defaultTaskKind,
        Icon = icon,
        NameEn = nameEn,
        NameAm = nameAm,
        NameSid = nameSid,
        DescriptionEn = descriptionEn,
        DescriptionAm = descriptionAm,
        DescriptionSid = descriptionSid,
        IsActive = true,
        SortOrder = sort
    };
}
