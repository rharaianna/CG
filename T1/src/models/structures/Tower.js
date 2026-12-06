import * as THREE from "three"
import { Model } from "../Model.js"
import { Evaluator, Brush, SUBTRACTION } from 'three-bvh-csg';
import { applyHolesToTower } from "../../utils/CSGModifiers.js";
import { materials, createStoneMaterial, createBoxFaceMaterials } from "../material.configs.js";
import { Torch } from "../structures/Torch.js";

const evaluator = new Evaluator();

export class Tower extends Model {
    constructor(x, y, z, material, height, radius, innerRadius, radialSegments, brickHeight, config, pocketDepth = height / 3, ceilY, ceilHeight, merlonMaterial = material, torchConfig) {
        super(x, y, z, material)

        this.raio = radius;
        this.altura = height;
        this.material = material;

        const geometry = new THREE.CylinderGeometry(radius, radius, height, radialSegments)
        const innerGeometry = new THREE.CylinderGeometry(innerRadius + (radius - innerRadius) / 2, innerRadius + (radius - innerRadius) / 2, ceilHeight, radialSegments)
        const towerMaterial = createStoneMaterial(
            (Math.PI * 2 * radius) / 6,
            height / 6
        )

        let cylinder = new THREE.Mesh(geometry, towerMaterial)
        let floor = new THREE.Mesh(innerGeometry, materials.rotten_wood)
        let ceil = new THREE.Mesh(innerGeometry, createStoneMaterial(2, 2))

        const brickWidth = 0.2 * radius
        const brickDepth = 0.6 * radius
        const merlonsNumber = 8
        const merlonGeometry = new THREE.BoxGeometry(brickWidth, brickHeight, brickDepth)
        const merlonMaterials = createBoxFaceMaterials(merlonMaterial, brickWidth, brickHeight, brickDepth)

        // adiciona os merloes no c
        for (let i = 0; i < merlonsNumber; i++) {

            const angle = (i / merlonsNumber) * Math.PI * 2
            const merlon = new THREE.Mesh(merlonGeometry, merlonMaterials)

            merlon.position.set(
                Math.cos(angle) * radius,
                y,
                Math.sin(angle) * radius
            )

            merlon.rotation.y = -angle
            this.object.add(merlon)
        }

        if (!!config) {
            // Cilindro externo

            let towerBrush = new Brush(geometry, material);

            // Se houver innerRadius válido, oca a torre diretamente
            if (innerRadius > 0) {
                const safeInnerRadius = Math.min(innerRadius, radius - 0.1);

                if (safeInnerRadius > 0) {
                    const overshoot = 1;              // quanto passa do topo (garante corte limpo)
                    const cutHeight = pocketDepth + overshoot;

                    const innerGeo = new THREE.CylinderGeometry(
                        safeInnerRadius, safeInnerRadius, cutHeight, radialSegments
                    );
                    const innerBrush = new Brush(innerGeo);

                    // base do corte em (height/2 - pocketDepth), topo acima da face superior da torre
                    innerBrush.position.y = height / 2 - pocketDepth + cutHeight / 2;
                    innerBrush.updateMatrixWorld();   // necessário para o CSG enxergar a posição

                    floor.position.y = ceilY - y + 0.2;
                    ceil.position.y = height - y ;

                    towerBrush = evaluator.evaluate(towerBrush, innerBrush, SUBTRACTION);
                }
            }

            if (!!config)
                cylinder = applyHolesToTower(towerBrush, radius, innerRadius > 0 ? innerRadius : 0, height, {
                    ...config,
                    material: towerMaterial
                });

        }

        this.object.add(cylinder)
        this.object.add(floor)
        this.object.add(ceil)

        this.material = material;
        this.oca = !!config && innerRadius > 0;
        this.raioInterno = Math.min(innerRadius, radius - 0.1);
        this.pisoY = floor.position.y + ceilHeight / 2 ;   // topo do piso interno
        this.torches = [];
    }

    addTorches(config = {}) {
        this.torches = Torch.addToRound(this.object, this.material, {
            raio: this.raio, alturaTorre: this.altura, ...config
        });
    }

    addInnerTorches(config = {}) {
        if (!this.oca) {
            console.warn("Torre maciça: não há interior para colocar tochas");
            return;
        }

        this.torches.push(...Torch.addInsideRound(this.object, this.material, {
            raioInterno: this.raioInterno,
            base: this.pisoY,
            ...config
        }));
    }
}
