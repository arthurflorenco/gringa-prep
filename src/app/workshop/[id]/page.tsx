import { notFound } from "next/navigation";
import { getWorkshop, projectById } from "@/lib/workshop";
import { WorkshopPlayer } from "@/components/workshop/workshop-player";

export function generateStaticParams() {
  return getWorkshop().map((p) => ({ id: p.id }));
}

export async function generateMetadata(props: PageProps<"/workshop/[id]">) {
  const { id } = await props.params;
  return { title: `${projectById(id)?.title ?? "Project"} — Workshop — Gringa Prep` };
}

export default async function WorkshopProjectPage(props: PageProps<"/workshop/[id]">) {
  const { id } = await props.params;
  if (!projectById(id)) notFound();
  return <WorkshopPlayer id={id} />;
}
