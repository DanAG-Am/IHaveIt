import { NextResponse } from "next/server";

export async function GET() {
  const configured = Boolean(process.env.CLOTHSY_API_KEY?.trim());
  return NextResponse.json({ clothsyConfigured: configured });
}
