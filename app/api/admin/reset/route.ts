import { NextRequest, NextResponse } from "next/server";
import { getSql } from "@/lib/db";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const secret = body.secret;

    const expected = process.env.ADMIN_SECRET;
    if (!expected || secret !== expected) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const sql = getSql();
    await sql`DELETE FROM wait_reports`;
    return NextResponse.json({ success: true, message: "All wait reports cleared. Times reset to zero." });
  } catch (error) {
    console.error("POST /api/admin/reset:", error);
    return NextResponse.json({ error: "Failed to reset" }, { status: 500 });
  }
}
