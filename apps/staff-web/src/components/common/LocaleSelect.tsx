import type { Locale } from "@hawassa/demo-data";
import { useStaffLocale } from "@/i18n/LocaleProvider";

export function LocaleSelect() {
  const { locale, setLocale, t } = useStaffLocale();
  return (
    <label className="locale">
      <span className="locale-label">{t.Language}</span>
      <select
        value={locale}
        onChange={(event) => setLocale(event.target.value as Locale)}
        aria-label={t.Language}
      >
        <option value="en">English</option>
        <option value="am">አማርኛ</option>
        <option value="sid">Sidama</option>
      </select>
    </label>
  );
}