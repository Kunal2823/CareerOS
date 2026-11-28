"use client";

import { DEMO_NOW } from "@/engine";
import { seedState } from "@/data/seed";
import { AppShell } from "@/components/career/AppShell";
import { CareerProvider } from "@/components/career/CareerProvider";

export function DemoRoot({ children }: { children: React.ReactNode }) {
  return (
    <CareerProvider mode="demo" initialState={seedState()} now={DEMO_NOW} basePath="/demo" resetTo={seedState}>
      <AppShell>{children}</AppShell>
    </CareerProvider>
  );
}
