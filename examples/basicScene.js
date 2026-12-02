import * as THREE from 'three';
import { OrbitControls } from '../build/jsm/controls/OrbitControls.js';
import {
  initRenderer,
  initCamera,
  initDefaultBasicLight,
  setDefaultMaterial,
  InfoBox,
  onWindowResize,
  createGroundPlaneXZ
} from "../libs/util/util.js";

let scene, renderer, camera, material, light, orbit; // Initial variables
scene = new THREE.Scene();    // Create main scene
renderer = initRenderer();    // Init a basic renderer
material = setDefaultMaterial(); // create a basic material
light = initDefaultBasicLight(scene); // Create a basic light to illuminate the scene
camera = initCamera(new THREE.Vector3(0, 15, 30)); // Init camera in this position
scene.add(camera); // Add camera to the scene
orbit = new OrbitControls(camera, renderer.domElement); // Enable mouse rotation, pan, zoom etc.

// Listen window size changes
window.addEventListener('resize', function () { onWindowResize(camera, renderer) }, false);

// Show axes (parameter is size of each axis)
let axesHelper = new THREE.AxesHelper(12);
scene.add(axesHelper);

// create the ground plane
let plane = createGroundPlaneXZ(20, 20)
scene.add(plane);



let radius = 3
let comp = 5

let r1 = 1
let r2 = 0.5
let h = 5

let r11 = 0.2





const haste_geometry = new THREE.CylinderGeometry(r11, r11, 10, 32)
const torch_geometry = new THREE.CylinderGeometry(r1, r2, h, 32)

const haste1 = new THREE.Mesh(haste_geometry, material)
const haste2 = new THREE.Mesh(haste_geometry, material)
const torch = new THREE.Mesh(torch_geometry, material)




torch.add(haste1)
torch.add(haste2)

torch.translateY(h/2 + 2)
torch.rotateZ(-Math.PI/6)

haste1.rotateZ(Math.PI/6)
haste1.translateX(0.5)

haste2.rotateZ(Math.PI/2)
haste2.translateX(-1)

scene.add(torch);


// Use this to show information onscreen
let controls = new InfoBox();
controls.add("Basic Scene");
controls.addParagraph();
controls.add("Use mouse to interact:");
controls.add("* Left button to rotate");
controls.add("* Right button to translate (pan)");
controls.add("* Scroll to zoom in/out.");
controls.show();

render();
function render() {
  requestAnimationFrame(render);
  renderer.render(scene, camera) // Render scene
}