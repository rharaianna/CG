import * as THREE from "three"
import { Model } from "../Model.js";

export class Area extends Model {
    constructor(x, y, z, material, width, height, depth) {
        super(x, y, z, material);

        const e_x_coordinate = (4 * width) / 2;
        const e_z_coordinate = (4 * depth) / 2;

        const i_x_coordinate = (3 * width) / 2;
        const i_z_coordinate = (3 * depth) / 2;

        // Forma externa
        const shape = new THREE.Shape();

        shape.moveTo(-e_x_coordinate, -e_z_coordinate);
        shape.lineTo(e_x_coordinate, -e_z_coordinate);
        shape.lineTo(e_x_coordinate, e_z_coordinate);
        shape.lineTo(-e_x_coordinate, e_z_coordinate);
        shape.lineTo(-e_x_coordinate, -e_z_coordinate);

        // Furo interno
        const hole = new THREE.Path();

        hole.moveTo(-i_x_coordinate, -i_z_coordinate);
        hole.lineTo(i_x_coordinate, -i_z_coordinate);
        hole.lineTo(i_x_coordinate, i_z_coordinate);
        hole.lineTo(-i_x_coordinate, i_z_coordinate);
        hole.lineTo(-i_x_coordinate, -i_z_coordinate);

        shape.holes.push(hole);

        // Geometria
        const geometry = new THREE.ExtrudeGeometry(shape, {
            depth: height,
            bevelEnabled: false
        });

        const mesh = new THREE.Mesh(geometry, this.material);

        this.object.add(mesh);
    }
}