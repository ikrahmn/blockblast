import { COLORS } from '../utils/Constants.js';
import { getBlockStyle } from '../utils/MathUtils.js';

export class DragDrop {
    constructor(game) {
        this.game = game;
        this.boardEl = document.getElementById('board');
        this.floatingEl = null;
        this.currentPiece = null;
        this.currentPieceIndex = -1;
        this.sourceEl = null;
        this.isDragging = false;
        
        // Offsets to track exactly which block inside the piece the user touched
        this.touchOffsetX = 0;
        this.touchOffsetY = 0;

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

        // Calculate the exact pixel offset from the top-left of the piece to the user's finger
        const sourceRect = sourceEl.getBoundingClientRect();
        this.touchOffsetX = e.clientX - sourceRect.left;
        this.touchOffsetY = e.clientY - sourceRect.top;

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
        
        const { row, col } = this._calculateGridCoords(e.clientX, e.clientY);
        
        const isValid = this.game.board.canPlace(this.currentPiece, row, col);
        this.game.renderer.renderGhost(this.game.board, this.currentPiece, row, col, isValid);
    }

    _onUp(e) {
        if (!this.isDragging) return;
        this.isDragging = false;

        const { row, col } = this._calculateGridCoords(e.clientX, e.clientY);
        
        const isValid = this.game.board.canPlace(this.currentPiece, row, col);

        if (isValid) {
            this.game.handleDrop(this.currentPiece, this.currentPieceIndex, row, col);
        } else {
            // Snap back to tray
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
        
        const boardRect = this.boardEl.getBoundingClientRect();
        const gap = 4; // Must match CSS --board-gap
        const cellSize = (boardRect.width - gap * 7) / 8;
        
        // 1. Calculate which grid cell the piece should snap to based on finger position
        const { row, col } = this._calculateGridCoords(x, y);
        
        // 2. Calculate the exact pixel coordinates of that target grid cell on the screen
        const targetLeft = boardRect.left + col * (cellSize + gap);
        const targetTop = boardRect.top + row * (cellSize + gap);
        
        // 3. MAGNETIC SNAP: Force the floating piece to align perfectly with the grid pixels
        this.floatingEl.style.left = `${targetLeft}px`;
        this.floatingEl.style.top = `${targetTop}px`;
    }

    _calculateGridCoords(clientX, clientY) {
        const boardRect = this.boardEl.getBoundingClientRect();
        const gap = 4; // Must match CSS --board-gap
        const cellSize = (boardRect.width - gap * 7) / 8;
        
        // Calculate where the top-left of the piece WOULD BE if it freely followed the finger
        const floatingLeft = clientX - this.touchOffsetX;
        const floatingTop = clientY - this.touchOffsetY;
        
        // Calculate relative position to the board
        const relX = floatingLeft - boardRect.left;
        const relY = floatingTop - boardRect.top;
        
        // Calculate grid coordinates (Math.floor handles the gaps between cells perfectly)
        const col = Math.floor((relX + gap / 2) / (cellSize + gap));
        const row = Math.floor((relY + gap / 2) / (cellSize + gap));
        
        return { row, col };
    }
}