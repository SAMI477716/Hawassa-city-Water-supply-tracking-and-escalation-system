import { useState } from "react";
import { PageTitle } from "@/components/common/PageTitle";
import { useStaff } from "@/context/StaffContext";

export function ConfigurationPage() {
  const { isLiveApiMode } = useStaff();
  const [threshold, setThreshold] = useState(3);
  const [saved, setSaved] = useState(false);
  return (
    <>
      <PageTitle
        eyebrow="Authorized configuration"
        title="Delay rules"
        body="Versioned demo proposals; not approved enterprise policy."
      />
      <div className="banner">
        <strong>Proposal</strong>
        <span>
          Threshold starts at case acceptance and uses elapsed calendar days for
          this fixture.
        </span>
      </div>
      <section className="panel form config">
        <label>
          Dato Odahe review threshold (days)
          <input
            type="number"
            min="1"
            max="30"
            value={threshold}
            onChange={(e) => {
              setThreshold(Number(e.target.value));
              setSaved(false);
            }}
          />
        </label>
        <label>
          Escalation route
          <input value="Customer Service Head → Branch Manager" readOnly />
        </label>
        {isLiveApiMode ? (
          <span className="saved">
            Delay-rule configuration is not stored in the live API yet.
          </span>
        ) : (
          <button className="button" onClick={() => setSaved(true)}>
            Save new version
          </button>
        )}
        {saved && !isLiveApiMode && (
          <span className="saved">
            ✓ Configuration version saved and audited.
          </span>
        )}
      </section>
    </>
  );
}
