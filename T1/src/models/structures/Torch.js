import * as THREE from "three";
import { Model } from "../Model.js";
import { materials } from "../material.configs.js";


export class Torch extends Model {
    constructor(x, y, z, material) {
        super(x, y, z, material);

        let torch_top_radius = 1
        let torch_bottom_radius = .5
        let torch_height = 6

        let haste_radius = 0.2
        let haste_height = torch_height / 2

        const haste_geometry = new THREE.CylinderGeometry(haste_radius, haste_radius, haste_height, 32)
        const torch_geometry = new THREE.CylinderGeometry(torch_top_radius, torch_bottom_radius, torch_height, 32)

        const haste1 = new THREE.Mesh(haste_geometry, materials.rotten_wood)
        const haste2 = new THREE.Mesh(haste_geometry, materials.rotten_wood)
        const torch = new THREE.Mesh(torch_geometry, materials.rotten_wood)


        let torch_inclination = -Math.PI / 8
        let haste_rotation = -(Math.PI / 2 + torch_inclination)
        let haste_transY = -haste_height / (haste_height - 0.5)

        torch.add(haste1)
        torch.add(haste2)

        torch.translateY(torch_height / 2 + 2)
        torch.rotateZ(torch_inclination)

        haste1.rotateZ(haste_rotation)
        haste1.translateX(torch_height / 12)
        haste1.translateY(haste_transY)

        haste2.rotateZ(haste_rotation)
        haste2.translateX(-torch_height / 6)
        haste2.translateY(haste_transY)

        this.object.add(torch);
    }
}