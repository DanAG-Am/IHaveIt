import { NextResponse } from "next/server";

const ratings: Array<{
  tryOnId: string | null;
  fitRating: number;
  colorRating: number;
  latencyMs: number | null;
  createdAt: string;
}> = [];

export async function POST(request: Request) {
  const body = await request.json().catch(() => null) as {
    tryOnId?: string | null;
    fitRating?: number;
    colorRating?: number;
    latencyMs?: number | null;
  } | null;

  if (
    !body ||
    !Number.isInteger(body.fitRating) ||
    !Number.isInteger(body.colorRating) ||
    (body.fitRating as number) < 1 ||
    (body.fitRating as number) > 5 ||
    (body.colorRating as number) < 1 ||
    (body.colorRating as number) > 5
  ) {
    return NextResponse.json(
      { error: "Fit and color ratings must be whole numbers from 1 to 5." },
      { status: 400 }
    );
  }

  ratings.push({
    tryOnId: body.tryOnId ?? null,
    fitRating: body.fitRating as number,
    colorRating: body.colorRating as number,
    latencyMs:
      typeof body.latencyMs === "number" && body.latencyMs >= 0
        ? body.latencyMs
        : null,
    createdAt: new Date().toISOString(),
  });

  return NextResponse.json({ ok: true, count: ratings.length });
}
