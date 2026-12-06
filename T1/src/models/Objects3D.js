import * as THREE from "three";

import { FBXLoader } from "../../../build/jsm/loaders/FBXLoader.js"
import { OBJLoader } from "../../../build/jsm/loaders/OBJLoader.js"
import { materials } from "./material.configs.js"

// enemies
const SHY_GHOST_PATH = new URL("../assets/enemies/shy_ghost.fbx", import.meta.url).href
const EVIL_TREE_PATH = new URL("../assets/enemies/evil_tree.fbx", import.meta.url).href

// equipments
const CROSSBOW_PATH = new URL("../assets/equipments/crossbow.obj", import.meta.url).href
const SHIELD_PATH = new URL("../assets/equipments/shield.fbx", import.meta.url).href

// bullets
const ARROW_PATH = new URL("../assets/bullets/arrow.obj", import.meta.url).href
const GREY_STONE_PATH = new URL("../assets/bullets/grey_stone.fbx", import.meta.url).href
const BARE_BRANCH_PATH = new URL("../assets/bullets/bare_branch.fbx", import.meta.url).href

// trees
const APPLE_TREE_PATH = new URL("../assets/trees/pine_tree.fbx", import.meta.url).href
const AUTUMN_TREE_PATH = new URL("../assets/trees/tree1.fbx", import.meta.url).href
const CYPRESS_TREE_PATH = new URL("../assets/trees/cypress_tree.fbx", import.meta.url).href

const DOLPHIN_PATH = new URL("../assets/enemies/dolphin.obj", import.meta.url).href


function deixarFosco(obj) {
    const converter = (antigo) => new THREE.MeshLambertMaterial({
        name: antigo.name,
        map: antigo.map,                              // textura que o FBXLoader já carregou
        color: antigo.map ? 0xffffff : antigo.color,
        alphaMap: antigo.alphaMap,
        vertexColors: antigo.vertexColors,
        alphaTest: 0.5,                               // recorte das folhas
        side: THREE.DoubleSide
    })

    obj.traverse((child) => {
        if (!child.isMesh) return

        child.material = Array.isArray(child.material)
            ? child.material.map(converter)
            : converter(child.material)
    })
}

export class Objects3D {
    constructor(scene) {
        this.scene = scene;
    }

    async loadObject(loader, path, material, scale, addToScene, ajuste) {
        try {
            const obj = await loader.loadAsync(path);

            obj.scale.set(scale, scale, scale);

            obj.traverse((child) => {
                if (child.isMesh) {
                    child.castShadow = true;

                    if (material != null) {
                        child.material = material;
                    }
                }
            })

            if (ajuste) ajuste(obj)   // <- novo

            obj.updateMatrixWorld(true)
            if (addToScene) this.scene.add(obj)

            return obj;

        } catch (error) {
            console.error(`Erro ao carregar ${path}:`, error);
            throw error;
        }
    }

    loadFBX(path, material, scale, addToScene, ajuste) {
        return this.loadObject(new FBXLoader(), path, material, scale, addToScene, ajuste)
    }

    loadOBJ(path, material, scale, addToScene) {
        return this.loadObject(new OBJLoader(), path, material, scale, addToScene)
    }

    // enemies
    loadGhost() {
        return this.loadFBX(SHY_GHOST_PATH, materials.ghost, 0.5, false);
    }

    loadTree() {
        return this.loadFBX(EVIL_TREE_PATH, materials.tree, 5, false);
    }


    // equipments
    loadCrossbow() {
        return this.loadOBJ(CROSSBOW_PATH, materials.crossbow, 2, false);
    }

    loadShield() {
        return this.loadFBX(SHIELD_PATH, materials.rotten_wood, 3, false)
    }


    // bullets
    loadArrow() {
        return this.loadOBJ(ARROW_PATH, materials.arrow, 1, false);
    }

    loadGreyStone() {
        return this.loadFBX(GREY_STONE_PATH, null, 1, false, deixarFosco)
    }

    loadBareBranch() {
        return this.loadFBX(BARE_BRANCH_PATH, null, 1, false, deixarFosco)
    }

    // trees
    loadAppleTree() {
        return this.loadFBX(APPLE_TREE_PATH, null, 5, false, deixarFosco)
    }
    loadAutumnTree() {
        return this.loadFBX(AUTUMN_TREE_PATH, null, 5, false, deixarFosco)
    }

    loadDolphin() {
        return this.loadOBJ(DOLPHIN_PATH, null, 5, false)
    }
}