import { EVENTS } from "../core/events.enum.js";

export const SCREENS = {

    START: {
        title: "HOLY CASTLE",
        message: "Prepare-se para começar.",
        actions: [
            {
                label: "JOGAR",
                event: EVENTS.START_GAME
            }
        ]
    },

    PAUSED: {
        title: "JOGO PAUSADO",
        message: "Deseja continuar?",
        actions: [
            {
                label: "CONTINUAR",
                event: EVENTS.RESUME_GAME
            }
        ]
    },

    DEAD: {
        title: "GAME OVER",
        message: "Você foi derrotado.",
        actions: [
            {
                label: "TENTAR NOVAMENTE",
                event: EVENTS.RESTART_GAME
            }
        ]
    },

    LOADING: {
        title: "CARREGANDO...",
        message: "Aguarde enquantos carregamos os modelos.",
        actions: [
            {
                label: "AVALIAR",
                event: "EVENTS.RESTART_GAME"
            }
        ]
    }

};