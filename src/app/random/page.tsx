import type { Metadata } from "next";
import { RandomPicker } from "@/components/RandomPicker";

export const metadata: Metadata = {
  title: "Random Article",
  description: "Picking a random Wikipedia article in Vice City style.",
};

export default function RandomArticlePage() {
  return <RandomPicker />;
}
