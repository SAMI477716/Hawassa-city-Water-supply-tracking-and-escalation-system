import { Locale } from "@hawassa/demo-data";
import { useApp } from "@/context/AppContext";

export function LocaleSelect() {
  const { locale, setLocale, t } = useApp();
  return (
    <label className="locale">
      <span className="locale-label">{t.language}</span>
      <select
        value={locale}
        onChange={(event) => setLocale(event.target.value as Locale)}
        aria-label={t.language}
      >
        <option value="en">English</option>
        <option value="am">አማርኛ</option>
        <option value="sid">Sidama</option>
      </select>
    </label>
  );
}
