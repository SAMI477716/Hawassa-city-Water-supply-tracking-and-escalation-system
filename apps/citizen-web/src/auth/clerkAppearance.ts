const TELEGRAM_BLUE = "#2AABEE";

export const clerkAppearance = {
  variables: {
    colorPrimary: TELEGRAM_BLUE,
    colorText: "#24343c",
    colorTextSecondary: "#5c6b73",
    colorBackground: "#ffffff",
    colorInputBackground: "#ffffff",
    colorInputText: "#24343c",
    borderRadius: "0.5rem",
    fontFamily: "Inter, 'Noto Sans Ethiopic', system-ui, sans-serif",
    fontSize: "0.875rem",
  },
  layout: {
    socialButtonsPlacement: "top" as const,
    socialButtonsVariant: "blockButton" as const,
    unsafe_disableDevelopmentModeWarnings: true,
  },
  elements: {
    rootBox: {
      width: "100%",
      backgroundColor: "#ffffff",
      borderRadius: "12px",
      boxShadow: "0 22px 50px rgba(14, 36, 56, 0.28)",
      overflow: "hidden",
    },
    cardBox: {
      width: "100%",
      boxShadow: "none",
      backgroundColor: "#ffffff",
      borderRadius: "12px",
    },
    card: {
      boxShadow: "none",
      border: "0",
      borderRadius: "12px",
      backgroundColor: "#ffffff",
    },
    headerTitle: { fontSize: "1.2rem", fontWeight: "600", letterSpacing: "-0.02em" },
    headerSubtitle: { fontSize: "0.82rem" },
    socialButtonsBlockButton: { borderRadius: "8px" },
    formFieldInput: { borderRadius: "8px" },
    formButtonPrimary: {
      backgroundColor: TELEGRAM_BLUE,
      boxShadow: "none",
      fontSize: "0.86rem",
      fontWeight: "600",
      borderRadius: "8px",
    },
    footer: {
      background: "#ffffff",
      backgroundColor: "#ffffff",
    },
    footerAction: { background: "#ffffff" },
    footerActionText: { color: "#5c6b73" },
    footerActionLink: { color: TELEGRAM_BLUE },
  },
};

export const citizenClerkLocalization = {
  signIn: {
    start: {
      title: "Sign in to Hawassa Water",
      subtitle: "Citizen portal · water services",
    },
  },
  signUp: {
    start: {
      title: "Create your Hawassa Water account",
      subtitle: "Citizen portal · track requests in one place",
    },
  },
};
