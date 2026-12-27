import { StaffProvider } from "@/context/StaffContext";
import { AppRoutes } from "@/routes/AppRoutes";
import { SessionGuard } from "@/components/auth/SessionGuard";
import { ThemeProvider } from "@/theme/ThemeProvider";

export function App() {
  return (
    <ThemeProvider>
      <StaffProvider>
        <SessionGuard />
        <AppRoutes />
      </StaffProvider>
    </ThemeProvider>
  );
}
