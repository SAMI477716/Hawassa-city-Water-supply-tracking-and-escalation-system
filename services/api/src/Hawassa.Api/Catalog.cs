using Hawassa.Domain;
using Hawassa.Infrastructure;
using Microsoft.EntityFrameworkCore;

namespace Hawassa.Api;

internal static class Catalog
{
    public static Task<ServiceCategory?> Find(HawassaDbContext db, string code, CancellationToken ct) =>
        db.ServiceCategories.AsNoTracking().SingleOrDefaultAsync(x => x.Code == code, ct);

    public static object ToDto(ServiceCategory item) => new
    {
        item.Id,
        item.Code,
        item.Kind,
        item.Domain,
        item.DefaultTaskKind,
        item.Icon,
        item.IsActive,
        item.SortOrder,
        name = new { en = item.NameEn, am = item.NameAm, sid = item.NameSid },
        description = new { en = item.DescriptionEn, am = item.DescriptionAm, sid = item.DescriptionSid }
    };
}
