import * as THREE from 'three';
import { Castle } from '../models/castle/Castle.js';
import { createGroundPlaneXZ } from '../../../libs/util/util.js';
import { House } from '../models/buildings/House.js';
import { createGrassMaterial, materials } from '../models/material.configs.js';
import { Floor } from '../models/structures/Floor.js';
import { config as houseConfig } from '../models/buildings/house.config.js';
import { Area } from '../models/structures/Area.js';
import { Forest } from '../models/structures/Forest.js';
import { WaterSurface } from '../models/WaterSurface.js';
import { Torch } from '../models/structures/Torch.js';

export class World {
    constructor(scene) {

        this.collisionEnabledGroup = new THREE.Group();
        this.collisionDisabledGroup = new THREE.Group();

        this.water = new WaterSurface(scene);
        // Show axes (parameter is size of each axis)
        let axesHelper = new THREE.AxesHelper(100);
        //scene.add(axesHelper);
        
        // create the ground plane
        let plane = createGroundPlaneXZ(900, 900)
        this.collisionEnabledGroup.add(plane);
        
        // tamanhos aproximados do castelo
        this.CASTLE_WIDTH = 70
        this.CASTLE_DEPTH = 92
        this.SCALE = 1
 
        this.FLOOR_HEIGHT = 1  * this.SCALE;
        this.FLOOR_WIDTH  = this.CASTLE_WIDTH * 1.1;
        this.FLOOR_DEPTH  = this.CASTLE_DEPTH * 1.1;

        this.AREA_HEIGHT = this.FLOOR_HEIGHT
        this.AREA_WIDTH = this.FLOOR_WIDTH
        this.AREA_DEPTH  = this.FLOOR_DEPTH

        // para os objetos posicionados acima dele
        this.FLOOR_Y = this.FLOOR_HEIGHT

        const grassMaterial = createGrassMaterial(this.FLOOR_WIDTH, this.FLOOR_DEPTH);
        this.floor = new Floor(0, this.FLOOR_HEIGHT/2 + 0.01, 0, grassMaterial, this.FLOOR_WIDTH, this.FLOOR_HEIGHT, this.FLOOR_DEPTH);
        this.castle = new Castle(scene, 0, this.FLOOR_Y, 0, null, this.CASTLE_WIDTH, this.CASTLE_DEPTH, this.SCALE)

        this.area = new Area(0, this.AREA_HEIGHT/2 + 0.01, 0, materials.grass, this.AREA_WIDTH, this.AREA_HEIGHT, this.AREA_DEPTH)
        this.area.object.rotateX(-Math.PI / 2);
        this.forest = new Forest(this.FLOOR_Y + 0.01, this.AREA_WIDTH, this.AREA_DEPTH)
        this.fireTimer = new THREE.Timer();
        
        this.house1 = new House(
            scene, 
            -20, 
            this.FLOOR_Y, 
            -20, 
            houseConfig.MAIN_HOUSE
        )
        
        this.house2 = new House(
            scene, 
            20, 
            this.FLOOR_Y, 
            20,
            houseConfig.SECOND_HOUSE
        )
        
        // grupo de colisão
        this.collisionEnabledGroup.add(this.castle.object)
        this.collisionEnabledGroup.add(this.house1.object)
        this.collisionEnabledGroup.add(this.house2.object)
        this.collisionEnabledGroup.add(this.floor.object)
        this.collisionEnabledGroup.add(this.area.object)
        this.collisionEnabledGroup.add(this.forest.colliders)
        this.collisionDisabledGroup.add(this.forest.trees)

        // grupo que so tem a vista mas não tem colisão
        this.collisionDisabledGroup.add(this.castle.collisionDisabledGroup)

        scene.add(this.collisionEnabledGroup)
        scene.add(this.collisionDisabledGroup)    
    }

    update(deltaTime, playerPosition, isPlayerMoving, handleEvent) {
        this.castle.update(deltaTime, playerPosition, isPlayerMoving, handleEvent)
        this.water.update(deltaTime);
        Torch.instances.forEach(torch => torch.update(this.fireTimer));
    }

    getInicialPosition() {
        return new THREE.Vector3(0, this.FLOOR_Y, 0)
    }

    restart() {
        this.castle.restart()
    }
}
