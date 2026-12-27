namespace Hawassa.Api;

internal sealed class EvidenceStore(IWebHostEnvironment environment, IConfiguration configuration)
{
    public string Root =>
        configuration["Evidence:RootPath"] is { Length: > 0 } path
            ? path
            : Path.Combine(environment.ContentRootPath, "App_Data", "evidence");

    public async Task SaveAsync(string storageKey, Stream content, CancellationToken ct)
    {
        Directory.CreateDirectory(Root);
        var path = Path.Combine(Root, storageKey);
        await using var file = File.Create(path);
        await content.CopyToAsync(file, ct);
    }

    public Stream? Open(string storageKey)
    {
        var path = Path.Combine(Root, storageKey);
        return File.Exists(path) ? File.OpenRead(path) : null;
    }

    public void Delete(string storageKey)
    {
        var path = Path.Combine(Root, storageKey);
        if (File.Exists(path)) File.Delete(path);
    }
}
