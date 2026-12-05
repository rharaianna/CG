import * as THREE from "three"
import { Model } from "../Model.js";
import { materials } from "../material.configs.js";

export class Area extends Model {
    constructor(x, y, z, material, width, height, depth) {
        super(x, y, z, material);

        const area_geometry = this.createShape((4 * width) / 2, 
                                               (4 * depth) / 2, 
                                               (3 * width) / 2, 
                                               (3 * depth) / 2, 
                                               height/2)
        const area = new THREE.Mesh(area_geometry, this.material);

        const road_geometry = this.createShape((3.3 * width) / 2, (3.3 * depth) / 2, (3.2 * width) / 2, (3.2 * depth) / 2, (height/2)+0.04)
        const road = new THREE.Mesh(road_geometry, materials.castleSoilTrail)

        area.add(road)

        this.object.add(area);
    }

    createShape(e_x_coordinate, e_z_coordinate, i_x_coordinate, i_z_coordinate, height) {

        const shape = new THREE.Shape();
        shape.moveTo(-e_x_coordinate, -e_z_coordinate);
        shape.lineTo(e_x_coordinate, -e_z_coordinate);
        shape.lineTo(e_x_coordinate, e_z_coordinate);
        shape.lineTo(-e_x_coordinate, e_z_coordinate);
        shape.lineTo(-e_x_coordinate, -e_z_coordinate);

        const hole = new THREE.Path();
        hole.moveTo(-i_x_coordinate, -i_z_coordinate);
        hole.lineTo(i_x_coordinate, -i_z_coordinate);
        hole.lineTo(i_x_coordinate, i_z_coordinate);
        hole.lineTo(-i_x_coordinate, i_z_coordinate);
        hole.lineTo(-i_x_coordinate, -i_z_coordinate);

        shape.holes.push(hole);

        const geometry = new THREE.ExtrudeGeometry(shape, {
            depth: height,
            bevelEnabled: false
        });

        return geometry
    }
}
