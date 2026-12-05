import * as THREE from 'three';

// Manager: acompanha quantos arquivos estão carregando e quantos já terminaram
export const textureLoadingManager = new THREE.LoadingManager();

// Loader: é quem realmente carrega as imagens de textura.
// Ao passar o manager, ele avisa o manager sobre cada arquivo que carrega.
const loader = new THREE.TextureLoader(textureLoadingManager);

// Promise: fica "pendente" até todas as texturas terminarem de carregar
export const texturesReady = new Promise((resolve) => {

    // Quando o manager terminar de carregar TUDO, chama o resolve,
    // e isso libera quem estiver esperando com "await texturesReady"
    textureLoadingManager.onLoad = resolve;

});


const grassTexture = loader.load(
    new URL('../assets/textures/grass.jpg', import.meta.url).href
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

    const texture = loader.load(
        textureUrl,
        () => {
            console.log('Textura carregada:', path);
        },
        undefined,
        (error) => {
            console.error('Erro ao carregar textura:', path, error);
        }
    );

    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(repeatX, repeatY);
    texture.anisotropy = 8;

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
    const map = roofColor.clone();
    const roughnessMap = roofRoughness.clone();
    const bumpMap = roofHeight.clone();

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
        color:new THREE.Color('rgb(255, 243, 250)'),
        bumpScale: 3,
        roughness: 0.85,
    });
}


export function createRoofMaterial2(repeatX, repeatY) {
    const map = roofColor.clone();
    const roughnessMap = roofRoughness.clone();
    const bumpMap = roofHeight.clone();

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
        color:new THREE.Color('rgb(235, 244, 255)'),
        bumpScale: 3,
        roughness: 0.85,
    });
}

export function createSoilMaterial(repeatX, repeatY) {
    const map = soilColor.clone();
    const roughnessMap = soilRoughness.clone();
    const bumpMap = soilHeight.clone();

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
        color:new THREE.Color('rgb(235, 244, 255)'),
        bumpScale: 3,
        roughness: 0.85,
    });
}

export function createSoilPathMaterial(repeatX, repeatY) {
    const map = soilColor.clone();
    const roughnessMap = soilRoughness.clone();
    const bumpMap = soilHeight.clone();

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
        color:new THREE.Color('rgb(235, 244, 255)'),
        bumpScale: 3,
        roughness: 0.85,
    });
}

const sandstoneColor = loadTiledTexture(
    '../assets/textures/bricks_0019_color_1k.jpg',
    1, 1,
    true
);

const sandstoneRoughness = loadTiledTexture(
    '../assets/textures/bricks_0019_roughness_1k.jpg',
    1, 1
);

const sandstoneHeight = loadTiledTexture(
    '../assets/textures/bricks_0019_height_1k.png',
    1, 1
);

const roofColor = loadTiledTexture(
    '../assets/textures/Poliigon_WoodRoofShingle_7834_BaseColor.jpg',
    1, 1,
    true // cor sRGB
);

const roofRoughness = loadTiledTexture(
    '../assets/textures/Poliigon_WoodRoofShingle_7834_Roughness.jpg',
    1, 1
);

const roofHeight = loadTiledTexture(
    '../assets/textures/Poliigon_WoodRoofShingle_7834_Displacement.jpg',
    1, 1
);

const soilColor = loadTiledTexture(
    '../assets/textures/GroundDirtWeedsPatchy004_COL_1K.jpg',
    1, 1,
    true // cor sRGB
);

const soilRoughness = loadTiledTexture(
    '../assets/textures/GroundDirtWeedsPatchy004_AO_1K.jpg',
    1, 1
);

const soilHeight = loadTiledTexture(
    '../assets/textures/GroundDirtWeedsPatchy004_DISP_1K.jpg',
    1, 1
);


export const materials = {
    grass: createGrassMaterial(),
    castleRoof: createRoofMaterial(2, 2),
    castleRoof2: createRoofMaterial2(2, 2),
    castleWall: createStoneMaterial(1, 1),
    castleTower: createStoneMaterial(1, 1),
    castleMerlons: createStoneMaterial(1, 1),
    castleSoilPath: createSoilPathMaterial(1, 12),
    castleSoil: createSoilMaterial(1, 1),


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
