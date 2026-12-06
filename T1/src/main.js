import { InfoBox } from "../../libs/util/util.js";

import { Game } from './core/Game.js';

// Game
const game = new Game();

// Equipamentos
document.addEventListener('mousedown', (event) => {
    if (event.button === 0) game.shoot();
    if (event.button === 2) game.setShield(true);
});

document.addEventListener('mouseup', (event) => {
    if (event.button === 2) game.setShield(false);
});

// Teclas
document.body.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();

    if (key === 'escape') {
        game.pause();   // só tem efeito quando o lock não consumiu o ESC
        return;
    }

    if (key === 'c') game.toggleCamera();
    if (key === 'h') game.setDay(!game.state.isDay);
    if (key === 'k') game.collectAllKeys();
    if (key === 'g') game.toggleInvincibleMode();
});

// Previne menu de contexto
document.addEventListener('contextmenu', (event) => {
    event.preventDefault();
});

// Redimensionamento (atualiza as duas câmeras)
window.addEventListener('resize', () => game.resize());

// Tooltip
const information = new InfoBox();

information.add("Trabalho versão 2.0");
information.addParagraph();
information.add("- Use o mouse para visualizar");
information.add("- Use WASD ou Arrows para movimentar");
information.add("- Use SHIFT para correr");
information.add("- Aperte C para trocar de câmera");
information.add("- Aperte K para coletar todas as chaves");
information.add("- Aperte H para alternar entre dia/noite");
information.add("- Aperte G para alternar o modo invencível");
information.addParagraph();
information.add("por Isadora, João Pedro & Rhara");
information.show();