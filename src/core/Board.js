import { GRID_SIZE } from '../utils/Constants.js';

export class Board {
    constructor() {
        this.reset();
    }

    reset() {
        this.grid = Array(GRID_SIZE).fill(null).map(() => Array(GRID_SIZE).fill(0));
    }

    canPlace(piece, startRow, startCol) {
        const blocks = piece.getBlocks();
        for (const block of blocks) {
            const r = startRow + block.r;
            const c = startCol + block.c;
            
            if (r < 0 || r >= GRID_SIZE || c < 0 || c >= GRID_SIZE) return false;
            if (this.grid[r][c] !== 0) return false;
        }
        return true;
    }

    place(piece, startRow, startCol) {
        const blocks = piece.getBlocks();
        for (const block of blocks) {
            this.grid[startRow + block.r][startCol + block.c] = piece.colorKey;
        }
    }

    checkAndClearLines() {
        const rowsToClear = [];
        const colsToClear = [];

        // Check rows
        for (let r = 0; r < GRID_SIZE; r++) {
            if (this.grid[r].every(cell => cell !== 0)) {
                rowsToClear.push(r);
            }
        }

        // Check cols
        for (let c = 0; c < GRID_SIZE; c++) {
            let full = true;
            for (let r = 0; r < GRID_SIZE; r++) {
                if (this.grid[r][c] === 0) {
                    full = false;
                    break;
                }
            }
            if (full) colsToClear.push(c);
        }

        return { rows: rowsToClear, cols: colsToClear };
    }

    clearLines(rows, cols) {
        for (const r of rows) {
            for (let c = 0; c < GRID_SIZE; c++) this.grid[r][c] = 0;
        }
        for (const c of cols) {
            for (let r = 0; r < GRID_SIZE; r++) this.grid[r][c] = 0;
        }
    }

    canPlaceAnyPiece(pieces) {
        for (const piece of pieces) {
            if (!piece) continue;
            for (let r = 0; r < GRID_SIZE; r++) {
                for (let c = 0; c < GRID_SIZE; c++) {
                    if (this.canPlace(piece, r, c)) return true;
                }
            }
        }
        return false;
    }
}