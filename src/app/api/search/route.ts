import { NextRequest, NextResponse } from "next/server";
import { searchWiki } from "@/lib/wiki";

export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams.get("q")?.trim() ?? "";
  const offsetRaw = Number(request.nextUrl.searchParams.get("offset") ?? "0");
  const offset = Number.isFinite(offsetRaw) && offsetRaw >= 0 ? offsetRaw : 0;

  if (!q) {
    return NextResponse.json({
      query: "",
      totalHits: 0,
      nextOffset: null,
      results: [],
    });
  }

  const res = await searchWiki(q, 20, offset);
  if (!res.ok) {
    return NextResponse.json(
      { error: res.error.message },
      { status: res.error.status ?? 500 }
    );
  }

  return NextResponse.json(res.data);
}
