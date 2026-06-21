import { Storage } from '../utils/Storage.js';

export class ScoreManager {
    constructor() {
        this.score = 0;
        this.highScore = Storage.getHighScore();
        this.combo = 0;
        this.lastMilestone = 0;
    }

    addPlacement(blocksCount) {
        this.score += blocksCount;
        return { points: blocksCount, isNewHighScore: this._checkHighScore() };
    }

    addClear(linesCount) {
        let points = 0;
        let comboMultiplier = 1;
        
        if (linesCount > 0) {
            this.combo++;
            comboMultiplier = this.combo;
            const basePoints = linesCount * 10 * linesCount;
            points = basePoints * comboMultiplier;
            this.score += points;
        } else {
            this.combo = 0;
        }
        
        const isNewHighScore = this._checkHighScore();
        const milestone = this._checkMilestone();
        
        return { 
            points, 
            combo: this.combo, 
            isNewHighScore,
            milestone
        };
    }

    _checkHighScore() {
        if (this.score > this.highScore) {
            this.highScore = this.score;
            Storage.setHighScore(this.highScore);
            return true;
        }
        return false;
    }

    _checkMilestone() {
        const milestones = [100, 500, 1000, 2000, 5000, 10000, 20000, 50000];
        for (let m of milestones) {
            if (this.score >= m && this.lastMilestone < m) {
                this.lastMilestone = m;
                return m;
            }
        }
        return null;
    }

    reset() {
        this.score = 0;
        this.combo = 0;
        this.lastMilestone = 0;
    }
}