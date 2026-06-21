import { Board } from './Board.js';
import { PieceBag } from './PieceBag.js';
import { ScoreManager } from './ScoreManager.js';
import { COLORS } from '../utils/Constants.js';

export class Game {
    constructor() {
        this.board = new Board();
        this.pieceBag = new PieceBag();
        this.scoreManager = new ScoreManager();
        
        // UI components will be injected by main.js
        this.renderer = null;
        this.dragDrop = null;
        this.effects = null;
        
        this.tray = []; // Array of 3 Pieces (or null if used)
    }

    init(renderer, dragDrop, effects) {
        this.renderer = renderer;
        this.dragDrop = dragDrop;
        this.effects = effects;
        this.start();
    }

    start() {
        this.board.reset();
        this.scoreManager.reset();
        this._updateUI();
        this._generateNewTray();
    }

    _generateNewTray() {
        this.tray = this.pieceBag.generateSet();
        // Fixed: Callback now receives sourceEl as fourth parameter
        this.renderer.renderTray(this.tray, (e, piece, index, sourceEl) => {
            this.dragDrop.startDrag(e, piece, index, sourceEl);
        });
    }

    handleDrop(piece, trayIndex, row, col) {
        // 1. Place on board
        this.board.place(piece, row, col);
        this.scoreManager.addPlacement(piece.getBlocks().length);
        this.renderer.renderBoard(this.board.grid);
        
        // 2. Mark piece as used in tray
        this.tray[trayIndex] = null;
        // Fixed: Callback now receives sourceEl as fourth parameter
        this.renderer.renderTray(this.tray, (e, p, i, sourceEl) => {
            this.dragDrop.startDrag(e, p, i, sourceEl);
        });

        // 3. Check for line clears
        const { rows, cols } = this.board.checkAndClearLines();
        const totalLines = rows.length + cols.length;

        if (totalLines > 0) {
            this._handleClears(rows, cols);
        } else {
            this.scoreManager.addClear(0); // Reset combo
            this._updateUI();
            this._checkNextTurn();
        }
    }

    _handleClears(rows, cols) {
        // Trigger visual effects
        const cells = this.renderer.boardEl.children;
        const toClearEls = [];
        
        rows.forEach(r => {
            for (let c = 0; c < 8; c++) toClearEls.push(cells[r * 8 + c]);
        });
        cols.forEach(c => {
            for (let r = 0; r < 8; r++) toClearEls.push(cells[r * 8 + c]);
        });

        // Pick a random color from the cleared blocks for particles
        const randomColor = COLORS[Object.keys(COLORS)[Math.floor(Math.random() * Object.keys(COLORS).length)]].main;
        this.effects.explodeAtCells(toClearEls, randomColor);

        // Animate and update logic after delay
        this.renderer.animateClear(rows, cols, () => {
            this.board.clearLines(rows, cols);
            this.scoreManager.addClear(rows.length + cols.length);
            this.renderer.renderBoard(this.board.grid);
            this._updateUI();
            this._checkNextTurn();
        });
    }

    _checkNextTurn() {
        // If tray is empty, generate new pieces
        if (this.tray.every(p => p === null)) {
            this._generateNewTray();
        }

        // Check Game Over
        const availablePieces = this.tray.filter(p => p !== null);
        if (!this.board.canPlaceAnyPiece(availablePieces)) {
            setTimeout(() => this._gameOver(), 300);
        }
    }

    _gameOver() {
        this.renderer.showGameOver(this.scoreManager.score, () => this.start());
    }

    _updateUI() {
        this.renderer.updateScore(this.scoreManager.score, this.scoreManager.highScore);
    }
}