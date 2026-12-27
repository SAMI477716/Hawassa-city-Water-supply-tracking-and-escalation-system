import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import type { WaterCase } from "@/types";
import { useApp } from "@/context/AppContext";
import { Layout } from "@/layouts/Layout";
import { Page } from "@/components/common/Page";
import { CaseTable } from "@/components/common/CaseTable";
import { Empty } from "@/components/common/Empty";
import { listCasePage } from "@/services/citizenApi";

const PAGE_SIZE = 10;

export function CasesPage() {
  const { state, t, isLiveApiMode, getAuthToken } = useApp();
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [rows, setRows] = useState<WaterCase[]>(state.cases);
  const [total, setTotal] = useState(state.cases.length);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isLiveApiMode) {
      const filtered = state.cases.filter((item) =>
        item.reference.toLowerCase().includes(query.toLowerCase()),
      );
      setTotal(filtered.length);
      setRows(filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE));
      return;
    }
    void (async () => {
      try {
        const token = await getAuthToken();
        if (!token) return;
        const result = await listCasePage(token, state.properties, page, PAGE_SIZE);
        const filtered = query
          ? result.items.filter((item) =>
              item.reference.toLowerCase().includes(query.toLowerCase()),
            )
          : result.items;
        setRows(filtered);
        setTotal(result.total);
        setError("");
      } catch (cause) {
        setError(cause instanceof Error ? cause.message : "Unable to load requests");
      }
    })();
  }, [isLiveApiMode, getAuthToken, state.cases, state.properties, page, query]);

  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));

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
          {error && <div className="notice error">{error}</div>}
          <label className="search">
            <span className="sr-only">Search by reference</span>
            <input
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Search by reference"
            />
          </label>
          {rows.length ? (
            <CaseTable cases={rows} />
          ) : (
            <Empty
              title="No matching requests"
              body="Try a different reference."
            />
          )}
          <div className="form-actions">
            <button
              className="button secondary"
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((current) => current - 1)}
            >
              Previous
            </button>
            <span>
              Page {page} of {pages}
            </span>
            <button
              className="button secondary"
              type="button"
              disabled={page >= pages}
              onClick={() => setPage((current) => current + 1)}
            >
              Next
            </button>
          </div>
        </div>
      </Page>
    </Layout>
  );
}
