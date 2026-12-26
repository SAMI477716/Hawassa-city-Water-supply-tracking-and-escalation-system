import { FormEvent, useEffect, useState } from "react";
import { useStaff } from "@/context/StaffContext";
import { PageTitle } from "@/components/common/PageTitle";
import { ROLE_LABELS, STAFF_ROLES, type StaffRole } from "@/auth/permissions";
import { formatDate } from "@/utils/format";
import {
  createAdminAccount,
  createDelayRule,
  listAdminAccounts,
  listAdminBranches,
  listAuditEvents,
  listDelayRules,
  updateAdminAccount,
  updateAdminBranch,
} from "@/services/staffApi";
import type { AuditRow, DelayRule, StaffAdminAccount } from "@/types";

const ROLE_OPTIONS = Object.values(STAFF_ROLES);

export function AdminAccountsPage() {
  const { getAuthToken, isLiveApiMode } = useStaff();
  const [rows, setRows] = useState<StaffAdminAccount[]>([]);
  const [branches, setBranches] = useState<Array<{ id: string; name: string }>>([]);
  const [error, setError] = useState("");
  const [form, setForm] = useState<{
    displayName: string;
    clerkSubject: string;
    roleCode: StaffRole;
    branchId: string;
    isActive: boolean;
  }>({
    displayName: "",
    clerkSubject: "",
    roleCode: STAFF_ROLES.customerServiceHead,
    branchId: "",
    isActive: true,
  });

  const load = async () => {
    const token = await getAuthToken();
    if (!token) return;
    const [accounts, branchRows] = await Promise.all([
      listAdminAccounts(token),
      listAdminBranches(token),
    ]);
    setRows(accounts);
    setBranches(branchRows);
    setForm((current) => ({ ...current, branchId: current.branchId || branchRows[0]?.id || "" }));
  };

  useEffect(() => {
    if (!isLiveApiMode) return;
    void load().catch((cause) => setError(cause instanceof Error ? cause.message : "Unable to load accounts"));
  }, [isLiveApiMode, getAuthToken]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    try {
      const token = await getAuthToken();
      if (!token) throw new Error("Sign in again.");
      await createAdminAccount(token, {
        ...form,
        branchId: form.roleCode === STAFF_ROLES.systemAdmin ? null : form.branchId,
      });
      setForm({ ...form, displayName: "", clerkSubject: "" });
      await load();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to create account");
    }
  };

  const toggle = async (row: StaffAdminAccount) => {
    const token = await getAuthToken();
    if (!token) return;
    await updateAdminAccount(token, row.id, {
      displayName: row.displayName,
      clerkSubject: row.clerkSubject,
      roleCode: row.roleCode ?? STAFF_ROLES.customerServiceHead,
      branchId: row.branchId,
      isActive: !row.isActive,
    });
    await load();
  };

  return (
    <>
      <PageTitle
        eyebrow="UC-21"
        title="Staff accounts and roles"
        body="Link a Clerk user id to an internal staff account and assign exactly one approved role."
      />
      {!isLiveApiMode && (
        <div className="banner">
          <strong>Live API required</strong>
          <span>Staff account changes are stored in SQL through the hosted API.</span>
        </div>
      )}
      {error && <div className="error">{error}</div>}
      <form className="panel form" onSubmit={(e) => void submit(e)}>
        <div className="form-grid">
          <label>
            Display name
            <input value={form.displayName} onChange={(e) => setForm({ ...form, displayName: e.target.value })} required />
          </label>
          <label>
            Clerk user id
            <input value={form.clerkSubject} onChange={(e) => setForm({ ...form, clerkSubject: e.target.value })} required placeholder="user_..." />
          </label>
          <label>
            Role
            <select
              value={form.roleCode}
              onChange={(e) => setForm({ ...form, roleCode: e.target.value as StaffRole })}
            >
              {ROLE_OPTIONS.map((role) => (
                <option key={role} value={role}>
                  {ROLE_LABELS[role]}
                </option>
              ))}
            </select>
          </label>
          <label>
            Branch
            <select
              value={form.branchId}
              onChange={(e) => setForm({ ...form, branchId: e.target.value })}
              disabled={form.roleCode === STAFF_ROLES.systemAdmin}
            >
              {branches.map((branch) => (
                <option key={branch.id} value={branch.id}>
                  {branch.name}
                </option>
              ))}
            </select>
          </label>
        </div>
        <div className="form-actions">
          <button className="button" disabled={!isLiveApiMode}>
            Create staff account
          </button>
        </div>
      </form>
      <section className="panel">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Role</th>
                <th>Clerk subject</th>
                <th>Status</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id}>
                  <td>{row.displayName}</td>
                  <td>{ROLE_LABELS[row.roleCode ?? ""] ?? row.roleCode}</td>
                  <td>{row.clerkSubject}</td>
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
    </>
  );
}

export function AdminBranchesPage() {
  const { getAuthToken, isLiveApiMode } = useStaff();
  const [rows, setRows] = useState<Array<{ id: string; code: string; name: string; isActive: boolean }>>([]);
  const [error, setError] = useState("");

  const load = async () => {
    const token = await getAuthToken();
    if (!token) return;
    setRows(await listAdminBranches(token));
  };

  useEffect(() => {
    if (!isLiveApiMode) return;
    void load().catch((cause) => setError(cause instanceof Error ? cause.message : "Unable to load branches"));
  }, [isLiveApiMode, getAuthToken]);

  const save = async (row: (typeof rows)[number], isActive: boolean) => {
    const token = await getAuthToken();
    if (!token) return;
    await updateAdminBranch(token, row.id, { name: row.name, isActive });
    await load();
  };

  return (
    <>
      <PageTitle eyebrow="UC-22" title="Branch management" body="Maintain the six Hawassa Water enterprise branches." />
      {error && <div className="error">{error}</div>}
      <section className="panel">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Code</th>
                <th>Name</th>
                <th>Status</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id}>
                  <td>{row.code}</td>
                  <td>{row.name}</td>
                  <td>{row.isActive ? "Active" : "Inactive"}</td>
                  <td>
                    <button className="button secondary" type="button" onClick={() => void save(row, !row.isActive)}>
                      {row.isActive ? "Deactivate" : "Activate"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}

export function DelayRulesPage() {
  const { getAuthToken, isLiveApiMode } = useStaff();
  const [rules, setRules] = useState<DelayRule[]>([]);
  const [branches, setBranches] = useState<Array<{ id: string; name: string }>>([]);
  const [branchId, setBranchId] = useState("");
  const [thresholdDays, setThresholdDays] = useState(3);
  const [escalationRoute, setEscalationRoute] = useState(
    "Customer Service Head → Branch Manager",
  );
  const [error, setError] = useState("");

  const load = async () => {
    const token = await getAuthToken();
    if (!token) return;
    const [ruleRows, branchRows] = await Promise.all([listDelayRules(token), listAdminBranches(token)]);
    setRules(ruleRows);
    setBranches(branchRows);
    setBranchId((current) => current || branchRows[0]?.id || "");
  };

  useEffect(() => {
    if (!isLiveApiMode) return;
    void load().catch((cause) => setError(cause instanceof Error ? cause.message : "Unable to load delay rules"));
  }, [isLiveApiMode, getAuthToken]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    try {
      const token = await getAuthToken();
      if (!token) throw new Error("Sign in again.");
      await createDelayRule(token, { branchId, thresholdDays, escalationRoute });
      await load();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to save delay rule");
    }
  };

  return (
    <>
      <PageTitle
        eyebrow="UC-22"
        title="Delay rules"
        body="Each save creates a new version. The previous threshold and route stay in the audit history."
      />
      {error && <div className="error">{error}</div>}
      <form className="panel form config" onSubmit={(e) => void submit(e)}>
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
          Review threshold (days)
          <input
            type="number"
            min={1}
            max={30}
            value={thresholdDays}
            onChange={(e) => setThresholdDays(Number(e.target.value))}
          />
        </label>
        <label>
          Escalation route
          <input value={escalationRoute} onChange={(e) => setEscalationRoute(e.target.value)} />
        </label>
        <button className="button" disabled={!isLiveApiMode}>
          Save new version
        </button>
      </form>
      <section className="panel">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Version</th>
                <th>Days</th>
                <th>Route</th>
                <th>Current</th>
                <th>Saved</th>
              </tr>
            </thead>
            <tbody>
              {rules.map((rule) => (
                <tr key={rule.id}>
                  <td>v{rule.version}</td>
                  <td>{rule.thresholdDays}</td>
                  <td>{rule.escalationRoute}</td>
                  <td>{rule.isCurrent ? "Yes" : "No"}</td>
                  <td>{formatDate(rule.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}

export function AuditPage() {
  const { getAuthToken, isLiveApiMode } = useStaff();
  const [rows, setRows] = useState<AuditRow[]>([]);
  const [error, setError] = useState("");
  useEffect(() => {
    if (!isLiveApiMode) return;
    void (async () => {
      try {
        const token = await getAuthToken();
        if (!token) return;
        setRows(await listAuditEvents(token));
      } catch (cause) {
        setError(cause instanceof Error ? cause.message : "Unable to load audit events");
      }
    })();
  }, [isLiveApiMode, getAuthToken]);
  return (
    <>
      <PageTitle eyebrow="Administration" title="Audit / system activity" body="Staff account, role, case, task, escalation, delay-rule, and report events." />
      {error && <div className="error">{error}</div>}
      <section className="panel">
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>When</th>
                <th>Event</th>
                <th>Resource</th>
                <th>Id</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id}>
                  <td>{formatDate(row.createdAt)}</td>
                  <td>{row.eventType}</td>
                  <td>{row.resourceType}</td>
                  <td>{row.resourceId}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
