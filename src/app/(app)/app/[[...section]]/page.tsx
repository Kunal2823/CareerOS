import { notFound } from "next/navigation";
import { Section } from "@/components/career/Sections";
import { isSection } from "@/components/career/nav";

export default async function AppSection({ params }: { params: Promise<{ section?: string[] }> }) {
  const { section = [] } = await params;
  const slug = section.join("/");
  if (section.length > 1 || !isSection("account", slug)) notFound();
  return <Section slug={slug} />;
}
