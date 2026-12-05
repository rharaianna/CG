import * as THREE from 'three';

// Controlador que acompanha o carregamento das texturas
export const textureLoadingManager = new THREE.LoadingManager();

// Promise que só "termina" quando todas as texturas carregarem
export const texturesReady = new Promise((resolve) => {
    
    // Quando tudo terminar de carregar, avisa que a Promise está pronta
    textureLoadingManager.onLoad = function () {
        resolve();
    };

});
