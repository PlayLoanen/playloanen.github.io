# Loanen
A daily Northern Ireland quiz for friends: https://kristianbell100.github.io/loanen/

- `index.html`, `game.js`: the game
- `days.json`: the questions, one journey a day from 22 December 2026 (spoilers!)
- `archive.json`: journeys more than two weeks old, moved out so the game loads quickly
- `setup.sql`: the Supabase database, run once in the SQL Editor
- `appeals.json`: recent appeals, refreshed each morning; `appeals-done.json`: ones already decided
- `tools/check.mjs`: checks `days.json` before it's saved (`node tools/check.mjs`)

Fan-made and inspired by Boreen, the daily trivia game from Ireland. Not connected to it.
