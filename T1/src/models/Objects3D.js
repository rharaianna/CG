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
const APPLE_TREE_PATH = new URL("../assets/trees/apple_tree.fbx", import.meta.url).href
const AUTUMN_TREE_PATH = new URL("../assets/trees/autumn_tree.fbx", import.meta.url).href
const CYPRESS_TREE_PATH = new URL("../assets/trees/cypress_tree.fbx", import.meta.url).href

// dolphin
const DOLPHIN_PATH = new URL("../assets/enemies/dolphin.obj", import.meta.url).href

export class Objects3D {
    constructor(scene) {
        this.scene = scene;
    }

    async loadObject(loader, path, material, scale, addToScene) {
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
            });

            obj.updateMatrixWorld(true);

            if (addToScene) {
                this.scene.add(obj);
            }

            return obj;

        } catch (error) {
            console.error(`Erro ao carregar ${path}:`, error);
            throw error;
        }
    }

    loadFBX(path, material, scale, addToScene) {
        return this.loadObject(new FBXLoader(), path, material, scale, addToScene)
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
        return this.loadFBX(SHIELD_PATH, materials.crossbow, 2, false)
    }


    // bullets
    loadArrow() {
        return this.loadOBJ(ARROW_PATH, materials.arrow, 1, false);
    }

    loadGreyStone() {
        return this.loadFBX(GREY_STONE_PATH, materials.ghost, 1, false)
    }

    loadBareBranch() {
        return this.loadFBX(BARE_BRANCH_PATH, materials.tree_bullet, 1, false)
    }


    // trees
    loadAppleTree() {
        return this.loadFBX(APPLE_TREE_PATH, materials.blue, 5, false)
    }
    loadAutumnTree() {
        return this.loadFBX(AUTUMN_TREE_PATH, null, 5, false)
    }

    loadDolphin(){
        return this.loadOBJ(DOLPHIN_PATH, null, 5, false)
    }
}