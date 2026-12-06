import * as THREE from "three";
import { Model } from "./Model.js";
import { materials, createBoxFaceMaterials, createGrassMaterial } from "./material.configs.js";
import { createArchGeometry } from "../utils/ArchGeometry.js";
import { getRoadInnerZ } from "./structures/area.config.js";

const REFERENCE_DEPTH = 40

const RATIOS = {
    
    ENTRANCE_DEPTH: 1 / 4,
    CORRIDOR_DEPTH: 1,
    PLATFORM_RADIUS: 1 / 3,
    GAP_DEPTH: 1 / 6,
    ARCH_WIDTH: 1 / 5,
    ARCH_HEIGHT: 7 / REFERENCE_DEPTH,
    ARCH_Z: 14 / REFERENCE_DEPTH,

    WALKWAY_WIDTH: 1 / 3,

    WALKWAY_HEIGHT: 1 / 3,
}

const WALKWAY_LIFT = 0.05
const SURFACE_OFFSET = 0.0002
const ARCH_INSET = 0.02

export class Bridge extends Model {
    constructor(x, y, z, material, width, height, depth, frontTowerZ, castleDepth) {
        super(x, y, z, material)

        this.x = x;
        this.y = y;
        this.z = z;
        this.material = material;
        this.width = width;
        this.height = height;
        this.depth = depth;

        this.dimensions = this.computeDimensions(frontTowerZ, castleDepth)

        this.createEntrance()
        this.createCorridor()
        this.createPlatform()
        this.createWalkway()
    }

    computeDimensions(frontTowerZ, castleDepth) {
        const entranceDepth = this.depth * RATIOS.ENTRANCE_DEPTH
        const corridorDepth = this.depth * RATIOS.CORRIDOR_DEPTH
        const gapDepth = this.depth * RATIOS.GAP_DEPTH
        const walkwayStartZ = frontTowerZ
        const walkwayEndZ = getRoadInnerZ(castleDepth)

        return {
            entranceDepth,
            corridorDepth,
            entranceZ: -(corridorDepth / 2 + gapDepth + entranceDepth / 2),

            platformRadius: this.depth * RATIOS.PLATFORM_RADIUS,
            platformZ: this.depth,

            walkwayWidth: this.width * RATIOS.WALKWAY_WIDTH,
            walkwayHeight: this.height * RATIOS.WALKWAY_HEIGHT,
            walkwayLength: walkwayEndZ - walkwayStartZ,

            walkwayStartZ: walkwayStartZ - this.z,
            walkwayEndZ: walkwayEndZ - this.z,

            archWidth: this.depth * RATIOS.ARCH_WIDTH,
            archHeight: this.depth * RATIOS.ARCH_HEIGHT,
            archDepth: this.width * RATIOS.WALKWAY_WIDTH - ARCH_INSET,
            archZ: this.depth * RATIOS.ARCH_Z,
        }
    }

    createEntrance() { 
        const { entranceDepth, entranceZ } = this.dimensions

        const geometry = new THREE.BoxGeometry(this.width, this.height, entranceDepth)
        const faceMaterials = createBoxFaceMaterials(materials.grass, this.width, this.height, entranceDepth, 4)
        const entrance = new THREE.Mesh(geometry, faceMaterials)
        entrance.position.z = entranceZ

        this.add(entrance)
    }

    createCorridor() {
        const { corridorDepth } = this.dimensions

        const geometry = new THREE.BoxGeometry(this.width, this.height, corridorDepth)
        const faceMaterials = createBoxFaceMaterials(materials.grass, this.width, this.height, corridorDepth, 4)
        const corridor = new THREE.Mesh(geometry, faceMaterials)
        corridor.add(this.createArch())

        this.add(corridor)
    }

    createArch() {
        const { archWidth, archHeight, archDepth, archZ } = this.dimensions

        const geometry = createArchGeometry(archWidth, archHeight, archDepth)
        const arch = new THREE.Mesh(geometry, materials.bricks)
        arch.rotation.y = Math.PI / 2
        arch.position.set(archDepth, this.height / 2 + archHeight / 2, archZ)

        return arch
    }

    createPlatform() {
        const { platformRadius, platformZ } = this.dimensions

        const geometry = new THREE.CylinderGeometry(platformRadius, platformRadius, this.height, 6)
        const platformMaterial = createGrassMaterial(platformRadius * 2, platformRadius * 2)
        const platform = new THREE.Mesh(geometry, platformMaterial)
        platform.position.z = platformZ
        platform.rotation.y = Math.PI / 2

        this.add(platform)
    }

    createWalkway() {
        const { walkwayWidth, walkwayHeight, walkwayLength, walkwayStartZ, walkwayEndZ } = this.dimensions

        const geometry = new THREE.BoxGeometry(walkwayWidth, walkwayHeight, walkwayLength)
        const walkway = new THREE.Mesh(geometry, materials.castleSoilPath)

        walkway.position.set(
            0,
            walkwayHeight + WALKWAY_LIFT,
            (walkwayStartZ + walkwayEndZ) / 2
        )
        walkway.add(this.createWalkwayEntry())

        this.add(walkway)
    }

    createWalkwayEntry() {
        const { entranceDepth, walkwayWidth, walkwayHeight, walkwayLength } = this.dimensions

        const shape = new THREE.Shape()
        shape.moveTo(-this.width / 2, entranceDepth / 2)
        shape.lineTo(this.width / 2, entranceDepth / 2)
        shape.lineTo(walkwayWidth / 2, -entranceDepth / 2)
        shape.lineTo(-walkwayWidth / 2, -entranceDepth / 2)
        shape.closePath()

        const geometry = new THREE.ExtrudeGeometry(shape, { depth: walkwayHeight, bevelEnabled: false })
        const entry = new THREE.Mesh(geometry, materials.castleSoil)
        entry.rotation.x = -Math.PI / 2
        entry.position.set(0, -walkwayHeight / 2 + SURFACE_OFFSET, -walkwayLength / 2)

        return entry
    }
}
