import type { Metadata } from "next";
import { DemoRoot } from "./DemoRoot";

export const metadata: Metadata = {
  title: "Demo",
  description: "The full CareerOS loop on a fictional sample profile, running in your browser. Nothing is saved.",
};

export default function DemoLayout({ children }: { children: React.ReactNode }) {
  return <DemoRoot>{children}</DemoRoot>;
}
