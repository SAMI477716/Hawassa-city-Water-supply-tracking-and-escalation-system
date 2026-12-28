import { ReactNode } from "react";
import { Brand } from "@/components/common/Brand";
import { useApp } from "@/context/AppContext";

export function AuthShell({ children }: { children: ReactNode }) {
  const { t } = useApp();
  return (
    <div className="login">
      <div className="login-stage">
        <div className="login-copy">
          <Brand />
          <p className="login-kicker">{t.loginKicker}</p>
          <h1>{t.loginTitle}</h1>
          <p>{t.loginBody}</p>
          <p className="login-alt">{t.loginAlt}</p>
        </div>
        <div className="login-panel">{children}</div>
      </div>
    </div>
  );
}
