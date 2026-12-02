
import * as THREE from "three";
import { Bullet } from "../entity/Bullet.js";

export class Gun {
    constructor(playerCamera, gunModel, bulletModel) {
        this.gunModel = gunModel;
        this.bulletModel = bulletModel;
        this.camera = playerCamera;

        this.crossbow = null;
        this.restArrow = null;
        this.arms = null;
        this.visible = true;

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

        if (this.crossbow) {
            this.crossbow.visible = visible;
        }

        if (this.arms) {
            this.arms.visible = visible;
        }

        if (this.restArrow) {
            this.restArrow.visible = visible;
        }
    }

    // ------------------------------------------------------------------

    update() {
        this.attachModel();
        this.attachRestArrow();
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

        this.crossbow.position.set(0, -0.04, -0.18);
        this.crossbow.visible = this.visible;

        this.camera.add(this.crossbow);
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
