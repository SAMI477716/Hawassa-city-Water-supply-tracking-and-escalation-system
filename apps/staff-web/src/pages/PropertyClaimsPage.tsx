import { useState } from "react";
import { PageTitle } from "@/components/common/PageTitle";
import { useStaff } from "@/context/StaffContext";

export function PropertyClaimsPage() {
  const { isLiveApiMode } = useStaff();
  const [decision, setDecision] = useState("pending");
  return (
    <>
      <PageTitle
        eyebrow="Ownership review"
        title="Property claims"
        body="Evidence review is required before a property moves between households."
      />
      <div className="banner">
        <strong>Concurrency protection enabled</strong>
        <span>
          The same property cannot be approved for competing households.
        </span>
      </div>
      <section className="panel claim">
        <div>
          <span className="status s-under_review">{decision}</span>
          <h2>Claim CLM-DO-0014</h2>
          <p>Proposed link: Hana Tesfaye household → Dato Odahe family shop</p>
          <small>Synthetic evidence: tenancy-letter-demo.pdf</small>
        </div>
        {isLiveApiMode ? (
          <strong>Property-claim review is not stored in the live API yet.</strong>
        ) : decision === "pending" ? (
          <div>
            <button
              className="button secondary"
              onClick={() => setDecision("rejected")}
            >
              Reject
            </button>
            <button className="button" onClick={() => setDecision("approved")}>
              Approve claim
            </button>
          </div>
        ) : (
          <strong>Decision recorded: {decision}</strong>
        )}
      </section>
    </>
  );
}
