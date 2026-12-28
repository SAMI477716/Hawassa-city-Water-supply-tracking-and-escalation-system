import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { ClerkProvider, useAuth } from "@clerk/react";
import { staffClerkLocalization } from "@/auth/clerkAppearance";
import {
  createCase,
  csvForCases,
  DemoState,
  loadDemoState,
  saveDemoState,
  transitionCase,
} from "@hawassa/demo-data";
import { StaffAccount, WaterCase } from "@/types";
import {
  ApiClientError,
  isApiConfigured,
  verifyStaffAccount,
} from "@/services/apiClient";
import {
  createStaffWalkIn,
  downloadStaffCasesCsv,
  getStaffCaseDetail,
  listStaffCases,
  listStaffEscalations,
  listStaffNotifications,
  listStaffProperties,
  markStaffNotificationRead,
  editStaffCaseActivity,
  performStaffCaseAction,
  reviewStaffEscalation,
} from "@/services/staffApi";
import { actionTarget } from "@/utils/format";
import { hasPermission } from "@/auth/permissions";

const clerkPublishableKey =
  import.meta.env.VITE_CLERK_PUBLISHABLE_KEY?.trim() ?? "";
export const isClerkConfigured =
  clerkPublishableKey.length > 0 &&
  clerkPublishableKey !== "pk_test_replace_me" &&
  clerkPublishableKey !== "pk_test_your_actual_key";

const EMPTY_LIVE_STATE: DemoState = {
  properties: [],
  cases: [],
  notifications: [],
  escalations: [],
};

export type StaffContextValue = {
  state: DemoState;
  setState: (value: DemoState) => void;
  signedIn: boolean;
  setSignedIn: (value: boolean) => void;
  isClerkEnabled: boolean;
  isLiveApiMode: boolean;
  isAuthLoaded: boolean;
  isStaffAuthorized: boolean;
  staffAccount: StaffAccount | null;
  authError: string;
  dataLoading: boolean;
  dataError: string;
  reloadStaffData: () => Promise<void>;
  fetchStaffCaseByReference: (reference: string) => Promise<WaterCase | null>;
  actOnCase: (
    item: WaterCase,
    action: keyof typeof actionTarget | "request_information" | "publish_update",
    note: string,
  ) => Promise<WaterCase>;
  editCaseActivity: (
    item: WaterCase,
    activityId: string,
    note: string,
  ) => Promise<WaterCase>;
  createWalkIn: (input: {
    kind: "service_request" | "complaint";
    categoryCode: string;
    propertyId: string;
    description: string;
  }) => Promise<string>;
  reviewEscalation: (
    id: string,
    action: "acknowledge" | "refer" | "resolve",
    response?: string,
  ) => Promise<void>;
  markNotificationAsRead: (id: string) => Promise<void>;
  exportCasesCsv: (filtered: WaterCase[]) => Promise<string>;
  signOutUser: () => Promise<void>;
  getAuthToken: () => Promise<string | null>;
};

const StaffContext = createContext<StaffContextValue | null>(null);

export function useStaff(): StaffContextValue {
  const ctx = useContext(StaffContext);
  if (!ctx) {
    throw new Error("useStaff must be used within StaffProvider");
  }
  return ctx;
}

function BaseStaffProvider({
  children,
  state,
  setState,
  signedIn,
  setSignedIn,
  isLiveApiMode,
  isAuthLoaded,
  isStaffAuthorized,
  staffAccount,
  authError,
  dataLoading,
  dataError,
  reloadStaffData,
  fetchStaffCaseByReference,
  actOnCase,
  editCaseActivity,
  createWalkIn,
  reviewEscalation,
  markNotificationAsRead,
  exportCasesCsv,
  signOutUser,
  getAuthToken,
}: {
  children: ReactNode;
  state: DemoState;
  setState: (value: DemoState) => void;
  signedIn: boolean;
  setSignedIn: (value: boolean) => void;
  isLiveApiMode: boolean;
  isAuthLoaded: boolean;
  isStaffAuthorized: boolean;
  staffAccount: StaffAccount | null;
  authError: string;
  dataLoading: boolean;
  dataError: string;
  reloadStaffData: () => Promise<void>;
  fetchStaffCaseByReference: StaffContextValue["fetchStaffCaseByReference"];
  actOnCase: StaffContextValue["actOnCase"];
  editCaseActivity: StaffContextValue["editCaseActivity"];
  createWalkIn: StaffContextValue["createWalkIn"];
  reviewEscalation: StaffContextValue["reviewEscalation"];
  markNotificationAsRead: StaffContextValue["markNotificationAsRead"];
  exportCasesCsv: StaffContextValue["exportCasesCsv"];
  signOutUser: () => Promise<void>;
  getAuthToken: () => Promise<string | null>;
}) {
  const value = useMemo<StaffContextValue>(
    () => ({
      state,
      setState,
      signedIn,
      setSignedIn,
      isClerkEnabled: isClerkConfigured,
      isLiveApiMode,
      isAuthLoaded,
      isStaffAuthorized,
      staffAccount,
      authError,
      dataLoading,
      dataError,
      reloadStaffData,
      fetchStaffCaseByReference,
      actOnCase,
      editCaseActivity,
      createWalkIn,
      reviewEscalation,
      markNotificationAsRead,
      exportCasesCsv,
      signOutUser,
      getAuthToken,
    }),
    [
      state,
      setState,
      signedIn,
      setSignedIn,
      isLiveApiMode,
      isAuthLoaded,
      isStaffAuthorized,
      staffAccount,
      authError,
      dataLoading,
      dataError,
      reloadStaffData,
      fetchStaffCaseByReference,
      actOnCase,
      editCaseActivity,
      createWalkIn,
      reviewEscalation,
      markNotificationAsRead,
      exportCasesCsv,
      signOutUser,
      getAuthToken,
    ],
  );

  return (
    <StaffContext.Provider value={value}>{children}</StaffContext.Provider>
  );
}

function ClerkBackedStaffProvider({ children }: { children: ReactNode }) {
  const { isLoaded, isSignedIn, signOut, getToken } = useAuth();
  const [demoState, setDemoStateValue] = useState<DemoState>(() =>
    loadDemoState(),
  );
  const [liveState, setLiveState] = useState<DemoState>(EMPTY_LIVE_STATE);
  const [staffAccount, setStaffAccount] = useState<StaffAccount | null>(null);
  const [authError, setAuthError] = useState("");
  const [roleChecked, setRoleChecked] = useState(!isApiConfigured);
  const [dataLoading, setDataLoading] = useState(false);
  const [dataError, setDataError] = useState("");

  const isLiveApiMode = isApiConfigured;

  const setDemoState = useCallback((value: DemoState) => {
    setDemoStateValue(value);
    saveDemoState(value);
  }, []);

  useEffect(() => {
    let active = true;
    if (!isLoaded || !isSignedIn) {
      setStaffAccount(null);
      setLiveState(EMPTY_LIVE_STATE);
      setAuthError("");
      setRoleChecked(true);
      return;
    }

    if (!isApiConfigured) {
      setRoleChecked(true);
      return;
    }

    setRoleChecked(false);
    void (async () => {
      try {
        const token = await getToken();
        if (!token) {
          if (active) {
            setAuthError("Missing authentication token.");
            setRoleChecked(true);
          }
          return;
        }
        const account = await verifyStaffAccount(token);
        if (active) {
          setStaffAccount(account);
          setAuthError("");
          setRoleChecked(true);
        }
      } catch (cause) {
        if (active) {
          setStaffAccount(null);
          setAuthError(
            cause instanceof Error
              ? cause.message
              : "Staff role verification failed.",
          );
          setRoleChecked(true);
        }
      }
    })();

    return () => {
      active = false;
    };
  }, [isLoaded, isSignedIn, getToken]);

  const isStaffAuthorized =
    Boolean(isSignedIn) && (!isApiConfigured || Boolean(staffAccount));

  const reloadStaffData = useCallback(async () => {
    if (!isLiveApiMode || !isStaffAuthorized) {
      return;
    }
    setDataLoading(true);
    setDataError("");
    try {
      const token = await getToken();
      if (!token) {
        setDataError("Authentication token is unavailable.");
        return;
      }
      const role = staffAccount?.roleCode;
      const canLoadProperties =
        hasPermission(role, "cases.view") ||
        hasPermission(role, "cases.monitor") ||
        hasPermission(role, "cases.walkin") ||
        hasPermission(role, "technical.queue");
      const canLoadCases =
        canLoadProperties ||
        hasPermission(role, "tasks.survey") ||
        hasPermission(role, "tasks.plumbing");
      const canLoadEscalations =
        hasPermission(role, "escalations.first") ||
        hasPermission(role, "escalations.final");
      const canLoadNotifications = hasPermission(role, "notifications");
      const properties = canLoadProperties
        ? await listStaffProperties(token)
        : [];
      const [cases, escalations, notifications] = await Promise.all([
        canLoadCases
          ? listStaffCases(token, properties)
          : Promise.resolve([]),
        canLoadEscalations
          ? listStaffEscalations(token)
          : Promise.resolve([]),
        canLoadNotifications
          ? listStaffNotifications(token)
          : Promise.resolve([]),
      ]);
      setLiveState({ properties, cases, escalations, notifications });
    } catch (cause) {
      setDataError(
        cause instanceof Error ? cause.message : "Unable to load branch data.",
      );
    } finally {
      setDataLoading(false);
    }
  }, [isLiveApiMode, isStaffAuthorized, getToken, staffAccount?.roleCode]);

  useEffect(() => {
    if (isLiveApiMode && isStaffAuthorized) {
      void reloadStaffData();
    }
  }, [isLiveApiMode, isStaffAuthorized, reloadStaffData]);

  const fetchStaffCaseByReference = useCallback<
    StaffContextValue["fetchStaffCaseByReference"]
  >(
    async (reference) => {
      if (!isLiveApiMode) {
        return (
          demoState.cases.find((entry) => entry.reference === reference) ?? null
        );
      }
      const token = await getToken();
      if (!token) return null;
      try {
        return await getStaffCaseDetail(token, reference, liveState.properties);
      } catch (cause) {
        if (cause instanceof ApiClientError && cause.status === 404) {
          return null;
        }
        throw cause;
      }
    },
    [isLiveApiMode, demoState.cases, getToken, liveState.properties],
  );

  const actOnCase = useCallback<StaffContextValue["actOnCase"]>(
    async (item, action, note) => {
      if (!isLiveApiMode) {
        const nextItem =
          action === "publish_update"
            ? {
                ...item,
                version: item.version + 1,
                timeline: [
                  ...item.timeline,
                  {
                    id: crypto.randomUUID(),
                    status: item.status,
                    title: "progress",
                    note,
                    at: new Date().toISOString(),
                    visibility: "citizen" as const,
                    type: "progress",
                  },
                ],
              }
            : transitionCase(
                item,
                action === "request_information"
                  ? "awaiting_information"
                  : actionTarget[action as keyof typeof actionTarget],
                note,
              );
        const next = {
          ...demoState,
          cases: demoState.cases.map((entry) =>
            entry.id === item.id ? nextItem : entry,
          ),
          notifications: [
            {
              id: crypto.randomUUID(),
              title: `Case ${action.replace("_", " ")}`,
              body: `${item.reference}: ${note}`,
              reference: item.reference,
              createdAt: new Date().toISOString(),
              read: false,
            },
            ...demoState.notifications,
          ],
        };
        setDemoState(next);
        return nextItem;
      }

      const token = await getToken();
      if (!token) throw new Error("Authentication token is unavailable.");
      const apiAction = action === "start_work" ? "record_milestone" : action;
      const updated = await performStaffCaseAction(
        token,
        item.reference,
        {
          action: apiAction,
          expectedVersion: item.version,
          note,
        },
        liveState.properties,
      );
      await reloadStaffData();
      return updated;
    },
    [
      isLiveApiMode,
      demoState,
      setDemoState,
      getToken,
      liveState.properties,
      reloadStaffData,
    ],
  );

  const editCaseActivity = useCallback<StaffContextValue["editCaseActivity"]>(
    async (item, activityId, note) => {
      const trimmed = note.trim();
      if (trimmed.length < 3) {
        throw new Error("Enter the corrected citizen-visible message.");
      }
      if (!isLiveApiMode) {
        const nextItem: WaterCase = {
          ...item,
          version: item.version + 1,
          timeline: item.timeline.map((entry) =>
            entry.id === activityId ? { ...entry, note: trimmed } : entry,
          ),
        };
        setDemoState({
          ...demoState,
          cases: demoState.cases.map((entry) =>
            entry.id === item.id ? nextItem : entry,
          ),
        });
        return nextItem;
      }
      const token = await getToken();
      if (!token) throw new Error("Authentication token is unavailable.");
      try {
        const updated = await editStaffCaseActivity(
          token,
          item.reference,
          activityId,
          { note: trimmed, expectedVersion: item.version },
          liveState.properties,
        );
        await reloadStaffData();
        return updated;
      } catch (cause) {
        if (
          cause instanceof ApiClientError &&
          (cause.status === 404 || cause.status === 405)
        ) {
          throw new Error(
            "Editing posted messages needs the leftover API on this host. Until it is published, send a new citizen update instead.",
          );
        }
        throw cause;
      }
    },
    [
      isLiveApiMode,
      demoState,
      setDemoState,
      getToken,
      liveState.properties,
      reloadStaffData,
    ],
  );

  const createWalkIn = useCallback<StaffContextValue["createWalkIn"]>(
    async (input) => {
      if (!isLiveApiMode) {
        const next = createCase(demoState, input);
        setDemoState(next);
        return next.cases[0].reference;
      }
      const token = await getToken();
      if (!token) throw new Error("Authentication token is unavailable.");
      const created = await createStaffWalkIn(token, input, liveState.properties);
      await reloadStaffData();
      return created.reference;
    },
    [isLiveApiMode, demoState, setDemoState, getToken, liveState.properties, reloadStaffData],
  );

  const reviewEscalation = useCallback<StaffContextValue["reviewEscalation"]>(
    async (id, action, response) => {
      if (!isLiveApiMode) {
        const nextState =
          action === "acknowledge"
            ? "under_review"
            : action === "refer"
              ? "referred"
              : "resolved";
        setDemoState({
          ...demoState,
          escalations: demoState.escalations.map((item) =>
            item.id === id
              ? { ...item, state: nextState, reviewer: "Bekele Tesfaye" }
              : item,
          ),
        });
        return;
      }
      const token = await getToken();
      if (!token) throw new Error("Authentication token is unavailable.");
      await reviewStaffEscalation(token, id, { action, response });
      await reloadStaffData();
    },
    [isLiveApiMode, demoState, setDemoState, getToken, reloadStaffData],
  );

  const markNotificationAsRead = useCallback<
    StaffContextValue["markNotificationAsRead"]
  >(
    async (id) => {
      if (!isLiveApiMode) {
        setDemoState({
          ...demoState,
          notifications: demoState.notifications.map((item) =>
            item.id === id ? { ...item, read: true } : item,
          ),
        });
        return;
      }
      const token = await getToken();
      if (!token) return;
      await markStaffNotificationRead(token, id);
      setLiveState((prev) => ({
        ...prev,
        notifications: prev.notifications.map((item) =>
          item.id === id ? { ...item, read: true } : item,
        ),
      }));
    },
    [isLiveApiMode, demoState, setDemoState, getToken],
  );

  const exportCasesCsv = useCallback<StaffContextValue["exportCasesCsv"]>(
    async (filtered) => {
      if (!isLiveApiMode) {
        return csvForCases(filtered);
      }
      const token = await getToken();
      if (!token) throw new Error("Authentication token is unavailable.");
      return await downloadStaffCasesCsv(token);
    },
    [isLiveApiMode, getToken],
  );

  const signOutUser = useCallback(async () => {
    setStaffAccount(null);
    setLiveState(EMPTY_LIVE_STATE);
    setAuthError("");
    await signOut();
  }, [signOut]);

  const getAuthToken = useCallback(async () => {
    return (await getToken()) ?? null;
  }, [getToken]);

  return (
    <BaseStaffProvider
      state={isLiveApiMode ? liveState : demoState}
      setState={isLiveApiMode ? setLiveState : setDemoState}
      signedIn={Boolean(isSignedIn)}
      setSignedIn={() => {}}
      isLiveApiMode={isLiveApiMode}
      isAuthLoaded={isLoaded && roleChecked}
      isStaffAuthorized={isStaffAuthorized}
      staffAccount={staffAccount}
      authError={authError}
      dataLoading={dataLoading}
      dataError={dataError}
      reloadStaffData={reloadStaffData}
      fetchStaffCaseByReference={fetchStaffCaseByReference}
      actOnCase={actOnCase}
      editCaseActivity={editCaseActivity}
      createWalkIn={createWalkIn}
      reviewEscalation={reviewEscalation}
      markNotificationAsRead={markNotificationAsRead}
      exportCasesCsv={exportCasesCsv}
      signOutUser={signOutUser}
      getAuthToken={getAuthToken}
    >
      {children}
    </BaseStaffProvider>
  );
}

function DemoBackedStaffProvider({ children }: { children: ReactNode }) {
  const [state, setStateValue] = useState<DemoState>(() => loadDemoState());
  const [signedIn, setSignedIn] = useState(true);

  const setState = useCallback((value: DemoState) => {
    setStateValue(value);
    saveDemoState(value);
  }, []);

  const fetchStaffCaseByReference = useCallback<
    StaffContextValue["fetchStaffCaseByReference"]
  >(
    async (reference) => {
      return state.cases.find((entry) => entry.reference === reference) ?? null;
    },
    [state.cases],
  );

  const actOnCase = useCallback<StaffContextValue["actOnCase"]>(
    async (item, action, note) => {
      const nextItem =
        action === "publish_update"
          ? {
              ...item,
              version: item.version + 1,
              timeline: [
                ...item.timeline,
                {
                  id: crypto.randomUUID(),
                  status: item.status,
                  title: "progress",
                  note,
                  at: new Date().toISOString(),
                  visibility: "citizen" as const,
                  type: "progress",
                },
              ],
            }
          : transitionCase(
              item,
              action === "request_information"
                ? "awaiting_information"
                : actionTarget[action as keyof typeof actionTarget],
              note,
            );
      const next = {
        ...state,
        cases: state.cases.map((entry) =>
          entry.id === item.id ? nextItem : entry,
        ),
        notifications: [
          {
            id: crypto.randomUUID(),
            title: `Case ${action.replace("_", " ")}`,
            body: `${item.reference}: ${note}`,
            reference: item.reference,
            createdAt: new Date().toISOString(),
            read: false,
          },
          ...state.notifications,
        ],
      };
      setState(next);
      return nextItem;
    },
    [state, setState],
  );

  const editCaseActivity = useCallback<StaffContextValue["editCaseActivity"]>(
    async (item, activityId, note) => {
      const trimmed = note.trim();
      if (trimmed.length < 3) {
        throw new Error("Enter the corrected citizen-visible message.");
      }
      const nextItem: WaterCase = {
        ...item,
        version: item.version + 1,
        timeline: item.timeline.map((entry) =>
          entry.id === activityId ? { ...entry, note: trimmed } : entry,
        ),
      };
      setState({
        ...state,
        cases: state.cases.map((entry) =>
          entry.id === item.id ? nextItem : entry,
        ),
      });
      return nextItem;
    },
    [state, setState],
  );

  const createWalkIn = useCallback<StaffContextValue["createWalkIn"]>(
    async (input) => {
      const next = createCase(state, input);
      setState(next);
      return next.cases[0].reference;
    },
    [state, setState],
  );

  const reviewEscalation = useCallback<StaffContextValue["reviewEscalation"]>(
    async (id, action) => {
      const nextState =
        action === "acknowledge"
          ? "under_review"
          : action === "refer"
            ? "referred"
            : "resolved";
      setState({
        ...state,
        escalations: state.escalations.map((item) =>
          item.id === id
            ? { ...item, state: nextState, reviewer: "Bekele Tesfaye" }
            : item,
        ),
      });
    },
    [state, setState],
  );

  const markNotificationAsRead = useCallback<
    StaffContextValue["markNotificationAsRead"]
  >(
    async (id) => {
      setState({
        ...state,
        notifications: state.notifications.map((item) =>
          item.id === id ? { ...item, read: true } : item,
        ),
      });
    },
    [state, setState],
  );

  const exportCasesCsv = useCallback<StaffContextValue["exportCasesCsv"]>(
    async (filtered) => csvForCases(filtered),
    [],
  );

  const signOutUser = useCallback(async () => {
    setSignedIn(false);
  }, []);

  const getAuthToken = useCallback(async () => null, []);
  const noopAsync = useCallback(async () => {}, []);

  return (
    <BaseStaffProvider
      state={state}
      setState={setState}
      signedIn={signedIn}
      setSignedIn={setSignedIn}
      isLiveApiMode={false}
      isAuthLoaded={true}
      isStaffAuthorized={signedIn}
      staffAccount={{
        id: "demo-staff",
        displayName: "Bekele Tesfaye",
        kind: "staff",
        preferredLocale: "en",
        branchId: "10000000-0000-0000-0000-000000000001",
        roleCode: "customer_service_head",
        branchName: "Dato Odahe",
        branchCode: "DO",
      }}
      authError=""
      dataLoading={false}
      dataError=""
      reloadStaffData={noopAsync}
      fetchStaffCaseByReference={fetchStaffCaseByReference}
      actOnCase={actOnCase}
      editCaseActivity={editCaseActivity}
      createWalkIn={createWalkIn}
      reviewEscalation={reviewEscalation}
      markNotificationAsRead={markNotificationAsRead}
      exportCasesCsv={exportCasesCsv}
      signOutUser={signOutUser}
      getAuthToken={getAuthToken}
    >
      {children}
    </BaseStaffProvider>
  );
}

export function StaffProvider({ children }: { children: ReactNode }) {
  if (isClerkConfigured) {
    return (
      <ClerkProvider
        publishableKey={clerkPublishableKey}
        afterSignOutUrl="/sign-in"
        touchSession={false}
        localization={staffClerkLocalization}
      >
        <ClerkBackedStaffProvider>{children}</ClerkBackedStaffProvider>
      </ClerkProvider>
    );
  }
  return <DemoBackedStaffProvider>{children}</DemoBackedStaffProvider>;
}
