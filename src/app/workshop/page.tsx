import type { Metadata } from "next";
import { WorkshopMap } from "@/components/workshop/workshop-map";

export const metadata: Metadata = { title: "Workshop — Gringa Prep" };

export default function WorkshopPage() {
  return <WorkshopMap />;
}
