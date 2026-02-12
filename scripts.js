import * as THREE from 'https://unpkg.com/three@0.160.0/build/three.module.js';
import { CSS3DRenderer, CSS3DObject } from 'https://unpkg.com/three@0.160.0/examples/jsm/renderers/CSS3DRenderer.js';
import { TrackballControls } from 'https://unpkg.com/three@0.160.0/examples/jsm/controls/TrackballControls.js';
import TWEEN from 'https://unpkg.com/@tweenjs/tween.js@18.6.4/dist/tween.esm.js';


let elementData = [];
let camera, scene, renderer, controls;
let objects = [];
let targets = { table: [], sphere: [], helix: [], grid: [] };


async function init() {
    try {
        const response = await fetch('PeriodicTableJSON.json');
        if (!response.ok) throw new Error("No se pudo leer el archivo");
        const data = await response.json();
        elementData = data.elements;
        renderElements('all');
        renderPetro();
    } catch (e) {
        console.error(e);
        document.getElementById('elements-grid').innerHTML = `<div class="error">Error al cargar datos.</div>`;
    }
}

function getCategoryType(category) {
    if (!category) return 'desconocido';

    // Normalizamos: minúsculas y quitamos tildes
    const cat = category.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

    const metals = ['metal', 'lantanido', 'actinido'];
    const nonMetals = ['no metal', 'gas noble'];

    // 1. Los metaloides son un grupo específico, van primero.
    if (cat.includes('metaloide')) return 'metaloide';

    // 2. IMPORTANTE: Buscamos primero "no metal". 
    // Si buscamos "metal" primero, encontrará el "metal" que hay dentro de "no metal".
    if (nonMetals.some(nm => cat.includes(nm))) return 'nonmetal';

    // 3. Ahora que estamos seguros de que no es un "no metal", buscamos metales.
    if (metals.some(m => cat.includes(m))) return 'metal';

    return 'nonmetal';
}

function renderElements(filter) {
    const grid = document.getElementById('elements-grid');
    if (!grid) return; // Seguridad por si el ID no existe
    grid.innerHTML = '';

    elementData.forEach(el => {
        const type = getCategoryType(el.category);

        if (filter === 'all' || type === filter) {
            const card = document.createElement('div');
            // Asegúrate de que en tu CSS existan clases como .cat-metal, .cat-nonmetal, etc.
            card.className = `element-card cat-${type.toLowerCase()}`;

            card.innerHTML = `
                    <span class="at-num">${el.number}</span>
                    <span class="at-atomic_mass">${el.atomic_mass}</span>
                    <span class="symbol">${el.symbol}</span>
                    <span class="el-name">${el.name}</span>
                    <div class="el-info">
                        <b>Valencias:</b><br>${el.valencia}<br>
                        <small>${el.category}</small>
                    </div>
                `;
            grid.appendChild(card);
        }
    });
}

async function renderPetro() {
    const response = await fetch('ProductsPetroTableJSON.json');
    const petroProducts = await response.json();
    const container = document.getElementById('petro-list');
    petroProducts.forEach(p => {
        const tags = p.e.map(el => `<span class="comp-tag">${el}</span>`).join('');
        container.innerHTML += `
                <tr>
                    <td><b>${p.n}</b></td>
                    <td><code>${p.f}</code></td>
                    <td>${tags}</td>
                    <td>${p.u}</td>
                </tr>
            `;
    });
}

window.showTab = function (id, btn) {
    // 1. Ocultar todos los contenidos y quitar clases activas de botones
    document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));

    // 2. Mostrar la pestaña seleccionada
    const targetContent = document.getElementById(id);
    targetContent.classList.add('active');
    btn.classList.add('active');

    // 3. Lógica específica para la pestaña 3D
    if (id === 'tab-3d') {
        if (!renderer) {
            // Si es la primera vez, inicializamos
            init3D();
        } else {
            // Si ya existe, forzamos al renderizador a tomar el tamaño correcto
            const container = document.getElementById('container-3d');
            camera.aspect = container.clientWidth / container.clientHeight;
            camera.updateProjectionMatrix();
            renderer.setSize(container.clientWidth, container.clientHeight);
        }
    }
};

function applyFilter(f, btn) {
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    renderElements(f);
}

window.onload = init;
window.applyFilter = applyFilter;
window.showTab = showTab;
window.transformLayout = transformLayout;
window.init3D = init3D;

function init3D() {
    if (renderer) return;
    const container = document.getElementById('container-3d');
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
    renderer.domElement.addEventListener('pointerdown', (e) => {
    if (e.target !== renderer.domElement) {
        // Si tocamos una tarjeta, no dejamos que el control tome el foco total inmediatamente
    }
}, { passive: true });

    controls = new TrackballControls(camera, renderer.domElement); 
    controls.minDistance = 500;
    controls.maxDistance = 6000;

    console.log("Controles vinculados a:", renderer.domElement);

    createElements3D();
    createLayouts();
    transformLayout('table');
    animate();
}

function animate() {
    requestAnimationFrame(animate);

    TWEEN.update();
    controls.update();
    renderer.render(scene, camera);
}

function createElements3D() {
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

        // 1. EL TRUCO: Detenemos el evento 'pointerdown' para que los controles 
        // de la cámara NO se activen cuando tocas una tarjeta.
        element.addEventListener('pointerdown', (e) => {
            e.stopPropagation();
        });

        // 2. Usamos el evento 'click' estándar. Como detuvimos el pointerdown,
        // este evento ahora llegará limpio y abrirá la modal.
        element.addEventListener('click', (e) => {
            console.log(`¡Click detectado con éxito en: ${el.name}!`);
            showModal(el);
        });

        const objectCSS = new CSS3DObject(element);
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

function createLayouts() {
    const vector = new THREE.Vector3();
    const spherical = new THREE.Spherical();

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

function showModal(el) {
    console.log("Ejecutando showModal para:", el.name); // LOG 4

    let modal = document.getElementById('element-modal');

    if (!modal) {
        console.log("Creando nuevo contenedor modal-overlay"); // LOG 5
        modal = document.createElement('div');
        modal.id = 'element-modal';
        modal.className = 'modal-overlay';
        document.body.appendChild(modal);
    }

    const type = getCategoryType(el.category);
    modal.className = `modal-overlay`;

    modal.innerHTML = `
        <div class="modal-content cat-${type}">
            <span class="close-button" id="close-modal">&times;</span>
            <div class="modal-header">
                <span class="at-num">#${el.number}</span>
                <h2>${el.name}</h2>
            </div>
            <div class="modal-body">
                <div class="big-symbol">${el.symbol}</div>
                <div class="details">
                    <p><b>Categoría:</b> ${el.category}</p>
                    <p><b>Peso Atómico:</b> ${el.atomic_mass} u</p>
                    <p><b>Valencias:</b> ${el.valencia}</p>
                    <p><b>Resumen:</b> ${el.summary ? el.summary.substring(0, 150) : 'Sin resumen disponible'}</p>
                </div>
            </div>
        </div>
    `;

    modal.style.display = 'flex';
    console.log("Modal debería ser visible ahora (display: flex)"); // LOG 6

    document.getElementById('close-modal').onclick = () => {
        modal.style.display = 'none';
    };

    modal.onclick = (e) => {
        if (e.target === modal) modal.style.display = 'none';
    };
}

function transformLayout(type) {
    TWEEN.removeAll();

    objects.forEach((object, i) => {
        const target = targets[type][i];

        new TWEEN.Tween(object.position)
            .to({
                x: target.position.x,
                y: target.position.y,
                z: target.position.z
            }, 2000)
            .easing(TWEEN.Easing.Exponential.InOut)
            .start();

        new TWEEN.Tween(object.rotation)
            .to({
                x: target.rotation.x,
                y: target.rotation.y,
                z: target.rotation.z
            }, 2000)
            .easing(TWEEN.Easing.Exponential.InOut)
            .start();
    });
}
