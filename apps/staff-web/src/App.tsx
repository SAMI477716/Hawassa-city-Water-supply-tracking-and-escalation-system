import { StaffProvider } from "@/context/StaffContext";
import { AppRoutes } from "@/routes/AppRoutes";
import { SessionGuard } from "@/components/auth/SessionGuard";
import { ThemeProvider } from "@/theme/ThemeProvider";
import { LocaleProvider } from "@/i18n/LocaleProvider";

export function App() {
  return (
    <ThemeProvider>
      <LocaleProvider>
        <StaffProvider>
          <SessionGuard />
          <AppRoutes />
        </StaffProvider>
      </LocaleProvider>
    </ThemeProvider>
  );
}
