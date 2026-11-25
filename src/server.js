import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { generateDailyPuzzle } from "./generator.js";
import { GameEngine } from "./gameEngine.js";
import { formatRedditShare } from "./share.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, "../public")));

// Endpoint: get daily puzzle
app.get("/api/daily-puzzle", (req, res) => {
  const dateStr = req.query.date || new Date().toISOString().slice(0, 10);
  const puzzle = generateDailyPuzzle(dateStr);
  res.json({
    status: "ok",
    puzzle
  });
});

// Endpoint: verify solution
app.post("/api/verify-solution", (req, res) => {
  const { date, paths, elapsedSeconds, moves, streak } = req.body;
  const puzzle = generateDailyPuzzle(date);
  const engine = new GameEngine(puzzle);

  engine.paths = paths || {};
  engine.moves = moves || 0;
  const isComplete = engine.checkCompletion();

  const shareText = isComplete
    ? formatRedditShare({ date, elapsedSeconds, moves, streak })
    : null;

  res.json({
    status: "ok",
    isComplete,
    shareText
  });
});

// Health check
app.get("/health", (req, res) => {
  res.json({ status: "healthy", service: "gridpath-daily-devvit", time: new Date().toISOString() });
});

if (process.env.NODE_ENV !== "test") {
  app.listen(PORT, () => {
    console.log(`GridPath Daily server listening on port ${PORT}`);
  });
}

export default app;
