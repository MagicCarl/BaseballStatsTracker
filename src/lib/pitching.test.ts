import { describe, it, expect } from "vitest";
import { BATTER, RunnerMoves, replayPlays, ReplayPlay } from "./game-state";
import { derivePitchingLines, PitchedPlay } from "./pitching";
import { calcPitchingStats } from "./stats";

// Builds opponent plays as replayable plays, with our pitcher on each.
type Step =
  | { ab: string; result: string; moves: RunnerMoves; pitcher?: string | null; pitches?: number | null }
  | { bp: string; type: string; moves: RunnerMoves; pitcher?: string | null };

function game(steps: Step[], { ourTeam = false } = {}) {
  const plays: (ReplayPlay & PitchedPlay)[] = steps.map((s, i) =>
    "ab" in s
      ? {
          id: s.ab,
          kind: "at_bat",
          sequence: i + 1,
          isOurTeam: ourTeam,
          runnerMoves: s.moves,
          result: s.result,
          pitcherId: s.pitcher === undefined ? "p1" : s.pitcher,
          pitchCount: s.pitches ?? null,
        }
      : {
          id: s.bp,
          kind: "base_play",
          sequence: i + 1,
          isOurTeam: ourTeam,
          runnerMoves: s.moves,
          type: s.type,
          extraOuts: 0,
          extraRuns: 0,
          pitcherId: s.pitcher === undefined ? "p1" : s.pitcher,
        }
  );
  return derivePitchingLines(plays, replayPlays(plays));
}

describe("derivePitchingLines", () => {
  it("a clean 1-2-3 inning is three outs, no runs", () => {
    const [line] = game([
      { ab: "a1", result: "groundout", moves: { [BATTER]: "out" }, pitches: 3 },
      { ab: "a2", result: "strikeout_swinging", moves: { [BATTER]: "out" }, pitches: 5 },
      { ab: "a3", result: "flyout", moves: { [BATTER]: "out" }, pitches: 1 },
    ]);
    expect(line).toMatchObject({ playerId: "p1", outsRecorded: 3, strikeouts: 1, runsAllowed: 0, pitchesThrown: 9 });
  });

  it("counts hits, walks, hit batters and home runs", () => {
    const [line] = game([
      { ab: "a1", result: "single", moves: { [BATTER]: 1 } },
      { ab: "a2", result: "walk", moves: { [BATTER]: 1, a1: 2 } },
      { ab: "a3", result: "hbp", moves: { [BATTER]: 1, a2: 2, a1: 3 } },
      { ab: "a4", result: "home_run", moves: { [BATTER]: "home", a3: "home", a2: "home", a1: "home" } },
    ]);
    expect(line).toMatchObject({
      hitsAllowed: 2,
      homeRunsAllowed: 1,
      walks: 1,
      hitBatters: 1,
      runsAllowed: 4,
      earnedRuns: 4,
    });
  });

  it("charges an inherited runner's run to the pitcher who put them on", () => {
    const lines = game([
      { ab: "a1", result: "double", moves: { [BATTER]: 2 }, pitcher: "starter" },
      { ab: "a2", result: "single", moves: { [BATTER]: 1, a1: "home" }, pitcher: "reliever" },
    ]);
    const starter = lines.find((l) => l.playerId === "starter")!;
    const reliever = lines.find((l) => l.playerId === "reliever")!;
    expect(starter).toMatchObject({ runsAllowed: 1, earnedRuns: 1, hitsAllowed: 1, appearanceOrder: 1 });
    expect(reliever).toMatchObject({ runsAllowed: 0, hitsAllowed: 1, appearanceOrder: 2 });
  });

  it("a runner who reached on an error scores an unearned run", () => {
    const [line] = game([
      { ab: "a1", result: "error", moves: { [BATTER]: 1 } },
      { ab: "a2", result: "triple", moves: { [BATTER]: 3, a1: "home" } },
    ]);
    expect(line).toMatchObject({ runsAllowed: 1, earnedRuns: 0, hitsAllowed: 1 });
  });

  it("runs on a passed ball are unearned, runs on a wild pitch are earned", () => {
    const [line] = game([
      { ab: "a1", result: "triple", moves: { [BATTER]: 3 } },
      { bp: "b1", type: "passed_ball", moves: { a1: "home" } },
      { ab: "a2", result: "triple", moves: { [BATTER]: 3 } },
      { bp: "b2", type: "wild_pitch", moves: { a2: "home" } },
    ]);
    expect(line).toMatchObject({ runsAllowed: 2, earnedRuns: 1, wildPitches: 1 });
  });

  it("credits outs on base plays, like a pickoff", () => {
    const [line] = game([
      { ab: "a1", result: "single", moves: { [BATTER]: 1 } },
      { bp: "b1", type: "picked_off", moves: { a1: "out" } },
    ]);
    expect(line.outsRecorded).toBe(1);
  });

  it("an End Half adds no innings or runs to the pitcher", () => {
    const [line] = game([
      { ab: "a1", result: "groundout", moves: { [BATTER]: "out" } },
      { bp: "b1", type: "end_half", moves: {} },
    ]);
    expect(line).toMatchObject({ outsRecorded: 1, runsAllowed: 0 });
  });

  it("leaves pitches empty when none were tracked", () => {
    const [line] = game([{ ab: "a1", result: "groundout", moves: { [BATTER]: "out" } }]);
    expect(line.pitchesThrown).toBeNull();
  });

  it("skips plays with no pitcher picked, and our own team's at-bats", () => {
    expect(game([{ ab: "a1", result: "single", moves: { [BATTER]: 1 }, pitcher: null }])).toEqual([]);
    expect(game([{ ab: "a1", result: "single", moves: { [BATTER]: 1 } }], { ourTeam: true })).toEqual([]);
  });

  it("feeds season stats: 6 outs and 1 earned run is 2.0 IP and a 3.00 ERA over 6 innings", () => {
    const lines = game([
      { ab: "a1", result: "home_run", moves: { [BATTER]: "home" } },
      ...["a2", "a3", "a4", "a5", "a6", "a7"].map((id) => ({
        ab: id,
        result: "groundout",
        moves: { [BATTER]: "out" as const },
      })),
    ]);
    const stats = calcPitchingStats(lines.map((l) => ({ ...l, gameId: "g1" })), 6);
    expect(stats).toMatchObject({ ip: "2.0", earnedRuns: 1, era: "3.00", homeRuns: 1 });
  });
});
