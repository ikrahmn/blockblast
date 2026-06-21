export class Storage {
    static getHighScore() {
        return parseInt(localStorage.getItem('blockblast_highscore') || '0', 10);
    }

    static setHighScore(score) {
        localStorage.setItem('blockblast_highscore', score.toString());
    }
}