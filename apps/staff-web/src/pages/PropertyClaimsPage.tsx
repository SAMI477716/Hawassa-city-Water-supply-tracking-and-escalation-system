import { useEffect, useState } from "react";
import { PageTitle } from "@/components/common/PageTitle";
import { useStaff } from "@/context/StaffContext";
import { ApiClientError } from "@/services/apiClient";
import {
  decideStaffPropertyClaim,
  listStaffPropertyClaims,
  type StaffPropertyClaim,
} from "@/services/staffApi";

export function PropertyClaimsPage() {
  const { getAuthToken, isLiveApiMode } = useStaff();
  const [rows, setRows] = useState<StaffPropertyClaim[]>([]);
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [apiMissing, setApiMissing] = useState(false);
  const [notice, setNotice] = useState("");

  const load = async () => {
    const token = await getAuthToken();
    if (!token) return;
    setRows(await listStaffPropertyClaims(token));
    setApiMissing(false);
  };

  useEffect(() => {
    if (!isLiveApiMode) return;
    void load().catch((cause) => {
      const missing =
        cause instanceof ApiClientError &&
        (cause.status === 404 || cause.status === 501);
      if (missing) {
        setRows([]);
        setApiMissing(true);
        setError("");
        return;
      }
      setError(cause instanceof Error ? cause.message : "Unable to load claims");
    });
  }, [isLiveApiMode, getAuthToken]);

  const decide = async (id: string, action: "approve" | "reject") => {
    setError("");
    try {
      const token = await getAuthToken();
      if (!token) throw new Error("Sign in again.");
      await decideStaffPropertyClaim(token, id, { action, note });
      setNote("");
      setNotice(
        action === "approve"
          ? "You approved this property claim. The household can now use the linked property."
          : "You rejected this property claim. The citizen can submit a corrected claim.",
      );
      await load();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to record decision");
    }
  };

  const ready = isLiveApiMode && !apiMissing;

  return (
    <>
      <PageTitle
        eyebrow="Ownership review"
        title="Property claims"
        body="Evidence review is required before a property is linked to a household."
      />
      {error && <div className="error">{error}</div>}
      {notice && (
        <div className="banner success" role="status" aria-live="polite">
          <strong>{notice}</strong>
        </div>
      )}
      {apiMissing && (
        <div className="banner">
          <strong>Claims are not available on this API yet</strong>
          <span>
            The property-claims endpoint is not published on the hosted API, so
            this page cannot load a list. Nothing you clicked caused the
            missing endpoint — publish the leftover API, then refresh.
          </span>
        </div>
      )}
      {!isLiveApiMode && (
        <div className="banner">
          <strong>Live API required</strong>
          <span>Property claims are stored in SQL through the hosted API.</span>
        </div>
      )}
      {ready && (
        <label className="panel">
          Decision note
          <textarea
            value={note}
            onChange={(event) => setNote(event.target.value)}
            placeholder="Required when rejecting."
          />
        </label>
      )}
      {ready && rows.length === 0 && (
        <section className="panel">No property claims in this branch.</section>
      )}
      {ready &&
        rows.map((claim) => (
          <section className="panel claim" key={claim.id}>
            <div>
              <span className={`status s-${claim.status}`}>{claim.status}</span>
              <h2>{claim.reference}</h2>
              <p>
                {claim.label} — {claim.address}
              </p>
              <small>
                {claim.branchName} · {claim.waterCustomerNumber ?? "No customer number"}
              </small>
            </div>
            {claim.status === "pending" ? (
              <div>
                <button
                  className="button secondary"
                  type="button"
                  onClick={() => void decide(claim.id, "reject")}
                >
                  Reject
                </button>
                <button className="button" type="button" onClick={() => void decide(claim.id, "approve")}>
                  Approve claim
                </button>
              </div>
            ) : (
              <strong>Decision recorded: {claim.status}</strong>
            )}
          </section>
        ))}
    </>
  );
}
