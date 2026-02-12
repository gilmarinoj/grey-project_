import * as THREE from '../lib/three.module.js';
import { CSS3DObject } from '../lib/CSS3DRenderer.js';
import TWEEN from '../lib/tween.esm.js';

import { getCategoryType, cleanText } from './ui-render.js';

export let objects = [];
export let targets = { table: [], sphere: [], helix: [], grid: [] };

export function createElements3D(scene, elementData, getCategoryType, showModal) {
    elementData.forEach((el, i) => {
        const element = document.createElement('div');
        element.className = 'element-3d';
        
        const type = getCategoryType(el.category);
        const color = type === 'metal' ? 'rgba(0,127,127,0.7)' :
                      type === 'metaloide' ? 'rgba(127,100,0,0.7)' : 'rgba(25,100,25,0.7)';
        element.style.backgroundColor = color;

        element.innerHTML = `
            <div class="number">${el.number}</div>
            <div class="weight">${el.atomic_mass.toFixed(2)}</div>
            <div class="symbol">${el.symbol}</div>
            <div class="name">${el.name}</div>
            <div class="valence">${el.valencia || 'N/A'}</div>
        `;

        element.addEventListener('pointerdown', (e) => {
            e.stopPropagation();
        });

        element.addEventListener('click', (e) => {
            console.log(`¡Click detectado en: ${el.name}!`);
            showModal(el);
        });

        const objectCSS = new CSS3DObject(element);
        objectCSS.elementData = el;

        objectCSS.position.set(
            Math.random() * 4000 - 2000,
            Math.random() * 4000 - 2000,
            Math.random() * 4000 - 2000
        );
        
        scene.add(objectCSS);
        objects.push(objectCSS);

        const objectTable = new THREE.Object3D();
        objectTable.position.x = (el.xpos * 140) - 1330;
        objectTable.position.y = -(el.ypos * 180) + 990;
        targets.table.push(objectTable);
    });
}

export function createLayouts() {
    const vector = new THREE.Vector3();
    const spherical = new THREE.Spherical();

    // Esfera
    objects.forEach((obj, i) => {
        const phi = Math.acos(-1 + (2 * i) / objects.length);
        const theta = Math.sqrt(objects.length * Math.PI) * phi;
        const sphereObj = new THREE.Object3D();
        spherical.set(800, phi, theta);
        sphereObj.position.setFromSpherical(spherical);
        vector.copy(sphereObj.position).multiplyScalar(2);
        sphereObj.lookAt(vector);
        targets.sphere.push(sphereObj);
    });

    // Hélice
    objects.forEach((obj, i) => {
        const helixObj = new THREE.Object3D();
        helixObj.position.set(
            Math.sin(i * 0.5) * 900,
            -(i * 8) + 450,
            Math.cos(i * 0.5) * 900
        );
        helixObj.lookAt(new THREE.Vector3(helixObj.position.x * 2, helixObj.position.y, helixObj.position.z * 2));
        targets.helix.push(helixObj);
    });

    // Grid
    objects.forEach((obj, i) => {
        const gridObj = new THREE.Object3D();
        gridObj.position.set(
            ((i % 5) * 400) - 800,
            (-(Math.floor(i / 5) % 5) * 400) + 800,
            (Math.floor(i / 25)) * 1000 - 2000
        );
        targets.grid.push(gridObj);
    });
}

export function transformLayout(type) {
    TWEEN.removeAll();
    objects.forEach((object, i) => {
        const target = targets[type][i];
        new TWEEN.Tween(object.position)
            .to({ x: target.position.x, y: target.position.y, z: target.position.z }, 2000)
            .easing(TWEEN.Easing.Exponential.InOut)
            .start();

        new TWEEN.Tween(object.rotation)
            .to({ x: target.rotation.x, y: target.rotation.y, z: target.rotation.z }, 2000)
            .easing(TWEEN.Easing.Exponential.InOut)
            .start();
    });
}

export function filter3D(currentCategory, currentSearchQuery) {
    const searchClean = cleanText(currentSearchQuery);

    objects.forEach((obj) => {
        const elData = obj.elementData;
        const type = getCategoryType(elData.category);
        
        const nameClean = cleanText(elData.name);
        const symbolClean = cleanText(elData.symbol);
        const number = elData.number.toString();

        const matchesCategory = (currentCategory === 'all' || type === currentCategory);
        const matchesSearch = nameClean.includes(searchClean) || 
                              symbolClean.includes(searchClean) || 
                              number === searchClean;

        if (matchesCategory && matchesSearch) {
            obj.element.style.opacity = "1";
            obj.element.style.zIndex = "10";
            obj.element.style.filter = "brightness(1.2)";
            obj.scale.set(1, 1, 1); // Escala normal para evitar amontonamiento
        } else {
            obj.element.style.opacity = "0.15"; 
            obj.element.style.zIndex = "1";
            obj.element.style.filter = "brightness(0.5) grayscale(1)";
            obj.scale.set(0.8, 0.8, 0.8);
        }
    });
}