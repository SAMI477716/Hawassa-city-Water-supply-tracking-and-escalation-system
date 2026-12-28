export const clerkAppearance = {
  variables: {
    colorPrimary: "#0e6b68",
    colorText: "#24343c",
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
    rootBox: { width: "100%" },
    cardBox: {
      width: "100%",
      boxShadow: "0 22px 50px rgba(4, 28, 36, 0.28)",
      borderRadius: "12px",
    },
    card: {
      boxShadow: "none",
      border: "0",
      borderRadius: "12px",
    },
    headerTitle: { fontSize: "1.2rem", fontWeight: "600", letterSpacing: "-0.02em" },
    headerSubtitle: { fontSize: "0.82rem" },
    socialButtonsBlockButton: { borderRadius: "8px" },
    formFieldInput: { borderRadius: "8px" },
    formButtonPrimary: {
      backgroundColor: "#0e6b68",
      boxShadow: "none",
      fontSize: "0.86rem",
      fontWeight: "600",
      borderRadius: "8px",
    },
    footer: { background: "transparent" },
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
