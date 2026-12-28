import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { ClerkProvider, useAuth, useUser } from "@clerk/react";
import { citizenClerkLocalization } from "@/auth/clerkAppearance";
import {
  addEscalation,
  createCase,
  DemoState,
  loadDemoState,
  Locale,
  saveDemoState,
} from "@hawassa/demo-data";
import { AccountStatus, CaseKind, CitizenAccount, WaterCase } from "@/types";
import { ApiClientError, isApiConfigured } from "@/services/apiClient";
import {
  getCaseDetail,
  getMe,
  listCases,
  listEscalations,
  listNotifications,
  listProperties,
  markNotificationRead,
  onboardHousehold,
  submitCase,
  submitEscalation,
  submitFollowUp,
  submitInformationResponse,
  updateLocalePreference,
} from "@/services/citizenApi";
import { copy, CopyDictionary } from "@/utils/copy";

const clerkPublishableKey =
  import.meta.env.VITE_CLERK_PUBLISHABLE_KEY?.trim() ?? "";
export const isClerkConfigured =
  clerkPublishableKey.length > 0 &&
  clerkPublishableKey !== "pk_test_replace_me";

const EMPTY_LIVE_STATE: DemoState = {
  properties: [],
  cases: [],
  notifications: [],
  escalations: [],
};

export type AppContextValue = {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: CopyDictionary;
  state: DemoState;
  setState: (next: DemoState) => void;
  signedIn: boolean;
  setSignedIn: (value: boolean) => void;
  isClerkEnabled: boolean;
  isLiveApiMode: boolean;
  isAuthLoaded: boolean;
  account: CitizenAccount | null;
  accountEmail: string;
  accountStatus: AccountStatus;
  accountError: string;
  dataLoading: boolean;
  dataError: string;
  suggestedDisplayName: string;
  completeOnboarding: (displayName: string) => Promise<void>;
  refreshAccount: () => Promise<void>;
  reloadPortalData: () => Promise<void>;
  submitNewCase: (
    input: {
      kind: CaseKind;
      categoryCode: string;
      propertyId: string;
      description: string;
      relatedRequestReference?: string;
      attachmentIds?: string[];
    },
    idempotencyKey: string,
  ) => Promise<string>;
  submitCaseFollowUp: (
    reference: string,
    input: { reason: string; message: string; escalate: boolean },
  ) => Promise<void>;
  submitInformationResponse: (
    reference: string,
    response: string,
  ) => Promise<void>;
  markNotificationAsRead: (id: string) => Promise<void>;
  fetchCaseByReference: (reference: string) => Promise<WaterCase | null>;
  signOutUser: () => Promise<void>;
  getAuthToken: () => Promise<string | null>;
};

const AppContext = createContext<AppContextValue | null>(null);

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error("useApp must be used within AppProvider");
  }
  return ctx;
}

function BaseAppProvider({
  children,
  state,
  setState,
  signedIn,
  setSignedIn,
  isLiveApiMode,
  isAuthLoaded,
  account,
  accountEmail,
  accountStatus,
  accountError,
  dataLoading,
  dataError,
  suggestedDisplayName,
  completeOnboarding,
  refreshAccount,
  reloadPortalData,
  submitNewCase,
  submitCaseFollowUp,
  submitInformationResponse: submitInformationResponseFn,
  markNotificationAsRead,
  fetchCaseByReference,
  signOutUser,
  getAuthToken,
  onLocalePersisted,
}: {
  children: ReactNode;
  state: DemoState;
  setState: (next: DemoState) => void;
  signedIn: boolean;
  setSignedIn: (value: boolean) => void;
  isLiveApiMode: boolean;
  isAuthLoaded: boolean;
  account: CitizenAccount | null;
  accountEmail: string;
  accountStatus: AccountStatus;
  accountError: string;
  dataLoading: boolean;
  dataError: string;
  suggestedDisplayName: string;
  completeOnboarding: (displayName: string) => Promise<void>;
  refreshAccount: () => Promise<void>;
  reloadPortalData: () => Promise<void>;
  submitNewCase: AppContextValue["submitNewCase"];
  submitCaseFollowUp: AppContextValue["submitCaseFollowUp"];
  submitInformationResponse: AppContextValue["submitInformationResponse"];
  markNotificationAsRead: AppContextValue["markNotificationAsRead"];
  fetchCaseByReference: AppContextValue["fetchCaseByReference"];
  signOutUser: () => Promise<void>;
  getAuthToken: () => Promise<string | null>;
  onLocalePersisted?: (locale: Locale) => void;
}) {
  const [locale, setLocaleState] = useState<Locale>(
    () =>
      (globalThis.localStorage?.getItem("hawassa-locale") as Locale) || "en",
  );

  useEffect(() => {
    if (
      account?.preferredLocale &&
      ["en", "am", "sid"].includes(account.preferredLocale)
    ) {
      setLocaleState(account.preferredLocale);
      globalThis.localStorage?.setItem(
        "hawassa-locale",
        account.preferredLocale,
      );
    }
  }, [account?.preferredLocale]);

  const setLocale = useCallback(
    (value: Locale) => {
      setLocaleState(value);
      globalThis.localStorage?.setItem("hawassa-locale", value);
      onLocalePersisted?.(value);
    },
    [onLocalePersisted],
  );

  const value = useMemo<AppContextValue>(
    () => ({
      locale,
      setLocale,
      t: copy[locale] as CopyDictionary,
      state,
      setState,
      signedIn,
      setSignedIn,
      isClerkEnabled: isClerkConfigured,
      isLiveApiMode,
      isAuthLoaded,
      account,
      accountEmail,
      accountStatus,
      accountError,
      dataLoading,
      dataError,
      suggestedDisplayName,
      completeOnboarding,
      refreshAccount,
      reloadPortalData,
      submitNewCase,
      submitCaseFollowUp,
      submitInformationResponse: submitInformationResponseFn,
      markNotificationAsRead,
      fetchCaseByReference,
      signOutUser,
      getAuthToken,
    }),
    [
      locale,
      setLocale,
      state,
      setState,
      signedIn,
      setSignedIn,
      isLiveApiMode,
      isAuthLoaded,
      account,
      accountEmail,
      accountStatus,
      accountError,
      dataLoading,
      dataError,
      suggestedDisplayName,
      completeOnboarding,
      refreshAccount,
      reloadPortalData,
      submitNewCase,
      submitCaseFollowUp,
      submitInformationResponseFn,
      markNotificationAsRead,
      fetchCaseByReference,
      signOutUser,
      getAuthToken,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

function ClerkBackedProvider({ children }: { children: ReactNode }) {
  const { isLoaded, isSignedIn, signOut, getToken } = useAuth();
  const { user } = useUser();
  const [demoOverride, setDemoOverride] = useState(false);
  const [demoState, setDemoStateValue] = useState<DemoState>(() =>
    loadDemoState(),
  );
  const [liveState, setLiveState] = useState<DemoState>(EMPTY_LIVE_STATE);
  const [account, setAccount] = useState<CitizenAccount | null>(null);
  const [accountStatus, setAccountStatus] = useState<AccountStatus>(
    isApiConfigured ? "loading" : "onboarded",
  );
  const [accountError, setAccountError] = useState("");
  const [dataLoading, setDataLoading] = useState(false);
  const [dataError, setDataError] = useState("");

  const isLiveApiMode = isApiConfigured;

  const setDemoState = useCallback((value: DemoState) => {
    setDemoStateValue(value);
    saveDemoState(value);
  }, []);

  const suggestedDisplayName =
    user?.fullName?.trim() ||
    user?.firstName?.trim() ||
    user?.primaryEmailAddress?.emailAddress?.split("@")[0] ||
    "";

  const reloadPortalData = useCallback(async () => {
    if (!isLiveApiMode || !isSignedIn || accountStatus !== "onboarded") {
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
      const properties = await listProperties(token);
      const [cases, notifications, escalations] = await Promise.all([
        listCases(token, properties),
        listNotifications(token),
        listEscalations(token),
      ]);
      setLiveState({
        properties,
        cases,
        notifications,
        escalations,
      });
    } catch (cause) {
      setDataError(
        cause instanceof Error ? cause.message : "Unable to load portal data.",
      );
    } finally {
      setDataLoading(false);
    }
  }, [isLiveApiMode, isSignedIn, accountStatus, getToken]);

  const refreshAccount = useCallback(async () => {
    if (!isLoaded || !isSignedIn) {
      setAccount(null);
      setLiveState(EMPTY_LIVE_STATE);
      setAccountStatus("onboarded");
      setAccountError("");
      return;
    }

    if (!isApiConfigured) {
      setAccount(null);
      setAccountStatus("onboarded");
      setAccountError("");
      return;
    }

    setAccountStatus("loading");
    setAccountError("");
    try {
      const token = await getToken();
      if (!token) {
        setAccount(null);
        setAccountStatus("error");
        setAccountError("Authentication token is unavailable.");
        return;
      }
      const me = await getMe(token);
      setAccount(me);
      setAccountStatus("onboarded");
    } catch (cause) {
      if (
        cause instanceof ApiClientError &&
        cause.status === 403 &&
        cause.code === "account_not_onboarded"
      ) {
        setAccount(null);
        setAccountStatus("needs_onboarding");
        setAccountError("");
        return;
      }
      setAccount(null);
      setAccountStatus("error");
      setAccountError(
        cause instanceof Error ? cause.message : "Unable to load account.",
      );
    }
  }, [isLoaded, isSignedIn, getToken]);

  useEffect(() => {
    void refreshAccount();
  }, [refreshAccount]);

  useEffect(() => {
    if (isLiveApiMode && isSignedIn && accountStatus === "onboarded") {
      void reloadPortalData();
    }
  }, [isLiveApiMode, isSignedIn, accountStatus, reloadPortalData]);

  const completeOnboarding = useCallback(
    async (displayName: string) => {
      const token = await getToken();
      if (!token) {
        throw new Error("Please sign in again to complete onboarding.");
      }
      const savedLocale =
        (globalThis.localStorage?.getItem("hawassa-locale") as Locale) || "en";
      await onboardHousehold(token, { displayName, locale: savedLocale });
      await refreshAccount();
    },
    [getToken, refreshAccount],
  );

  const onLocalePersisted = useCallback(
    (nextLocale: Locale) => {
      if (!isApiConfigured || !isSignedIn || accountStatus !== "onboarded") {
        return;
      }
      void (async () => {
        try {
          const token = await getToken();
          if (token) {
            await updateLocalePreference(token, nextLocale);
          }
        } catch {
          // Local preference remains saved even if API sync fails.
        }
      })();
    },
    [isSignedIn, accountStatus, getToken],
  );

  const submitNewCase = useCallback<AppContextValue["submitNewCase"]>(
    async (input, idempotencyKey) => {
      if (!isLiveApiMode) {
        const next = createCase(demoState, input);
        setDemoState(next);
        return next.cases[0].reference;
      }
      const token = await getToken();
      if (!token) throw new Error("Authentication token is unavailable.");
      const created = await submitCase(
        token,
        input,
        idempotencyKey,
        liveState.properties,
      );
      await reloadPortalData();
      return created.reference;
    },
    [isLiveApiMode, demoState, setDemoState, getToken, liveState.properties, reloadPortalData],
  );

  const submitCaseFollowUp = useCallback<AppContextValue["submitCaseFollowUp"]>(
    async (reference, input) => {
      const reason = `${input.reason.trim()}\n\n${input.message.trim()}`.trim();
      if (!isLiveApiMode) {
        if (input.escalate) {
          setDemoState(addEscalation(demoState, reference, reason));
          return;
        }
        const item = demoState.cases.find((entry) => entry.reference === reference);
        if (!item || ["closed", "rejected"].includes(item.status)) {
          throw new Error("This case is not eligible for follow-up");
        }
        const now = new Date().toISOString();
        setDemoState({
          ...demoState,
          cases: demoState.cases.map((entry) =>
            entry.reference === reference
              ? {
                  ...entry,
                  timeline: [
                    ...entry.timeline,
                    {
                      id: crypto.randomUUID(),
                      status: entry.status,
                      title: "follow up",
                      note: reason,
                      at: now,
                      visibility: "citizen",
                    },
                  ],
                }
              : entry,
          ),
          notifications: [
            {
              id: crypto.randomUUID(),
              title: "Follow-up sent",
              body: `${reference} follow-up was added to the request.`,
              reference,
              createdAt: now,
              read: false,
            },
            ...demoState.notifications,
          ],
        });
        return;
      }
      const token = await getToken();
      if (!token) throw new Error("Authentication token is unavailable.");
      if (input.escalate) await submitEscalation(token, reference, reason);
      else await submitFollowUp(token, reference, input);
      await reloadPortalData();
    },
    [isLiveApiMode, demoState, setDemoState, getToken, reloadPortalData],
  );

  const submitInformationResponseFn = useCallback<
    AppContextValue["submitInformationResponse"]
  >(
    async (reference, response) => {
      if (!isLiveApiMode) {
        const item = demoState.cases.find(
          (entry) => entry.reference === reference,
        );
        if (!item || item.status !== "awaiting_information") {
          throw new Error("This case has no open information request.");
        }
        if (response.trim().length < 8) {
          throw new Error("Provide at least 8 characters.");
        }
        const now = new Date().toISOString();
        setDemoState({
          ...demoState,
          cases: demoState.cases.map((entry) =>
            entry.id === item.id
              ? {
                  ...entry,
                  status: "under_review",
                  version: entry.version + 1,
                  timeline: [
                    ...entry.timeline,
                    {
                      id: crypto.randomUUID(),
                      status: "under_review",
                      title: "under review",
                      note: response.trim(),
                      at: now,
                      visibility: "citizen",
                    },
                  ],
                }
              : entry,
          ),
        });
        return;
      }
      const token = await getToken();
      if (!token) throw new Error("Authentication token is unavailable.");
      await submitInformationResponse(token, reference, response);
      await reloadPortalData();
    },
    [isLiveApiMode, demoState, setDemoState, getToken, reloadPortalData],
  );

  const markNotificationAsRead = useCallback<
    AppContextValue["markNotificationAsRead"]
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
      await markNotificationRead(token, id);
      setLiveState((prev) => ({
        ...prev,
        notifications: prev.notifications.map((item) =>
          item.id === id ? { ...item, read: true } : item,
        ),
      }));
    },
    [isLiveApiMode, demoState, setDemoState, getToken],
  );

  const fetchCaseByReference = useCallback<
    AppContextValue["fetchCaseByReference"]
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
        return await getCaseDetail(token, reference, liveState.properties);
      } catch (cause) {
        if (cause instanceof ApiClientError && cause.status === 404) {
          return null;
        }
        throw cause;
      }
    },
    [isLiveApiMode, demoState.cases, getToken, liveState.properties],
  );

  const setSignedIn = useCallback((value: boolean) => {
    setDemoOverride(value);
  }, []);

  const signOutUser = useCallback(async () => {
    setDemoOverride(false);
    setAccount(null);
    setLiveState(EMPTY_LIVE_STATE);
    setAccountError("");
    await signOut();
  }, [signOut]);

  const getAuthToken = useCallback(async () => {
    return (await getToken()) ?? null;
  }, [getToken]);

  return (
    <BaseAppProvider
      state={isLiveApiMode ? liveState : demoState}
      setState={isLiveApiMode ? setLiveState : setDemoState}
      signedIn={Boolean(isSignedIn) || demoOverride}
      setSignedIn={setSignedIn}
      isLiveApiMode={isLiveApiMode}
      isAuthLoaded={isLoaded}
      account={account}
      accountEmail={user?.primaryEmailAddress?.emailAddress ?? ""}
      accountStatus={accountStatus}
      accountError={accountError}
      dataLoading={dataLoading}
      dataError={dataError}
      suggestedDisplayName={suggestedDisplayName}
      completeOnboarding={completeOnboarding}
      refreshAccount={refreshAccount}
      reloadPortalData={reloadPortalData}
      submitNewCase={submitNewCase}
      submitCaseFollowUp={submitCaseFollowUp}
      submitInformationResponse={submitInformationResponseFn}
      markNotificationAsRead={markNotificationAsRead}
      fetchCaseByReference={fetchCaseByReference}
      signOutUser={signOutUser}
      getAuthToken={getAuthToken}
      onLocalePersisted={onLocalePersisted}
    >
      {children}
    </BaseAppProvider>
  );
}

function DemoBackedProvider({ children }: { children: ReactNode }) {
  const [state, setStateValue] = useState<DemoState>(() => loadDemoState());
  const [signedIn, setSignedIn] = useState(
    () => globalThis.sessionStorage?.getItem("hawassa-signed-in") === "true",
  );

  const setState = useCallback((value: DemoState) => {
    setStateValue(value);
    saveDemoState(value);
  }, []);

  useEffect(() => {
    globalThis.sessionStorage?.setItem("hawassa-signed-in", String(signedIn));
  }, [signedIn]);

  const submitNewCase = useCallback<AppContextValue["submitNewCase"]>(
    async (input) => {
      const next = createCase(state, input);
      setState(next);
      return next.cases[0].reference;
    },
    [state, setState],
  );

  const submitCaseFollowUp = useCallback<AppContextValue["submitCaseFollowUp"]>(
    async (reference, input) => {
      const reason = `${input.reason.trim()}\n\n${input.message.trim()}`.trim();
      if (input.escalate) {
        setState(addEscalation(state, reference, reason));
        return;
      }
      const item = state.cases.find((entry) => entry.reference === reference);
      if (!item || ["closed", "rejected"].includes(item.status)) {
        throw new Error("This case is not eligible for follow-up");
      }
      const now = new Date().toISOString();
      setState({
        ...state,
        cases: state.cases.map((entry) =>
          entry.reference === reference
            ? {
                ...entry,
                timeline: [
                  ...entry.timeline,
                  {
                    id: crypto.randomUUID(),
                    status: entry.status,
                    title: "follow up",
                    note: reason,
                    at: now,
                    visibility: "citizen",
                  },
                ],
              }
            : entry,
        ),
        notifications: [
          {
            id: crypto.randomUUID(),
            title: "Follow-up sent",
            body: `${reference} follow-up was added to the request.`,
            reference,
            createdAt: now,
            read: false,
          },
          ...state.notifications,
        ],
      });
    },
    [state, setState],
  );

  const submitInformationResponseFn = useCallback<
    AppContextValue["submitInformationResponse"]
  >(
    async (reference, response) => {
      const item = state.cases.find((entry) => entry.reference === reference);
      if (!item || item.status !== "awaiting_information") {
        throw new Error("This case has no open information request.");
      }
      if (response.trim().length < 8) {
        throw new Error("Provide at least 8 characters.");
      }
      const now = new Date().toISOString();
      setState({
        ...state,
        cases: state.cases.map((entry) =>
          entry.id === item.id
            ? {
                ...entry,
                status: "under_review",
                version: entry.version + 1,
                timeline: [
                  ...entry.timeline,
                  {
                    id: crypto.randomUUID(),
                    status: "under_review",
                    title: "under review",
                    note: response.trim(),
                    at: now,
                    visibility: "citizen",
                  },
                ],
              }
            : entry,
        ),
      });
    },
    [state, setState],
  );

  const markNotificationAsRead = useCallback<
    AppContextValue["markNotificationAsRead"]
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

  const fetchCaseByReference = useCallback<
    AppContextValue["fetchCaseByReference"]
  >(
    async (reference) => {
      return state.cases.find((entry) => entry.reference === reference) ?? null;
    },
    [state.cases],
  );

  const signOutUser = useCallback(async () => {
    setSignedIn(false);
  }, []);

  const getAuthToken = useCallback(async () => null, []);
  const noopAsync = useCallback(async () => {}, []);

  return (
    <BaseAppProvider
      state={state}
      setState={setState}
      signedIn={signedIn}
      setSignedIn={setSignedIn}
      isLiveApiMode={false}
      isAuthLoaded={true}
      account={{
        id: "demo-citizen",
        displayName: "Hana Tesfaye",
        kind: "citizen",
        preferredLocale: "en",
      }}
      accountEmail="hana.demo@example.test"
      accountStatus="onboarded"
      accountError=""
      dataLoading={false}
      dataError=""
      suggestedDisplayName=""
      completeOnboarding={noopAsync}
      refreshAccount={noopAsync}
      reloadPortalData={noopAsync}
      submitNewCase={submitNewCase}
      submitCaseFollowUp={submitCaseFollowUp}
      submitInformationResponse={submitInformationResponseFn}
      markNotificationAsRead={markNotificationAsRead}
      fetchCaseByReference={fetchCaseByReference}
      signOutUser={signOutUser}
      getAuthToken={getAuthToken}
    >
      {children}
    </BaseAppProvider>
  );
}

export function AppProvider({ children }: { children: ReactNode }) {
  if (isClerkConfigured) {
    return (
      <ClerkProvider
        publishableKey={clerkPublishableKey}
        afterSignOutUrl="/sign-in"
        touchSession={false}
        localization={citizenClerkLocalization}
      >
        <ClerkBackedProvider>{children}</ClerkBackedProvider>
      </ClerkProvider>
    );
  }
  return <DemoBackedProvider>{children}</DemoBackedProvider>;
}
