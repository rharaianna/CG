import { SCREENS } from "../screens/screens.config.js";

export const GAME_STATES = {
    START: "START",
    PLAYING: "PLAYING",
    PAUSED: "PAUSED",
    DEAD: "DEAD",
    END: "END"
};

export class State {

    constructor(ui) {
        this.current = GAME_STATES.START;
        this.ui = ui;
        this.isDay = true;

        // começa na tela inicial
        this.ui.show(SCREENS.START)
    }

    // troca o estado do jogo e reflete na interface
    change(newState) {

        console.log("Vai mudar para:", newState);

        this.current = newState;
        const screen = SCREENS[newState];

        if (screen) {
            this.ui.show(screen);
        } else {
            this.ui.clear();
        }
    }
}