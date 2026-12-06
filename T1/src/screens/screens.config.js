import { EVENTS } from "../core/events.enum.js";

export const SCREENS = {

    START: {
        title: "HOLY CASTLE",
        message: "Prepare-se para começar.",
        image: new URL("../assets/holly.png", import.meta.url).href,
        actions: [
            {
                label: "JOGAR",
                event: EVENTS.START_GAME
            }
        ]
    },
    
    END: {
        title: "HOLY CASTLE",
        message: "Obrigado por participar dessa jornada.",
        actions: [
            {
                label: "RECOMEÇAR",
                event: EVENTS.RESTART_GAME
            },
            {
                label: "AVALIAR",
                event: EVENTS.RESTART_GAME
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