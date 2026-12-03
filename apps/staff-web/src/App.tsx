import { StaffProvider } from "@/context/StaffContext";
import { AppRoutes } from "@/routes/AppRoutes";

export function App() {
  return (
    <StaffProvider>
      <AppRoutes />
    </StaffProvider>
  );
}
