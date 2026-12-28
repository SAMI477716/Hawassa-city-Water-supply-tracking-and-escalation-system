const BRAND_BLUE = "#007AC9";
const INK = "#24343c";
const MUTED = "#5c6b73";
const BORDER = "#c9d2d8";
const SURFACE = "#ffffff";

export const clerkAppearance = {
  variables: {
    colorPrimary: BRAND_BLUE,
    colorText: INK,
    colorTextSecondary: MUTED,
    colorBackground: SURFACE,
    colorInputBackground: SURFACE,
    colorInputText: INK,
    colorNeutral: INK,
    colorMuted: "#f4f5f7",
    colorShimmer: "#eef1f4",
    borderRadius: "0.5rem",
    fontFamily: "Inter, 'Noto Sans Ethiopic', system-ui, sans-serif",
    fontSize: "1rem",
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
    headerTitle: {
      fontSize: "1.2rem",
      fontWeight: "600",
      letterSpacing: "-0.02em",
      color: INK,
    },
    headerSubtitle: { fontSize: "0.82rem", color: MUTED },
    socialButtonsBlockButton: {
      borderRadius: "8px",
      backgroundColor: SURFACE,
      color: INK,
      border: `1px solid ${BORDER}`,
      boxShadow: "none",
    },
    socialButtonsBlockButtonText: {
      color: INK,
      fontWeight: "600",
    },
    alternativeMethodsBlockButton: {
      backgroundColor: SURFACE,
      color: INK,
      border: `1px solid ${BORDER}`,
    },
    alternativeMethodsBlockButtonText: { color: INK },
    formFieldLabel: { color: INK },
    formFieldInput: {
      borderRadius: "8px",
      backgroundColor: SURFACE,
      color: INK,
      border: `1px solid ${BORDER}`,
    },
    dividerText: { color: MUTED },
    dividerLine: { backgroundColor: "#d8dee4" },
    formFieldInputShowPasswordButton: { color: MUTED },
    formButtonPrimary: {
      backgroundColor: BRAND_BLUE,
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
    footerActionLink: { color: BRAND_BLUE },
  },
};

export const staffClerkLocalization = {
  signIn: {
    start: {
      title: "Sign in to Hawassa Water",
      subtitle: "Staff workspace · branch operations",
    },
  },
};
