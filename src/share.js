import { COLORS } from "./generator.js";

export function formatRedditShare(stats, gridMatrix = null) {
  const { date, elapsedSeconds, moves, streak = 1 } = stats;

  let emojiGrid = "";
  if (gridMatrix && Array.isArray(gridMatrix)) {
    emojiGrid = gridMatrix
      .map(row =>
        row
          .map(cell => {
            const color = COLORS.find(c => c.id === cell);
            return color ? color.emoji : "⬛";
          })
          .join("")
      )
      .join("\n");
  } else {
    // Default 5x5 celebratory grid
    emojiGrid = "🟧🟧🟧🟧🟧\n🟦🟦🟦🟦🟦\n🟩🟩🟩🟩🟩\n🟨🟨🟨🟨🟨\n🟪🟪🟪🟪🟪";
  }

  return `GridPath Daily #${date} 🎯\n` +
    `Solved in ${elapsedSeconds}s | Moves: ${moves} | Streak: ${streak} 🔥\n\n` +
    `${emojiGrid}\n\n` +
    `Play daily on Reddit: r/GridPathDaily | Devvit Web Game of the Day`;
}
