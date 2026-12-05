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

let torch_top_radius = 1
let torch_bottom_radius = .5
let torch_height = 6

let haste_radius = 0.2
let haste_height = torch_height/2

let lustre_radius = 2
let lustre_height = 0.3


const lustre_geometry = new THREE.CylinderGeometry(lustre_radius, lustre_radius, lustre_height, 32) 
const haste_geometry = new THREE.CylinderGeometry(haste_radius, haste_radius, haste_height, 32)
const torch_geometry = new THREE.CylinderGeometry(torch_top_radius, torch_bottom_radius, torch_height, 32)

const lustre = new THREE.Mesh(lustre_geometry, material)
const haste1 = new THREE.Mesh(haste_geometry, material)
const haste2 = new THREE.Mesh(haste_geometry, material)
const torch = new THREE.Mesh(torch_geometry, material)


let torch_inclination = -Math.PI/8
let haste_rotation = -(Math.PI/2 + torch_inclination)
let haste_transY = -haste_height/(haste_height-0.5)

torch.add(haste1)
torch.add(haste2)

torch.translateY(torch_height/2 + 2)
torch.rotateZ(torch_inclination)

haste1.rotateZ(haste_rotation)
haste1.translateX(torch_height/12)
haste1.translateY(haste_transY)

haste2.rotateZ(haste_rotation)
haste2.translateX(-torch_height/6)
haste2.translateY(haste_transY)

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