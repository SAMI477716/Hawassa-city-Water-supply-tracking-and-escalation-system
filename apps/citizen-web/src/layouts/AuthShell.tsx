import { ReactNode } from "react";
import { Brand } from "@/components/common/Brand";

export function AuthShell({ children }: { children: ReactNode }) {
  return (
    <div className="login">
      <div className="login-copy">
        <Brand />
        <p className="login-kicker">Hawassa Water · Citizen portal</p>
        <h1>Every Request Matters. Every Update Counts.</h1>
        <p>
          Track service requests, monitor progress, and ensure unresolved cases
          receive the attention they deserve.
        </p>
      </div>
      <div className="login-panel">{children}</div>
    </div>
  );
}
