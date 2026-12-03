export function formatDate(value?: string): string {
  return value
    ? new Intl.DateTimeFormat("en-GB", {
        dateStyle: "medium",
        timeZone: "Africa/Addis_Ababa",
      }).format(new Date(value))
    : "—";
}
