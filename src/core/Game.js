import { Board } from './Board.js';
import { PieceBag } from './PieceBag.js';
import { ScoreManager } from './ScoreManager.js';
import { COLORS } from '../utils/Constants.js';
import { SoundManager } from '../utils/SoundManager.js';

export class Game {
    constructor() {
        this.board = new Board();
        this.pieceBag = new PieceBag();
        this.scoreManager = new ScoreManager();
        this.soundManager = new SoundManager();
        
        this.renderer = null;
        this.dragDrop = null;
        this.effects = null;
        
        this.tray = [];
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
        this.renderer.renderTray(this.tray, (e, piece, index, sourceEl) => {
            this.dragDrop.startDrag(e, piece, index, sourceEl);
        });
    }

    handleDrop(piece, trayIndex, row, col) {
        this.board.place(piece, row, col);
        const placementResult = this.scoreManager.addPlacement(piece.getBlocks().length);
        this.renderer.renderBoard(this.board.grid);
        this._updateUI();
        
        // Play placement sound
        this.soundManager.play('place');
        
        if (placementResult.isNewHighScore) {
            this.renderer.showMilestone('NEW HIGH SCORE');
            this.soundManager.play('milestone');
        }
        
        this.tray[trayIndex] = null;
        this.renderer.renderTray(this.tray, (e, p, i, sourceEl) => {
            this.dragDrop.startDrag(e, p, i, sourceEl);
        });

        const { rows, cols } = this.board.checkAndClearLines();
        const totalLines = rows.length + cols.length;

        if (totalLines > 0) {
            this._handleClears(rows, cols);
        } else {
            this.scoreManager.addClear(0);
            this._updateUI();
            this._checkNextTurn();
        }
    }

    _handleClears(rows, cols) {
        const cells = this.renderer.boardEl.children;
        const toClearEls = [];
        
        rows.forEach(r => {
            for (let c = 0; c < 8; c++) toClearEls.push(cells[r * 8 + c]);
        });
        cols.forEach(c => {
            for (let r = 0; r < 8; r++) toClearEls.push(cells[r * 8 + c]);
        });

        const randomColor = COLORS[Object.keys(COLORS)[Math.floor(Math.random() * Object.keys(COLORS).length)]].main;
        
        // Enhanced particle explosion (now optimized)
        const intensity = Math.min(rows.length + cols.length, 4);
        for (let i = 0; i < intensity; i++) {
            this.effects.explodeAtCells(toClearEls, randomColor);
        }

        // Play clear sound
        this.soundManager.play('clear');

        // Screen shake for big clears
        if (rows.length + cols.length >= 2) {
            this.renderer.shakeScreen();
        }

        // Show floating score at the center of cleared lines
        const boardRect = this.renderer.boardEl.getBoundingClientRect();
        const centerX = boardRect.left + boardRect.width / 2;
        const centerY = boardRect.top + boardRect.height / 2;

        this.renderer.animateClear(rows, cols, () => {
            this.board.clearLines(rows, cols);
            const clearResult = this.scoreManager.addClear(rows.length + cols.length);
            
            // Show floating score
            this.renderer.showFloatingScore(clearResult.points, centerX, centerY);
            
            // Show combo notification and play combo sound
            if (clearResult.combo >= 2) {
                this.renderer.showCombo(clearResult.combo);
                this.renderer.changeTheme(clearResult.combo);
                this.soundManager.play('combo');
            }
            
            // Show milestone notification
            if (clearResult.milestone) {
                setTimeout(() => {
                    this.renderer.showMilestone(clearResult.milestone);
                    this.soundManager.play('milestone');
                }, 400);
            }
            
            this.renderer.renderBoard(this.board.grid);
            this._updateUI();
            this._checkNextTurn();
        });
    }

    _checkNextTurn() {
        if (this.tray.every(p => p === null)) {
            this._generateNewTray();
        }

        const availablePieces = this.tray.filter(p => p !== null);
        if (!this.board.canPlaceAnyPiece(availablePieces)) {
            setTimeout(() => this._gameOver(), 300);
        }
    }

    _gameOver() {
        this.soundManager.play('gameOver');
        this.renderer.showGameOver(this.scoreManager.score, () => this.start());
    }

    _updateUI() {
        this.renderer.updateScore(this.scoreManager.score, this.scoreManager.highScore);
    }
}