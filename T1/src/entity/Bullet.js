import * as THREE from 'three';
import { Entity } from './Entity.js';

const hiddenMaterial = new THREE.MeshBasicMaterial({ visible: false })
const ARROW_LENGTH = 0.8
const BULLET_VELOCITY = 50
const BULLET_Y_VELOCITY_DECAY = 0.001
const MAX_DISTANCE = 150

const bulletGeometry = new THREE.SphereGeometry(0.1, 32, 32);
const bulletMaterial = new THREE.MeshStandardMaterial({
    color: '#D70413',
    roughness: 0.8,
});

export class Bullet extends Entity {
    constructor(scene, posicaoInicial, direction, model, entityOrigin = "PLAYER") {
        super(scene)

        this.scene = scene
        this.model = model
        this.entityOrigin = entityOrigin;

        // velocidade original
        this.bulletVelocity = BULLET_VELOCITY

        // inimigos atiram mais lentos
        if(this.entityOrigin != "PLAYER")
            this.bulletVelocity = 10

        this.mesh = new THREE.Mesh(bulletGeometry, bulletMaterial);
        this.mesh.position.copy(posicaoInicial);

        this.origin = posicaoInicial.clone();
        this.prevPosition = posicaoInicial.clone();

        this.direction = direction.clone().normalize()

        this.velocity = direction.clone().setY(direction.y - BULLET_Y_VELOCITY_DECAY).normalize().multiplyScalar(this.bulletVelocity);

        //this.alive = true;
        this.damage = 1

        this.attachModel()
        this.mesh.lookAt(posicaoInicial.clone().add(this.direction))

        this.scene.add(this.mesh)
    }

    update(deltaTime) {

        this.prevPosition.copy(this.mesh.position)
        this.mesh.position.addScaledVector(this.velocity, deltaTime)

        // cuida do caso de sair da distancia máxima
        if (this.mesh.position.distanceTo(this.origin) >= MAX_DISTANCE)
            this.destroy()
    }

    // raio e a distance percorrido no último update pra detectar se 
    // teve hit com alguma coisa
    getSweep() {
        return {
            ray: new THREE.Ray(this.prevPosition.clone(), this.direction),
            distance: this.prevPosition.distanceTo(this.mesh.position),
        }
    }

    /* update(deltaTime, worldOctree, scene) {

        this.mesh.position.addScaledVector(this.velocity, deltaTime);

        const ray = new THREE.Ray(
            this.mesh.position.clone().addScaledVector(this.velocity, -deltaTime),
            this.velocity.clone().normalize()
        );

        const distance = this.velocity.length() * deltaTime;
        const result = worldOctree.rayIntersect(ray);

        if (result && result.distance <= distance) {
            this.alive = false;
            scene.remove(this.mesh);
            return;
        }

        const distanciaPercorrida = this.mesh.position.distanceTo(this.origin);
        if (distanciaPercorrida >= MAX_DISTANCE) {
            this.alive = false;
            scene.remove(this.mesh);
        }
    } */

    attachModel() {
        if (!this.model) return;

        const arrow = this.model.clone();

        // Ajusta o maior lado para o tamanho da flecha
        const box = new THREE.Box3().setFromObject(arrow);
        const size = box.getSize(new THREE.Vector3());

        arrow.scale.multiplyScalar(
            ARROW_LENGTH / Math.max(size.x, size.y, size.z)
        );

        // Centraliza na origem
        const updatedBox = new THREE.Box3().setFromObject(arrow);
        arrow.position.sub(updatedBox.getCenter(new THREE.Vector3()));

        // Alinha o comprimento da flecha
        this.pivot = new THREE.Group();
        this.pivot.add(arrow);

        // Mantém a orientação original que você já ajustou
        this.pivot.rotateY(THREE.MathUtils.degToRad(53));

        this.mesh.add(this.pivot);

        // Esconde a esfera utilizada como suporte
        this.mesh.material = hiddenMaterial;
    }
}