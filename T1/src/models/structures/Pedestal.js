import * as THREE from "three";
import { Model } from "../Model.js";
import { Receptacle } from "./Receptacle.js";
import { Portal } from "./Portal.js";
import { KEYS } from "../../entity/key.config.js";
import { EVENTS } from "../../core/events.enum.js";
import { materials, createBoxMixedMaterials } from "../material.configs.js";


export class Pedestal extends Model {
    constructor(scene, x, y, z, material, config = {}) {
        super(x, y, z, material);

        const {
            radius = 10,
            height = 0.5,
            baseThickness = 0.25,
            receptacle = {},
            portal = {},
        } = config;

        const base = new THREE.Mesh(
            new THREE.CylinderGeometry(radius, radius, height, 8),
            this.material
        );
        this.add(base);

        const lowerBase = new THREE.Mesh(
            new THREE.CylinderGeometry(radius + 0.5, radius + 0.5, baseThickness, 8),
            this.material
        );
        lowerBase.position.y = -(height + baseThickness) / 2;
        this.add(lowerBase);

        this.active = false

        const receptacleWidth = receptacle.width ?? 3;
        const receptacleDepth = receptacle.depth ?? 3;
        const receptacleHeight = receptacle.height ?? 10;

        // Meia-diagonal do receptáculo (distância do centro dele até a quina)
        const Diag = Math.hypot(receptacleWidth, receptacleDepth);

        // Os vértices do octógono (cilindro com 8 lados) ficam a `radius` do centro.
        // Posicionamos o receptáculo para que a quina externa fique um pouco
        // recuada em relação ao vértice do octógono.
        const dist = radius - (2 * Diag);

        const ry = height / 2 + receptacleHeight / 2;

        // na ordem para ficar condizente com o portal
        const receptaclesConfigs = [
            {
                x: dist, z: dist, rot: 0, key: KEYS.SECOND, texA: materials.blueMetal, tile: 1.2,
                look: { brightness: 1.5, glow: 0.25, bumpScale: 0.3, anisotropy: 16 }
            },
            {
                x: -dist, z: dist, rot: Math.PI, key: KEYS.THIRD, texA: materials.redFabric, tile: 1.5,
                look: { brightness: 2, glow: 0.30, bumpScale: 0.35, anisotropy: 16 }
            },
            {
                x: -dist, z: -dist, rot: Math.PI, key: KEYS.FIRST, texA: materials.greenMoss, tile: 1.2,
                look: { brightness: 1.5, glow: 0.25, bumpScale: 0.3, anisotropy: 16 }
            },
            {
                x: dist, z: -dist, rot: 0, key: KEYS.FOURTH, texA: materials.yellowRust, tile: 1.5,
                look: { brightness: 1.4, glow: 0.20, bumpScale: 0.3, anisotropy: 16 }
            },
        ];

        this.receptacles = [];

        for (const { x, z, rot, key, texA, tile, look } of receptaclesConfigs) {
            const faceMaterials = createBoxMixedMaterials(
                materials.blackRock, texA,
                receptacleWidth, receptacleHeight, receptacleDepth,
                2, tile,
                look
            );

            const item = new Receptacle(scene, x, ry, z, faceMaterials, receptacle, key);
            item.object.rotation.y = rot;

            this.add(item);
            this.receptacles.push(item);
        }

        this.portal = new Portal(0, height / 2 + portal.height / 2, 0, this.material, portal);
        this.add(this.portal);
    }

    update(deltaTime, playerPosition, handleEvent) {
        this.receptacles.forEach(receptacle => receptacle.update(deltaTime, playerPosition, handleEvent))
        this.active = this.receptacles.every(receptacle => receptacle.active)

        if (this.active) {

            // se o portal ainda nao tiver ativo
            if (!this.portal.active) {
                handleEvent({
                    type: EVENTS.OPEN_GATE,
                    body: {}
                })

                // toca e dps para
                this.portal.setActive()
            }
        }
    }

    restart() {
        this.receptacles.forEach(receptacle => receptacle.restart())
        this.active = false
    }
}
