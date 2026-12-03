import { NextResponse } from "next/server";
import { getSql } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const sql = getSql();
    const locations = await sql`
      SELECT
        l.id, l.name, l.category, l.address,
        ROUND(AVG(r.wait_minutes))::int AS wait_minutes,
        COUNT(r.id)::int AS reports,
        MAX(r.created_at) AS last_report_at
      FROM locations l
      LEFT JOIN wait_reports r
        ON r.location_id = l.id
       AND r.created_at > NOW() - INTERVAL '45 minutes'
      GROUP BY l.id
      ORDER BY l.name
    `;
    return NextResponse.json({ locations });
  } catch (error) {
    console.error("GET /api/locations:", error);
    return NextResponse.json({ error: "Database unavailable. Check DATABASE_URL and run db/schema.sql." }, { status: 500 });
  }
}
