"use client";

import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { Monitor, Moon, Sun } from "lucide-react";
import { IconButton } from "./IconButton";

const OPTIONS = [
  { value: "system", label: "System", Icon: Monitor },
  { value: "light", label: "Light", Icon: Sun },
  { value: "dark", label: "Dark", Icon: Moon },
] as const;

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  if (!mounted) return <div className="h-9 w-9" />;

  const index = Math.max(0, OPTIONS.findIndex((o) => o.value === theme));
  const current = OPTIONS[index]!;
  const next = OPTIONS[(index + 1) % OPTIONS.length]!;
  const description = `Theme: ${current.label}. Switch to ${next.label}`;

  return (
    <IconButton onClick={() => setTheme(next.value)} aria-label={description} title={description}>
      <current.Icon size={16} />
    </IconButton>
  );
}
