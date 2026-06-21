import { GRID_SIZE, COLORS } from '../utils/Constants.js';
import { getBlockStyle } from '../utils/MathUtils.js';

export class Renderer {
    constructor() {
        this.boardEl = document.getElementById('board');
        this.trayEl = document.getElementById('tray');
        this.scoreEl = document.getElementById('score');
        this.highScoreEl = document.getElementById('high-score');
        this.overlayEl = document.getElementById('game-over-overlay');
        this.finalScoreEl = document.getElementById('final-score');
        this.restartBtn = document.getElementById('restart-btn');
        
        this._initBoard();
    }

    _initBoard() {
        this.boardEl.innerHTML = '';
        for (let r = 0; r < GRID_SIZE; r++) {
            for (let c = 0; c < GRID_SIZE; c++) {
                const cell = document.createElement('div');
                cell.className = 'cell';
                cell.dataset.row = r;
                cell.dataset.col = c;
                this.boardEl.appendChild(cell);
            }
        }
    }

    renderBoard(grid) {
        const cells = this.boardEl.children;
        for (let r = 0; r < GRID_SIZE; r++) {
            for (let c = 0; c < GRID_SIZE; c++) {
                const cell = cells[r * GRID_SIZE + c];
                const colorKey = grid[r][c];
                
                // Clear existing block
                cell.innerHTML = '';
                cell.className = 'cell'; 
                
                if (colorKey !== 0) {
                    const block = document.createElement('div');
                    block.className = 'block';
                    block.style.cssText = getBlockStyle(COLORS[colorKey]);
                    cell.appendChild(block);
                }
            }
        }
    }

    renderTray(pieces, onPieceSelect) {
        this.trayEl.innerHTML = '';
        pieces.forEach((piece, index) => {
            if (!piece) {
                // Placeholder for used piece to maintain flex layout
                const placeholder = document.createElement('div');
                placeholder.className = 'tray-piece used';
                this.trayEl.appendChild(placeholder);
                return;
            }

            const pieceEl = document.createElement('div');
            pieceEl.className = 'tray-piece';
            pieceEl.style.gridTemplateColumns = `repeat(${piece.cols}, var(--tray-cell-size))`;
            pieceEl.style.gridTemplateRows = `repeat(${piece.rows}, var(--tray-cell-size))`;
            pieceEl.dataset.index = index;

            piece.shape.forEach((row, r) => {
                row.forEach((val, c) => {
                    const cell = document.createElement('div');
                    if (val === 1) {
                        cell.className = 'block';
                        cell.style.cssText = getBlockStyle(COLORS[piece.colorKey]);
                    }
                    pieceEl.appendChild(cell);
                });
            });

            // Fixed: Pass the numeric index as the third parameter
            pieceEl.addEventListener('pointerdown', (e) => onPieceSelect(e, piece, index, pieceEl));
            this.trayEl.appendChild(pieceEl);
        });
    }

    renderGhost(board, piece, row, col, isValid) {
        this.clearGhost();
        if (!piece || row < 0 || col < 0) return;

        const cells = this.boardEl.children;
        const blocks = piece.getBlocks();
        const ghostClass = isValid ? 'ghost-valid' : 'ghost-invalid';

        blocks.forEach(b => {
            const r = row + b.r;
            const c = col + b.c;
            if (r >= 0 && r < GRID_SIZE && c >= 0 && c < GRID_SIZE) {
                cells[r * GRID_SIZE + c].classList.add(ghostClass);
            }
        });
    }

    clearGhost() {
        const cells = this.boardEl.children;
        for (let i = 0; i < cells.length; i++) {
            cells[i].classList.remove('ghost-valid', 'ghost-invalid');
        }
    }

    animateClear(rows, cols, callback) {
        const cells = this.boardEl.children;
        const toClear = new Set();

        rows.forEach(r => {
            for (let c = 0; c < GRID_SIZE; c++) toClear.add(r * GRID_SIZE + c);
        });
        cols.forEach(c => {
            for (let r = 0; r < GRID_SIZE; r++) toClear.add(r * GRID_SIZE + c);
        });

        toClear.forEach(index => {
            cells[index].classList.add('clearing');
        });

        setTimeout(() => {
            callback();
            this.clearGhost();
        }, 300);
    }

    updateScore(score, highScore) {
        this.scoreEl.textContent = score;
        this.highScoreEl.textContent = highScore;
    }

    showGameOver(score, onRestart) {
        this.finalScoreEl.textContent = score;
        this.overlayEl.classList.remove('hidden');
        this.restartBtn.onclick = () => {
            this.overlayEl.classList.add('hidden');
            onRestart();
        };
    }
}