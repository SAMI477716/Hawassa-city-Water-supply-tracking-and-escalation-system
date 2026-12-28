import { ReactNode } from "react";
import { Brand } from "@/components/common/Brand";

export function AuthShell({ children }: { children: ReactNode }) {
  return (
    <div className="login">
      <div className="login-stage">
        <div className="login-copy">
          <Brand />
          <p className="login-kicker">Hawassa Water · Citizen portal</p>
          <h1>Every Request Matters. Every Update Counts.</h1>
          <p>
            Apply, report, and follow your water-service request — one trusted
            connection for Hawassa.
          </p>
          <p className="login-alt">Submit. Track. Follow up. Stay informed.</p>
        </div>
        <div className="login-panel">{children}</div>
      </div>
    </div>
  );
}
