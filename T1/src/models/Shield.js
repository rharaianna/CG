import * as THREE from "three"

const TAMANHO = 0.2   // maior lado do escudo, em unidades do mundo
const SPEED = 12      // maior = troca de arma mais rápida

// poses relativas à câmera (x: direita, y: cima, -z: à frente)
const POSES = {
    // guardado: abaixo da tela
    lowered: { pos: new THREE.Vector3(-0.12, -0.60, -0.40), rot: new THREE.Euler(-0.4, Math.PI, 0) },
    // levantado, defendendo
    raised:  { pos: new THREE.Vector3(-0.05, -0.08, -0.28), rot: new THREE.Euler(-0.15, Math.PI, 0) },
}

export class Shield {
    constructor(playerCamera, shieldModel) {
        this.camera = playerCamera
        this.shield = null
        this.visible = true

        this.amount = 0   // 0 = guardado (fora da tela), 1 = levantado

        this.loweredQuat = new THREE.Quaternion().setFromEuler(POSES.lowered.rot)
        this.raisedQuat = new THREE.Quaternion().setFromEuler(POSES.raised.rot)

        // aceita tanto o Group direto quanto um wrapper { object }
        const source = shieldModel?.object ?? shieldModel
        if (source) this.attach(source)
        else console.warn("Shield: modelo do escudo não carregou")
    }

    attach(source) {
        const obj = source.clone()

        // escala: ajusta o maior lado para TAMANHO
        const box = new THREE.Box3().setFromObject(obj)
        const size = box.getSize(new THREE.Vector3())
        obj.scale.multiplyScalar(TAMANHO / Math.max(size.x, size.y, size.z))

        // centraliza o modelo na origem do grupo
        box.setFromObject(obj)
        obj.position.sub(box.getCenter(new THREE.Vector3()))

        this.shield = new THREE.Group()
        this.shield.add(obj)

        this.camera.add(this.shield)

        this.applyPose()
        this.refreshVisibility()
    }

    // chamada todo frame: raised = true levanta o escudo, false guarda
    update(deltaTime, raised) {
        if (!this.shield) return

        const target = raised ? 1 : 0

        // suavização exponencial: independente de FPS e sem "pulo" ao inverter
        const k = 1 - Math.exp(-SPEED * deltaTime)
        this.amount += (target - this.amount) * k

        if (Math.abs(target - this.amount) < 0.001) this.amount = target

        this.applyPose()
        this.refreshVisibility()
    }

    applyPose() {
        if (!this.shield) return

        const a = this.amount

        this.shield.position.lerpVectors(POSES.lowered.pos, POSES.raised.pos, a)
        this.shield.quaternion.slerpQuaternions(this.loweredQuat, this.raisedQuat, a)
    }

    // visível só se o jogo quer E se não estiver totalmente guardado
    refreshVisibility() {
        if (!this.shield) return
        this.shield.visible = this.visible && this.amount > 0.001
    }

    // volta direto à posição guardada, sem animar (morte, restart, troca de câmera)
    reset() {
        this.amount = 0
        this.applyPose()
        this.refreshVisibility()
    }

    setVisible(visible) {
        this.visible = visible
        this.refreshVisibility()
    }
}