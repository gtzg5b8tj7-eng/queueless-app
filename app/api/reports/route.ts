import { NextRequest, NextResponse } from "next/server";
import { getSql } from "@/lib/db";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const locationId = Number(body.locationId);
    const waitMinutes = Number(body.waitMinutes);

    if (!Number.isInteger(locationId) || locationId <= 0 ||
        !Number.isInteger(waitMinutes) || waitMinutes < 0 || waitMinutes > 240) {
      return NextResponse.json({ error: "Choose a valid location and a wait time from 0 to 240 minutes." }, { status: 400 });
    }

    const sql = getSql();
    const found = await sql`SELECT id FROM locations WHERE id = ${locationId}`;
    if (found.length === 0) {
      return NextResponse.json({ error: "That location could not be found." }, { status: 404 });
    }

    await sql`
      INSERT INTO wait_reports (location_id, wait_minutes)
      VALUES (${locationId}, ${waitMinutes})
    `;
    return NextResponse.json({ success: true }, { status: 201 });
  } catch (error) {
    console.error("POST /api/reports:", error);
    return NextResponse.json({ error: "Could not save report. Check your database connection." }, { status: 500 });
  }
}
