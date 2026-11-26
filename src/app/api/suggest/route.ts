import { NextRequest, NextResponse } from "next/server";
import { prefixSearch } from "@/lib/wiki";

export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams.get("q")?.trim() ?? "";
  if (!q) {
    return NextResponse.json({ suggestions: [] });
  }

  const res = await prefixSearch(q, 8);
  if (!res.ok) {
    return NextResponse.json(
      { suggestions: [], error: res.error.message },
      { status: res.error.status ?? 500 }
    );
  }

  return NextResponse.json({ suggestions: res.data });
}
