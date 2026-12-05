import * as THREE from "three";
import { Model } from "../Model.js";
import { materials } from "../material.configs.js";
import Fire from '../../../../libs/util/shaders/fire.js';

// carregada uma vez só e compartilhada entre todas as tochas
const FIRE_TEXTURE_PATH = new URL("../../../../assets/textures/fire.png", import.meta.url).href;
const fireTex = new THREE.TextureLoader().load(FIRE_TEXTURE_PATH);

// fora da classe
const MAX_LUZES = 8;
let totalLuzes = 0;
const LIGHT_INTENSITY = 15;

export class Torch extends Model {
    static instances = [];

    constructor(x, y, z, material, size = 0.4, rotationY = 0) {
        super(x, y, z, material);

        Torch.instances.push(this);

        const topRadius = 1;
        const bottomRadius = 0.5;
        const torchHeight = 6;
        const hasteRadius = 0.2;
        const hasteHeight = torchHeight / 2;
        const inclination = -Math.PI / 8;

        const hasteGeometry = new THREE.CylinderGeometry(hasteRadius, hasteRadius, hasteHeight, 16);
        const torchGeometry = new THREE.CylinderGeometry(topRadius, bottomRadius, torchHeight, 32);

        const torch = new THREE.Mesh(torchGeometry, materials.rotten_wood);
        const haste1 = new THREE.Mesh(hasteGeometry, materials.rotten_wood);
        const haste2 = new THREE.Mesh(hasteGeometry, materials.rotten_wood);
        torch.add(haste1, haste2);

        torch.translateY(torchHeight / 2 + 2);
        torch.rotateZ(inclination);

        const hasteRotation = -(Math.PI / 2 + inclination);
        const hasteTransY = -hasteHeight / (hasteHeight - 0.5);

        haste1.rotateZ(hasteRotation);
        haste1.translateX(torchHeight / 12);
        haste1.translateY(hasteTransY);

        haste2.rotateZ(hasteRotation);
        haste2.translateX(-torchHeight / 6);
        haste2.translateY(hasteTransY);

        this.object.add(torch);

        // ponta da tocha, já considerando a inclinação
        const tip = new THREE.Vector3(0, torchHeight / 2, 0)
            .applyEuler(torch.rotation)
            .add(torch.position);

        // FOGO: filho de this.object (e não do cilindro), para ficar em pé
        const fireSize = new THREE.Vector3(2, 4, 2);
        this.fire = new Fire(fireTex);
        this.fire.layers.set(1);
        this.fire.scale.copy(fireSize);
        this.fire.position.copy(tip);
        this.fire.position.y += fireSize.y / 2 - 0.2;
        // o shader usa o tamanho no MUNDO para calcular o passo do raio
        this.fire.setFileScale(fireSize.clone().multiplyScalar(size));
        this.fire.material.depthWrite = false;

        // cada chama começa num ponto diferente da animação
        this.seed = Math.random() * 10;
        this.fire.material.uniforms.seed = { value: this.seed };

        // o shader não ilumina o cenário, então precisa de uma luz
        this.light = new THREE.PointLight('#ff8a30', LIGHT_INTENSITY, 15, 2);
        this.light.position.copy(tip);
        this.light.position.y += 1;

        this.light = new THREE.PointLight('#ff8a30', LIGHT_INTENSITY, 15, 2);
        this.light.position.copy(tip);
        this.light.position.y += 1;
        this.light.castShadow = false;   // sombra em várias luzes pontuais não é viável

        this.object.add(this.fire, this.light);

        this.object.scale.setScalar(size);
        this.object.rotation.y = rotationY;
    }

    update(timer) {
        this.fire.update(timer);

        const t = timer.getElapsed() + this.seed;
        this.light.intensity = LIGHT_INTENSITY * (1 + 0.12 * Math.sin(t * 11) + 0.08 * Math.sin(t * 23));
    }

    // faceZ = posição Z da face; base = Y da base do bloco; lado = 1 (+Z) ou -1 (-Z)
    static addToFace(parent, material, { x, base, faceZ, lado = 1, altura = 4, size = 0.4 }) {
        const torch = new Torch(
            x,
            base + altura - 5 * size,
            faceZ + lado * 2 * size,          // afasta da face
            material,
            size,
            lado > 0 ? -Math.PI / 2 : Math.PI / 2
        );
        parent.add(torch.object);
        return torch;
    }

    static addToDoorFace(parent, material, { largura, altura, centroZ, espessura, doorConfig, config = {} }) {
        if (config === false) return [];

        const { posicoes, altura: alturaTocha = 4, size = 0.4, lado = 1 } = config;
        const temPortao = !!doorConfig && (doorConfig.portao ?? true);

        let xs = posicoes;                 // posições escolhidas por você
        if (!xs) {                         // ou cálculo automático
            xs = [0];
            if (temPortao) {
                const x = (doorConfig.larguraPortao ?? largura / 2) / 2 + 1.5;
                xs = x <= largura / 2 - 0.5 ? [-x, x] : [];
            }
        }

        return xs.map(x => Torch.addToFace(parent, material, {
            x,
            base: -altura / 2,
            faceZ: centroZ + lado * espessura / 2,
            lado,
            altura: alturaTocha,
            size
        }));
    }

    static addToRound(parent, material, { raio, alturaTorre, angulos = [90], altura = 4, size = 0.4 }) {
        return angulos.map(graus => {
            const a = THREE.MathUtils.degToRad(graus);
            const r = raio + 2 * size;

            const torch = new Torch(
                Math.cos(a) * r,
                -alturaTorre / 2 + altura - 5 * size,
                Math.sin(a) * r,
                material, size, -a
            );
            parent.add(torch.object);
            return torch;
        });
    }

    static addInsideRound(parent, material, { raioInterno, base, angulos = [0, 180], altura = 3, size = 0.4 }) {
        return angulos.map(graus => {
            const a = THREE.MathUtils.degToRad(graus);
            const r = raioInterno - 2 * size;   // afasta da parede, para dentro

            const torch = new Torch(
                Math.cos(a) * r,
                base + altura - 5 * size,       // altura a partir do piso
                Math.sin(a) * r,
                material, size,
                Math.PI - a                     // inclina para o centro
            );
            parent.add(torch.object);
            return torch;
        });
    }
}