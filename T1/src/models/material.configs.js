import * as THREE from 'three';

// Gerenciador central de carregamento: avisa quando TODAS as texturas terminarem de baixar.
export const textureLoadingManager = new THREE.LoadingManager();
const loader = new THREE.TextureLoader(textureLoadingManager);

// Promise aguardada pelo Game antes de liberar a tela de loading e começar a renderizar.
export const texturesReady = new Promise((resolve) => {
    textureLoadingManager.onLoad = resolve;
});

// ==========================================
// Funções auxiliares simples
// ==========================================

/**
 * Carrega uma imagem como textura do Three.js.
 * - isColor = true  -> imagem de cor (diffuse/albedo), usa sRGB para as cores não ficarem lavadas.
 * - isColor = false -> mapas técnicos (roughness e normal), ficam em espaço linear para não distorcer os cálculos de luz.
 */
function loadTexture(path, isColor = false) {
    // Resolve o caminho relativo a partir deste arquivo (funciona independente do HTML que importou).
    const textureUrl = new URL(path, import.meta.url).href;
    const texture = loader.load(textureUrl);

    // RepeatWrapping permite que a textura se repita lado a lado quando repeat > 1 (em vez de esticar a borda).
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;

    // Filtro anisotrópico melhora a nitidez da textura quando vista em ângulo inclinado (ex.: chão ou paredes de lado).
    texture.anisotropy = 8;

    if (isColor) {
        texture.colorSpace = THREE.SRGBColorSpace;
    }

    return texture;
}

/**
 * Monta um MeshStandardMaterial (material PBR que reage à luz) clonando as texturas base
 * para que cada material possa ter seu próprio repeat sem afetar os outros.
 *
 * Parâmetros:
 * - colorTex:    textura de cor (albedo/diffuse).
 * - roughTex:    mapa de rugosidade (preto = liso/brilhante, branco = fosco); pode ser null.
 * - normalTex:   mapa de normais (simula relevo e micro-sombras na superfície sem criar vértices extras).
 * - repeatX/Y:   quantas vezes a textura se repete na horizontal (U) e vertical (V).
 * - tintColor:   cor multiplicada sobre a textura ('#ffffff' mantém a cor original).
 * - normalScale: força do relevo do normalMap (valores maiores deixam o relevo mais marcado).
 * - roughness:   rugosidade base (multiplicada pelo roughTex quando ele existir).
 */
function createTexturedMaterial({
    colorTex,
    roughTex,
    normalTex = null,
    repeatX = 1,
    repeatY = 1,
    tintColor = '#ffffff',
    normalScale = 1.5,
    roughness = 0.85,
}) {
    // Clona a textura antes de ajustar o repeat: todas as cópias compartilham a mesma imagem em memória,
    // mas cada uma tem seu próprio UV repeat/rotation independente.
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
        // Vector2 controla a intensidade do relevo nos eixos X e Y da textura.
        params.normalScale = new THREE.Vector2(normalScale, normalScale);
    }

    return new THREE.MeshStandardMaterial(params);
}

// ==========================================
// Carregamento das imagens base (1x cada arquivo)
// ==========================================
// Cada textura é carregada uma única vez aqui e depois clonada nos materiais.
// O sufixo _diff/_COL é cor (true = sRGB); _rough é rugosidade; _nor/_nor_gl é normal map (false = linear).

// Grama esparsa
const grassColor = loadTexture('../assets/textures/sparse_grass_diff_1k.png', true);
const grassRough = loadTexture('../assets/textures/sparse_grass_rough_1k.png');
const grassNormal = loadTexture('../assets/textures/sparse_grass_nor_gl_1k.png');

// Pedra / blocos do castelo
const sandstoneColor = loadTexture('../assets/textures/large_sandstone_blocks_01_diff_1k.jpg', true);
const sandstoneRough = loadTexture('../assets/textures/large_sandstone_blocks_01_rough_1k.jpg');
const sandstoneNormal = loadTexture('../assets/textures/large_sandstone_blocks_01_nor_gl_1k.png');

// Telhado de madeira (casas)
const roofColor = loadTexture('../assets/textures/Poliigon_WoodRoofShingle_7834_BaseColor.jpg', true);
const roofRough = loadTexture('../assets/textures/Poliigon_WoodRoofShingle_7834_Roughness.jpg');
const roofNormal = loadTexture('../assets/textures/Poliigon_WoodRoofShingle_7834_Normal.png');

// Terra e caminho (sem roughnessMap porque não há mapa de roughness próprio; usa só roughness numérico)
const soilColor = loadTexture('../assets/textures/GroundDirtWeedsPatchy004_COL_1K.jpg', true);
const soilNormal = loadTexture('../assets/textures/GroundDirtWeedsPatchy004_NRM_1K.jpg');

// Madeira envelhecida (portas, escadas, tochas, piso superior)
const woodColor = loadTexture('../assets/textures/weathered_plank_siding_diff_1k.png', true);
const woodRough = loadTexture('../assets/textures/weathered_plank_siding_rough_1k.png');
const woodNormal = loadTexture('../assets/textures/weathered_plank_siding_nor_gl_1k.png');

// Rocha escura (pedestal e laterais dos receptáculos)
const logColor = loadTexture('../assets/textures/dark_rock_diff_1k.png', true)
const logRough = loadTexture('../assets/textures/dark_rock_rough_1k.png')
const logNormal = loadTexture('../assets/textures/dark_rock_nor_gl_1k.png')

// Materiais coloridos dos 4 receptáculos das chaves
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
// Fábricas de materiais (para criar variações sob medida)
// ==========================================

/**
 * Cria material de grama calculando o repeat automaticamente a partir do tamanho da área.
 * - width, depth: dimensões do objeto em unidades do mundo.
 * - tileSize: tamanho (em unidades do mundo) de 1 quadrado da textura (menor = mais nítido/repetido).
 * - normalScale / roughness: força do relevo e nível de fosco/brilho.
 */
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

/**
 * Clona um material pronto e ajusta o repeat apenas para UMA face específica (usado em BoxGeometry),
 * além de aplicar ajustes opcionais de visual (`look`: brilho, emissão, normalScale, anisotropy).
 */
function createFaceMaterial(baseMaterial, repeatX, repeatY, look = {}) {
    const { brightness = 1, glow = 0, normalScale, anisotropy } = look;
    const material = baseMaterial.clone();

    // Para cada mapa que existir no material base, clona e aplica o repeat daquela face específica
    for (const property of [
        "map", "roughnessMap", "normalMap",
        "aoMap", "metalnessMap", "alphaMap",
    ]) {
        const originalTexture = baseMaterial[property];
        if (!originalTexture) continue;

        const texture = originalTexture.clone();
        texture.wrapS = THREE.RepeatWrapping;
        texture.wrapT = THREE.RepeatWrapping;
        texture.repeat.set(repeatX, repeatY);

        // Nitidez em ângulo rasante (o Three limita ao máximo suportado pela GPU sozinho)
        if (anisotropy) texture.anisotropy = anisotropy;

        material[property] = texture;
    }

    // Clareia/escurece a cor multiplicando pelos canais RGB (aceita valores acima de 1)
    material.color.multiplyScalar(brightness);

    // Permite ajustar a força do relevo por face sem alterar o material base
    if (normalScale !== undefined && material.normalMap) {
        material.normalScale = new THREE.Vector2(normalScale, normalScale);
    }

    // Brilho próprio (emissive) usando a própria textura de cor como máscara
    if (glow > 0 && material.map) {
        material.emissive.set(0xffffff);
        material.emissiveMap = material.map;
        material.emissiveIntensity = glow;
    }

    return material;
}

/**
 * Cria um array com 6 materiais (um para cada face do BoxGeometry) para evitar textura esticada.
 *
 * Por padrão, o BoxGeometry mapeia UV de 0..1 em todas as faces independente do tamanho real delas.
 * Calculando o repeat pela largura/altura real de cada face dividida por `tileSize`,
 * um tijolo no topo estreito da parede fica do mesmo tamanho de um tijolo na frente larga.
 *
 * Ordem fixa das faces no BoxGeometry do Three.js:
 * - índices 0 e 1: faces em X (+X direita, -X esquerda) -> tamanho depth x height
 * - índices 2 e 3: faces em Y (+Y topo,    -Y base)     -> tamanho width x depth
 * - índices 4 e 5: faces em Z (+Z frente,  -Z trás)     -> tamanho width x height
 */
export function createBoxFaceMaterials(material, width, height, depth, tileSize = 6) {
    const widthRepeats = width / tileSize;
    const heightRepeats = height / tileSize;
    const depthRepeats = depth / tileSize;

    return [
        createFaceMaterial(material, depthRepeats, heightRepeats), // +X
        createFaceMaterial(material, depthRepeats, heightRepeats), // -X
        createFaceMaterial(material, widthRepeats, depthRepeats),  // +Y (topo)
        createFaceMaterial(material, widthRepeats, depthRepeats),  // -Y (base)
        createFaceMaterial(material, widthRepeats, heightRepeats), // +Z (frente)
        createFaceMaterial(material, widthRepeats, heightRepeats), // -Z (trás)
    ];
};

/**
 * Igual a createBoxFaceMaterials, mas permite usar um material nas faces laterais/topo/base
 * (`materialLados`) e outro material diferente na frente e trás (`materialFrenteTras`).
 * Usado nos receptáculos do Pedestal (rocha preta nos lados + cor da chave na frente/trás).
 */
export function createBoxMixedMaterials(
    materialLados, materialFrenteTras,
    width, height, depth,
    tileLados = 2, tileFrente = 2, look = {}
) {
    const L = { w: width / tileLados, h: height / tileLados, d: depth / tileLados };
    const F = { w: width / tileFrente, h: height / tileFrente };

    return [
        createFaceMaterial(materialLados, L.d, L.h, look),       // +X
        createFaceMaterial(materialLados, L.d, L.h, look),       // -X
        createFaceMaterial(materialLados, L.w, L.d, look),       // +Y
        createFaceMaterial(materialLados, L.w, L.d, look),       // -Y
        createFaceMaterial(materialFrenteTras, F.w, F.h, look),  // +Z
        createFaceMaterial(materialFrenteTras, F.w, F.h, look),  // -Z
    ];
}

// ==========================================
// Lista de materiais prontos (instâncias compartilhadas)
// ==========================================

export const materials = {
    // Grama da área externa (ExtrudeGeometry usa UVs em metros; tileSize = 10 -> 1 tile a cada 10m)
    grass: createGrassMaterial(1, 1, 10),

    // Telhados das casas (2 variações de tonalidade)
    castleRoof: createRoofMaterial(2, 2, 1.5),
    castleRoof2: createRoofMaterial2(2, 2, 1.5),

    // Pedra base do castelo (repeat 1x1 porque createBoxFaceMaterials ajusta por face)
    castleWall: createStoneMaterial(1, 1, 1.5),
    castleTower: createStoneMaterial(1, 1, 1.5),
    castleMerlons: createStoneMaterial(1, 1, 1.5),

    // Caminho e trilhas de terra (normalScale maior para compensar luz vindo de cima)
    castleSoilPath: createSoilPathMaterial(1, 34, 3.5),
    castleSoilTrail: createSoilPathMaterial(0.2, 0.2, 3.5),
    castleSoil: createSoilPathMaterial(0.2, 0.5, 3.5),

    // Materiais dos receptáculos e pedestal
    rotten_wood: createWoodMaterial(1, 1, 1.5),
    blackRock: createBlackRockMaterial(2, 2, 1.5),
    redFabric: createRedMaterial(2, 2, 5),
    yellowRust: createYellowMaterial(1, 1, 5),
    greenMoss: createGreenMaterial(1, 1, 5),
    blueMetal: createBlueMaterial(1, 1, 5),

    // Variações da madeira para elementos com proporções específicas
    rotten_wood_torch: createWoodMaterial(1, 1, 1.5),
    rotten_wood_stairs: createWoodMaterial(1.8, 0.1, 1.5),
    rotten_wood_secfloor: createWoodMaterial(8, 10, 1.5),
    rotten_wood_door: createWoodMaterial(1, 0.5, 1.5),

    // Pedra amarelada para arcos da ponte (usa cor multiplicada acima de 1 para clarear)
    bricks: new THREE.MeshStandardMaterial({
        map: sandstoneColor,
        roughnessMap: sandstoneRough,
        normalMap: sandstoneNormal,
        color: new THREE.Color().setRGB(1.35, 1.25, 1.12),
        normalScale: new THREE.Vector2(1.5, 1.5),
        roughness: 1,
    }),

    // Materiais simples sem textura (Lambert = apenas iluminação difusa) para árvores, casas e projéteis
    tree: new THREE.MeshLambertMaterial({ color: '#EB5E28' }),
    orange: new THREE.MeshLambertMaterial({ color: '#EB5E28' }),
    light_wood: new THREE.MeshLambertMaterial({ color: '#a29283' }),
    moss_brick: new THREE.MeshLambertMaterial({ color: '#545e57' }),
    arrow: new THREE.MeshLambertMaterial({ color: '#662912' }),

    // Fantasma com brilho próprio azulado (emissive)
    ghost: new THREE.MeshStandardMaterial({
        color: '#dde6ff',
        transparent: false,
        opacity: 0.75,
        emissive: '#8899cc',
        emissiveIntensity: 0.4,
    }),

    // Balestra metálica (metalness = 1 ativa reflexo metálico)
    crossbow: new THREE.MeshStandardMaterial({
        color: '#878787',
        metalness: 1.0,
        roughness: 0.35,
    }),
};

// ==========================================
// Ajustes pós-criação (rotação de UV)
// ==========================================
// Como todos os mapas (cor, roughness e normal) precisam girar juntos para o relevo alinhar com a cor,
// aplicamos center = (0.5, 0.5) (girar pelo centro) e a mesma rotação em todos os canais.

// Gira a textura da porta em 90 graus para as tábuas ficarem na vertical
[
    materials.rotten_wood_door.map,
    materials.rotten_wood_door.roughnessMap,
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
    materials.rotten_wood_torch.normalMap,
].forEach((t) => {
    if (!t) return;
    t.center.set(0.5, 0.5);
    t.rotation = -Math.PI/2;   // se ficar de cabeça pra baixo/espelhado, use Math.PI / 2
});
