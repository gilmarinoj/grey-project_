import { init3D } from './three-scene.js';
import { filter3D } from './three-layouts.js';

// Variable que compartiremos con los demás archivos
export let elementData = [];
let currentCategory = 'all'; // Recordamos la categoría activa
let currentSearchQuery = '';  // Recordamos lo que se está escribiendo

export async function init() {
    try {
        const response = await fetch('PeriodicTableJSON.json');
        if (!response.ok) throw new Error("No se pudo leer el archivo");
        const data = await response.json();
        elementData = data.elements;

        // Renderizamos la vista 2D inicial
        renderElements('all');
        renderPetro();
    } catch (e) {
        console.error(e);
        const grid = document.getElementById('elements-grid');
        if (grid) grid.innerHTML = `<div class="error">Error al cargar datos.</div>`;
    }
}

export function getCategoryType(category) {
    if (!category) return 'desconocido';
    const cat = category.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    const metals = ['metal', 'lantanido', 'actinido'];
    const nonMetals = ['no metal', 'gas noble'];

    if (cat.includes('metaloide')) return 'metaloide';
    if (nonMetals.some(nm => cat.includes(nm))) return 'nonmetal';
    if (metals.some(m => cat.includes(m))) return 'metal';
    return 'nonmetal';
}

export const cleanText = (text) => 
    text.toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "");

export function renderElements() {
    const grid = document.getElementById('elements-grid');
    if (!grid) return;
    grid.innerHTML = '';

    // Normalizamos la búsqueda una sola vez para ahorrar procesador
    const searchClean = cleanText(currentSearchQuery);

    elementData.forEach(el => {
        const type = getCategoryType(el.category);
        
        // Normalizamos los datos del elemento
        const nameClean = cleanText(el.name);
        const symbolClean = cleanText(el.symbol);
        const number = el.number.toString();

        const matchesCategory = (currentCategory === 'all' || type === currentCategory);
        
        // Comparación inteligente (sin tildes)
        const matchesSearch = nameClean.includes(searchClean) || 
                              symbolClean.includes(searchClean) || 
                              number === searchClean;

        if (matchesCategory && matchesSearch) {
            const card = document.createElement('div');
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
            card.onclick = () => showModal(el);
            grid.appendChild(card);
        }
    });

    import('./three-layouts.js').then(module => {
        if (module.objects && module.objects.length > 0) {
            module.filter3D(currentCategory, currentSearchQuery);
        }
    });

    filter3D(currentCategory, currentSearchQuery);
}

export async function renderPetro() {
    try {
        const response = await fetch('ProductsPetroTableJSON.json');
        const petroProducts = await response.json();
        const container = document.getElementById('petro-list');
        if (!container) return;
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
    } catch (e) {
        console.error("Error cargando petroquímica:", e);
    }
}

// Lógica de los botones de filtro
// Actualizamos la categoría y refrescamos
export function applyFilter(f, btn) {
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    
    currentCategory = f; // Guardamos la elección
    renderElements();    // Ejecutamos el render con el nuevo filtro
}

export function showTab(id, btn) {
    // 1. Ocultar todos los contenidos y quitar clases activas
    document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));

    // 2. Mostrar la pestaña seleccionada
    const targetContent = document.getElementById(id);
    if (targetContent) targetContent.classList.add('active');
    if (btn) btn.classList.add('active');

    // --- NUEVA LÓGICA PARA LA BARRA DE BÚSQUEDA ---
    const searchBar = document.querySelector('.search-container');
    if (searchBar) {
        // Si la pestaña es 'tab-petro', ocultamos la búsqueda. Si no, la mostramos.
        if (id === 'tab-petro') {
            searchBar.style.display = 'none';
        } else {
            searchBar.style.display = 'flex'; // O 'block', según tu CSS
        }
    }
    // ----------------------------------------------

    // 3. Lógica específica para la pestaña 3D
    if (id === 'tab-3d') {
        if (typeof window.init3D === 'function') {
            window.init3D();
            import('./three-scene.js').then(m => m.resize3D());
        }
    }
}

export function showModal(el) {
    console.log("Ejecutando showModal para:", el.name);

    let modal = document.getElementById('element-modal');

    if (!modal) {
        console.log("Creando nuevo contenedor modal-overlay");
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

    document.getElementById('close-modal').onclick = () => {
        modal.style.display = 'none';
    };

    modal.onclick = (e) => {
        if (e.target === modal) modal.style.display = 'none';
    };
}

export function handleSearch(query) {
    currentSearchQuery = query.toLowerCase().trim(); // Guardamos el texto
    renderElements(); // Ejecutamos el render con la búsqueda aplicada
}