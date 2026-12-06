import { KEYS_CONFIG } from "../entity/key.config.js";

const DEFAULT_MAX_LIFE = 5;

const STYLE = `
.hud {
    --wood: #2b2119;
    --bronze: #8a6a3f;
    --parchment: #e9dcbc;
    --muted: #b7a37a;

    position: fixed;
    top: 12px;
    left: 12px;
    z-index: 5;
    box-sizing: border-box;
    width: clamp(180px, 16vw, 240px);
    padding: 10px 12px 11px;
    display: flex;
    flex-direction: column;
    gap: 9px;

    background: rgba(43, 33, 25, 0.92);
    border: 2px solid var(--bronze);
    border-radius: 3px;
    /* filete interno, como moldura de madeira */
    box-shadow: inset 0 0 0 2px var(--wood), inset 0 0 0 3px rgba(138, 106, 63, 0.55),
                0 3px 0 rgba(0, 0, 0, 0.35);

    color: var(--parchment);
    font: 500 12px/1.2 "Palatino Linotype", Palatino, "Book Antiqua", Georgia, serif;

    pointer-events: none;   /* nunca bloqueia cliques no jogo */
    user-select: none;
}

.hud-invencible {
    display: none;
    height: 10px;
    align-items: center;
    justify-content: center;

    color: #e9dcbc;
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.18em;
    text-transform: uppercase;
    text-shadow: 0 0 5px rgba(255, 255, 255, 0.35);
}

.hud.hidden {
    visibility: hidden;
}

.hud-section {
    display: flex;
    flex-direction: column;
    gap: 5px;
}

.hud-section + .hud-section {
    padding-top: 8px;
    border-top: 1px solid rgba(233, 220, 188, 0.16);
}

.hud-row {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 8px;
}

.hud-title {
    font-size: 10px;
    font-weight: 700;
    font-variant: small-caps;
    text-transform: lowercase;
    letter-spacing: 0.14em;
    color: var(--muted);
}

.hud-value {
    font-size: 13px;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
}

/* ---------- vida ---------- */

.hud-bar {
    position: relative;
    height: 10px;
    background: #140f0b;
    border: 1px solid var(--bronze);
    border-radius: 1px;
    overflow: hidden;
}

.hud-bar-fill {
    width: 100%;
    height: 100%;
    background: #6f9a4a;
    transition: width 0.2s linear;
}


.hud[data-level="warn"] .hud-bar-fill { background: #c79a3a; }

.hud[data-level="low"] .hud-bar-fill {
    background: #a8382f;
    animation: hud-blink 1.2s steps(2, jump-none) infinite;
}

@keyframes hud-blink {
    50% { opacity: 0.6; }
}

/* ---------- chaves ---------- */

.hud-keys {
    display: flex;
    flex-wrap: wrap;
    gap: 7px;
}

.hud-key {
    width: 17px;
    height: 17px;
    box-sizing: border-box;
    border-radius: 50%;
    background: #140f0b;
    border: 1px solid rgba(183, 163, 122, 0.45);
}

/* coletada: selo de cera, cor chapada */
.hud-key.collected {
    background: var(--key-color);
    border: 2px solid #140f0b;
    box-shadow: 0 0 0 1px var(--bronze), inset 0 -2px 0 rgba(0, 0, 0, 0.3);
}

/* ---------- arma ativa ---------- */

.hud-weapons {
    display: flex;
    gap: 5px;
}

.hud-weapon {
    flex: 1;
    padding: 4px 0;
    text-align: center;
    font-size: 11px;
    font-weight: 700;
    border: 1px solid rgba(183, 163, 122, 0.4);
    border-radius: 2px;
    color: var(--muted);
}

.hud-weapon.active {
    background: var(--parchment);
    border-color: var(--parchment);
    color: var(--wood);
}

/* ---------- rodapé ---------- */

.hud-fps {
    align-self: flex-end;
    font-size: 10px;
    font-variant-numeric: tabular-nums;
    color: var(--muted);
    opacity: 0.75;
}

.hud-message {
    font-size: 11px;
    font-style: italic;
    text-align: center;
    color: var(--muted);
}

.hud-message:empty {
    display: none;
}

@media (max-width: 600px) {
    .hud { width: 160px; padding: 8px 10px 9px; gap: 7px; }
    .hud-key { width: 15px; height: 15px; }
}
`;

export class Tooltip {
    constructor() {
        this.injectStyle();

        this.box = document.createElement('div');
        this.box.id = "hud";
        this.box.className = "hud hidden";   // só aparece quando o Game mandar
        this.box.dataset.level = "ok";

        this.box.innerHTML = `
            <div class="hud-section">
                <div class="hud-row">
                    <span class="hud-title">Vida</span>
                    <span class="hud-value" data-ref="life">–</span>
                </div>
                <div class="hud-bar" data-ref="healthBar">
                    <div class="hud-bar-fill" data-ref="fill"></div>
                </div>

                <div class="hud-invencible" data-ref="invencible">
                    Invencível
                </div>
            </div>

            <div class="hud-section">
                <div class="hud-row">
                    <span class="hud-title">Chaves</span>
                    <span class="hud-value" data-ref="keysCount">0/0</span>
                </div>
                <div class="hud-keys" data-ref="keys"></div>
            </div>

            <div class="hud-weapons">
                <div class="hud-weapon active" data-weapon="crossbow">Besta</div>
                <div class="hud-weapon" data-weapon="shield">Escudo</div>
            </div>

            <div class="hud-message" data-ref="message"></div>
            <div class="hud-fps" data-ref="fps">0 FPS</div>
        `;

        document.body.appendChild(this.box);

        const ref = (name) => this.box.querySelector(`[data-ref="${name}"]`);
        this.lifeEl = ref("life");
        this.fillEl = ref("fill");
        this.keysEl = ref("keys");
        this.keysCountEl = ref("keysCount");
        this.messageEl = ref("message");
        this.fpsEl = ref("fps");
        this.healthBarEl = ref("healthBar");
        this.invencibleEl = ref("invencible");
        this.weaponEls = {
            crossbow: this.box.querySelector('[data-weapon="crossbow"]'),
            shield: this.box.querySelector('[data-weapon="shield"]'),
        };

        // um espaço por chave do jogo; fica vazio até ser coletada
        this.keySlots = new Map();
        for (const [id, config] of Object.entries(KEYS_CONFIG)) {
            const slot = document.createElement('div');
            slot.className = "hud-key";
            slot.style.setProperty("--key-color", config.color);
            this.keysEl.appendChild(slot);
            this.keySlots.set(String(id), slot);
        }

        this.keys = [];
        this.updateKeys([]);

        // cache: update() roda todo frame, então só mexe no DOM quando algo muda
        this.last = { life: null, maxLife: null, fps: null, weapon: null, visible: null };
    }

    injectStyle() {
        if (document.getElementById("hud-style")) return;

        const style = document.createElement('style');
        style.id = "hud-style";
        style.textContent = STYLE;
        document.head.appendChild(style);
    }

    // ------------------------------------------------------------------
    // Atualizações
    // ------------------------------------------------------------------

    updateKeys(keys) {
        this.keys = keys;

        const owned = new Set(keys.map(String));

        for (const [id, slot] of this.keySlots) {
            slot.classList.toggle("collected", owned.has(id));
        }

        const collected = [...this.keySlots.keys()].filter(id => owned.has(id)).length;
        this.keysCountEl.textContent = `${collected}/${this.keySlots.size}`;
    }

    update(opt) {
        const {
            fps,
            life,
            maxLife,
            weapon,
            isInvencible = false
        } = opt;

        // Alterna entre barra de vida e texto de invencibilidade
        this.healthBarEl.style.display = isInvencible ? "none" : "block";
        this.invencibleEl.style.display = isInvencible ? "flex" : "none";

        if (life !== this.last.life || maxLife !== this.last.maxLife) {
            const current = Math.max(0, life);
            const ratio = Math.min(1, Math.max(0, life / maxLife));

            this.lifeEl.textContent = `${current.toFixed(2)}/${maxLife}`;
            this.box.style.setProperty("--segments", maxLife);
            this.fillEl.style.width = `${Math.round(ratio * 100)}%`;
            this.box.dataset.level = ratio > 0.6 ? "ok" : ratio > 0.3 ? "warn" : "low";

            this.last.life = life;
            this.last.maxLife = maxLife;
        }

        if (fps !== this.last.fps) {
            this.fpsEl.textContent = `${fps} FPS`;
            this.last.fps = fps;
        }

        if (weapon && weapon !== this.last.weapon) {
            for (const [name, el] of Object.entries(this.weaponEls)) {
                el.classList.toggle("active", name === weapon);
            }

            this.last.weapon = weapon;
        }
    }

    // ------------------------------------------------------------------
    // Visibilidade e mensagens
    // ------------------------------------------------------------------

    setVisible(visible) {
        if (visible === this.last.visible) return;
        this.last.visible = visible;
        this.box.classList.toggle("hidden", !visible);
    }

    hide() {
        this.setVisible(false);
    }

    show() {
        this.setVisible(true);
    }

    // linha opcional de aviso (ex.: "Pegue as chaves!"); texto vazio esconde
    addMessage(text) {
        this.messageEl.textContent = text;
    }

    // mantido por compatibilidade com o código antigo
    add() {}

    changeStyle(backcolor, fontColor, size, font) {
        if (backcolor) this.box.style.background = backcolor;
        if (fontColor) this.box.style.color = fontColor;
        if (size) this.box.style.fontSize = size;
        if (font) this.box.style.fontFamily = font;
    }
}