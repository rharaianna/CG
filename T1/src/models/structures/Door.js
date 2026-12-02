import * as THREE from "three";
import { Model } from "../Model.js";
import { createArchDoorLeafGeometry } from "../../utils/ArchGeometry.js";
import { EVENTS } from "../../core/events.enum.js";

export class Door extends Model {
    constructor(x, y, z, material, config) {
        super(x, y, z, material);

        const { width = 4, height = 6, depth = 0.2, interactionDistance } = config;
        const panelWidth = width / 2;

        this.interactionDistance = interactionDistance
        this.isOpen = false

        // Pivô da Folha Esquerda
        this.leftPivot = new THREE.Group();
        const leftGeo = createArchDoorLeafGeometry(width, height, depth, "left");
        const leftMesh = new THREE.Mesh(leftGeo, this.material);
        
        //Colocamos a malha da porta dentro do pivô e movemos o grupo inteiro para a extremidade esquerda
        this.leftPivot.add(leftMesh);
        this.leftPivot.position.set(-panelWidth, 0, 0);

        // Pivô da Folha Direita
        this.rightPivot = new THREE.Group();
        const rightGeo = createArchDoorLeafGeometry(width, height, depth, "right");
        const rightMesh = new THREE.Mesh(rightGeo, this.material);
        this.rightPivot.add(rightMesh);
        this.rightPivot.position.set(panelWidth, 0, 0);

        // Adiciona ao objeto principal
        this.add(this.leftPivot);
        this.add(this.rightPivot);

        //this.updateBoundingBox();
    }

    toggleDoor(open) {
        this.isOpen = open;
    }

    update(deltaTime, playerPosition, handleEvent) {

        const nearDoor = playerPosition.distanceTo(this.object.position) <= this.interactionDistance;

        if (nearDoor !== this.isOpen) {
            this.toggleDoor(nearDoor);

            handleEvent({ type: EVENTS.SWITCH_DOOR, body: { open: this.isOpen }})
        }

        let animationSpeed = 2
    
        // fator de suavização
        const factor = 1 - Math.exp(-animationSpeed * deltaTime);
        const targetAngle = this.isOpen ? Math.PI / 2 : 0;

        // Incrementa o tempo a cada frame
        this.leftPivot.rotation.y = THREE.MathUtils.lerp(
            this.leftPivot.rotation.y,
            -targetAngle,
            factor
        );

        this.rightPivot.rotation.y = THREE.MathUtils.lerp(
            this.rightPivot.rotation.y,
            targetAngle,
            factor
        );
    }
}
