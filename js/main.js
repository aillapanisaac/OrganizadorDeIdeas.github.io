let aventuras = [];

// Cargar aventuras desde LocalStorage o usar las de data.js
// Añadir o verificar al inicio de js/main.js
document.addEventListener('DOMContentLoaded', () => {
  // Para garantizar que cargue siempre la lista actualizada si cambió el archivo data.js
  const localVersion = localStorage.getItem('mario_hugo_version');
  const CURRENT_VERSION = "2.0"; // Incrementamos la versión con la nueva lista

  if (!localVersion || localVersion !== CURRENT_VERSION) {
    aventuras = aventurasIniciales;
    localStorage.setItem('mario_hugo_version', CURRENT_VERSION);
    guardarEnLocalStorage();
  } else {
    const localData = localStorage.getItem('mario_hugo_aventuras');
    aventuras = localData ? JSON.parse(localData) : aventurasIniciales;
  }
  
  renderizarAventuras(aventuras);
});

function calcularPuntajeTotal(plan) {
  return plan.ganas + plan.impacto + plan.costo + plan.factibilidad;
}

function renderizarAventuras(lista) {
  const container = document.getElementById('grid-aventuras');
  container.innerHTML = '';

  lista.forEach(plan => {
    const totalPuntos = calcularPuntajeTotal(plan);
    
    const cardHTML = `
      <div class="card">
        <img src="${plan.imagen || 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=600'}" alt="${plan.titulo}" class="card-img">
        <div class="card-body">
          <span class="card-category">${plan.categoria}</span>
          <h3 class="card-title">${plan.titulo}</h3>
          
          <div class="card-scores-details">
            <div>❤️ Ganas: <strong>${plan.ganas}🐾</strong></div>
            <div>⭐ Impacto: <strong>${plan.impacto}🐾</strong></div>
            <div>💰 Costo: <strong>${plan.costo}🐾</strong></div>
            <div>📅 Factible: <strong>${plan.factibilidad}🐾</strong></div>
          </div>

          <div class="total-score-badge">
            <span>Puntaje total:</span>
            <span class="dogs-score">${totalPuntos} / 20 🐾</span>
          </div>
        </div>
      </div>
    `;
    container.innerHTML += cardHTML;
  });
}

function filtrarAventuras() {
  const categoria = document.getElementById('filter-category').value;
  const orden = document.getElementById('sort-by').value;

  let resultado = [...aventuras];

  if (categoria !== 'todos') {
    resultado = resultado.filter(plan => plan.categoria === categoria);
  }

  if (orden === 'score-desc') {
    resultado.sort((a, b) => calcularPuntajeTotal(b) - calcularPuntajeTotal(a));
  } else if (orden === 'score-asc') {
    resultado.sort((a, b) => calcularPuntajeTotal(a) - calcularPuntajeTotal(b));
  } else if (orden === 'nombre') {
    resultado.sort((a, b) => a.titulo.localeCompare(b.titulo));
  }

  renderizarAventuras(resultado);
}

function obtenerAventuraAleatoria() {
  const planElegido = aventuras[Math.floor(Math.random() * aventuras.length)];
  const total = calcularPuntajeTotal(planElegido);
  
  const modalContent = document.getElementById('random-result');
  modalContent.innerHTML = `
    <h4>${planElegido.titulo}</h4>
    <p>Categoría: <strong>${planElegido.categoria}</strong></p>
    <p style="font-size:1.2rem; margin-top:10px;">Puntaje: <strong>${total} / 20 🐾 Perritos</strong></p>
  `;
  document.getElementById('random-modal').style.display = 'flex';
}

function cerrarModal() {
  document.getElementById('random-modal').style.display = 'none';
}

function abrirModalAgregar() {
  document.getElementById('add-modal').style.display = 'flex';
}

function cerrarModalAgregar() {
  document.getElementById('add-modal').style.display = 'none';
}

function guardarNuevoPlan(event) {
  event.preventDefault();

  const nuevoPlan = {
    id: Date.now(),
    titulo: document.getElementById('plan-titulo').value,
    categoria: document.getElementById('plan-categoria').value,
    imagen: document.getElementById('plan-imagen').value,
    ganas: parseInt(document.getElementById('score-ganas').value),
    impacto: parseInt(document.getElementById('score-impacto').value),
    costo: parseInt(document.getElementById('score-costo').value),
    factibilidad: parseInt(document.getElementById('score-factibilidad').value)
  };

  aventuras.push(nuevoPlan);
  guardarEnLocalStorage();
  filtrarAventuras();
  cerrarModalAgregar();
  document.getElementById('add-form').reset();
}

function guardarEnLocalStorage() {
  localStorage.setItem('mario_hugo_aventuras', JSON.stringify(aventuras));
}