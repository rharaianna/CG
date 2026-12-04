import * as THREE from 'three';
import { AREA_CONFIG } from './area.config.js';

const TREE_AMOUNT = 250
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
        const CHUNK_SIZE = 40   // tamanho da célula, veja o passo 2
        const chunks = new Map()

        // agrupa as árvores por tipo e por célula do mapa
        for (const spot of this.spots) {
            const cx = Math.floor(spot.x / CHUNK_SIZE)
            const cz = Math.floor(spot.z / CHUNK_SIZE)
            const key = `${spot.type}|${cx}|${cz}`
            if (!chunks.has(key)) chunks.set(key, [])
            chunks.get(key).push(spot)
        }

        // normalização do modelo (feita 1 vez por tipo, não por árvore)
        const norms = {}
        for (const type of TREE_TYPES) {
            const root = models[type].object
            root.updateMatrixWorld(true)

            const box = new THREE.Box3().setFromObject(root)
            const size = box.getSize(new THREE.Vector3())
            const center = box.getCenter(new THREE.Vector3())
            const k = TREE_HEIGHT / size.y

            // p' = k * p + t  (escala e apoia a base em y = 0, centrado em X/Z)
            norms[type] = new THREE.Matrix4()
                .makeTranslation(-center.x * k, -box.min.y * k, -center.z * k)
                .multiply(new THREE.Matrix4().makeScale(k, k, k))
        }

        const spotMatrix = new THREE.Matrix4()
        const quat = new THREE.Quaternion()
        const yAxis = new THREE.Vector3(0, 1, 0)
        const finalMatrix = new THREE.Matrix4()

        for (const [key, spots] of chunks) {
            const type = key.split('|')[0]
            const root = models[type].object

            root.traverse((child) => {
                if (!child.isMesh) return

                const instanced = new THREE.InstancedMesh(child.geometry, child.material, spots.length)
                instanced.castShadow = true
                instanced.receiveShadow = true

                spots.forEach((spot, i) => {
                    quat.setFromAxisAngle(yAxis, spot.rotationY)
                    spotMatrix.compose(
                        new THREE.Vector3(spot.x, this.groundY, spot.z),
                        quat,
                        new THREE.Vector3(spot.size, spot.size, spot.size)
                    )
                    // spot * normalização * transformação do mesh dentro do FBX
                    finalMatrix.copy(spotMatrix).multiply(norms[type]).multiply(child.matrixWorld)
                    instanced.setMatrixAt(i, finalMatrix)
                })

                instanced.instanceMatrix.needsUpdate = true
                instanced.computeBoundingSphere()   // necessário para o frustum culling funcionar
                this.trees.add(instanced)
            })
        }
    }
}