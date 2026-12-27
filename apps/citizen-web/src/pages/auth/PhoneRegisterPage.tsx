import { FormEvent, useState } from "react";
import { Link } from "react-router-dom";
import { useApp } from "@/context/AppContext";
import { Layout } from "@/layouts/Layout";
import { Page } from "@/components/common/Page";
import {
  startTelegramChallenge,
  verifyTelegramChallenge,
} from "@/services/citizenApi";

export function PhoneRegisterPage() {
  const { t, getAuthToken } = useApp();
  const [phone, setPhone] = useState("");
  const [challengeId, setChallengeId] = useState("");
  const [code, setCode] = useState("");
  const [devCode, setDevCode] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const send = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const result = await startTelegramChallenge(phone);
      setChallengeId(result.id);
      setDevCode(result.devCode ?? "");
      setMessage(
        result.delivery === "telegram"
          ? "A Telegram code was sent. Enter it below."
          : "A local test code was issued. Enter it below, then continue with Clerk email.",
      );
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Unable to send a Telegram code. Use Clerk email instead.",
      );
    } finally {
      setBusy(false);
    }
  };

  const verify = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const token = await getAuthToken();
      const result = await verifyTelegramChallenge(challengeId, code, token);
      setMessage(
        result.boundToAccount
          ? `Phone ${result.phoneNumber} is linked to your account.`
          : `Phone ${result.phoneNumber} is verified. Continue with Clerk email to finish registration.`,
      );
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to verify that code.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Layout>
      <Page>
        <Link className="back-link" to="/register">
          ← {t.back}
        </Link>
        <div className="narrow-card">
          <span className="eyebrow">Technical proof</span>
          <h1>{t.phoneTitle}</h1>
          <p>{t.phoneBody}</p>
          {error && <div className="notice error">{error}</div>}
          {message && <div className="notice">{message}</div>}
          {devCode && (
            <div className="notice">
              Development code: <strong>{devCode}</strong>
            </div>
          )}
          <form onSubmit={(e) => void send(e)}>
            <label>
              Phone number
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+251 9…"
                required
              />
            </label>
            <button className="button" type="submit" disabled={busy}>
              {busy ? "Sending..." : "Send Telegram code"}
            </button>
          </form>
          {challengeId && (
            <form onSubmit={(e) => void verify(e)}>
              <label>
                Verification code
                <input
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  inputMode="numeric"
                  minLength={6}
                  maxLength={6}
                  required
                />
              </label>
              <button className="button" type="submit" disabled={busy}>
                Verify code
              </button>
            </form>
          )}
          <p>
            <Link to="/register">Continue with Clerk email</Link>
          </p>
        </div>
      </Page>
    </Layout>
  );
}
