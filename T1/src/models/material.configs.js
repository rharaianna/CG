import * as THREE from 'three';
import { EXRLoader } from 'three/addons/loaders/EXRLoader.js';

export const textureLoadingManager = new THREE.LoadingManager();
const loader = new THREE.TextureLoader(textureLoadingManager);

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


function createTexturedMaterial(colorTex, roughTex, bumpTex, repeatX, repeatY, tintColor = '#ffffff', bumpScale = 0.12) {
    const map = colorTex.clone();
    const roughnessMap = roughTex.clone();
    const bumpMap = bumpTex.clone();

    map.repeat.set(repeatX, repeatY);
    roughnessMap.repeat.set(repeatX, repeatY);
    bumpMap.repeat.set(repeatX, repeatY);

    return new THREE.MeshStandardMaterial({
        map: map,
        roughnessMap: roughnessMap,
        bumpMap: bumpMap,
        color: tintColor,
        bumpScale: 2,
        roughness: 0.85,
    });
}

// ==========================================
// Carregamento das imagens
// ==========================================

const grassstoneColor = loadTexture('../assets/textures/grass_medium_01_diff_1k.png', true);
const grasstoneRough = loadTexture('../assets/textures/grass_medium_01_rough_1k.png');
const grasstoneHeight = loadTexture('../assets/textures/grass_medium_01_nor_gl_1k.png');

const sandstoneColor = loadTexture('../assets/textures/bricks_0019_color_1k.jpg', true);
const sandstoneRough = loadTexture('../assets/textures/bricks_0019_roughness_1k.jpg');
const sandstoneHeight = loadTexture('../assets/textures/bricks_0019_height_1k.png');

const roofColor = loadTexture('../assets/textures/Poliigon_WoodRoofShingle_7834_BaseColor.jpg', true);
const roofRough = loadTexture('../assets/textures/Poliigon_WoodRoofShingle_7834_Roughness.jpg');
const roofHeight = loadTexture('../assets/textures/Poliigon_WoodRoofShingle_7834_Displacement.jpg');

const soilColor = loadTexture('../assets/textures/GroundDirtWeedsPatchy004_COL_1K.jpg', true);
const soilRough = loadTexture('../assets/textures/GroundDirtWeedsPatchy004_AO_1K.jpg');
const soilHeight = loadTexture('../assets/textures/GroundDirtWeedsPatchy004_DISP_1K.jpg');

const woodColor = loadTexture('../assets/textures/weathered_plank_siding_diff_1k.png', true);
const woodRough = loadTexture('../assets/textures/weathered_plank_siding_rough_1k.png');
const woodHeight = loadTexture('../assets/textures/weathered_plank_siding_disp_1k.png');

const logColor = loadTexture('../assets/textures/dark_rock_diff_1k.png', true)
const logRough = loadTexture('../assets/textures/dark_rock_rough_1k.png')
const logHeight = loadTexture('../assets/textures/dark_rock_disp_1k.png')

const rustYellowColor = loadTexture('../assets/textures/yellow_rust_diff.png', true)
const rustYellowRough = loadTexture('../assets/textures/yellow_rust_rough.png')
const rustYellowHeight = loadTexture('../assets/textures/yellow_rust_disp.png')

const redFabricColor = loadTexture('../assets/textures/red_fabric_diff.png', true)
const redFabricRough = loadTexture('../assets/textures/red_fabric_rough.png')
const redFabricHeight = loadTexture('../assets/textures/red_fabric_disp.png')

const greenMossColor = loadTexture('../assets/textures/green_moss_diff.png', true)
const greenMossRough = loadTexture('../assets/textures/green_moss_rough.png')
const greenMossHeight = loadTexture('../assets/textures/green_moss_disp.png')

const blueMetalColor = loadTexture('../assets/textures/blue_metal_diff.png', true)
const blueMetalRough = loadTexture('../assets/textures/blue_metal_rough.png')
const blueMetalHeight = loadTexture('../assets/textures/blue_metal_disp.png')


// ==========================================
// Funções específicas para exportar
// ==========================================

export function createGrassMaterial(repeatX, repeatY) {
   return createTexturedMaterial(grassstoneColor, grasstoneRough, grasstoneHeight, repeatX, repeatY, 'rgb(255, 255, 255)');

}

export function createStoneMaterial(repeatX, repeatY) {
    return createTexturedMaterial(sandstoneColor, sandstoneRough, sandstoneHeight, repeatX, repeatY, 'rgb(255, 255, 255)');
}

export function createRoofMaterial(repeatX, repeatY) {
    return createTexturedMaterial(roofColor, roofRough, roofHeight, repeatX, repeatY, 'rgb(255, 243, 250)');
}

export function createRoofMaterial2(repeatX, repeatY) {
    return createTexturedMaterial(roofColor, roofRough, roofHeight, repeatX, repeatY, 'rgb(235, 244, 255)');
}

export function createSoilPathMaterial(repeatX, repeatY) {
    return createTexturedMaterial(soilColor, soilRough, soilHeight, repeatX, repeatY, 'rgb(235, 244, 255)');
}

export function createWoodMaterial(repeatX, repeatY) {
    return createTexturedMaterial(woodColor, woodRough, woodHeight, repeatX, repeatY);
}


export function createBlackRockMaterial(repeatX, repeatY) {
    return createTexturedMaterial(logColor, logRough, logHeight, repeatX, repeatY);
}

export function createRedMaterial(repeatX, repeatY) {
    return createTexturedMaterial(redFabricColor, redFabricRough, redFabricHeight, repeatX, repeatY);
}

export function createYellowMaterial(repeatX, repeatY) {
    return createTexturedMaterial(rustYellowColor, rustYellowRough, rustYellowHeight, repeatX, repeatY);
}

export function createGreenMaterial(repeatX, repeatY) {
    return createTexturedMaterial(greenMossColor, greenMossRough, greenMossHeight, repeatX, repeatY);
}

export function createBlueMaterial(repeatX, repeatY) {
    return createTexturedMaterial(blueMetalColor, blueMetalRough, blueMetalHeight, repeatX, repeatY);
}

function createFaceMaterial(baseMaterial, repeatX, repeatY, look = {}) {
    const { brightness = 1, glow = 0, bumpScale, anisotropy } = look;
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
    grass: createGrassMaterial(),
    castleRoof: createRoofMaterial(2, 2),
    castleRoof2: createRoofMaterial2(2, 2),
    castleWall: createStoneMaterial(1, 1),
    castleTower: createStoneMaterial(1, 1),
    castleMerlons: createStoneMaterial(1, 1),
    castleSoilPath: createSoilPathMaterial(1, 12),
    castleSoilTrail: createSoilPathMaterial(0.2, 0.2),
    castleSoil: createSoilPathMaterial(0.2, 0.5),
    rotten_wood: createWoodMaterial(1, 1),
    blackRock: createBlackRockMaterial(2, 2),
    redFabric: createRedMaterial(2, 2),
    yellowRust: createYellowMaterial(1, 1),
    greenMoss: createGreenMaterial(1, 1),
    blueMetal: createBlueMaterial(1, 1),
    rotten_wood_torch: createWoodMaterial(1, 1),

    rotten_wood_stairs: createWoodMaterial(1.8, 0.1),
    rotten_wood_secfloor: createWoodMaterial(8, 10),
    rotten_wood_door: createWoodMaterial(1, 0.5),

    bricks: new THREE.MeshStandardMaterial({
        map: sandstoneColor,
        roughnessMap: sandstoneRough,
        bumpMap: sandstoneHeight,
        color: new THREE.Color().setRGB(1.35, 1.25, 1.12),
        bumpScale: 0.04,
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
].forEach((t) => {
    t.center.set(0.5, 0.5);
    t.rotation = Math.PI / 2; // use -Math.PI / 2 para girar pro outro lado
});

// Gira a madeira da tocha para o veio ficar na vertical
[
    materials.rotten_wood_torch.map,
    materials.rotten_wood_torch.roughnessMap,
    materials.rotten_wood_torch.bumpMap,
].forEach((t) => {
    t.center.set(0.5, 0.5);
    t.rotation = -Math.PI/2;   // se ficar de cabeça pra baixo/espelhado, use -Math.PI / 2
});
