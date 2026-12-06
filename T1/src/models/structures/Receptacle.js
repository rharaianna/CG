import * as THREE from "three";
import { Model } from "../Model.js";
import { KEYS_CONFIG } from "../../entity/key.config.js";
import { Key } from "../../entity/Key.js";
import { EVENTS } from "../../core/events.enum.js";
import { Torch } from "./Torch.js";
import { materials } from "../material.configs.js";

export class Receptacle extends Model {
    constructor(scene, x, y, z, material, config = {}, key) {
        super(x, y, z, material);

        this.scene = scene
        this.config = config
        this.key = key
        this.active = false

        const { width = 3, height = 10, depth = 3 } = config;
        this.mesh = new THREE.Mesh(
            new THREE.BoxGeometry(width, height, depth),
            this.material
        );

        this.worldPosition = new THREE.Vector3()
        this.add(this.mesh)

        this.torches = [1].map(lado =>
            Torch.addToSideFace(this.object, materials.rotten_wood_torch, {
                faceX: lado * width / 2,
                lado,
                base: -height / 2,
                altura: height/2,
                size: 0.15,
            })
        );
    }

    update(deltaTime, playerPosition, handleEvent) {

        this.object.getWorldPosition(this.worldPosition);
        const distance = playerPosition.distanceTo(this.worldPosition);
        const minDistance = 5

        // se nao estiver ativado 
        if (!this.active && distance < minDistance) {

            // chama evento pro game cuidar das chaves
            const consumed = handleEvent({
                type: EVENTS.CONSUME_KEY,
                body: {
                    key: this.key
                }
            });

            // nao marca se nao deu certo com a chave
            if (!consumed)
                return;

            const position = this.worldPosition.clone()
            position.y += this.config.height

            // para a chave ficar sobrevoando
            const floorY = this.y + this.config.height

            this.keyEntity = new Key(this.scene, {
                key: this.key,
                position,
                collectible: false,
                radius: 0.35,
                floatHeight: 0.9,
                floorY,
                floating: true,
            })

            const active = handleEvent({
                type: EVENTS.SPAWN_KEY_ENTITY,
                body: {
                    key: this.keyEntity
                }
            });


            this.active = true;
        }
    }

    restart(handleEvent) {
        this.active = false;

        if (this.keyEntity) {
            this.keyEntity.destroy();
            this.keyEntity = null;
        }
    }
}
