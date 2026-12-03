import { useState } from "react";
import { Link } from "react-router-dom";
import { useApp } from "@/context/AppContext";
import { Layout } from "@/layouts/Layout";
import { Page } from "@/components/common/Page";
import { CaseTable } from "@/components/common/CaseTable";
import { Empty } from "@/components/common/Empty";

export function CasesPage() {
  const { state, t } = useApp();
  const [query, setQuery] = useState("");
  const filtered = state.cases.filter((item) =>
    item.reference.toLowerCase().includes(query.toLowerCase()),
  );
  return (
    <Layout portal>
      <Page>
        <div className="page-title">
          <div>
            <span className="eyebrow">Citizen portal</span>
            <h1>{t.allCases}</h1>
            <p>
              Track every service request and complaint linked to your
              household.
            </p>
          </div>
          <Link className="button" to="/requests/new">
            + {t.newRequest}
          </Link>
        </div>
        <div className="panel">
          <label className="search">
            <span className="sr-only">Search by reference</span>
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by reference"
            />
          </label>
          {filtered.length ? (
            <CaseTable cases={filtered} />
          ) : (
            <Empty
              title="No matching requests"
              body="Try a different reference."
            />
          )}
        </div>
      </Page>
    </Layout>
  );
}
