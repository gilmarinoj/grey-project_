import { init, applyFilter, showTab, showModal, handleSearch } from './ui-render.js';
import { transformLayout } from './three-layouts.js';
import { init3D } from './three-scene.js'; // <-- Nueva importación


// Hacemos que la función sea visible para los botones del HTML
window.applyFilter = applyFilter;
window.showTab = showTab;
window.showModal = showModal; // Para que las tarjetas 2D puedan abrirla
window.init3D = init3D; // <-- Exponemos init3D al window
window.transformLayout = transformLayout;
window.handleSearch = handleSearch;

// Iniciamos la carga de datos
window.onload = init;
