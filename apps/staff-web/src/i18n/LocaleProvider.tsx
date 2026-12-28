import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useState,
} from "react";
import type { Locale } from "@hawassa/demo-data";
import { staffCopyFor, staffLabel, staffRoleLabel } from "./copy";

const STORAGE_KEY = "hawassa-staff-locale";

type LocaleContextValue = {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: ReturnType<typeof staffCopyFor>;
  label: (value: string) => string;
  roleLabel: (roleCode: string) => string;
};

const LocaleContext = createContext<LocaleContextValue | null>(null);

export function LocaleProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(
    () =>
      (globalThis.localStorage?.getItem(STORAGE_KEY) as Locale) || "en",
  );
  const setLocale = useCallback((value: Locale) => {
    setLocaleState(value);
    globalThis.localStorage?.setItem(STORAGE_KEY, value);
  }, []);
  return (
    <LocaleContext.Provider
      value={{
        locale,
        setLocale,
        t: staffCopyFor(locale),
        label: (value) => staffLabel(locale, value),
        roleLabel: (code) => staffRoleLabel(locale, code),
      }}
    >
      {children}
    </LocaleContext.Provider>
  );
}

export function useStaffLocale() {
  const ctx = useContext(LocaleContext);
  if (!ctx) throw new Error("useStaffLocale must be used within LocaleProvider");
  return ctx;
}
