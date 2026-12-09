"use client";

import { ThemeProvider } from "@mui/material/styles";
import { dashboardTheme } from "./theme";

export function MuiRoot({ children }: { children: React.ReactNode }) {
  return <ThemeProvider theme={dashboardTheme}>{children}</ThemeProvider>;
}
