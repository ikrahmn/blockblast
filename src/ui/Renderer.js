import { GRID_SIZE, COLORS } from '../utils/Constants.js';
import { getBlockStyle } from '../utils/MathUtils.js';

export class Renderer {
    constructor() {
        this.boardEl = document.getElementById('board');
        this.boardWrapper = document.getElementById('board-wrapper');
        this.trayEl = document.getElementById('tray');
        this.scoreEl = document.getElementById('score');
        this.highScoreEl = document.getElementById('high-score');
        this.overlayEl = document.getElementById('game-over-overlay');
        this.finalScoreEl = document.getElementById('final-score');
        this.restartBtn = document.getElementById('restart-btn');
        this.comboDisplay = document.getElementById('combo-display');
        this.logo = document.querySelector('.logo');
        this.scoreBox = document.querySelector('.score-box');
        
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
        const oldScore = parseInt(this.scoreEl.textContent);
        this.scoreEl.textContent = score;
        this.highScoreEl.textContent = highScore;
        
        if (score > oldScore) {
            this.scoreBox.classList.add('score-up');
            setTimeout(() => this.scoreBox.classList.remove('score-up'), 400);
        }
    }

    showCombo(combo) {
        if (combo < 2) return;
        
        const messages = {
            2: 'COMBO x2!',
            3: 'AMAZING!',
            4: 'INCREDIBLE!',
            5: 'UNSTOPPABLE!',
            6: 'LEGENDARY!'
        };
        
        const message = messages[Math.min(combo, 6)] || `COMBO x${combo}!`;
        this.comboDisplay.textContent = message;
        this.comboDisplay.classList.remove('show');
        void this.comboDisplay.offsetWidth; // Force reflow
        this.comboDisplay.classList.add('show');
        
        setTimeout(() => this.comboDisplay.classList.remove('show'), 1200);
    }

    showMilestone(milestone) {
        this.logo.classList.add('celebrate');
        setTimeout(() => this.logo.classList.remove('celebrate'), 600);
        
        this.comboDisplay.textContent = `🎉 ${milestone} POINTS! 🎉`;
        this.comboDisplay.classList.remove('show');
        void this.comboDisplay.offsetWidth;
        this.comboDisplay.classList.add('show');
        
        setTimeout(() => this.comboDisplay.classList.remove('show'), 1200);
    }

    shakeScreen() {
        this.boardWrapper.classList.add('shake');
        setTimeout(() => this.boardWrapper.classList.remove('shake'), 400);
    }

    showFloatingScore(points, x, y) {
        const scoreEl = document.createElement('div');
        scoreEl.className = 'floating-score';
        scoreEl.textContent = `+${points}`;
        scoreEl.style.left = `${x}px`;
        scoreEl.style.top = `${y}px`;
        document.body.appendChild(scoreEl);
        
        setTimeout(() => scoreEl.remove(), 1000);
    }

    changeTheme(combo) {
        const themes = [
            '#0f172a', // Default dark blue
            '#1e1b4b', // Deep purple
            '#312e81', // Indigo
            '#4c1d95', // Violet
            '#581c87', // Purple
            '#701a75', // Fuchsia
            '#831843', // Pink
            '#9f1239', // Rose
        ];
        
        const themeIndex = Math.min(combo, themes.length - 1);
        document.body.style.backgroundColor = themes[themeIndex];
    }

    showGameOver(score, onRestart) {
        this.finalScoreEl.textContent = score;
        this.overlayEl.classList.remove('hidden');
        this.restartBtn.onclick = () => {
            this.overlayEl.classList.add('hidden');
            document.body.style.backgroundColor = '#0f172a'; // Reset theme
            onRestart();
        };
    }
}