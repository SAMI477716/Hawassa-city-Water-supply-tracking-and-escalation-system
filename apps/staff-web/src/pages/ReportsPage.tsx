import { useState } from "react";
import { useStaff } from "@/context/StaffContext";
import { PageTitle } from "@/components/common/PageTitle";
import { Stat } from "@/components/common/Stat";
import { PanelTitle } from "@/components/common/PanelTitle";
import { CaseTable } from "@/components/common/CaseTable";

export function ReportsPage() {
  const { state, exportCasesCsv } = useStaff();
  const [status, setStatus] = useState("all");
  const [error, setError] = useState("");
  const filtered = state.cases.filter(
    (item) => status === "all" || item.status === status,
  );
  const download = async () => {
    setError("");
    try {
      const csv = await exportCasesCsv(filtered);
      const blob = new Blob([csv], {
        type: "text/csv;charset=utf-8",
      });
      const href = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = href;
      anchor.download = `hawassa-cases-${new Date().toISOString().slice(0, 10)}.csv`;
      anchor.click();
      URL.revokeObjectURL(href);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Export failed");
    }
  };

  return (
    <>
      <PageTitle
        eyebrow="Enterprise reporting"
        title="Reports"
        body="Permission-scoped service activity and delay review."
        action={
          <button
            className="button secondary"
            onClick={() => void download()}
          >
            Export report
          </button>
        }
      />
      {error && <div className="error">{error}</div>}
      <div className="banner">
        <strong>Scoped export</strong>
        <span>
          Contact details, addresses, internal notes, and evidence are excluded.
        </span>
      </div>
      <section className="panel filters">
        <label>
          Status
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="all">All statuses</option>
            <option value="under_review">Under review</option>
            <option value="in_progress">In progress</option>
            <option value="closed">Closed</option>
          </select>
        </label>
        <span>{filtered.length} cases in current scope</span>
      </section>
      <div className="stats">
        <Stat label="Cases" value={filtered.length} tone="blue" />
        <Stat
          label="Service requests"
          value={filtered.filter((x) => x.kind === "service_request").length}
          tone="teal"
        />
        <Stat
          label="Complaints"
          value={filtered.filter((x) => x.kind === "complaint").length}
          tone="amber"
        />
        <Stat
          label="Overdue"
          value={filtered.filter((x) => x.overdue).length}
          tone="red"
        />
      </div>
      <section className="panel">
        <PanelTitle title="Report rows" />
        <CaseTable cases={filtered} basePath="/branch-manager/cases" />
      </section>
    </>
  );
}
