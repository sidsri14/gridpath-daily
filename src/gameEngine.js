export class GameEngine {
  constructor(puzzle) {
    this.date = puzzle.date;
    this.size = puzzle.size;
    this.pairs = puzzle.pairs;
    this.paths = {}; // colorId -> [[r, c], ...]
    this.moves = 0;
    this.startTime = Date.now();
    this.isComplete = false;

    // Initialize endpoints
    for (const pair of this.pairs) {
      this.paths[pair.colorId] = [];
    }
  }

  isEndpoint(r, c) {
    for (const pair of this.pairs) {
      if (
        (pair.start[0] === r && pair.start[1] === c) ||
        (pair.end[0] === r && pair.end[1] === c)
      ) {
        return pair.colorId;
      }
    }
    return null;
  }

  isValidStep(colorId, r, c) {
    if (r < 0 || r >= this.size || c < 0 || c >= this.size) return false;

    // Check if cell is occupied by another color
    for (const [cidStr, path] of Object.entries(this.paths)) {
      const cid = parseInt(cidStr, 10);
      if (cid !== colorId) {
        if (path.some(([pr, pc]) => pr === r && pc === c)) {
          return false;
        }
        // Also check other colors' endpoints
        const endpointColor = this.isEndpoint(r, c);
        if (endpointColor && endpointColor !== colorId) {
          return false;
        }
      }
    }

    const currentPath = this.paths[colorId] || [];
    if (currentPath.length === 0) {
      // Must start on endpoint of this color
      const pair = this.pairs.find(p => p.colorId === colorId);
      if (!pair) return false;
      return (
        (pair.start[0] === r && pair.start[1] === c) ||
        (pair.end[0] === r && pair.end[1] === c)
      );
    }

    const last = currentPath[currentPath.length - 1];
    const dr = Math.abs(r - last[0]);
    const dc = Math.abs(c - last[1]);
    const isAdjacent = (dr === 1 && dc === 0) || (dr === 0 && dc === 1);

    // Cannot loop back on self unless backtracking
    const isSelfLoop = currentPath.slice(0, -1).some(([pr, pc]) => pr === r && pc === c);
    return isAdjacent && !isSelfLoop;
  }

  addStep(colorId, r, c) {
    if (!this.isValidStep(colorId, r, c)) return false;

    if (!this.paths[colorId]) {
      this.paths[colorId] = [];
    }
    this.paths[colorId].push([r, c]);
    this.moves++;
    this.checkCompletion();
    return true;
  }

  undoStep(colorId) {
    if (this.paths[colorId] && this.paths[colorId].length > 0) {
      this.paths[colorId].pop();
      return true;
    }
    return false;
  }

  checkCompletion() {
    let allConnected = true;
    for (const pair of this.pairs) {
      const path = this.paths[pair.colorId];
      if (!path || path.length < 2) {
        allConnected = false;
        break;
      }
      const first = path[0];
      const last = path[path.length - 1];
      const match1 =
        first[0] === pair.start[0] &&
        first[1] === pair.start[1] &&
        last[0] === pair.end[0] &&
        last[1] === pair.end[1];
      const match2 =
        first[0] === pair.end[0] &&
        first[1] === pair.end[1] &&
        last[0] === pair.start[0] &&
        last[1] === pair.start[1];
      if (!match1 && !match2) {
        allConnected = false;
        break;
      }
    }
    this.isComplete = allConnected;
    return this.isComplete;
  }

  getStats(elapsedSeconds = 0) {
    return {
      date: this.date,
      moves: this.moves,
      elapsedSeconds: elapsedSeconds || Math.round((Date.now() - this.startTime) / 1000),
      isComplete: this.isComplete
    };
  }
}
