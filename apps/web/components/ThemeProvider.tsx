"use client";

import { ThemeProvider as NextThemesProvider } from "next-themes";
import type { ReactNode } from "react";

export function ThemeProvider({ children }: { children: ReactNode }) {
  return (
    // storageKey is new on purpose: values saved by the old two-state toggle must not
    // override the device setting.
    <NextThemesProvider attribute="class" defaultTheme="system" enableSystem storageKey="site-theme">
      {children}
    </NextThemesProvider>
  );
}
