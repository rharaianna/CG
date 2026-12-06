import * as THREE from "three";
import { Model } from "../Model.js";
import { applyHolesToWall } from "../../utils/CSGModifiers.js";
import { materials, createBoxFaceMaterials } from "../material.configs.js";
import { Torch } from "./Torch.js";

export class Wall extends Model {
    constructor(x, y, z, material, width, height, depth, windowsConfig, torchConfig = {}) {
        super(x, y, z, material);

        this.x = x;
        this.y = y;
        this.z = z;
        this.material = material;
        this.width = width;
        this.height = height;
        this.depth = depth;

        const geometry = new THREE.BoxGeometry(width, height, depth);
        const wallMaterials = createBoxFaceMaterials(materials.castleWall, width, height, depth)
        let mesh = new THREE.Mesh(geometry, wallMaterials)

        mesh = this.renderWindows(windowsConfig, mesh, material)
        this.object.add(mesh)

        this.torches = [];
        if (torchConfig !== false) this.addTorches(windowsConfig, torchConfig);
    }

    renderWindows(windowsConfig, mesh, material) {
        if (!!windowsConfig) {

            const {
                linhas = 0,
                colunas = 0,
                altura = 0,
                largura = 0,
                portao = false,
                alturaPortao = 0,
                larguraPortao = 0,
                offsetX = 0,
                material = null,
                holes: customHoles = [], // Permite receber holes manuais se necessário
                towerCuts = []
            } = windowsConfig;

            //======== INICIO PARTE DAS JANELAS E PORTAO========
            const holes = [...customHoles];

            // 1. Adiciona o portão em arco (U invertido) se ativado
            if (portao && alturaPortao > 0 && larguraPortao > 0) {
                holes.push({
                    x: (this.width / 2) - (larguraPortao / 2) + offsetX,
                    y: 0,
                    width: larguraPortao,
                    height: alturaPortao,
                    type: 'arch'
                });
            }

            // Adiciona as janelas em formato de grid se especificadas
            if (linhas > 0 && colunas > 0 && altura > 0 && largura > 0) {

                const spacingX = this.width / (colunas + 1);
                const usableHeight = this.height - (portao ? alturaPortao : 0);
                const spacingY = usableHeight / (linhas + 1);
                const baseOffsetY = portao ? alturaPortao : 0;

                for (let r = 0; r < linhas; r++) {
                    for (let c = 0; c < colunas; c++) {
                        const hx = spacingX * (c + 1) - (largura / 2);
                        const hy = baseOffsetY + spacingY * (r + 1) - (altura / 2);

                        holes.push({
                            x: hx,
                            y: hy,
                            width: largura,
                            height: altura,
                            type: 'arch'
                        });
                    }
                }
            }

            // 3. Aplica os recortes apenas se houver buracos windowsConfigurados
            if (holes.length > 0) {
                mesh = applyHolesToWall(mesh, this.width, this.height, this.depth, holes, material);
            }
            //======== FIM  PARTE DAS JANELAS E PORTAO========

            if (towerCuts.length > 0) {
                mesh = applyTowerCutoutsToWall(mesh, this.width, this.height, this.depth, towerCuts, material);
            }
        }

        return mesh
    }

    addTorches(windowsConfig, { espacamento = 30, altura = 7, lados = [1], size = 0.4, posicoes } = {}) {
        const alongX = this.width >= this.depth;
        const comprimento = alongX ? this.width : this.depth;
        const espessura = alongX ? this.depth : this.width;

        // a tocha (com a chama) precisa caber na parede
        if (this.height < altura + 6.6 * size) return;

        let lista = posicoes;
        if (!lista) {
            const quantidade = Math.floor(comprimento / espacamento);
            const passo = comprimento / (quantidade + 1);
            lista = [];

            for (let i = 1; i <= quantidade; i++) {
                const ao = -comprimento / 2 + passo * i;

                const noPortao = alongX && windowsConfig?.portao &&
                    Math.abs(ao - (windowsConfig.offsetX ?? 0)) < windowsConfig.larguraPortao / 2 + 2 * size;

                if (!noPortao) lista.push(ao);
            }
        }

        const y = -this.height / 2 + altura - 5 * size;

        for (const lado of lados) {
            const fora = lado * (espessura / 2 + 2 * size);
            const rotationY = alongX
                ? (lado > 0 ? -Math.PI / 2 : Math.PI / 2)
                : (lado > 0 ? 0 : Math.PI);

            for (const ao of lista) {
                const torch = new Torch(
                    alongX ? ao : fora, y, alongX ? fora : ao,
                    this.material, size, rotationY
                );
                this.object.add(torch.object);
                this.torches.push(torch);
            }
        }
    }
}
