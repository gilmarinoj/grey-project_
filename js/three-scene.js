import * as THREE from '../lib/three.module.js';
import { CSS3DRenderer } from '../lib/CSS3DRenderer.js';
import { TrackballControls } from '../lib/TrallbackControls.js'; // Ojo: verifica si el nombre es Trallback o Trackball
import TWEEN from '../lib/tween.esm.js';

// Importamos lo que necesitamos de la UI
import { elementData, getCategoryType, showModal } from './ui-render.js';
// Importaremos estas funciones en la Fase 4, pero las dejamos referenciadas
import { createElements3D, createLayouts, transformLayout, objects } from './three-layouts.js';

export let camera, scene, renderer, controls;

export function init3D() {
    if (renderer) return; // Evitar duplicados

    const container = document.getElementById('container-3d');
    if (!container) return;

    console.log("Iniciando 3D en contenedor:", container);

    camera = new THREE.PerspectiveCamera(40, container.clientWidth / container.clientHeight, 1, 10000);
    camera.position.z = 3000;
    scene = new THREE.Scene();

    renderer = new CSS3DRenderer();
    renderer.setSize(container.clientWidth, container.clientHeight);

    renderer.domElement.style.position = 'absolute';
    renderer.domElement.style.top = '0';
    renderer.domElement.style.pointerEvents = 'auto';
    container.appendChild(renderer.domElement);

    controls = new TrackballControls(camera, renderer.domElement);
    controls.minDistance = 500;
    controls.maxDistance = 6000;

    // Estas funciones vivirán en el archivo de Layouts (Fase 4)
    createElements3D(scene, elementData, getCategoryType, showModal);
    createLayouts();
    transformLayout('table');

    import('./three-layouts.js').then(module => {
        // Usamos las variables globales de ui-render para sincronizar
        module.filter3D(window.currentCategory || 'all', window.currentSearchQuery || '');
    });

    animate();
}

function animate() {
    requestAnimationFrame(animate);
    TWEEN.update();
    controls.update();
    renderer.render(scene, camera);
}

let resizeTimeout;

export function resize3D() {
    if (!renderer) return;

    // Si ya hay un temporizador en marcha, lo cancelamos
    clearTimeout(resizeTimeout);

    // Programamos el redimensionamiento para que ocurra 100ms después de dejar de mover la ventana
    resizeTimeout = setTimeout(() => {
        const container = document.getElementById('container-3d');
        if (!container) return;

        camera.aspect = container.clientWidth / container.clientHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(container.clientWidth, container.clientHeight);

        console.log("Resize optimizado ejecutado");
    }, 100);
}

// Opcional: Escuchar el evento de la ventana automáticamente
window.addEventListener('resize', resize3D);