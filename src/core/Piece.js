export class Piece {
    constructor(shape, colorKey, id) {
        this.shape = shape;
        this.colorKey = colorKey;
        this.id = id;
        this.rows = shape.length;
        this.cols = shape[0].length;
    }

    getBlocks() {
        const blocks = [];
        for (let r = 0; r < this.rows; r++) {
            for (let c = 0; c < this.cols; c++) {
                if (this.shape[r][c] === 1) {
                    blocks.push({ r, c });
                }
            }
        }
        return blocks;
    }
}