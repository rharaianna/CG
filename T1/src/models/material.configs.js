import * as THREE from 'three';

const loader = new THREE.TextureLoader();

function loadTiledTexture(path, repeatX = 2, repeatY = 2, isColor = false) {
    const texture = loader.load(path);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(repeatX, repeatY);

    if (isColor) {
        texture.colorSpace = THREE.SRGBColorSpace;
    }

    return texture;
}


function createStoneMaterial(repeatX, repeatY) {
    const map = sandstoneColor.clone();
    const roughnessMap = sandstoneRoughness.clone();
    const bumpMap = sandstoneHeight.clone();

    for (const texture of [map, roughnessMap, bumpMap]) {
        texture.wrapS = THREE.RepeatWrapping;
        texture.wrapT = THREE.RepeatWrapping;
        texture.repeat.set(repeatX, repeatY);
    }

    return new THREE.MeshStandardMaterial({
        map,
        roughnessMap,
        bumpMap,
        bumpScale: 0.04,
        roughness: 1,
    });
}

const sandstoneColor = loadTiledTexture(
    './assets/texture/large_sandstone_blocks_01_diff_1k.jpg',
    3, 2,
    true
);

const sandstoneRoughness = loadTiledTexture(
    './assets/texture/large_sandstone_blocks_01_rough_1k.jpg',
    3, 2
);

const sandstoneHeight = loadTiledTexture(
    './assets/texture/large_sandstone_blocks_01_disp_1k.png',
    3, 2
);

export const materials = {
    grass: new THREE.MeshLambertMaterial({
        color: "#4b6c41",

    }),

    castleWall: createStoneMaterial(8, 6),
    castleTower: createStoneMaterial(10, 10),
    castleMerlons: createStoneMaterial(1, 1),



    bricks: new THREE.MeshStandardMaterial({
        map: sandstoneColor,
        roughnessMap: sandstoneRoughness,
        bumpMap: sandstoneHeight,
        bumpScale: 0.04,
        roughness: 1,
    }),
    rotten_wood: new THREE.MeshLambertMaterial({
        color: "#312921",

    }),
    ghost: new THREE.MeshLambertMaterial({
        color: "#dde6ff",
        transparent: !true,
        opacity: 0.75,
        emissive: "#8899cc",
        emissiveIntensity: 0.4,
        roughness: 0.5,
    }),
    tree: new THREE.MeshLambertMaterial({
        color: "#EB5E28"
    }),
    orange: new THREE.MeshLambertMaterial({
        color: "#EB5E28"
    }),
    light_wood: new THREE.MeshLambertMaterial({
        color: "#a29283"
    }),
    blue: new THREE.MeshLambertMaterial({
        color: "#0c5566"
    }),
    moss_brick: new THREE.MeshLambertMaterial({
        color: "#545e57"
    }),
    roof_brick: new THREE.MeshLambertMaterial({
        color: "rgb(168, 76, 64)"
    }),
    crossbow: new THREE.MeshStandardMaterial({
        color: "#878787",
        metalness: 1.0,
        roughness: 0.35
    }),
    arrow: new THREE.MeshLambertMaterial({
        //color: '#D70413',
        color: '#662912'
    })
}
