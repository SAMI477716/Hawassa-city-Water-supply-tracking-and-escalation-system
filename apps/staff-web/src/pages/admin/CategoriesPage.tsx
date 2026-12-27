import { FormEvent, useEffect, useState } from "react";
import { PageTitle } from "@/components/common/PageTitle";
import { useStaff } from "@/context/StaffContext";
import {
  createAdminCategory,
  getRetentionStatus,
  listAdminCategories,
  runRetentionJob,
  updateAdminCategory,
  type StaffCategory,
} from "@/services/staffApi";

export function AdminCategoriesPage() {
  const { getAuthToken, isLiveApiMode } = useStaff();
  const [rows, setRows] = useState<StaffCategory[]>([]);
  const [error, setError] = useState("");
  const [retentionNote, setRetentionNote] = useState("");
  const [form, setForm] = useState({
    code: "",
    kind: "service_request",
    domain: "water",
    nameEn: "",
    descriptionEn: "",
  });

  const load = async () => {
    const token = await getAuthToken();
    if (!token) return;
    setRows(await listAdminCategories(token));
    const retention = await getRetentionStatus(token);
    if (retention.last) {
      setRetentionNote(
        `Last run ${retention.last.status}: ${retention.last.casesPurged} cases, ${retention.last.attachmentsPurged} files.`,
      );
    }
  };

  useEffect(() => {
    if (!isLiveApiMode) return;
    void load().catch((cause) =>
      setError(cause instanceof Error ? cause.message : "Unable to load categories"),
    );
  }, [isLiveApiMode, getAuthToken]);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    try {
      const token = await getAuthToken();
      if (!token) throw new Error("Sign in again.");
      await createAdminCategory(token, {
        code: form.code,
        kind: form.kind,
        domain: form.domain,
        icon: "drop",
        nameEn: form.nameEn,
        nameAm: form.nameEn,
        nameSid: form.nameEn,
        descriptionEn: form.descriptionEn,
        descriptionAm: form.descriptionEn,
        descriptionSid: form.descriptionEn,
      });
      setForm({ ...form, code: "", nameEn: "", descriptionEn: "" });
      await load();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to create category");
    }
  };

  const runRetention = async () => {
    setError("");
    try {
      const token = await getAuthToken();
      if (!token) throw new Error("Sign in again.");
      const run = await runRetentionJob(token);
      setRetentionNote(
        `Last run ${run.status}: ${run.casesPurged} cases, ${run.attachmentsPurged} files.`,
      );
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to run retention");
    }
  };

  const toggle = async (row: StaffCategory) => {
    const token = await getAuthToken();
    if (!token) return;
    await updateAdminCategory(token, row.id, { isActive: !row.isActive });
    await load();
  };

  return (
    <>
      <PageTitle
        eyebrow="FR-34"
        title="Service categories"
        body="Activate or deactivate catalog items. Existing cases keep their original category code."
      />
      {error && <div className="error">{error}</div>}
      <form className="panel form" onSubmit={(e) => void submit(e)}>
        <div className="form-grid">
          <label>
            Code
            <input value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} required placeholder="sewerage_odour" />
          </label>
          <label>
            Kind
            <select value={form.kind} onChange={(e) => setForm({ ...form, kind: e.target.value })}>
              <option value="service_request">Service request</option>
              <option value="complaint">Complaint</option>
            </select>
          </label>
          <label>
            Domain
            <select value={form.domain} onChange={(e) => setForm({ ...form, domain: e.target.value })}>
              <option value="water">Water</option>
              <option value="sewerage">Sewerage</option>
            </select>
          </label>
          <label>
            English name
            <input value={form.nameEn} onChange={(e) => setForm({ ...form, nameEn: e.target.value })} required />
          </label>
        </div>
        <label>
          Description
          <input value={form.descriptionEn} onChange={(e) => setForm({ ...form, descriptionEn: e.target.value })} />
        </label>
        <button className="button" disabled={!isLiveApiMode}>
          Add category
        </button>
      </form>
      <section className="panel">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Code</th>
                <th>Name</th>
                <th>Kind</th>
                <th>Status</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id}>
                  <td>{row.code}</td>
                  <td>{row.name.en}</td>
                  <td>{row.kind}</td>
                  <td>{row.isActive ? "Active" : "Inactive"}</td>
                  <td>
                    <button className="button secondary" type="button" onClick={() => void toggle(row)}>
                      {row.isActive ? "Deactivate" : "Activate"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <section className="panel">
        <h2>90-day retention</h2>
        <p>
          ICT-gated purge of closed cases and staged uploads. Hosted workers stay
          off until Retention:Enabled is set.
        </p>
        {retentionNote && <p>{retentionNote}</p>}
        <button
          className="button secondary"
          type="button"
          disabled={!isLiveApiMode}
          onClick={() => void runRetention()}
        >
          Run retention now
        </button>
      </section>
    </>
  );
}
