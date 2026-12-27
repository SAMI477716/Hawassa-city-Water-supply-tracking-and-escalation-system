import { AppProvider } from "@/context/AppContext";
import { AppRoutes } from "@/routes/AppRoutes";
import { ThemeProvider } from "@/theme/ThemeProvider";
import { SessionGuard } from "@/components/auth/SessionGuard";

export function App() {
  return (
    <ThemeProvider>
      <AppProvider>
        <SessionGuard />
        <AppRoutes />
      </AppProvider>
    </ThemeProvider>
  );
}
