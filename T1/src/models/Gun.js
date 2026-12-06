import * as THREE from "three";
import { Bullet } from "../entity/Bullet.js";

const SPEED = 12;   // maior = troca de arma mais rápida

// poses relativas à câmera (x: direita, y: cima, -z: à frente)
const POSES = {
    // na mão, pronta para atirar
    equipped: { pos: new THREE.Vector3(0, -0.04, -0.18), rot: new THREE.Euler(0, 0, 0) },
    // guardada: abaixo da tela, com a ponta inclinada para baixo
    lowered:  { pos: new THREE.Vector3(0.04, -0.45, -0.18), rot: new THREE.Euler(-0.6, 0, 0) },
};

export class Gun {
    constructor(playerCamera, gunModel, bulletModel) {
        this.gunModel = gunModel;
        this.bulletModel = bulletModel;
        this.camera = playerCamera;

        this.crossbow = null;
        this.restArrow = null;
        this.arms = null;
        this.visible = true;

        this.amount = 1;   // 1 = sacada (na tela), 0 = guardada

        this.equippedQuat = new THREE.Quaternion().setFromEuler(POSES.equipped.rot);
        this.loweredQuat = new THREE.Quaternion().setFromEuler(POSES.lowered.rot);

        // Referência para a origem dos disparos.
        // Não possui geometria, portanto nunca aparece na tela.
        this.helper = new THREE.Object3D();
        this.helper.position.set(0, -0.1, -0.2);

        this.camera.add(this.helper);
    }

    // ------------------------------------------------------------------
    // Visibilidade
    // ------------------------------------------------------------------

    setVisible(visible) {
        this.visible = visible;

        if (this.restArrow) {
            this.restArrow.visible = visible;
        }

        this.refreshVisibility();
    }

    // visível só se o jogo quer E se não estiver totalmente guardada
    refreshVisibility() {
        const show = this.visible && this.amount > 0.001;

        if (this.crossbow) this.crossbow.visible = show;
        if (this.arms) this.arms.visible = show;
    }

    // ------------------------------------------------------------------
    // Troca de arma
    // ------------------------------------------------------------------

    // equipped = true: sacar a besta; false: guardar
    update(deltaTime, equipped = true) {
        this.attachModel();
        this.attachRestArrow();

        if (!this.crossbow) return;

        const target = equipped ? 1 : 0;

        // suavização exponencial: independente de FPS e sem "pulo" ao inverter
        const k = 1 - Math.exp(-SPEED * deltaTime);
        this.amount += (target - this.amount) * k;

        if (Math.abs(target - this.amount) < 0.001) this.amount = target;

        this.applyPose();
        this.refreshVisibility();
    }

    applyPose() {
        if (!this.crossbow) return;

        // amount 1 = equipped, 0 = lowered
        const t = 1 - this.amount;

        this.crossbow.position.lerpVectors(POSES.equipped.pos, POSES.lowered.pos, t);
        this.crossbow.quaternion.slerpQuaternions(this.equippedQuat, this.loweredQuat, t);
    }

    // pronta para atirar: já subiu quase tudo
    isReady() {
        return this.amount > 0.9;
    }

    // volta direto à mão, sem animar (restart, nova partida)
    reset() {
        this.amount = 1;
        this.applyPose();
        this.refreshVisibility();
    }

    getPontaCilindro() {
        const position = new THREE.Vector3();

        this.helper.getWorldPosition(position);

        return position;
    }

    // ------------------------------------------------------------------
    // Disparo
    // ------------------------------------------------------------------

    shoot(scene, camera, bullets, worldOctree) {
        if (!this.restArrow) return;
        if (!this.isReady()) return;

        const ray = new THREE.Ray();
        const target = new THREE.Vector3();
        const camDir = new THREE.Vector3();

        const AIM_RANGE = 200;

        camera.updateMatrixWorld(true);

        camera.getWorldPosition(ray.origin);
        camera.getWorldDirection(camDir);

        ray.direction.copy(camDir);

        const hit = worldOctree.rayIntersect(ray);
        const distance = hit ? hit.distance : AIM_RANGE;

        target.copy(ray.origin).addScaledVector(camDir, distance);

        const origin = this.getPontaCilindro();
        const direction = target.clone().sub(origin);

        if (direction.dot(camDir) <= 0) {
            direction.copy(camDir);
        }

        direction.normalize();

        this.restArrow.visible = false;

        bullets.push(
            new Bullet(scene, origin, direction, this.bulletModel)
        );
    }

    // ------------------------------------------------------------------
    // Modelo da besta
    // ------------------------------------------------------------------

    attachModel() {
        if (this.crossbow || !this.gunModel) return;

        const obj = this.gunModel;

        const TAMANHO = 0.2;

        const box = new THREE.Box3().setFromObject(obj);
        const size = box.getSize(new THREE.Vector3());

        obj.scale.multiplyScalar(
            TAMANHO / Math.max(size.x, size.y, size.z)
        );

        box.setFromObject(obj);
        obj.position.sub(box.getCenter(new THREE.Vector3()));

        this.crossbow = new THREE.Group();

        this.crossbow.add(obj);

        this.camera.add(this.crossbow);

        this.applyPose();
        this.refreshVisibility();
    }

    // ------------------------------------------------------------------
    // Flecha posicionada na besta
    // ------------------------------------------------------------------

    attachRestArrow() {
        if (this.restArrow || !this.crossbow || !this.bulletModel) return;

        const arrow = this.bulletModel.clone();

        const ARROW_LENGTH = 0.1;

        const box = new THREE.Box3().setFromObject(arrow);
        const size = box.getSize(new THREE.Vector3());

        arrow.scale.multiplyScalar(
            ARROW_LENGTH / Math.max(size.x, size.y, size.z)
        );

        box.setFromObject(arrow);
        arrow.position.sub(box.getCenter(new THREE.Vector3()));

        this.restArrow = new THREE.Group();

        this.restArrow.add(arrow);

        this.restArrow.position.set(0, 0.02, 0);
        this.restArrow.rotateY(THREE.MathUtils.degToRad(233));

        this.crossbow.add(this.restArrow);

        this.restArrow.visible = this.visible;
    }

    setArrowVisible(visible) {
        if (this.restArrow) {
            this.restArrow.visible = visible && this.visible;
        }
    }
}