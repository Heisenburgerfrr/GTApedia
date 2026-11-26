import { redirect } from "next/navigation";
import { getRandomSummary, getWikiHref } from "@/lib/wiki";

export const instant = false;

export default async function RandomArticlePage() {
  const res = await getRandomSummary();
  if (res.ok) {
    redirect(getWikiHref(res.data.title));
  }
  redirect("/wiki/Grand_Theft_Auto_VI");
}
