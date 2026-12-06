import * as THREE from 'three';
import { EXRLoader } from 'three/addons/loaders/EXRLoader.js';

export const textureLoadingManager = new THREE.LoadingManager();
const loader = new THREE.TextureLoader(textureLoadingManager);
const exrLoader = new EXRLoader(textureLoadingManager);

export const texturesReady = new Promise((resolve) => {
    textureLoadingManager.onLoad = resolve;
});

// ==========================================
// Funções auxiliares simples
// ==========================================

function loadTexture(path, isColor = false) {
    const textureUrl = new URL(path, import.meta.url).href;
    const texture = loader.load(textureUrl);

    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.anisotropy = 8;

    if (isColor) {
        texture.colorSpace = THREE.SRGBColorSpace;
    }

    return texture;
}


function createTexturedMaterial({
    colorTex,
    roughTex,
    normalTex = null,
    bumpTex = null,
    repeatX = 1,
    repeatY = 1,
    tintColor = '#ffffff',
    bumpScale = 3,
    normalScale = 1.5,
    roughness = 0.85,
}) {
    const map = colorTex.clone();
    map.repeat.set(repeatX, repeatY);

    const params = {
        map,
        color: tintColor,
        roughness,
    };

    if (roughTex) {
        const roughnessMap = roughTex.clone();
        roughnessMap.repeat.set(repeatX, repeatY);
        params.roughnessMap = roughnessMap;
    }

    if (normalTex) {
        const normalMap = normalTex.clone();
        normalMap.repeat.set(repeatX, repeatY);
        params.normalMap = normalMap;
        params.normalScale = new THREE.Vector2(normalScale, normalScale);
    } else if (bumpTex) {
        const bumpMap = bumpTex.clone();
        bumpMap.repeat.set(repeatX, repeatY);
        params.bumpMap = bumpMap;
        params.bumpScale = bumpScale;
    }

    return new THREE.MeshStandardMaterial(params);
}

// ==========================================
// Carregamento das imagens
// ==========================================

const grassColor = loadTexture('../assets/textures/sparse_grass_diff_1k.png', true);
const grassRough = loadTexture('../assets/textures/sparse_grass_rough_1k.png');
const grassNormal = loadTexture('../assets/textures/sparse_grass_nor_gl_1k.png');

const sandstoneColor = loadTexture('../assets/textures/large_sandstone_blocks_01_diff_1k.jpg', true);
const sandstoneRough = loadTexture('../assets/textures/large_sandstone_blocks_01_rough_1k.jpg');
const sandstoneNormal = loadTexture('../assets/textures/large_sandstone_blocks_01_nor_gl_1k.png');

const roofColor = loadTexture('../assets/textures/Poliigon_WoodRoofShingle_7834_BaseColor.jpg', true);
const roofRough = loadTexture('../assets/textures/Poliigon_WoodRoofShingle_7834_Roughness.jpg');
const roofNormal = loadTexture('../assets/textures/Poliigon_WoodRoofShingle_7834_Normal.png');

const soilColor = loadTexture('../assets/textures/GroundDirtWeedsPatchy004_COL_1K.jpg', true);
const soilNormal = loadTexture('../assets/textures/GroundDirtWeedsPatchy004_NRM_1K.jpg');

const woodColor = loadTexture('../assets/textures/weathered_plank_siding_diff_1k.png', true);
const woodRough = loadTexture('../assets/textures/weathered_plank_siding_rough_1k.png');
const woodNormal = loadTexture('../assets/textures/weathered_plank_siding_nor_gl_1k.png');

const logColor = loadTexture('../assets/textures/dark_rock_diff_1k.png', true)
const logRough = loadTexture('../assets/textures/dark_rock_rough_1k.png')
const logNormal = loadTexture('../assets/textures/dark_rock_nor_gl_1k.png')

const rustYellowColor = loadTexture('../assets/textures/yellow_rust_diff.png', true)
const rustYellowRough = loadTexture('../assets/textures/yellow_rust_rough.png')
const rustYellowNormal = loadTexture('../assets/textures/yellow_rust_nor.png')

const redFabricColor = loadTexture('../assets/textures/red_fabric_diff.png', true)
const redFabricRough = loadTexture('../assets/textures/red_fabric_rough.png')
const redFabricNormal = loadTexture('../assets/textures/red_fabric_nor.png')

const greenMossColor = loadTexture('../assets/textures/green_moss_diff.png', true)
const greenMossRough = loadTexture('../assets/textures/green_moss_rough.png')
const greenMossNormal = loadTexture('../assets/textures/green_moss_nor.png')

const blueMetalColor = loadTexture('../assets/textures/blue_metal_diff.png', true)
const blueMetalRough = loadTexture('../assets/textures/blue_metal_rough.png')
const blueMetalNormal = loadTexture('../assets/textures/blue_metal_nor.png')


// ==========================================
// Funções específicas para exportar
// ==========================================

export function createGrassMaterial(width = 12, depth = 12, tileSize = 4, normalScale = 3.5, roughness = 0.65) {
    return createTexturedMaterial({
        colorTex: grassColor,
        roughTex: grassRough,
        normalTex: grassNormal,
        repeatX: width / tileSize,
        repeatY: depth / tileSize,
        tintColor: '#82ff5f',
        normalScale,
        roughness,
    });
}

export function createStoneMaterial(repeatX, repeatY, normalScale = 1.5) {
    return createTexturedMaterial({
        colorTex: sandstoneColor,
        roughTex: sandstoneRough,
        normalTex: sandstoneNormal,
        repeatX,
        repeatY,
        tintColor: 'rgb(255, 255, 255)',
        normalScale,
    });
}

export function createRoofMaterial(repeatX, repeatY, normalScale = 1.5) {
    return createTexturedMaterial({
        colorTex: roofColor,
        roughTex: roofRough,
        normalTex: roofNormal,
        repeatX,
        repeatY,
        tintColor: 'rgb(255, 243, 250)',
        normalScale,
    });
}

export function createRoofMaterial2(repeatX, repeatY, normalScale = 1.5) {
    return createTexturedMaterial({
        colorTex: roofColor,
        roughTex: roofRough,
        normalTex: roofNormal,
        repeatX,
        repeatY,
        tintColor: 'rgb(235, 244, 255)',
        normalScale,
    });
}

export function createSoilPathMaterial(repeatX, repeatY, normalScale = 3.5, roughness = 0.6) {
    return createTexturedMaterial({
        colorTex: soilColor,
        roughTex: null,
        normalTex: soilNormal,
        repeatX,
        repeatY,
        tintColor: 'rgb(235, 244, 255)',
        normalScale,
        roughness,
    });
}

export function createWoodMaterial(repeatX, repeatY, normalScale = 1.5) {
    return createTexturedMaterial({
        colorTex: woodColor,
        roughTex: woodRough,
        normalTex: woodNormal,
        repeatX,
        repeatY,
        normalScale,
    });
}


export function createBlackRockMaterial(repeatX, repeatY, normalScale = 1.5) {
    return createTexturedMaterial({
        colorTex: logColor,
        roughTex: logRough,
        normalTex: logNormal,
        repeatX,
        repeatY,
        normalScale,
    });
}

export function createRedMaterial(repeatX, repeatY, normalScale = 1.5) {
    return createTexturedMaterial({
        colorTex: redFabricColor,
        roughTex: redFabricRough,
        normalTex: redFabricNormal,
        repeatX,
        repeatY,
        normalScale,
    });
}

export function createYellowMaterial(repeatX, repeatY, normalScale = 1.5) {
    return createTexturedMaterial({
        colorTex: rustYellowColor,
        roughTex: rustYellowRough,
        normalTex: rustYellowNormal,
        repeatX,
        repeatY,
        normalScale,
    });
}

export function createGreenMaterial(repeatX, repeatY, normalScale = 1.5) {
    return createTexturedMaterial({
        colorTex: greenMossColor,
        roughTex: greenMossRough,
        normalTex: greenMossNormal,
        repeatX,
        repeatY,
        normalScale,
    });
}

export function createBlueMaterial(repeatX, repeatY, normalScale = 1.5) {
    return createTexturedMaterial({
        colorTex: blueMetalColor,
        roughTex: blueMetalRough,
        normalTex: blueMetalNormal,
        repeatX,
        repeatY,
        normalScale,
    });
}

function createFaceMaterial(baseMaterial, repeatX, repeatY, look = {}) {
    const { brightness = 1, glow = 0, bumpScale, normalScale, anisotropy } = look;
    const material = baseMaterial.clone();

    for (const property of [
        "map", "roughnessMap", "bumpMap", "normalMap",
        "aoMap", "metalnessMap", "alphaMap",
    ]) {
        const originalTexture = baseMaterial[property];
        if (!originalTexture) continue;

        const texture = originalTexture.clone();
        texture.wrapS = THREE.RepeatWrapping;
        texture.wrapT = THREE.RepeatWrapping;
        texture.repeat.set(repeatX, repeatY);

        // nitidez em ângulo rasante (o Three limita ao máximo da GPU sozinho)
        if (anisotropy) texture.anisotropy = anisotropy;

        material[property] = texture;
    }

    // clareia a cor (aceita valores acima de 1)
    material.color.multiplyScalar(brightness);

    // relevo mais suave
    if (bumpScale !== undefined) material.bumpScale = bumpScale;
    if (normalScale !== undefined && material.normalMap) {
        material.normalScale = new THREE.Vector2(normalScale, normalScale);
    }

    // brilho próprio usando a própria textura de cor
    if (glow > 0 && material.map) {
        material.emissive.set(0xffffff);
        material.emissiveMap = material.map;
        material.emissiveIntensity = glow;
    }

    return material;
}

// BoxGeometry UV layout:
// X faces: depth x height
// Y faces: width x depth
// Z faces: width x height
export function createBoxFaceMaterials(material, width, height, depth, tileSize = 6) {
    const widthRepeats = width / tileSize;
    const heightRepeats = height / tileSize;
    const depthRepeats = depth / tileSize;

    return [
        createFaceMaterial(material, depthRepeats, heightRepeats),
        createFaceMaterial(material, depthRepeats, heightRepeats),
        createFaceMaterial(material, widthRepeats, depthRepeats),
        createFaceMaterial(material, widthRepeats, depthRepeats),
        createFaceMaterial(material, widthRepeats, heightRepeats),
        createFaceMaterial(material, widthRepeats, heightRepeats),
    ];
};

export function createBoxMixedMaterials(
    materialLados, materialFrenteTras,
    width, height, depth,
    tileLados = 2, tileFrente = 2, look = {}
) {
    const L = { w: width / tileLados, h: height / tileLados, d: depth / tileLados };
    const F = { w: width / tileFrente, h: height / tileFrente };

    return [
        createFaceMaterial(materialLados, L.d, L.h, look),
        createFaceMaterial(materialLados, L.d, L.h, look),
        createFaceMaterial(materialLados, L.w, L.d, look),
        createFaceMaterial(materialLados, L.w, L.d, look),
        createFaceMaterial(materialFrenteTras, F.w, F.h, look),
        createFaceMaterial(materialFrenteTras, F.w, F.h, look),
    ];
}

// ==========================================
//  Lista de materiais prontos
// ==========================================

export const materials = {
    grass: createGrassMaterial(1, 1, 4),
    castleRoof: createRoofMaterial(2, 2, 1.5),
    castleRoof2: createRoofMaterial2(2, 2, 1.5),
    castleWall: createStoneMaterial(1, 1, 1.5),
    castleTower: createStoneMaterial(1, 1, 1.5),
    castleMerlons: createStoneMaterial(1, 1, 1.5),
    castleSoilPath: createSoilPathMaterial(1, 34, 3.5),
    castleSoilTrail: createSoilPathMaterial(0.2, 0.2, 3.5),
    castleSoil: createSoilPathMaterial(0.2, 0.5, 3.5),
    rotten_wood: createWoodMaterial(1, 1, 1.5),
    blackRock: createBlackRockMaterial(2, 2, 1.5),
    redFabric: createRedMaterial(2, 2, 1.5),
    yellowRust: createYellowMaterial(1, 1, 1.5),
    greenMoss: createGreenMaterial(1, 1, 1.5),
    blueMetal: createBlueMaterial(1, 1, 1.5),
    rotten_wood_torch: createWoodMaterial(1, 1, 1.5),

    rotten_wood_stairs: createWoodMaterial(1.8, 0.1, 1.5),
    rotten_wood_secfloor: createWoodMaterial(8, 10, 1.5),
    rotten_wood_door: createWoodMaterial(1, 0.5, 1.5),

    bricks: new THREE.MeshStandardMaterial({
        map: sandstoneColor,
        roughnessMap: sandstoneRough,
        normalMap: sandstoneNormal,
        color: new THREE.Color().setRGB(1.35, 1.25, 1.12),
        normalScale: new THREE.Vector2(1.5, 1.5),
        roughness: 1,
    }),

    //rotten_wood: new THREE.MeshLambertMaterial({ color: '#312921' }),
    tree: new THREE.MeshLambertMaterial({ color: '#EB5E28' }),
    orange: new THREE.MeshLambertMaterial({ color: '#EB5E28' }),
    light_wood: new THREE.MeshLambertMaterial({ color: '#a29283' }),
    blue: new THREE.MeshLambertMaterial({ color: '#0c5566' }),
    moss_brick: new THREE.MeshLambertMaterial({ color: '#545e57' }),
    roof_brick: new THREE.MeshLambertMaterial({ color: 'rgb(168, 76, 64)' }),
    arrow: new THREE.MeshLambertMaterial({ color: '#662912' }),

    ghost: new THREE.MeshStandardMaterial({
        color: '#dde6ff',
        transparent: false,
        opacity: 0.75,
        emissive: '#8899cc',
        emissiveIntensity: 0.4,
    }),

    crossbow: new THREE.MeshStandardMaterial({
        color: '#878787',
        metalness: 1.0,
        roughness: 0.35,
    }),

    shield: new THREE.MeshStandardMaterial({
        color: '#7a4a1a',
        metalness: 0.1,
        roughness: 0.6,
    }),
};

// Gira a textura da porta em 90 graus
[
    materials.rotten_wood_door.map,
    materials.rotten_wood_door.roughnessMap,
    materials.rotten_wood_door.bumpMap,
    materials.rotten_wood_door.normalMap,
].forEach((t) => {
    if (!t) return;
    t.center.set(0.5, 0.5);
    t.rotation = Math.PI / 2; // use -Math.PI / 2 para girar pro outro lado
});

// Gira a madeira da tocha para o veio ficar na vertical
[
    materials.rotten_wood_torch.map,
    materials.rotten_wood_torch.roughnessMap,
    materials.rotten_wood_torch.bumpMap,
    materials.rotten_wood_torch.normalMap,
].forEach((t) => {
    if (!t) return;
    t.center.set(0.5, 0.5);
    t.rotation = -Math.PI/2;   // se ficar de cabeça pra baixo/espelhado, use -Math.PI / 2
});
