import { NextRequest, NextResponse } from "next/server";
import { getAuthUser, unauthorized } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// Pitching lines are derived from the plays (see syncGameState), so they're read-only here.
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ gameId: string }> }
) {
  const user = await getAuthUser(req);
  if (!user) return unauthorized();

  const { gameId } = await params;

  const appearances = await prisma.pitchingAppearance.findMany({
    where: { gameId, game: { team: { organization: { ownerId: user.id } } } },
    include: { player: true },
    orderBy: { appearanceOrder: "asc" },
  });

  return NextResponse.json(appearances);
}
