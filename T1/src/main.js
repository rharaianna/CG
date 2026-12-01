import {
  InfoBox,
  onWindowResize,
} from "../../libs/util/util.js";

import { Game } from './core/Game.js';
import { GAME_STATES } from "./core/State.js";

// Game
const game = new Game();

// Disparo
document.addEventListener('mousedown', (event) => {
  if (game.state.current !== GAME_STATES.PLAYING) return;
  if (!game.pointerControlsOn) return;

  // Botão esquerdo ou direito
  if (event.button === 0 || event.button === 2) {
    game.shoot(game.playerCamera);
  }
});

// Teclas
document.body.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();

  if (key === 'c') {
    game.toggleCamera();
  }

  if (key === 'h') {
    game.setDay(!game.state.isDay);
  }

  if (key === 'k') {
    game.collectAllKeys();
  }
  
  if (key === 'i') {
    game.toggleInvincibleMode();
  }
});

// Previne menu de contexto
document.addEventListener('contextmenu', (event) => {
  event.preventDefault();
});

// Redimensionamento
window.addEventListener('resize', () => {
  onWindowResize(game.getActiveCamera(), game.renderer);
});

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
information.add("- Aperte I para alternar o modo invencível");
information.addParagraph();
information.add("por Isadora, João Pedro & Rhara");
information.show();