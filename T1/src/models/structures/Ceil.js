import * as THREE from "three";
import { Model } from "../Model.js";
import { createBoxFaceMaterials } from "../material.configs.js";

export class Ceil extends Model {
    constructor(x, y, z, material, width, height, depth) {
        super(x, y, z, material);

        const geometry = new THREE.BoxGeometry(width, height, depth);
        const faceMaterials = createBoxFaceMaterials(material, width, height, depth);
        const mesh = new THREE.Mesh(geometry, faceMaterials);

        this.object.add(mesh);
    }
}