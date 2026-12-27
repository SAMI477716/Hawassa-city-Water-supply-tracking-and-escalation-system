import { StaffProvider } from "@/context/StaffContext";
import { AppRoutes } from "@/routes/AppRoutes";
import { SessionGuard } from "@/components/auth/SessionGuard";

export function App() {
  return (
    <StaffProvider>
      <SessionGuard />
      <AppRoutes />
    </StaffProvider>
  );
}
