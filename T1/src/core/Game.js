import * as THREE from 'three';

import { World } from './World.js';
import { Player } from '../player/Player.js';
import { Octree } from '../../../build/jsm/math/Octree.js';
import { PointerLockControls } from '../../../build/jsm/controls/PointerLockControls.js';
import { OrbitControls } from '../../../build/jsm/controls/OrbitControls.js';
import { Gun } from '../models/Gun.js';
import { Objects3D } from '../models/Objects3D.js';
import { Torch } from '../models/structures/Torch.js';

import { initRenderer } from '../../../libs/util/util.js';
import { configureShadows } from '../utils/ShadowUtils.js';
import { Enemy } from '../entity/Enemy.js';
import { enemiesConfig } from '../entity/enemy.config.js';
import { GAME_STATES, State } from './State.js';
import { Tooltip } from './Tooltip.js';
import { Key } from '../entity/Key.js';
import { CSS2DRenderer } from 'three/addons/renderers/CSS2DRenderer.js';
import { EVENTS } from './events.enum.js';

import { Shield } from '../models/Shield.js';

import { KEYS } from '../entity/key.config.js';
import { UI } from './UI.js';
import { AudioManager } from './AudioManager.js';
import { BEHAVIOR } from '../entity/enemy.enums.js';

import { texturesReady } from "../models/material.configs.js";
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { SkyEffects } from './SkyEffects.js';

const STEPS_PER_FRAME = 3;
const TIME_TO_SHOOT = 0.2;

const CAMERA = { ORBIT: 'orbit', PLAYER: 'player' };
const LOCK_COOLDOWN_MS = 300;   // tempo que o browser bloqueia re-lock após ESC
const MAX_LOCK_RETRIES = 3;

// espera o navegador PINTAR o que já está no DOM (a tela de loading)
// antes de começar o trabalho pesado, que bloqueia a thread principal
function nextPaint() {
    return new Promise((resolve) => {
        requestAnimationFrame(() => setTimeout(resolve, 0));
    });
}

export class Game {
    constructor() {

        this.ready = false;

        // UI e State primeiro: o State já mostra a tela de LOADING
        this.ui = new UI((ev) => this.handleEvent(ev));
        this.state = new State(this.ui);

        this.boot();
    }

    async boot() {
        try {
            // deixa a tela de loading aparecer antes da parte pesada
            await nextPaint();

            this.setup();               // cena, mundo, câmeras, player (síncrono)
            await this.checkIsReady();  // modelos, floresta, áudios, inimigos
        } catch (error) {
            console.error("Erro ao inicializar o jogo:", error);
            this.ui.showError?.(error);
        }
    }

    setup() {

        this.scene = new THREE.Scene();
        this.world = new World(this.scene);

        this.renderer = initRenderer('rgba(0, 0, 0)', THREE.PCFShadowMap);
        this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
        this.renderer.toneMappingExposure = 1.0;

        this.lighting();

        this.clock = new THREE.Timer();
        this.clock.connect(document);

        // --- estado de câmera / lock ---
        this.cameraMode = CAMERA.ORBIT;
        this.wantsLock = false;
        this.lockTimer = null;
        this.lockRetries = 0;
        this.lastUnlockTime = -Infinity;
        this.expectingUnlock = false;
        this.hasStoredDirection = false;

        this.playerCamera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
        this.playerCamera.rotation.order = 'YXZ';
        this.playerCamera.position.set(0, 80, 80);

        this.orbitTarget = new THREE.Vector3();
        this.orbitHome = new THREE.Vector3();
        this.orbitCamera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 2000);
        this.orbitControls = new OrbitControls(this.orbitCamera, this.renderer.domElement);
        this.skyEffects = new SkyEffects(this.scene);

        this.objects = new Objects3D(this.scene);

        this.models = {
            ghost: this.objects.loadGhost(),
            tree: this.objects.loadTree(),
            dolphin: this.objects.loadDolphin(),

            crossbow: this.objects.loadCrossbow(),
            shield: this.objects.loadShield(),

            arrow: this.objects.loadArrow(),
            stone: this.objects.loadGreyStone(),
            branch: this.objects.loadBareBranch(),

            appleTree: this.objects.loadAppleTree(),
            autumnTree: this.objects.loadAutumnTree(),
        };

        this.scene.add(this.playerCamera);

        //configureShadows(this.gun.object);
        //this.playerCamera.add(this.gun.object);
        
        this.audio = new AudioManager(this.playerCamera);

        Torch.instances.forEach(({ fire }) => {
            fire.castShadow = false;
            fire.receiveShadow = false;
        });

        this.crosshair = document.getElementById('crosshair');

        this.worldOctree = new Octree();
        this.worldOctree.fromGraphNode(this.world.collisionEnabledGroup);

        this.frameCastle();

        this.player = new Player(this.worldOctree, this.playerCamera, this.world.getInicialPosition(), this.audio);

        this.pointerControls = new PointerLockControls(this.playerCamera, this.renderer.domElement);
        this.pointerControls.addEventListener('lock', () => this.onPointerLock());
        this.pointerControls.addEventListener('unlock', () => this.onPointerUnlock());
        document.addEventListener('pointerlockerror', () => this.onPointerLockError());

        this.setupCanvasClick();

        this.canShoot = false;
        this.timerToShoot = 0;

        this.bullets = [];
        this.enemies = [];
        this.keys = new Set();
        this.keysSave = new Set();
        this.gotAllKeys = false
        this.keysEntity = [];

        this.fps = 0;
        this.frames = 0;
        this.fpsTimer = 0;

        this.tooltip = new Tooltip();
        this.updateTooltip();

        configureShadows(this.scene);

        this.labelRenderer = new CSS2DRenderer();
        this.labelRenderer.setSize(window.innerWidth, window.innerHeight);
        this.labelRenderer.domElement.style.position = 'absolute';
        this.labelRenderer.domElement.style.top = '0';
        this.labelRenderer.domElement.style.left = '0';
        this.labelRenderer.domElement.style.pointerEvents = 'none';
        document.body.appendChild(this.labelRenderer.domElement);

        this.readyToFinish = false;

        this.isShieldUp = false;
    }

    // ------------------------------------------------------------------
    // Câmera orbital (visão de cima do castelo)
    // ------------------------------------------------------------------

    frameCastle() {
        // Se collisionEnabledGroup incluir um chão gigante, o box fica enorme.
        // Nesse caso use o grupo do castelo ou valores fixos.
        const box = new THREE.Box3().setFromObject(this.world.collisionEnabledGroup);
        const center = box.getCenter(new THREE.Vector3());
        const size = box.getSize(new THREE.Vector3());
        const radius = Math.max(size.x, size.z) * 0.5;

        this.orbitTarget.set(center.x, box.min.y + size.y * 0.25, center.z);
        this.orbitHome.set(
            center.x,
            this.orbitTarget.y + radius * 1.1,   // altura: visão de cima
            center.z + radius * 1.3              // recuo
        );

        const c = this.orbitControls;
        c.enableDamping = true;
        c.dampingFactor = 0.08;
        c.minDistance = radius * 0.4;
        c.maxDistance = radius;
        c.maxPolarAngle = Math.PI * 0.48;        // não deixa ir para baixo do chão
        c.autoRotateSpeed = 0.6;

        // para de girar sozinho assim que o usuário mexer
        c.addEventListener('start', () => { c.autoRotate = false; });

        this.resetOrbitView();
        c.enabled = true;
    }

    resetOrbitView() {
        this.orbitCamera.position.copy(this.orbitHome);
        this.orbitControls.target.copy(this.orbitTarget);
        this.orbitControls.autoRotate = true;
        this.orbitControls.update();
    }

    // ------------------------------------------------------------------
    // Clique na tela (distingue clique de arrasto)
    // ------------------------------------------------------------------

    setupCanvasClick() {
        const el = this.renderer.domElement;
        let down = null;

        el.addEventListener('pointerdown', (e) => {
            if (e.button === 0) down = { x: e.clientX, y: e.clientY, t: performance.now() };
        });

        el.addEventListener('pointerup', (e) => {
            if (!down || e.button !== 0) return;
            const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y);
            const elapsed = performance.now() - down.t;
            down = null;

            if (moved < 6 && elapsed < 400) this.onCanvasClick();
        });
    }

    onCanvasClick() {
        if (!this.ready) return;

        const s = this.state.current;

        if (s === GAME_STATES.START ||
            (s === GAME_STATES.PLAYING && this.cameraMode === CAMERA.ORBIT)) {
            this.enterPlayerMode();
        } else if (s === GAME_STATES.PAUSED) {
            this.resume();
        }
    }

    // ------------------------------------------------------------------
    // Pointer lock
    // ------------------------------------------------------------------

    requestLock() {
        this.wantsLock = true;
        this.lockRetries = 0;
        this.scheduleLock();
    }

    scheduleLock(extraDelay = 0) {
        clearTimeout(this.lockTimer);

        // espera o cooldown do browser após o último unlock feito pelo usuário (ESC).
        // O gesto do clique continua válido por ~5s, então o delay é seguro.
        const sinceUnlock = performance.now() - this.lastUnlockTime;
        const wait = Math.max(0, LOCK_COOLDOWN_MS - sinceUnlock) + extraDelay;

        this.lockTimer = setTimeout(() => {
            if (!this.wantsLock || this.pointerControls.isLocked) return;
            this.pointerControls.lock();
        }, wait);
    }

    cancelLockRequest() {
        this.wantsLock = false;
        clearTimeout(this.lockTimer);
    }

    // unlock feito pelo código (troca de câmera, morte, fim, restart): não gera cooldown
    releaseLock() {
        if (!this.pointerControls.isLocked) return;
        this.expectingUnlock = true;
        this.pointerControls.unlock();
    }

    onPointerLock() {
        this.wantsLock = false;
        this.lockRetries = 0;

        const s = this.state.current;
        const canPlay = s === GAME_STATES.START ||
                        s === GAME_STATES.PAUSED ||
                        s === GAME_STATES.PLAYING;

        // lock chegou fora de hora (câmera orbital, morte, fim, loading):
        // devolve o mouse
        if (this.cameraMode !== CAMERA.PLAYER || !canPlay) {
            this.releaseLock();
            return;
        }

        if (s !== GAME_STATES.PLAYING) {
            this.state.change(GAME_STATES.PLAYING);
        }
    }

    onPointerUnlock() {
        if (this.expectingUnlock) {
            this.expectingUnlock = false;
        } else {
            this.lastUnlockTime = performance.now();
        }

        // só pausa se o unlock NÃO foi intencional
        // (troca de câmera, morte, fim e restart mudam cameraMode/state antes de dar unlock)
        if (this.state.current === GAME_STATES.PLAYING &&
            this.cameraMode === CAMERA.PLAYER) {
            this.state.change(GAME_STATES.PAUSED);
        }
    }

    onPointerLockError() {
        if (!this.wantsLock) return;

        if (this.lockRetries < MAX_LOCK_RETRIES) {
            this.lockRetries++;
            this.scheduleLock(300);
            return;
        }

        // desistiu: não deixa o jogo travado sem câmera
        this.cancelLockRequest();
        const s = this.state.current;
        if (s === GAME_STATES.START || s === GAME_STATES.PLAYING) {
            this.enterOrbitMode();
        }
        // em PAUSED continua pausado e o botão Continuar tenta de novo
    }

    // ------------------------------------------------------------------
    // Modos de câmera
    // ------------------------------------------------------------------

    setPlayerView(active) {
        this.canShoot = active;
        this.timerToShoot = 0;
        this.gun?.setVisible(active);
        this.shield?.setVisible(active);
        if (!active) {
            this.isShieldUp = false;
            this.gun?.reset();      // besta volta à mão
            this.shield?.reset();   // escudo volta a ficar guardado
        }
        if (this.crosshair) this.crosshair.style.display = active ? '' : 'none';
    }

    enterPlayerMode() {
        if (!this.ready) return;

        this.cameraMode = CAMERA.PLAYER;
        this.orbitControls.enabled = false;
        this.orbitControls.autoRotate = false;

        if (this.hasStoredDirection) {
            this.player.physics.restorePlayerDirection(this.playerCamera);
        }

        this.setPlayerView(true);
        this.requestLock();
    }

    enterOrbitMode({ reset = false } = {}) {
        this.cancelLockRequest();

        if (this.state.current === GAME_STATES.PLAYING && this.player) {
            this.player.physics.storePlayerDirection(this.playerCamera);
            this.hasStoredDirection = true;
        }

        this.cameraMode = CAMERA.ORBIT;   // ANTES do unlock, para o handler ignorar
        this.releaseLock();

        if (reset) this.resetOrbitView();
        this.orbitControls.enabled = true;
        this.orbitControls.update();

        if (this.gun) this.setPlayerView(false);
    }

    toggleCamera() {
        if (this.state.current !== GAME_STATES.PLAYING) return;

        this.cameraMode === CAMERA.PLAYER
            ? this.enterOrbitMode()
            : this.enterPlayerMode();
    }

    getActiveCamera() {
        return this.cameraMode === CAMERA.PLAYER ? this.playerCamera : this.orbitCamera;
    }

    resize() {
        if (!this.labelRenderer) return;   // setup() ainda não rodou

        const w = window.innerWidth, h = window.innerHeight;
        for (const cam of [this.playerCamera, this.orbitCamera]) {
            cam.aspect = w / h;
            cam.updateProjectionMatrix();
        }
        this.renderer.setSize(w, h);
        this.labelRenderer.setSize(w, h);
    }

    // ------------------------------------------------------------------
    // Inicialização
    // ------------------------------------------------------------------

    createEnemies() {

        this.enemy1 = this.createEnemy(
            this.world.castle.frontalTowerMovementArea,
            enemiesConfig.FLYING_SECOND
        );

        this.enemy2 = this.createEnemy(
            this.world.castle.secondFloorMovementArea,
            enemiesConfig.WALKING_SECOND
        );

        this.enemy3 = this.createEnemy(
            this.world.castle.towerMovementArea,
            enemiesConfig.FLYING_FIRST
        );

        this.enemy4 = this.createEnemy(
            this.world.castle.internalBuildingMovementArea,
            enemiesConfig.WALKING_FIRST
        );

        this.enemy5 = this.createEnemy(
            this.world.castle.waterMovementArea,
            enemiesConfig.WATER_ENEMY
        );

        /* this.enemy5.sound = this.audio.createPositional(
            'symphony',
            this.enemy5.body
        ); */

        this.enemies = [
            this.enemy1,
            this.enemy2,
            this.enemy3,
            this.enemy4,
            this.enemy5,
        ];

        this.updateEnemiesDayState();
    }

    async loadAllAudios() {

        await Promise.all([

            this.audio.load(
                'open_door',
                'src/assets/sounds/door.mp3',
                false,
                1,
                [
                    [7, 8],
                    [12, 14],
                    [1, 3],
                ]
            ),

            this.audio.load(
                'close_door',
                'src/assets/sounds/door.mp3',
                false,
                1,
                [
                    [4, 5.5],
                    [10, 11.5],
                    [17, 18],
                ]
            ),

            this.audio.load(
                'ending',
                'src/assets/sounds/ending.mp3',
                true,
                0.5,
            ),

            this.audio.load(
                'pedestal_active',
                'src/assets/sounds/besta_load.mp3',
                true,
                1,
                [
                    [17, 40]
                ]
            ),

            this.audio.load(
                'tree_damage',
                'src/assets/sounds/tree_damage.mp3',
                false,
                0.8,
                [
                    [0.5, 1]
                ]
            ),

            this.audio.load(
                'player_damage',
                'src/assets/sounds/player_damage.mp3',
                false,
                0.8,
            ),

            this.audio.load(
                'tree_dead',
                'src/assets/sounds/tree_dead.mp3',
                false,
                0.5,
                [
                    [3, 5]
                ]
            ),
            
            this.audio.load(
                'ghost_damage',
                'src/assets/sounds/ghost_damage.mp3',
                false,
                0.5,
            ),
            
            this.audio.load(
                'ghost_shoot',
                'src/assets/sounds/ghost_shoot.mp3',
                false,
                0.5,
                [
                    [0.5, 1.5]
                ],
            ),

            this.audio.load(
                'ghost_dead',
                'src/assets/sounds/ghost.mp3',
                false,
                0.5,
            ),

            this.audio.load(
                'key_collected',
                'src/assets/sounds/key_collected.mp3',
                false,
                1,
            ),

            this.audio.load(
                'key_floating',
                'src/assets/sounds/key_floating.mp3',
                true,
                0.3,
                [
                    [3, 14],
                ],
                5,
                10
            ),

            this.audio.load(
                'key_on_pedestal',
                'src/assets/sounds/key_on_pedestal.mp3',
                true,
                0.3,
                [
                    [4, 1],
                ],
                5,
                10
            ),

            this.audio.load(
                'key_putted',
                'src/assets/sounds/key_putted.mp3',
                false,
                0.2,
            ),

            this.audio.load(
                'symphony',
                'src/assets/sounds/symphony.mp3',
                true,
                2,
                [
                    [201, 238]
                ],
                5,
                5
            ),

            this.audio.load(
                'open_gate',
                'src/assets/sounds/open_gate.mp3',
                false,
                0.3,
                [
                    [1, 7]
                ]
            ),

            this.audio.load(
                'shoot',
                'src/assets/sounds/besta_shoot.mp3',
                true,
                0.3,
                [
                    [0, 0.8],
                    [0.8, 1]
                ]
            ),

            this.audio.load(
                'load_besta',
                'src/assets/sounds/besta_load.mp3',
                true,
                1,
            ),

            this.audio.load(
                'walking',
                'src/assets/sounds/walking.mp3',
                false,
                0.4,
                [
                    [1.5, 2],
                    [4, 4.5],
                    [5.5, 6],
                    //[6.5, 7],
                    [8, 8.5],
                    [10, 10.5],
                ]
            ),
        ]);
    }

    async checkIsReady() {

        try {

            await texturesReady;

            const gltf = await new GLTFLoader().loadAsync(
                new URL('../assets/skybox/forest_clearing_1_top_skybox.glb', import.meta.url).href
            );

            gltf.scene.traverse((obj) => {
                if (!obj.isMesh) return;

                const material = Array.isArray(obj.material)
                    ? obj.material[0]
                    : obj.material;

                if (material.map) {
                    this.skyboxTexture = material.map;
                }
            });

            if (this.skyboxTexture) {
                this.skyboxTexture.mapping = THREE.EquirectangularReflectionMapping;
                this.skyboxTexture.colorSpace = THREE.SRGBColorSpace;
                this.skyboxTexture.needsUpdate = true;
                this.scene.background = this.skyboxTexture;
            }

            const entries = Object.entries(this.models);

            const loadedModels = await Promise.all(
                entries.map(async ([name, promise]) => [
                    name,
                    await promise
                ])
            );

            this.models = Object.fromEntries(loadedModels);

            // cria o escudo
            this.gun = new Gun( this.playerCamera, this.models.crossbow, this.models.arrow);
            this.shield = new Shield(this.playerCamera, this.models.shield)

            // a floresta só pode ser plantada depois que os modelos carregaram
            this.world.forest.plant(this.models);
            configureShadows(this.world.forest.trees);

            // Se as árvores precisarem de colisão, reconstrua o octree aqui
            // (o Player guarda a referência ao mesmo objeto):
            // this.worldOctree.clear();
            // this.worldOctree.fromGraphNode(this.world.collisionEnabledGroup);


            this.setPlayerView(false);   // arma e mira escondidas na vista aérea

            await this.loadAllAudios();

            this.createEnemies();

            this.ready = true;

            // loop sempre ligado: a câmera orbital precisa aparecer no START
            this.renderer.setAnimationLoop(() => this.render());

            // LOADING -> START
            this.state.change(GAME_STATES.START);

        } catch (error) {
            console.error("Erro ao inicializar modelos:", error);
            this.ui.showError?.(error);
        }
    }

    // ------------------------------------------------------------------
    // Estados do jogo
    // ------------------------------------------------------------------

    start() {
        this.enterPlayerMode();
    }

    player_killed() {
        this.cancelLockRequest();
        this.state.change(GAME_STATES.DEAD);   // estado ANTES do unlock
        this.setPlayerView(false);
        this.releaseLock();
    }

    pause() {
        this.isShieldUp = false;
        if (this.state.current !== GAME_STATES.PLAYING) return;

        if (this.pointerControls.isLocked) {
            this.pointerControls.unlock();      // o evento 'unlock' faz a transição
        } else {
            this.cancelLockRequest();
            this.state.change(GAME_STATES.PAUSED);
        }
    }

    resume() {
        if (this.state.current !== GAME_STATES.PAUSED) return;

        // restaura câmera, controles, mira e pede o lock;
        // o evento 'lock' volta o estado para PLAYING
        this.enterPlayerMode();
    }

    ending() {
        if (!this.readyToFinish)
            return;

        // evita disparar o final mais de uma vez
        if (this.state.current === GAME_STATES.END)
            return;

        this.cancelLockRequest();
        this.state.change(GAME_STATES.END);    // estado ANTES do unlock
        this.setPlayerView(false);
        this.releaseLock();                    // devolve o mouse

        this.audio.play("ending", {
            pitch: 0.8,
        });
    }

    restart() {
        // 1. Para os controles e áudios
        this.cancelLockRequest();
        this.expectingUnlock = false;
        this.lockRetries = 0;
        this.audio.clear();

        // 2. Remove as chaves que ainda estão no cenário
        this.keysEntity.forEach(key => {
            this.audio.stopPositional(key.sound);
            key.destroy();
        });

        this.keysEntity = [];
        this.keys.clear();

        // 3. Remove os projéteis
        this.bullets.forEach(bullet => bullet.destroy());
        this.bullets = [];

        // 4. Remove os inimigos antigos
        this.enemies.forEach(enemy => enemy.destroy());
        this.enemies = [];

        // 5. Reinicia o jogador
        this.player.restart();

        // 6. Reinicia o mundo, incluindo pedestal e portal
        this.world.restart();

        // 7. Restaura configurações da partida
        this.state.isDay = true;

        // 8. Recria os inimigos
        this.createEnemies();

        this.lighting();

        this.readyToFinish = false;

        // 9. Reseta temporizadores
        this.clock.reset();

        this.updateKeys();
        this.updateTooltip();

        // 10. Volta para a vista aérea girando e para a tela inicial
        this.hasStoredDirection = false;
        this.enterOrbitMode({ reset: true });
        this.canShoot = false;
        this.timerToShoot = 0;

        this.state.change(GAME_STATES.START);
    }

    // ------------------------------------------------------------------
    // Iluminação
    // ------------------------------------------------------------------

    lighting() {

        if (this.skyboxTexture) {
            this.scene.background = this.skyboxTexture;
            this.scene.backgroundIntensity = this.state.isDay ? 1 : 0.02;
        } else {
            this.scene.background = new THREE.Color(
                this.state.isDay ? 'rgb(139, 197, 228)' : 'rgb(5, 4, 8)'
            );
        }

        if (!this.dirLight) {

            this.dirLight2 = new THREE.DirectionalLight('rgb(250, 250, 250)');
            this.dirLight2.position.set(-10, 50, -15);
            this.dirLight2.castShadow = false;
            this.scene.add(this.dirLight2);

            this.dirLight = new THREE.DirectionalLight('rgb(255,255,255)');
            this.dirLight.castShadow = true;

            //tamanho da textura da sombra (largura × altura em pixels). Mais pixels = sombra mais nítida
            //tem que ter proporção similar ao frustum
            this.dirLight.shadow.mapSize.set(2048, 4096);

            //tem direção, não posição real. A direção é o vetor que vai de position até target
            const cx = 0, cz = 40;
            this.dirLight.target.position.set(cx, 0, cz);
            this.dirLight.position.set(cx + 3, 50, cz + 15);
            this.scene.add(this.dirLight.target);

            //Frustum da câmera, É o tamanho do retângulo (em unidades do mundo) que recebe sombra, medido a partir do centro da câmera.
            //Quanto menor o retângulo, mais nítida a sombra
            const cam = this.dirLight.shadow.camera;
            cam.left = -60;
            cam.right = 60;
            cam.top = 110;
            cam.bottom = -110;

            //É a faixa de profundidade, medida a partir da position da luz ao longo da direção dela. Só objetos entre 0.1 e 100 de distância entram no shadow map
            cam.near = 0.1;
            cam.far = 100;
            cam.updateProjectionMatrix();

            //bias: um pequeno deslocamento na profundidade ao comparar. Evita que uma superfície “se sombreie sozinha”
            //normalBias: empurra o ponto de teste para fora ao longo da normal da superfície
            //radius: o quanto a borda da sombra é borrada
            this.dirLight.shadow.bias = -0.0007;
            this.dirLight.shadow.normalBias = 0.2;
            this.dirLight.shadow.radius = 2.5;

            this.scene.add(this.dirLight);

            //Camera p debugar a luz
            //this.scene.add(new THREE.CameraHelper(this.dirLight.shadow.camera));
        }

        const ambientColor = this.state.isDay ? 'rgb(254, 225, 251)' : 'rgb(220, 233, 255)';
        const directionalColor = this.state.isDay ? 'rgb(248, 237, 214)' : 'rgb(128, 172, 243)';

        this.dirLight2.color.set(ambientColor);
        this.dirLight2.intensity = this.state.isDay ? 0.8 : 0.4;

        this.dirLight.color.set(directionalColor);
        this.dirLight.intensity = this.state.isDay ? 2 : 0.5;
    }

    setDay(isDay) {
        if (!this.ready) return;

        this.state.isDay = isDay;
        this.skyEffects.setDay(isDay);
        this.lighting();
        this.updateEnemiesDayState();
    }

    updateEnemiesDayState() {
        const enemiesEnabled = !this.state.isDay;
        this.enemies.forEach(enemy => enemy.setEnabled(enemiesEnabled));
    }

    // ------------------------------------------------------------------
    // Loop
    // ------------------------------------------------------------------

    render() {
        if (!this.ready) return;

        const s = this.state.current;
        this.tooltip.setVisible(s === GAME_STATES.PLAYING || s === GAME_STATES.PAUSED);


        this.update();

        const cam = this.getActiveCamera();
        this.skyEffects.update(cam, this.state.isDay);
        this.renderer.render(this.scene, cam);
        this.labelRenderer.render(this.scene, cam);
    }

    updateTooltip() {
        this.tooltip.update({
            fps: this.fps,
            life: this.player.life,
            maxLife: this.player.maxLife,
            isInvencible: this.state.isInvencible,
            weapon: this.isShieldUp ? 'shield' : 'crossbow',
        });
    }

    updateKeys() {
        this.tooltip.updateKeys(Array.from(this.keys));
    }

    update() {

        // o clock roda sempre, assim o delta não "pula" depois de uma pausa
        this.clock.update();
        const deltaTime = Math.min(0.05, this.clock.getDelta());

        // damping/autoRotate funcionam mesmo no START
        this.updateOrbitControls();

        // para o jogo se não estiver no estado de jogando
        if (this.state.current !== GAME_STATES.PLAYING) return;

        this.frames++;
        this.fpsTimer += deltaTime;

        if (this.fpsTimer >= 1) {
            this.fps = this.frames;

            this.frames = 0;
            this.fpsTimer = 0;
        }

        const inPlayerView = this.cameraMode === CAMERA.PLAYER;

        // recarga do tiro (só na câmera do jogador)
        if (inPlayerView && !this.canShoot) {
            this.timerToShoot += deltaTime;
            if (this.timerToShoot >= TIME_TO_SHOOT) {
                this.canShoot = true;
                this.timerToShoot = 0;
                this.audio.play("load_besta", {
                    pitch: 1.3,
                });
            }
        }

        this.gun.update(deltaTime, !this.isShieldUp);
        this.shield.update(deltaTime, this.isShieldUp)
        this.gun.setArrowVisible(this.canShoot && this.pointerControlsOn)
    
        this.updateTooltip();
        this.updatePlayer(deltaTime);

        // cuida de atualizar todos os casos do mundo
        this.world.update(deltaTime, this.player.getPosition(), this.player.isMoving, (event) => this.handleEvent(event));

        this.updateEnemies(deltaTime, (event) => this.handleEvent(event));
        this.updateKeysEntities(deltaTime);

        this.updateBullets(deltaTime);
    }

    updatePlayer(deltaTime) {

        if (this.cameraMode !== CAMERA.PLAYER || !this.pointerControls.isLocked) return;

        const physicsDelta = deltaTime / STEPS_PER_FRAME;

        for (let i = 0; i < STEPS_PER_FRAME; i++) {
            this.player.update(physicsDelta);
        }
    }

    updateOrbitControls() {
        if (this.orbitControls.enabled)
            this.orbitControls.update();
    }

    updateEnemies(deltaTime, handleEvent) {

        if (!this.enemies.length) return;

        for (let i = this.enemies.length - 1; i >= 0; i--) {
            const enemy = this.enemies[i];

            enemy.update(
                deltaTime,
                this.player.getPosition(),
                this.player.isMoving,
                handleEvent
            );

            if (!enemy.alive) {
                this.enemies.splice(i, 1);
            }
        }
    }

    updateKeysEntities(deltaTime) {
        if (!this.keysEntity.length) return;

        for (let i = this.keysEntity.length - 1; i >= 0; i--) {
            const key = this.keysEntity[i];

            key.update(
                deltaTime,
                this.worldOctree,
                this.player.getPosition(),
                this.player.isMoving
            );

            // só adiciono a chave quando ela for coletada!!
            if (!key.alive) {
                this.keys.add(key.getKey());

                this.audio.play("key_collected", {
                    pitch: 1,
                    fadeIn: 0.5,
                    fadeOut: 0.5
                });

                this.audio.stopPositional(key.sound);

                this.updateKeys();
                this.keysEntity.splice(i, 1);
            }
        }
    }

    updateBullets(deltaTime) {

        if (!this.bullets.length) return;

        const physicsDelta = deltaTime / STEPS_PER_FRAME;

        for (let i = 0; i < STEPS_PER_FRAME; i++) {
            for (let j = this.bullets.length - 1; j >= 0; j--) {
                const bullet = this.bullets[j];

                bullet.update(physicsDelta);
                this.resolveBulletCollision(bullet);

                if (!bullet.alive) {
                    this.bullets.splice(j, 1);
                }
            }
        }
    }

    // ------------------------------------------------------------------
    // Combate
    // ------------------------------------------------------------------

    onBulletHitEnemy(bullet, enemy) {

        // cuida dos sons específicos de cada inimigo
        const { behavior } = enemy;

        const killed = enemy.onHit(bullet.damage);
        bullet.destroy();

        const key = enemy.getKey();
        const position = enemy.getPosition();

        const config = {
            key,
            position
        };

        if (killed) {
            this.spawnKey(config);

            if (behavior == BEHAVIOR.FLYING)
                this.audio.play("ghost_dead", {
                    pitch: 0.8,
                    fadeIn: 0.5,
                    fadeOut: 0.5
                });

            else if (behavior == BEHAVIOR.WALKING)
                this.audio.play("tree_dead", {
                    pitch: 1.5,
                    fadeIn: 0.5,
                    fadeOut: 0.5
                });

        } else {

            // toca sons de dano
            if (behavior == BEHAVIOR.FLYING)
                this.audio.play("ghost_damage", {
                    pitch: 1.3,
                    fadeIn: 0.5,
                    fadeOut: 0.5
                });

            else if (behavior == BEHAVIOR.WALKING)
                this.audio.play("tree_damage", {
                    pitch: 1.5,
                    fadeIn: 0.5,
                    fadeOut: 0.5
                });
        }
    }

    findClosestEnemyHit(ray, maxDistance) {
        let closest = null;
        let closestDist = Infinity;

        const hitPoint = new THREE.Vector3();

        // verifica se algum inimigo foi atingido nesse frame
        for (const enemy of this.enemies) {
            if (!enemy.enabled)
                continue;

            if (enemy.life <= 0)
                continue;

            if (!ray.intersectBox(enemy.hitbox, hitPoint))
                continue;

            const distanceToEnemy = ray.origin.distanceTo(hitPoint);

            if (distanceToEnemy <= maxDistance && distanceToEnemy < closestDist) {
                closestDist = distanceToEnemy;
                closest = enemy;
            }
        }

        return {
            enemy: closest,
            distanceToEnemy: closestDist
        };
    }

    resolveBulletCollision(bullet) {
        // se a bala já morreu por distância, não testa nada
        if (!bullet.alive)
            return;

        // pego o raio e a distância percorrida em relação ao último frame
        const { ray, distance } = bullet.getSweep();

        if (distance === 0)
            return;

        // vê se a distância em que o raio intercepta a parede é menor ou igual
        // à que ele percorreu
        const wall = this.worldOctree.rayIntersect(ray);
        let distanceToWall = Infinity;

        if (wall && wall?.distance <= distance) {
            distanceToWall = wall.distance;
        }

        // bala do jogador
        if (bullet.entityOrigin != "ENEMY") {

            const { enemy, distanceToEnemy } = this.findClosestEnemyHit(ray, distance);

            // inimigo estava na frente da parede
            if (enemy && distanceToEnemy < distanceToWall) {
                this.onBulletHitEnemy(bullet, enemy);
            }
            // bateu na parede
            else if (distanceToWall !== Infinity) {
                bullet.destroy();
            }
        }
        // bala do inimigo
        else {

            const distanceToPlayer = this.findPlayerHit(ray, distance);

            if (distanceToPlayer !== null && distanceToPlayer < distanceToWall) {
                this.onBulletHitPlayer(bullet);
            }
            else if (distanceToWall !== Infinity) {
                bullet.destroy();
            }
        }
    }

    findPlayerHit(ray, maxDistance) {

        const capsule = this.player.physics.playerCollider;
        const closestRay = new THREE.Vector3();
        const closestSegment = new THREE.Vector3();

        const distanceSq = ray.distanceSqToSegment(
            capsule.start,
            capsule.end,
            closestRay,
            closestSegment
        );

        // Não houve interseção com o volume da Capsule
        if (distanceSq > capsule.radius * capsule.radius) {
            return null;
        }

        // Distância entre a origem do raio e o ponto mais próximo
        const distance = ray.origin.distanceTo(closestRay);

        if (distance > maxDistance) return null;

        return distance;
    }

    onBulletHitPlayer(bullet) {
        bullet.destroy();
        this.playerTakeDamage();
    }

    shoot() {
        if (!this.ready) return;
        if (this.state.current !== GAME_STATES.PLAYING) return;
        if (this.cameraMode !== CAMERA.PLAYER) return;
        if (!this.pointerControls.isLocked) return;
        if (this.isShieldUp || !this.gun.isReady()) return;   // novo
        if (!this.canShoot) return;

        this.gun.shoot(
            this.scene,
            this.playerCamera,
            this.bullets,
            this.worldOctree
        );

        this.audio.play('shoot');

        this.canShoot = false;
        this.timerToShoot = 0;
    }

    playerTakeDamage() {

        if (this.state.isInvencible)
            return;

        // cai em 10% no normal
        const damageRatio = this.isShieldUp ? 0.01 * this : 0.1;
        const damage = damageRatio * this.player.maxLife;

        this.player.life -= damage

        this.audio.play("player_damage", {
            pitch: 1.3
        });

        if (this.player.life <= 0) {
            this.player_killed();
        }
    }

    // chamada para quando a chave é spawnada no ambiente depois da morte
    // do inimigo
    spawnKey(config) {
        const key = new Key(this.scene, config);

        key.sound = this.audio.createPositional(
            'key_floating',
            key.mesh
        );

        this.keysEntity.push(key);
    }

    // método novo
    setShield(up) {
        // só levanta o escudo jogando, na câmera do jogador
        const canUse = this.state.current === GAME_STATES.PLAYING &&
                    this.cameraMode === CAMERA.PLAYER;
        this.isShieldUp = up && canUse;
    }

    // ------------------------------------------------------------------
    // Eventos
    // ------------------------------------------------------------------

    // função para organizar melhor os eventos do jogo
    // criado pra tratar caso do receptáculo consumir as chaves
    handleEvent(event) {

        const { type, body } = event;

        switch (type) {
            case EVENTS.CONSUME_KEY:
                return this.handleConsumeKey(body);

            case EVENTS.ENEMY_SHOOT:
                this.handleEnemyShoot(body);
                break;

            case EVENTS.SPAWN_KEY_ENTITY:
                return this.handleSpawnKeyEntity(body);

            case EVENTS.OPEN_GATE:
                return this.handleOpenGate(body);

            case EVENTS.SWITCH_DOOR:
                return this.handleSwitchDoor(body);

            case EVENTS.START_GAME:
                this.start();
                break;

            case EVENTS.RESUME_GAME:
                this.resume();
                break;

            case EVENTS.END_GAME:
                this.ending();
                break;

            case EVENTS.RESTART_GAME:
                this.restart();
                break;

            default:
                alert("Evento desconhecido disparado!");
                break;
        }
    }

    handleConsumeKey(body) {
        const { key } = body;

        // remove a chave e retorna se deu certo
        if (this.keys.has(key)) {
            this.keys.delete(key);
            this.updateKeys();
            return true;
        }

        return false;
    }

    handleEnemyShoot(body) {

        // não faz sentido atirar nesse modo
        if (this.state.isInvencible)
            return;

        const { bullet, behavior } = body;

        if(behavior == BEHAVIOR.FLYING)
            this.audio.play("ghost_shoot", { fadeOut: 0.1, pitch: 1.5, fadeOut: 0.1 })
        else this.audio.play("tree_shoot", { fadeOut: 0.1, fadeOut: 0.1 })

        bullet.mesh.visible = true;
        this.bullets.push(bullet);
    }

    handleSpawnKeyEntity(body) {

        const { key } = body;

        if (!key) return false;

        // Evita adicionar a mesma entidade duas vezes
        if (this.keysEntity.includes(key))
            return false;

        // Configura o áudio posicional
        key.sound = this.audio.createPositional(
            'key_on_pedestal',
            key.mesh
        );

        this.keysEntity.push(key);

        this.audio.play("key_putted", {
            pitch: 0.8,
            fadeIn: 0.5,
            fadeOut: 1.5,
        });

        return true;
    }

    handleOpenGate(body) {

        this.audio.play("open_gate", {
            pitch: 0.7,
            fadeIn: 0.5,
            fadeOut: 2
        });

        this.readyToFinish = true;
    }

    handleSwitchDoor(body) {
        const { open } = body;

        if (open) {
            this.audio.stop("close_door");
            this.audio.play("open_door", {
                pitch: 0.7,
                fadeIn: 0.5,
                fadeOut: 0.5
            });
        }
        else {
            this.audio.stop("open_door");
            this.audio.play("close_door", {
                pitch: 0.7,
                fadeIn: 0.5,
                fadeOut: 0.5
            });
        }
    }

    collectAllKeys() {
        if (!this.ready) return;

        if (!this.gotAllKeys) {
            // Salva uma cópia do estado atual
            this.keysSave = new Set(this.keys);

            // Adiciona todas as chaves
            this.keys = new Set(Object.values(KEYS));

            this.gotAllKeys = true;
        } else {
            // Restaura o estado anterior
            this.keys = new Set(this.keysSave);

            this.gotAllKeys = false;
        }

        this.updateKeys();
    }

    createEnemy(area, config) {
        return new Enemy(this.scene, area, {
            ...config,
            model: this.models[config.model],
            bulletModel: this.models[config.bulletModel],
        });
    }

    toggleInvincibleMode() {
        this.state.isInvencible = !this.state.isInvencible;
    }
}
