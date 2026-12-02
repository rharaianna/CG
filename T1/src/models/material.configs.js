import * as THREE from 'three';

const loader = new THREE.TextureLoader();
const grassTexture = loader.load(
    new URL('../../../assets/textures/grass.jpg', import.meta.url).href
);
grassTexture.wrapS = THREE.RepeatWrapping;
grassTexture.wrapT = THREE.RepeatWrapping;
grassTexture.colorSpace = THREE.SRGBColorSpace;
grassTexture.anisotropy = 8;

export function createGrassMaterial(width = 12, depth = 12, tileSize = 12) {
    const map = grassTexture.clone();
    map.wrapS = THREE.RepeatWrapping;
    map.wrapT = THREE.RepeatWrapping;
    map.repeat.set(width / tileSize, depth / tileSize);
    map.anisotropy = 8;

    return new THREE.MeshStandardMaterial({
        map,
        color: 0xc8c9b8,
        roughness: 1,
    });
}

function loadTiledTexture(path, repeatX = 2, repeatY = 2, isColor = false) {
    const textureUrl = new URL(path, import.meta.url).href;
    const texture = loader.load(textureUrl);
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(repeatX, repeatY);
    texture.anisotropy = 8;
    texture.generateMipmaps = true;

    if (isColor) {
        texture.colorSpace = THREE.SRGBColorSpace;
    }

    return texture;
}


export function createStoneMaterial(repeatX, repeatY) {
    const map = sandstoneColor.clone();
    const roughnessMap = sandstoneRoughness.clone();
    const bumpMap = sandstoneHeight.clone();

    for (const texture of [map, roughnessMap, bumpMap]) {
        texture.wrapS = THREE.RepeatWrapping;
        texture.wrapT = THREE.RepeatWrapping;
        texture.repeat.set(repeatX, repeatY);
        texture.anisotropy = 8;
        texture.generateMipmaps = true;
    }

    return new THREE.MeshStandardMaterial({
        map,
        roughnessMap,
        bumpMap,
        color:new THREE.Color('rgb(255, 255, 255)'),
        bumpScale: 3,
        roughness: 0.85,
    });
}

export function createRoofMaterial(repeatX, repeatY) {
    const map = sandstoneColor.clone();
    const roughnessMap = sandstoneRoughness.clone();
    const bumpMap = sandstoneHeight.clone();

    for (const texture of [map, roughnessMap, bumpMap]) {
        texture.wrapS = THREE.RepeatWrapping;
        texture.wrapT = THREE.RepeatWrapping;
        texture.repeat.set(repeatX, repeatY);
        texture.anisotropy = 8;
        texture.generateMipmaps = true;
    }

    return new THREE.MeshStandardMaterial({
        map,
        roughnessMap,
        bumpMap,
        color:new THREE.Color('rgb(255, 255, 255)'),
        bumpScale: 3,
        roughness: 0.85,
    });
}

const sandstoneColor = loadTiledTexture(
    '../../assets/texture/bricks_0019_color_1k.jpg',
    1, 1,
    true
);

const sandstoneRoughness = loadTiledTexture(
    '../../assets/texture/bricks_0019_roughness_1k.jpg',
    1, 1
);

const sandstoneHeight = loadTiledTexture(
    '../../assets/texture/bricks_0019_height_1k.png',
    1, 1
);

export const materials = {
    grass: createGrassMaterial(),

    castleWall: createStoneMaterial(1, 1),
    castleTower: createStoneMaterial(1, 1),
    castleMerlons: createStoneMaterial(1, 1),



    bricks: new THREE.MeshStandardMaterial({
        map: sandstoneColor,
        roughnessMap: sandstoneRoughness,
        bumpMap: sandstoneHeight,
        color: new THREE.Color().setRGB(1.35, 1.25, 1.12),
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
