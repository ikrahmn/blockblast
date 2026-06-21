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

    // Settings modal
    const settingsBtn = document.getElementById('settings-btn');
    const settingsModal = document.getElementById('settings-modal');
    const closeSettings = document.getElementById('close-settings');
    const soundToggle = document.getElementById('sound-toggle');

    settingsBtn.addEventListener('click', () => {
        settingsModal.classList.remove('hidden');
    });

    closeSettings.addEventListener('click', () => {
        settingsModal.classList.add('hidden');
    });

    soundToggle.addEventListener('click', () => {
        const enabled = game.soundManager.toggle();
        soundToggle.textContent = enabled ? 'ON' : 'OFF';
        soundToggle.classList.toggle('off', !enabled);
    });
});