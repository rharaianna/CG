import * as THREE from 'three';

const TREE_AMOUNT = 200
const TREE_HEIGHT = 9
const MIN_SPACING = 7        // distância mínima entre árvores
const MARGIN = 2.5           // folga das bordas e da estrada
const TRUNK_RADIUS = 0.6
const TRUNK_HEIGHT = 5
const TREE_TYPES = ['appleTree', 'autumnTree']

export class Forest {
    constructor(groundY, areaWidth, areaDepth) {
        this.groundY = groundY
        this.areaWidth = areaWidth
        this.areaDepth = areaDepth

        this.trees = new THREE.Group()      // parte visual
        this.colliders = new THREE.Group()  // entra na octree

        this.spots = this.generateSpots()
        this.createColliders()
    }

    // o ponto está dentro do retângulo de fator "factor"?
    // offset positivo aumenta o retângulo, negativo diminui
    isInside(x, z, factor, offset) {
        return Math.abs(x) <= this.areaWidth * factor + offset &&
               Math.abs(z) <= this.areaDepth * factor + offset
    }

    isValidSpot(x, z) {
        const insideArea = this.isInside(x, z, 2, -MARGIN)
        const insideHole = this.isInside(x, z, 1.5, MARGIN)
        const onRoad = this.isInside(x, z, 1.65, MARGIN) &&
                       !this.isInside(x, z, 1.6, -MARGIN)
        // deixa livre o caminho na direção da ponte (+Z)
        const onBridgePath = z > 0 && Math.abs(x) < 10

        return insideArea && !insideHole && !onRoad && !onBridgePath
    }

    generateSpots() {
        const spots = []

        // semente fixa: a floresta fica igual toda vez que o jogo abre
        THREE.MathUtils.seededRandom(42)
        const random = () => THREE.MathUtils.seededRandom()

        let attempts = 0
        while (spots.length < TREE_AMOUNT && attempts < 10000) {
            attempts++

            const x = (random() * 2 - 1) * this.areaWidth * 2
            const z = (random() * 2 - 1) * this.areaDepth * 2

            if (!this.isValidSpot(x, z)) continue

            const tooClose = spots.some(s => Math.hypot(s.x - x, s.z - z) < MIN_SPACING)
            if (tooClose) continue

            spots.push({
                x,
                z,
                rotationY: random() * Math.PI * 2,
                size: 0.8 + random() * 0.4,   // de 80% a 120%
                type: TREE_TYPES[Math.floor(random() * TREE_TYPES.length)]
            })
        }

        return spots
    }

    createColliders() {
        // poucos segmentos = poucos triângulos na octree
        const geometry = new THREE.CylinderGeometry(TRUNK_RADIUS, TRUNK_RADIUS, TRUNK_HEIGHT, 8)
        const material = new THREE.MeshBasicMaterial({ visible: false })

        for (const spot of this.spots) {
            const trunk = new THREE.Mesh(geometry, material)
            trunk.position.set(spot.x, this.groundY + TRUNK_HEIGHT / 2, spot.z)
            this.colliders.add(trunk)
        }
    }

    // só pode ser chamado depois que os modelos carregarem
    plant(models) {
        for (const spot of this.spots) {
            const tree = this.createTree(models[spot.type], TREE_HEIGHT * spot.size)
            tree.position.set(spot.x, this.groundY, spot.z)
            tree.rotation.y = spot.rotationY
            this.trees.add(tree)
        }
    }

    createTree(model, height) {
        const mesh = model.object.clone()  // compartilha geometria e material

        // ajusta a altura, independentemente da escala original do arquivo
        const box = new THREE.Box3().setFromObject(mesh)
        const size = box.getSize(new THREE.Vector3())
        mesh.scale.multiplyScalar(height / size.y)

        // centraliza em X/Z e apoia a base em y = 0
        box.setFromObject(mesh)
        const center = box.getCenter(new THREE.Vector3())
        mesh.position.x -= center.x
        mesh.position.y -= box.min.y
        mesh.position.z -= center.z

        // o grupo vira o "pivô" na base da árvore
        const pivot = new THREE.Group()
        pivot.add(mesh)
        return pivot
    }
}