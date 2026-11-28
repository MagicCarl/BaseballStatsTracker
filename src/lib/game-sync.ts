import type { Prisma } from "@prisma/client";
import { ReplayPlay, buildPlays, replayPlays } from "./game-state";
import { derivePitchingLines } from "./pitching";

type Tx = Prisma.TransactionClient;

/** Holds the game row for this transaction, so two devices can't interleave saves. */
export async function lockGame(tx: Tx, gameId: string) {
  await tx.$queryRaw`SELECT id FROM games WHERE id = ${gameId} FOR UPDATE`;
  return tx.game.findUniqueOrThrow({ where: { id: gameId } });
}

export async function loadPlays(tx: Tx, gameId: string) {
  const [atBats, basePlays] = await Promise.all([
    tx.atBat.findMany({ where: { gameId } }),
    tx.basePlay.findMany({ where: { gameId } }),
  ]);
  const plays = buildPlays(atBats, basePlays);
  return { atBats, basePlays, plays };
}

/** Replays the game and saves the result, so nothing stored can drift from the plays. */
export async function syncGameState(tx: Tx, gameId: string) {
  const { atBats, basePlays, plays } = await loadPlays(tx, gameId);
  const replay = replayPlays(plays);

  for (const ab of atBats) {
    if (!ab.runnerMoves) continue;
    const derived = {
      runsScored: replay.runsByPlay[ab.id] ?? 0,
      runnerScored: replay.scored.has(ab.id),
      stolenBases: replay.stolenBases[ab.id] ?? 0,
      caughtStealing: replay.caughtStealing[ab.id] ?? 0,
    };
    if (
      ab.runsScored !== derived.runsScored ||
      ab.runnerScored !== derived.runnerScored ||
      ab.stolenBases !== derived.stolenBases ||
      ab.caughtStealing !== derived.caughtStealing
    ) {
      await tx.atBat.update({ where: { id: ab.id }, data: derived });
    }
  }

  for (const bp of basePlays) {
    const runsScored = replay.runsByPlay[bp.id] ?? 0;
    if (bp.runsScored !== runsScored) {
      await tx.basePlay.update({ where: { id: bp.id }, data: { runsScored } });
    }
  }

  await syncPitching(tx, gameId, atBats, basePlays, plays, replay);

  await tx.game.update({ where: { id: gameId }, data: replay.state });
  return replay;
}

type Loaded = Awaited<ReturnType<typeof loadPlays>>;

/** Our pitchers' lines come from the plays they were on the mound for, like the score does. */
async function syncPitching(
  tx: Tx,
  gameId: string,
  atBats: Loaded["atBats"],
  basePlays: Loaded["basePlays"],
  plays: ReplayPlay[],
  replay: ReturnType<typeof replayPlays>
) {
  const pitcherOf = new Map<string, string | null>([
    ...atBats.map((ab) => [ab.id, ab.ourPitcherId] as const),
    ...basePlays.map((bp) => [bp.id, bp.ourPitcherId] as const),
  ]);
  const pitchesOf = new Map(atBats.map((ab) => [ab.id, ab.pitchCount]));
  const lines = derivePitchingLines(
    plays.map((p) => ({ ...p, pitcherId: pitcherOf.get(p.id) ?? null, pitchCount: pitchesOf.get(p.id) ?? null })),
    replay
  );

  const existing = await tx.pitchingAppearance.findMany({ where: { gameId } });
  const keep = new Set(lines.map((l) => l.playerId));
  const stale = existing.filter((a) => !keep.has(a.playerId)).map((a) => a.id);
  if (stale.length) await tx.pitchingAppearance.deleteMany({ where: { id: { in: stale } } });

  for (const { playerId, ...line } of lines) {
    const saved = existing.find((a) => a.playerId === playerId);
    const same =
      saved && (Object.keys(line) as (keyof typeof line)[]).every((k) => saved[k] === line[k]);
    if (same) continue;
    await tx.pitchingAppearance.upsert({
      where: { gameId_playerId: { gameId, playerId } },
      create: { gameId, playerId, ...line },
      update: line,
    });
  }
}

export const nextSequence = (plays: ReplayPlay[]) =>
  plays.reduce((max, p) => Math.max(max, p.sequence), 0) + 1;

export const lastPlay = (plays: ReplayPlay[]) =>
  plays.reduce<ReplayPlay | null>((latest, p) => (!latest || p.sequence > latest.sequence ? p : latest), null);
