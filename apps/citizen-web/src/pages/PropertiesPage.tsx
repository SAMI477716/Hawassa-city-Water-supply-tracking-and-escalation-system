import { FormEvent, useEffect, useState } from "react";
import { useApp } from "@/context/AppContext";
import { Layout } from "@/layouts/Layout";
import { Page } from "@/components/common/Page";
import { Icon } from "@/components/common/Icon";
import { Empty } from "@/components/common/Empty";
import {
  listBranches,
  listPropertyClaims,
  submitPropertyClaim,
  type PropertyClaim,
} from "@/services/citizenApi";

export function PropertiesPage() {
  const { state, t, isLiveApiMode, getAuthToken } = useApp();
  const [open, setOpen] = useState(false);
  const [branches, setBranches] = useState<Array<{ id: string; code: string; name: string }>>([]);
  const [claims, setClaims] = useState<PropertyClaim[]>([]);
  const [label, setLabel] = useState("");
  const [address, setAddress] = useState("");
  const [branchId, setBranchId] = useState("");
  const [customer, setCustomer] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const load = async () => {
    const token = await getAuthToken();
    if (!token) return;
    const [branchRows, claimRows] = await Promise.all([
      listBranches(token),
      listPropertyClaims(token),
    ]);
    setBranches(branchRows);
    setClaims(claimRows);
    setBranchId((current) => current || branchRows[0]?.id || "");
  };

  useEffect(() => {
    if (!isLiveApiMode) return;
    void load().catch((cause) =>
      setError(cause instanceof Error ? cause.message : "Unable to load claims"),
    );
  }, [isLiveApiMode, getAuthToken]);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const token = await getAuthToken();
      if (!token) throw new Error("Sign in again.");
      await submitPropertyClaim(token, {
        label,
        address,
        branchId,
        waterCustomerNumber: customer || undefined,
        note: note || undefined,
      });
      setLabel("");
      setAddress("");
      setCustomer("");
      setNote("");
      setOpen(false);
      await load();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to submit claim");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Layout portal>
      <Page>
        <div className="page-title">
          <div>
            <span className="eyebrow">Household</span>
            <h1>{t.properties}</h1>
            <p>One household account can manage multiple linked homes.</p>
          </div>
          <button className="button" type="button" onClick={() => setOpen(true)}>
            Link another property
          </button>
        </div>
        {error && <div className="notice error">{error}</div>}
        {state.properties.length ? (
          <div className="card-grid">
            {state.properties.map((item) => (
              <article className="panel property-card" key={item.id}>
                <Icon name="home" />
                <div>
                  <h2>{item.label}</h2>
                  <p>{item.address}</p>
                  <small>
                    Customer number: {item.customerNumber ?? "Not assigned"}
                  </small>
                </div>
                <span className="status status-closed">Verified</span>
              </article>
            ))}
          </div>
        ) : (
          <div className="panel">
            <Empty
              title="No linked properties yet"
              body="Ask your Hawassa Water branch to link a water-service property to your household, or submit a claim below."
            />
          </div>
        )}
        {open && (
          <form className="panel case-form" onSubmit={(e) => void submit(e)}>
            <h2>Request a property link</h2>
            <p>Customer Service Head or Branch Manager reviews this before the home is added.</p>
            {!isLiveApiMode && (
              <div className="notice">
                Live API required to store a property claim.
              </div>
            )}
            <label>
              Label
              <input value={label} onChange={(e) => setLabel(e.target.value)} required minLength={2} placeholder="Family shop" />
            </label>
            <label>
              Address
              <input value={address} onChange={(e) => setAddress(e.target.value)} required minLength={8} placeholder="Kebele, landmark" />
            </label>
            <label>
              Branch
              <select value={branchId} onChange={(e) => setBranchId(e.target.value)}>
                {branches.map((branch) => (
                  <option key={branch.id} value={branch.id}>
                    {branch.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Water customer number (optional)
              <input value={customer} onChange={(e) => setCustomer(e.target.value)} placeholder="DO-10482" />
            </label>
            <label>
              Note for staff
              <textarea value={note} onChange={(e) => setNote(e.target.value)} maxLength={2000} />
            </label>
            <div className="form-actions">
              <button className="button secondary" type="button" onClick={() => setOpen(false)}>
                Cancel
              </button>
              <button className="button" type="submit" disabled={busy || !isLiveApiMode}>
                {busy ? "Sending..." : "Submit claim"}
              </button>
            </div>
          </form>
        )}
        {!!claims.length && (
          <section className="panel">
            <h2>Your claims</h2>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Reference</th>
                    <th>Property</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {claims.map((claim) => (
                    <tr key={claim.id}>
                      <td>{claim.reference}</td>
                      <td>
                        {claim.label}
                        <br />
                        <small>{claim.address}</small>
                      </td>
                      <td>{claim.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </Page>
    </Layout>
  );
}
