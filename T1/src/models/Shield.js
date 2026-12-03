import * as THREE from "three"

const TAMANHO = 0.2   // maior lado do escudo, em unidades do mundo

export class Shield {
    constructor(playerCamera, shieldModel) {
        this.camera = playerCamera
        this.shieldModel = shieldModel
        this.shield = null
        this.visible = true
    }

    update() {
        this.attachModel()
    }

    attachModel() {
        // só prende uma vez, e só depois que o FBX terminar de carregar
        if (this.shield || !this.shieldModel || !this.shieldModel.loaded) return

        const obj = this.shieldModel.object.clone()

        // escala: ajusta o maior lado para TAMANHO
        const box = new THREE.Box3().setFromObject(obj)
        const size = box.getSize(new THREE.Vector3())
        obj.scale.multiplyScalar(TAMANHO / Math.max(size.x, size.y, size.z))

        // centraliza o modelo na origem do grupo
        box.setFromObject(obj)
        obj.position.sub(box.getCenter(new THREE.Vector3()))

        this.shield = new THREE.Group()
        this.shield.add(obj)
        this.shield.position.set(-0.17, -0.1, -0.4)   // esquerda, abaixo, à frente

        // se o escudo aparecer de lado ou de costas, ajuste aqui
        this.shield.rotateY(Math.PI)

        this.shield.visible = this.visible
        this.camera.add(this.shield)
    }

    setVisible(visible) {
        this.visible = visible
        if (this.shield) this.shield.visible = visible
    }
}