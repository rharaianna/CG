import * as THREE from 'three';
import { Water } from '../assets/shaders/Water.js';
import { textureLoadingManager } from './material.configs.js';

export class WaterSurface {
    constructor(scene) {
        const normals = new THREE.TextureLoader(textureLoadingManager).load(
            new URL('../assets/shaders/waternormals.jpg', import.meta.url).href
        );
        //isso do new url ta mt estranho mas sem isso tmb nn funcionou

        normals.wrapS = THREE.RepeatWrapping;
        normals.wrapT = THREE.RepeatWrapping;

        this.mesh = new Water(
            new THREE.PlaneGeometry(4*70, (4*92)),
            {
                textureWidth: 512,
                textureHeight: 512,
                waterNormals: normals,
                waterColor: 0x223022,
                sunColor: 0x223022,
                distortionScale: 3,
                alpha: 0.9,
            }
        );

        this.mesh.rotation.x = -Math.PI / 2;
        this.mesh.position.set(0, 0.5, 0);
        scene.add(this.mesh);
    }

    update(deltaTime) {
        this.mesh.material.uniforms.time.value += deltaTime;
    }
}
