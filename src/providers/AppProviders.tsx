"use client";

import type { ReactNode } from "react";
import { AudioManagerProvider } from "@/providers/AudioManagerProvider";

export function AppProviders({ children }: { children: ReactNode }) {
  return <AudioManagerProvider>{children}</AudioManagerProvider>;
}
