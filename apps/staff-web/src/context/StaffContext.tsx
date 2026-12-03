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
import {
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
  downloadStaffCasesCsv,
  getStaffCaseDetail,
  listStaffCases,
  listStaffEscalations,
  listStaffNotifications,
  listStaffProperties,
  performStaffCaseAction,
} from "@/services/staffApi";
import { actionTarget } from "@/utils/format";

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
      const properties = await listStaffProperties(token);
      const [cases, escalations, notifications] = await Promise.all([
        listStaffCases(token, properties),
        listStaffEscalations(token),
        listStaffNotifications(token),
      ]);
      setLiveState({ properties, cases, escalations, notifications });
    } catch (cause) {
      setDataError(
        cause instanceof Error ? cause.message : "Unable to load branch data.",
      );
    } finally {
      setDataLoading(false);
    }
  }, [isLiveApiMode, isStaffAuthorized, getToken]);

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
        const target = actionTarget[action as keyof typeof actionTarget];
        const nextItem = transitionCase(item, target, note);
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
      const target = actionTarget[action as keyof typeof actionTarget];
      const nextItem = transitionCase(item, target, note);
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
      staffAccount={null}
      authError=""
      dataLoading={false}
      dataError=""
      reloadStaffData={noopAsync}
      fetchStaffCaseByReference={fetchStaffCaseByReference}
      actOnCase={actOnCase}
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
      >
        <ClerkBackedStaffProvider>{children}</ClerkBackedStaffProvider>
      </ClerkProvider>
    );
  }
  return <DemoBackedStaffProvider>{children}</DemoBackedStaffProvider>;
}
