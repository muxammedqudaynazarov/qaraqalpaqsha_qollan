"use client";

import { createTheme } from "@mui/material/styles";

/** Panel ranglari: saytning firuza aksenti; chap menyu — sayt kod oynalaridagi to'q siyoh rang. */
export const PANEL = {
  ink: "#0f1b2d",
  sidebar: "#0f1b2d",
  sidebarText: "#c3cedd",
  sidebarMuted: "#7d8ba1",
  accent: "#0b6e69",
  accentDark: "#064e4a",
  accentSoft: "#e6f4f2",
  canvas: "#f4f6f8",
  line: "#e2e6ea",
} as const;

export const dashboardTheme = createTheme({
  palette: {
    primary: { main: PANEL.accent, dark: PANEL.accentDark, light: "#3d8f8a", contrastText: "#fff" },
    secondary: { main: "#3d4a7a" },
    error: { main: "#b3392f" },
    warning: { main: "#9a6b12" },
    success: { main: "#2e7d4f" },
    background: { default: PANEL.canvas, paper: "#fff" },
    text: { primary: PANEL.ink, secondary: "#475569" },
    divider: PANEL.line,
  },
  // Sayt <html> shrifti 90% (14.4px): MUI rem hisobini shunga moslaydi.
  typography: {
    htmlFontSize: 14.4,
    fontFamily: '"Inter Variable", system-ui, sans-serif',
    h4: { fontWeight: 800, letterSpacing: "-0.01em" },
    h5: { fontWeight: 800, letterSpacing: "-0.01em" },
    h6: { fontWeight: 700 },
    button: { textTransform: "none", fontWeight: 600 },
  },
  shape: { borderRadius: 10 },
  components: {
    MuiButton: { defaultProps: { disableElevation: true } },
    MuiCard: { defaultProps: { variant: "outlined" } },
    MuiPaper: { styleOverrides: { outlined: { borderColor: PANEL.line } } },
    MuiTextField: { defaultProps: { size: "small", fullWidth: true } },
    MuiTableCell: {
      styleOverrides: {
        head: { fontWeight: 600, color: "#64748b", backgroundColor: "#f8fafc", whiteSpace: "nowrap" },
      },
    },
    MuiChip: { styleOverrides: { root: { fontWeight: 600 } } },
    MuiLink: { defaultProps: { underline: "hover" } },
    MuiFormControlLabel: { styleOverrides: { label: { fontSize: 14 } } },
  },
});
