-- Our pitcher on the mound for each opponent at-bat and base play, so pitching lines can be derived.
ALTER TABLE "at_bats" ADD COLUMN "our_pitcher_id" TEXT;
ALTER TABLE "base_plays" ADD COLUMN "our_pitcher_id" TEXT;

ALTER TABLE "at_bats" ADD CONSTRAINT "at_bats_our_pitcher_id_fkey" FOREIGN KEY ("our_pitcher_id") REFERENCES "players"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "base_plays" ADD CONSTRAINT "base_plays_our_pitcher_id_fkey" FOREIGN KEY ("our_pitcher_id") REFERENCES "players"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- One derived pitching line per pitcher per game.
CREATE UNIQUE INDEX "pitching_appearances_game_id_player_id_key" ON "pitching_appearances"("game_id", "player_id");
