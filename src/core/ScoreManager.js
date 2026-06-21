import { Storage } from '../utils/Storage.js';

export class ScoreManager {
    constructor() {
        this.score = 0;
        this.highScore = Storage.getHighScore();
        this.combo = 0;
    }

    addPlacement(blocksCount) {
        this.score += blocksCount;
    }

    addClear(linesCount) {
        if (linesCount > 0) {
            this.combo++;
            const basePoints = linesCount * 10 * linesCount; // Quadratic scaling
            this.score += basePoints * this.combo;
        } else {
            this.combo = 0;
        }
        
        if (this.score > this.highScore) {
            this.highScore = this.score;
            Storage.setHighScore(this.highScore);
        }
    }

    reset() {
        this.score = 0;
        this.combo = 0;
    }
}