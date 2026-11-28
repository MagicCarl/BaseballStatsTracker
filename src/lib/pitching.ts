import type { Replay } from "./game-state";
import { getOutsProduced } from "./stats";

/** One play, with which of our pitchers was on the mound for it. */
export interface PitchedPlay {
  id: string;
  kind: "at_bat" | "base_play";
  sequence: number;
  isOurTeam: boolean;
  pitcherId: string | null;
  result?: string;
  type?: string;
  /** Pitches tracked in this at-bat, or null if pitches weren't tracked. */
  pitchCount?: number | null;
}

export interface PitchingLine {
  playerId: string;
  appearanceOrder: number;
  outsRecorded: number;
  hitsAllowed: number;
  runsAllowed: number;
  earnedRuns: number;
  walks: number;
  strikeouts: number;
  homeRunsAllowed: number;
  hitBatters: number;
  wildPitches: number;
  /** Null when no at-bat this pitcher faced had pitches tracked. */
  pitchesThrown: number | null;
}

const HITS = new Set(["single", "double", "ground_rule_double", "triple", "home_run"]);
const WALKS = new Set(["walk", "ibb"]);
const STRIKEOUTS = new Set(["strikeout_swinging", "strikeout_looking"]);
// A runner who reached this way didn't earn their way on, so their run is unearned.
const REACHED_UNEARNED = new Set(["error", "catchers_interference"]);

const blankLine = (playerId: string, appearanceOrder: number): PitchingLine => ({
  playerId,
  appearanceOrder,
  outsRecorded: 0,
  hitsAllowed: 0,
  runsAllowed: 0,
  earnedRuns: 0,
  walks: 0,
  strikeouts: 0,
  homeRunsAllowed: 0,
  hitBatters: 0,
  wildPitches: 0,
  pitchesThrown: null,
});

/**
 * Each of our pitchers' lines for one game, from the replayed plays.
 *
 * A run is charged to the pitcher who put that runner on base, so a reliever
 * isn't charged for runners they inherited. A run is unearned when the runner
 * reached on an error or catcher's interference, or scored on an error or a
 * passed ball. That's simpler than the official rule, which rebuilds the
 * inning without the errors, so now and then it counts a run as earned that
 * an official scorer wouldn't.
 */
export function derivePitchingLines(
  plays: PitchedPlay[],
  replay: Pick<Replay, "outsByPlay" | "runEvents">
): PitchingLine[] {
  // Ending a half without scoring it batter by batter says nothing about who pitched it.
  const ordered = plays
    .filter((p) => !p.isOurTeam && p.type !== "end_half")
    .sort((a, b) => a.sequence - b.sequence);
  const byId = new Map(ordered.map((p) => [p.id, p]));
  const lines = new Map<string, PitchingLine>();

  const lineFor = (pitcherId: string) => {
    let line = lines.get(pitcherId);
    if (!line) {
      line = blankLine(pitcherId, lines.size + 1);
      lines.set(pitcherId, line);
    }
    return line;
  };

  for (const play of ordered) {
    if (!play.pitcherId) continue;
    const line = lineFor(play.pitcherId);
    line.outsRecorded +=
      replay.outsByPlay[play.id] ?? (play.kind === "at_bat" ? getOutsProduced(play.result ?? "") : 0);

    if (play.kind === "at_bat") {
      const result = play.result ?? "";
      if (HITS.has(result)) line.hitsAllowed++;
      if (result === "home_run") line.homeRunsAllowed++;
      if (WALKS.has(result)) line.walks++;
      if (STRIKEOUTS.has(result)) line.strikeouts++;
      if (result === "hbp") line.hitBatters++;
      if (play.pitchCount != null) line.pitchesThrown = (line.pitchesThrown ?? 0) + play.pitchCount;
    } else if (play.type === "wild_pitch") {
      line.wildPitches++;
    }
  }

  for (const run of replay.runEvents) {
    const scoringPlay = byId.get(run.playId);
    if (!scoringPlay) continue; // a run for our team
    const reachedOn = run.runner ? byId.get(run.runner) : undefined;
    const pitcherId = reachedOn?.pitcherId ?? scoringPlay.pitcherId;
    if (!pitcherId) continue;

    const line = lineFor(pitcherId);
    line.runsAllowed++;
    const unearned =
      (reachedOn?.kind === "at_bat" && REACHED_UNEARNED.has(reachedOn.result ?? "")) ||
      (scoringPlay.kind === "at_bat" && scoringPlay.result === "error") ||
      (scoringPlay.kind === "base_play" && scoringPlay.type === "passed_ball");
    if (!unearned) line.earnedRuns++;
  }

  return [...lines.values()].sort((a, b) => a.appearanceOrder - b.appearanceOrder);
}
