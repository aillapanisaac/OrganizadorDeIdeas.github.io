// Lista de aventuras de La Lista de Mario Hugo 🐾 (Sin localStorage)
const aventurasIniciales = [
  {
    id: 1,
    titulo: "Viaje en octubre al norte de Chile 🌵🌅",
    categoria: "Viajes",
    imagen: "",
    ganas: 0,
    impacto: 0,
    costo: 0,
    factibilidad: 0
  },
  {
    id: 2,
    titulo: "Ir a una fonda en septiembre🍷",
    categoria: "Entretenimiento",
    imagen: "",
    ganas: 0,
    impacto: 0,
    costo: 0,
    factibilidad: 0
  },
  {
    id: 3,
    titulo: "Armar un rompecabezas 🧩☕",
    categoria: "Relax",
    imagen: "https://images.unsplash.com/photo-1585314062340-f1a5a7c9328d?auto=format&fit=crop&w=600&q=80",
    ganas: 0,
    impacto: 0,
    costo: 0,
    factibilidad: 0
  },
  {
    id: 4,
    titulo: "Día de nada y descanso 😴🛋️",
    categoria: "Relax",
    imagen: "https://images.unsplash.com/photo-1517840901100-8179e982acb7?auto=format&fit=crop&w=600&q=80",
    ganas: 0,
    impacto: 0,
    costo: 0,
    factibilidad: 0
  },
  {
    id: 5,
    titulo: "Ir al museo 🖼️🏛️",
    categoria: "Entretenimiento",
    imagen: "https://images.unsplash.com/photo-1554907984-15263bfd63bd?auto=format&fit=crop&w=600&q=80",
    ganas: 0,
    impacto: 0,
    costo: 0,
    factibilidad: 0
  },
  {
    id: 6,
    titulo: "Cena en el restaurante Giratorio 🍽️✨",
    categoria: "Gastronomía",
    imagen: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=600&q=80",
    ganas: 0,
    impacto: 0,
    costo: 0,
    factibilidad: 0
  },
  {
    id: 7,
    titulo: "Cine: Ver Spider-Man 🍿🎬",
    categoria: "Entretenimiento",
    imagen: "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=600&q=80",
    ganas: 0,
    impacto: 0,
    costo: 0,
    factibilidad: 0
  },
  {
    id: 8,
    titulo: "Fantasilandia Happy Hour 🎢🍹",
    categoria: "Entretenimiento",
    imagen: "https://images.unsplash.com/photo-1513889961551-628c1e5e2ee9?auto=format&fit=crop&w=600&q=80",
    ganas: 0,
    impacto: 0,
    costo: 0,
    factibilidad: 0
  },
  {
    id: 9,
    titulo: "Visitar el templo bahai santiago 🌅🌿",
    categoria: "Naturaleza",
    imagen: "",
    ganas: 0,
    impacto: 0,
    costo: 0,
    factibilidad: 0
  },
  {
    id: 10,
    titulo: "Tarde en el Planetario 🌌🪐",
    categoria: "Entretenimiento",
    imagen: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=600&q=80",
    ganas: 0,
    impacto: 0,
    costo: 0,
    factibilidad: 0
  },
  {
    id: 11,
    titulo: "Rafting en el Cajón del Maipo 🌊🚣‍♂️",
    categoria: "Naturaleza",
    imagen: "https://images.unsplash.com/photo-1530866495561-507c9faab2ed?auto=format&fit=crop&w=600&q=80",
    ganas: 0,
    impacto: 0,
    costo: 0,
    factibilidad: 0
  },
  {
    id: 12,
    titulo: "Ver película de Dragon Ball 🐉💥",
    categoria: "Relax",
    imagen: "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=600&q=80",
    ganas: 0,
    impacto: 0,
    costo: 0,
    factibilidad: 0
  },
  {
    id: 13,
    titulo: "Cine: Ver La Odisea 🍿🎬",
    categoria: "Entretenimiento",
    imagen: "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=600&q=80",
    ganas: 0,
    impacto: 0,
    costo: 0,
    factibilidad: 0
  }
];

function cargarAventuras() {
  const container = document.getElementById('cards-grid');

  if (!container) {
    console.error("No se encontró el contenedor con id 'cards-grid' en el HTML.");
    return;
  }

  // Limpiar el contenedor antes de dibujar
  container.innerHTML = '';

  // Ordenar las aventuras de mayor a menor puntaje total
  const ordenadas = [...aventurasIniciales].sort((a, b) => {
    const puntajeA = a.ganas + a.impacto + a.costo + a.factibilidad;
    const puntajeB = b.ganas + b.impacto + b.costo + b.factibilidad;
    return puntajeB - puntajeA;
  });

  // Renderizar las tarjetas
  ordenadas.forEach(item => {
    const total = item.ganas + item.impacto + item.costo + item.factibilidad;

    const card = document.createElement('div');
    card.className = 'card';
    card.innerHTML = `
      <img src="${item.imagen}" alt="${item.titulo}" class="card-img">
      <div class="card-body">
        <span class="card-category">${item.categoria}</span>
        <h3 class="card-title">${item.titulo}</h3>
        
        <div class="card-scores-details">
          <span>❤️ Ganas: ${item.ganas}/5</span>
          <span>⭐ Impacto: ${item.impacto}/5</span>
          <span>💰 Acceso: ${item.costo}/5</span>
          <span>📅 Factible: ${item.factibilidad}/5</span>
        </div>

        <div class="total-score-badge">
          <span>Puntaje Total:</span>
          <span class="dogs-score">${total} / 20 🐾</span>
        </div>
      </div>
    `;
    container.appendChild(card);
  });
}

// Cargar al inicializar el DOM
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', cargarAventuras);
} else {
  cargarAventuras();
}