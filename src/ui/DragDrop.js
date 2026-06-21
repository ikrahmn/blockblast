import { COLORS } from '../utils/Constants.js';
import { calculateGridCoords, getBlockStyle } from '../utils/MathUtils.js';

export class DragDrop {
    constructor(game) {
        this.game = game;
        this.boardEl = document.getElementById('board');
        this.floatingEl = null;
        this.currentPiece = null;
        this.currentPieceIndex = -1;
        this.sourceEl = null;
        this.isDragging = false;
        
        // Offset to lift the piece above the finger on mobile
        this.dragOffsetY = -60; 

        this._bindEvents();
    }

    _bindEvents() {
        window.addEventListener('pointermove', (e) => this._onMove(e));
        window.addEventListener('pointerup', (e) => this._onUp(e));
        window.addEventListener('pointercancel', (e) => this._onUp(e));
    }

    startDrag(e, piece, pieceIndex, sourceEl) {
        e.preventDefault();
        this.isDragging = true;
        this.currentPiece = piece;
        this.currentPieceIndex = pieceIndex;
        this.sourceEl = sourceEl;
        
        sourceEl.style.opacity = '0.3';

        // Create floating clone
        this.floatingEl = document.createElement('div');
        this.floatingEl.className = 'floating-piece';
        this.floatingEl.style.gridTemplateColumns = `repeat(${piece.cols}, var(--cell-size))`;
        this.floatingEl.style.gridTemplateRows = `repeat(${piece.rows}, var(--cell-size))`;

        piece.shape.forEach((row, r) => {
            row.forEach((val, c) => {
                const cell = document.createElement('div');
                if (val === 1) {
                    cell.className = 'block';
                    cell.style.cssText = getBlockStyle(COLORS[piece.colorKey]);
                }
                this.floatingEl.appendChild(cell);
            });
        });

        document.body.appendChild(this.floatingEl);
        this._updatePosition(e.clientX, e.clientY);
    }

    _onMove(e) {
        if (!this.isDragging) return;
        e.preventDefault();
        
        this._updatePosition(e.clientX, e.clientY);
        
        const boardRect = this.boardEl.getBoundingClientRect();
        const { row, col } = calculateGridCoords(e.clientX, e.clientY, boardRect, this.dragOffsetY);
        
        const isValid = this.game.board.canPlace(this.currentPiece, row, col);
        this.game.renderer.renderGhost(this.game.board, this.currentPiece, row, col, isValid);
    }

    _onUp(e) {
        if (!this.isDragging) return;
        this.isDragging = false;

        const boardRect = this.boardEl.getBoundingClientRect();
        const { row, col } = calculateGridCoords(e.clientX, e.clientY, boardRect, this.dragOffsetY);
        
        const isValid = this.game.board.canPlace(this.currentPiece, row, col);

        if (isValid) {
            this.game.handleDrop(this.currentPiece, this.currentPieceIndex, row, col);
        } else {
            // Snap back
            if (this.sourceEl) this.sourceEl.style.opacity = '1';
        }

        // Cleanup
        if (this.floatingEl) {
            this.floatingEl.remove();
            this.floatingEl = null;
        }
        this.game.renderer.clearGhost();
        this.currentPiece = null;
    }

    _updatePosition(x, y) {
        if (!this.floatingEl) return;
        // Center the floating piece on the finger, but shifted up by dragOffsetY
        const rect = this.floatingEl.getBoundingClientRect();
        this.floatingEl.style.left = `${x - rect.width / 2}px`;
        this.floatingEl.style.top = `${y - rect.height / 2 + this.dragOffsetY}px`;
    }
}