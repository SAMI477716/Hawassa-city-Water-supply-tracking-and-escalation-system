import { useEffect, useState } from "react";
import { PageTitle } from "@/components/common/PageTitle";
import { useStaff } from "@/context/StaffContext";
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

  const load = async () => {
    const token = await getAuthToken();
    if (!token) return;
    setRows(await listStaffPropertyClaims(token));
  };

  useEffect(() => {
    if (!isLiveApiMode) return;
    void load().catch((cause) =>
      setError(cause instanceof Error ? cause.message : "Unable to load claims"),
    );
  }, [isLiveApiMode, getAuthToken]);

  const decide = async (id: string, action: "approve" | "reject") => {
    setError("");
    try {
      const token = await getAuthToken();
      if (!token) throw new Error("Sign in again.");
      await decideStaffPropertyClaim(token, id, { action, note });
      setNote("");
      await load();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to record decision");
    }
  };

  return (
    <>
      <PageTitle
        eyebrow="Ownership review"
        title="Property claims"
        body="Evidence review is required before a property is linked to a household."
      />
      {error && <div className="error">{error}</div>}
      {!isLiveApiMode && (
        <div className="banner">
          <strong>Live API required</strong>
          <span>Property claims are stored in SQL through the hosted API.</span>
        </div>
      )}
      <label className="panel">
        Decision note
        <textarea value={note} onChange={(e) => setNote(e.target.value)} placeholder="Required when rejecting." />
      </label>
      {rows.length === 0 ? (
        <section className="panel">No property claims in this branch.</section>
      ) : (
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
                <button className="button secondary" type="button" onClick={() => void decide(claim.id, "reject")}>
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
        ))
      )}
    </>
  );
}
