import * as THREE from "three";
import { Model } from "../Model.js";
import { materials } from "../material.configs.js";


export class Torch extends Model {
    constructor(x, y, z, material) {
        super(x, y, z, material);

        let radius = 3
        let comp = 5

        const haste_geometry = new THREE.CylinderGeometry(radius, radius, comp, 32)
        const torch_geometry = new THREE.CylinderGeometry(1, 2, 1, 32)

        const haste1 = new THREE.Mesh(haste_geometry, materials.rotten_wood)
        const haste2 = new THREE.Mesh(haste_geometry, materials.rotten_wood)
        const torch = new THREE.Mesh(torch_geometry, materials.rotten_wood)

        //torch.add(haste1)
        //torch.add(haste2)

        //this.add(torch)

    }
}