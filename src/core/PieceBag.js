import { SHAPES, COLORS } from '../utils/Constants.js';
import { Piece } from './Piece.js';

export class PieceBag {
    constructor() {
        this.colorKeys = Object.keys(COLORS);
        this.shapeBag = [];
        this._refillBag();
    }

    // Fisher-Yates Shuffle Algorithm
    _refillBag() {
        this.shapeBag = [...SHAPES];
        for (let i = this.shapeBag.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [this.shapeBag[i], this.shapeBag[j]] = [this.shapeBag[j], this.shapeBag[i]];
        }
    }

    _getNextShape() {
        if (this.shapeBag.length === 0) {
            this._refillBag();
        }
        return this.shapeBag.pop();
    }

    generateSet() {
        const pieces = [];
        const usedShapes = new Set(); // Tracks shapes in the current tray to prevent duplicates

        for (let i = 0; i < 3; i++) {
            let shape = this._getNextShape();
            let shapeKey = JSON.stringify(shape);
            
            // Ensure we don't get the exact same shape twice in one tray
            let attempts = 0;
            while (usedShapes.has(shapeKey) && attempts < 50) {
                shape = this._getNextShape();
                shapeKey = JSON.stringify(shape);
                attempts++;
            }
            
            usedShapes.add(shapeKey);
            const randomColor = this.colorKeys[Math.floor(Math.random() * this.colorKeys.length)];
            pieces.push(new Piece(shape, randomColor, `piece_${Date.now()}_${i}`));
        }
        return pieces;
    }
}