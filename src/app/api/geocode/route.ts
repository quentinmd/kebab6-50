import { NextRequest, NextResponse } from "next/server";

import { geocodeAddress } from "@/lib/geo";
import { geocodeQuerySchema } from "@/lib/validation";

export async function GET(request: NextRequest) {
  const parsed = geocodeQuerySchema.safeParse({
    q: request.nextUrl.searchParams.get("q") ?? "",
  });

  if (!parsed.success) {
    return NextResponse.json({ error: "Adresse invalide" }, { status: 400 });
  }

  const location = await geocodeAddress(parsed.data.q);

  if (!location) {
    return NextResponse.json(
      {
        error:
          "Adresse introuvable. Essaye avec numero, rue, code postal et ville.",
      },
      { status: 404 },
    );
  }

  return NextResponse.json(location);
}
