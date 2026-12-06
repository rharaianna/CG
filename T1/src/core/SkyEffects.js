import * as THREE from 'three';

// Raio da esfera celeste.
const CELESTIAL_RADIUS = 850;

// Velocidade de rotação (radianos por segundo). À noite gira mais rápido.
const DAY_ROTATION_SPEED = 0.045;
const NIGHT_ROTATION_SPEED = 0.09;

/* Desenha um pássaro (silhueta de asas abertas). */
function makeBird() {
    const shape = new THREE.Shape();
    shape.moveTo(-1, 0);
    shape.quadraticCurveTo(-0.58, 0.56, 0, 0.08);
    shape.quadraticCurveTo(0.58, 0.56, 1, 0);
    shape.quadraticCurveTo(0.58, 0.25, 0.08, 0.16);
    shape.quadraticCurveTo(0, 0.13, -0.08, 0.16);
    shape.quadraticCurveTo(-0.58, 0.25, -1, 0);

    const bird = new THREE.Mesh(
        new THREE.ShapeGeometry(shape),
        new THREE.MeshBasicMaterial({
            color: 0x222a2c,
            side: THREE.DoubleSide,
            toneMapped: false,
        })
    );
    bird.frustumCulled = false;
    return bird;
}

/* Desenha um cometa na vertical: cabeça em cima, rastro embaixo. */
function makeMeteor() {
    const meteor = new THREE.Group();

    const trail = new THREE.Mesh(
        new THREE.PlaneGeometry(1.5, 36),
        new THREE.MeshBasicMaterial({
            color: 0xa8d5ff,
            transparent: true,
            opacity: 0.9,
            blending: THREE.AdditiveBlending,
            side: THREE.DoubleSide,
            toneMapped: false,
        })
    );
    trail.position.y = -17;
    trail.frustumCulled = false;

    const head = new THREE.Mesh(
        new THREE.SphereGeometry(1.8, 10, 8),
        new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false })
    );
    head.position.y = 1;
    head.frustumCulled = false;

    meteor.add(trail, head);
    return meteor;
}

/*
 * Coloca um objeto na esfera
 *
 * objeto fica na frente (x, 0, -raio) e um "pivô" no centro
 * gira em X pra levar ele pra outro lugar do céu. Como o pivô gira,
 * o objeto vai junto e já fica virado pro centro sozinho.
 *
 * x     = esquerda/direita
 * angle = altura no céu, em graus (180 = lado oposto da esfera)
 */
function addToSphere(sphere, object, x, angle) {
    object.position.set(x, 0, -CELESTIAL_RADIUS);

    const pivot = new THREE.Group();
    pivot.rotation.x = THREE.MathUtils.degToRad(angle);
    pivot.add(object);

    sphere.add(pivot);
    return pivot;
}

export class SkyEffects {
    constructor(scene) {
        this.scene = scene;

        // A esfera que gira. Está como aramado azul pra você ver a estrutura.
        this.celestialSphere = new THREE.Mesh(
            new THREE.SphereGeometry(CELESTIAL_RADIUS, 48, 32),
            new THREE.MeshBasicMaterial({
                //color: 0x4488ff,
                wireframe: false,
                side: THREE.DoubleSide,
                transparent: true,
                opacity: 0,
            })
        );
        this.celestialSphere.rotation.x = THREE.MathUtils.degToRad(6);
        scene.add(this.celestialSphere);

        // Os 3 conjuntos ficam separados por 120 graus.
        const SET_ANGLES = [0, 120, 240];

        // Pássaros de UM conjunto: [x, ângulo]
        const birdSet = [
            [-400, 35], [-250, 45], [-80, 38], [80, 50], [250, 40], [400, 47],
        ];

        this.birds = [];
        for (const offset of SET_ANGLES) {
            for (const [x, angle] of birdSet) {
                const bird = makeBird();
                bird.scale.setScalar(18 + Math.random() * 8);
                this.birds.push(addToSphere(this.celestialSphere, bird, x, angle + offset));
            }
        }

        // Cometas de UM conjunto: [x, ângulo]
        const meteorSet = [
            [-300, 20], [-100, 40], [150, 60], [350, 30],
        ];

        this.meteors = [];
        for (const offset of SET_ANGLES) {
            for (const [x, angle] of meteorSet) {
                const meteor = makeMeteor();
                this.meteors.push(addToSphere(this.celestialSphere, meteor, x, angle + offset));
            }
        }

        this.isDay = true;
        this.lastTime = performance.now() / 1000;
        this.setDay(true);
    }

    /* De dia aparecem pássaros; à noite aparecem cometas. */
    setDay(isDay) {
        this.isDay = isDay;
        this.birds.forEach((b) => { b.visible = isDay; });
        this.meteors.forEach((m) => { m.visible = !isDay; });
    }

    /* Roda uma vez por frame. O primeiro parâmetro (câmera) não é usado. */
    update(_camera, isDay) {
        if (this.isDay !== isDay) this.setDay(isDay);

        const now = performance.now() / 1000;
        const deltaTime = Math.min(0.05, Math.max(0, now - this.lastTime));
        this.lastTime = now;

        const speed = isDay ? DAY_ROTATION_SPEED : NIGHT_ROTATION_SPEED;
        this.celestialSphere.rotation.x += speed * deltaTime;
    }
}
