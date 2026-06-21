import { Game } from './core/Game.js';
import { Renderer } from './ui/Renderer.js';
import { DragDrop } from './ui/DragDrop.js';
import { Effects } from './ui/Effects.js';

document.addEventListener('DOMContentLoaded', () => {
    const game = new Game();
    const renderer = new Renderer();
    const effects = new Effects();
    const dragDrop = new DragDrop(game);

    game.init(renderer, dragDrop, effects);
});