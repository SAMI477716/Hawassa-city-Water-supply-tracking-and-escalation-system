import { useState } from "react";
import { Link } from "react-router-dom";
import { useStaff } from "@/context/StaffContext";
import { PageTitle } from "@/components/common/PageTitle";
import { CaseTable } from "@/components/common/CaseTable";
import { categoryNameFor } from "@/utils/format";
import { hasPermission, rolePrefix } from "@/auth/permissions";

export function CasesPage() {
  const { state, staffAccount } = useStaff();
  const prefix = rolePrefix(staffAccount?.roleCode);
  const canWalkIn = hasPermission(staffAccount?.roleCode, "cases.walkin");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const filtered = state.cases.filter(
    (item) =>
      (status === "all" || item.status === status) &&
      `${item.reference} ${categoryNameFor(item.categoryCode)}`
        .toLowerCase()
        .includes(search.toLowerCase()),
  );
  return (
    <>
      <PageTitle
        eyebrow="Branch queue"
        title="Service requests & complaints"
        body="Review, assign, and update cases within your authorized branch."
        action={
          canWalkIn ? (
            <Link className="button" to={`${prefix}/walk-ins/new`}>
              + Record walk-in
            </Link>
          ) : undefined
        }
      />
      <section className="panel">
        <div className="filters">
          <input
            aria-label="Search cases"
            placeholder="Search reference or category"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select
            aria-label="Filter by status"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            <option value="all">All statuses</option>
            <option value="submitted">Submitted</option>
            <option value="under_review">Under review</option>
            <option value="in_progress">In progress</option>
            <option value="closed">Closed</option>
          </select>
          <span>{filtered.length} results</span>
        </div>
        <CaseTable cases={filtered} basePath={`${prefix}/cases`} />
      </section>
    </>
  );
}
