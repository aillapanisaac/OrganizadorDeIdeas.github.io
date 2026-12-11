let aventuras = [];
let modoEditor = false;    // true cuando entra uno de los dueños (lo decide firebase.js)
let datosRemotos = false;  // true cuando los planes vienen de Firebase

// ---------- Configuración visual ----------
const CATEGORIAS = {
  'Viajes':          { emoji: '✈️', color: 'var(--c-viajes)' },
  'Naturaleza':      { emoji: '🏕️', color: 'var(--c-naturaleza)' },
  'Gastronomía':     { emoji: '🍝', color: 'var(--c-gastronomia)' },
  'Entretenimiento': { emoji: '🎟️', color: 'var(--c-entretenimiento)' },
  'Relax':           { emoji: '🧘', color: 'var(--c-relax)' }
};

const CRITERIOS = [
  { campo: 'ganas',        label: '❤️ Ganas',         color: 'var(--k-ganas)' },
  { campo: 'impacto',      label: '⭐ Impacto',       color: 'var(--k-impacto)' },
  { campo: 'costo',        label: '💰 Accesibilidad', color: 'var(--k-accesibilidad)' },
  { campo: 'factibilidad', label: '📅 Factibilidad',  color: 'var(--k-factibilidad)' }
];

// Animaciones solo si GSAP cargó y la persona no pidió reducir movimiento
// Preferencia de animaciones:
//  - por defecto están encendidas
//  - "off" → sin animaciones (se elige con el botón 🐾 del menú)
const PREF_ANIMACIONES = 'mario_hugo_animaciones';

function animacionesActivas() {
  let pref = null;
  try { pref = localStorage.getItem(PREF_ANIMACIONES); } catch (e) {}
  return pref !== 'off';
}

function alternarAnimaciones() {
  const nueva = animacionesActivas() ? 'off' : 'on';
  try { localStorage.setItem(PREF_ANIMACIONES, nueva); } catch (e) {}
  location.reload();
}

document.addEventListener('DOMContentLoaded', () => {
  const btn = document.getElementById('toggle-animaciones');
  if (!btn) return;
  const activas = animacionesActivas();
  btn.setAttribute('aria-pressed', activas);
  btn.title = activas ? 'Apagar animaciones' : 'Encender animaciones';
  btn.setAttribute('aria-label', btn.title);
  btn.querySelector('.toggle-estado').textContent = activas ? 'Animaciones encendidas' : 'Animaciones apagadas';
});

const animar = typeof window.gsap !== 'undefined' && animacionesActivas();

// Algunos navegadores (pestañas en segundo plano, vistas integradas en apps) no
// entregan cuadros de animación. Sin esto, lo que empieza invisible se quedaría invisible.
// Si en 1 segundo la animación no avanzó, se salta al final y el contenido se ve igual.
function sinBloquear(anim) {
  const cuadroInicial = gsap.ticker.frame;
  setTimeout(() => {
    if (gsap.ticker.frame - cuadroInicial < 3 && anim.progress() < 1) anim.progress(1);
  }, 1000);
  return anim;
}
const hayScroll = animar && typeof window.ScrollTrigger !== 'undefined';
if (hayScroll) gsap.registerPlugin(ScrollTrigger);

// ---------- Inicio ----------
document.addEventListener('DOMContentLoaded', () => {
  // Para garantizar que cargue siempre la lista actualizada si cambió el archivo data.js
  const localVersion = localStorage.getItem('mario_hugo_version');
  const CURRENT_VERSION = "3.0"; // Súbela cada vez que edites data.js

  if (datosRemotos) {
    // Firebase ya entregó los planes antes de que terminara de cargar la página
  } else if (!localVersion || localVersion !== CURRENT_VERSION) {
    aventuras = aventurasIniciales;
    localStorage.setItem('mario_hugo_version', CURRENT_VERSION);
    guardarEnLocalStorage();
  } else {
    const localData = localStorage.getItem('mario_hugo_aventuras');
    aventuras = localData ? JSON.parse(localData) : aventurasIniciales;
  }

  animarHero();
  iniciarContadorJuntos();
  filtrarAventuras();
  document.getElementById('grid-aventuras').addEventListener('click', manejarClickEdicion);

  // Cerrar modales con Escape o clic afuera
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') document.querySelectorAll('.modal').forEach(m => {
      if (m.style.display === 'flex') cerrarModalPorId(m.id);
    });
  });
  document.querySelectorAll('.modal').forEach(m => m.addEventListener('click', e => {
    if (e.target === m) cerrarModalPorId(m.id);
  }));
});

// ---------- Contador de días juntos ----------
const FECHA_INICIO = new Date(2026, 8, 4); // 4 de septiembre de 2026 (los meses parten en 0)

function sumarMeses(fecha, meses) {
  return new Date(fecha.getFullYear(), fecha.getMonth() + meses, fecha.getDate());
}

function diasEntre(desde, hasta) {
  // Usa fechas a medianoche local para que el cambio de horario no mueva el conteo
  const a = Date.UTC(desde.getFullYear(), desde.getMonth(), desde.getDate());
  const b = Date.UTC(hasta.getFullYear(), hasta.getMonth(), hasta.getDate());
  return Math.round((b - a) / 86400000);
}

function calcularTiempoJuntos(ahora = new Date()) {
  const hoy = new Date(ahora.getFullYear(), ahora.getMonth(), ahora.getDate());
  const dias = diasEntre(FECHA_INICIO, hoy);

  let meses = (hoy.getFullYear() - FECHA_INICIO.getFullYear()) * 12 + (hoy.getMonth() - FECHA_INICIO.getMonth());
  if (hoy.getDate() < FECHA_INICIO.getDate()) meses--;
  const diasExtra = diasEntre(sumarMeses(FECHA_INICIO, meses), hoy);

  const proximoMes = sumarMeses(FECHA_INICIO, meses + 1);
  const faltanMes = diasEntre(hoy, proximoMes);
  const proximoCien = (Math.floor(dias / 100) + 1) * 100;

  return {
    dias,
    meses,
    diasExtra,
    semanas: Math.floor(dias / 7),
    horas: Math.floor((ahora - FECHA_INICIO) / 3600000),
    minutos: Math.floor((ahora - FECHA_INICIO) / 60000),
    segundos: Math.floor((ahora - FECHA_INICIO) / 1000),
    faltanMes,
    mesesSiguiente: meses + 1,
    proximoCien,
    faltanCien: proximoCien - dias
  };
}

function plural(n, uno, varios) {
  return `${n} ${n === 1 ? uno : varios}`;
}

function textoHito(t) {
  if (t.diasExtra === 0 && t.meses > 0) {
    return `🎉 ¡Hoy cumplimos ${plural(t.meses, 'mes', 'meses')}! Próximo: ${t.proximoCien} días en ${plural(t.faltanCien, 'día', 'días')}.`;
  }
  return `🐾 Faltan ${plural(t.faltanMes, 'día', 'días')} para cumplir ${plural(t.mesesSiguiente, 'mes', 'meses')} y ${plural(t.faltanCien, 'día', 'días')} para los ${t.proximoCien} días.`;
}

let contadorAnimando = false;

function pintarContador(t, animarNumero) {
  const elDias = document.getElementById('dias-juntos');
  const fmt = n => n.toLocaleString('es-CL');

  document.getElementById('meses-juntos').textContent = t.meses;
  document.getElementById('meses-detalle').textContent =
    `${t.meses === 1 ? 'mes' : 'meses'}${t.diasExtra ? ` y ${plural(t.diasExtra, 'día', 'días')}` : ''}`;
  document.getElementById('semanas-juntos').textContent = fmt(t.semanas);
  document.getElementById('horas-juntos').textContent = fmt(t.horas);
  document.getElementById('minutos-juntos').textContent = fmt(t.minutos);
  document.getElementById('segundos-juntos').textContent = fmt(t.segundos);
  document.getElementById('proximo-hito').textContent = textoHito(t);

  if (animarNumero && animar) {
    const contador = { valor: 0 };
    contadorAnimando = true;
    sinBloquear(gsap.to(contador, {
      valor: t.dias,
      duration: 1.6,
      ease: 'power2.out',
      delay: 0.6,
      onUpdate: () => { elDias.textContent = fmt(Math.round(contador.valor)); },
      onComplete: () => { contadorAnimando = false; }
    }));
  } else if (!contadorAnimando) {
    elDias.textContent = fmt(t.dias);
  }
}

function iniciarContadorJuntos() {
  if (!document.getElementById('dias-juntos')) return;
  pintarContador(calcularTiempoJuntos(), true);
  // Se actualiza cada segundo (segundos, minutos, horas y cambio de día)
  setInterval(() => pintarContador(calcularTiempoJuntos(), false), 1000);
}

function animarHero() {
  if (!animar) return;

  // Solo movimiento, sin tocar la opacidad: el contenido del inicio se ve siempre,
  // aunque la animación no llegue a correr.
  const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
  tl.from('.tagline', { y: 16, duration: 0.4 })
    .from('.hero h1 .line', { y: 40, duration: 0.7, stagger: 0.12 }, '-=0.2')
    .from('.hero h1 .highlight', { rotate: -12, scale: 0.85, duration: 0.6, ease: 'back.out(2.5)' }, '-=0.45')
    .from('.hero-content p, .hero-buttons', { y: 20, duration: 0.5, stagger: 0.1 }, '-=0.4')
    .from('.mario-hugo-card', { y: -60, rotate: -12, duration: 0.9, ease: 'bounce.out' }, 0.2)
    .from('.speech-bubble', { scale: 0.6, transformOrigin: '0% 100%', duration: 0.5, ease: 'back.out(3)' }, '-=0.15');

  // Seguro: a los 2,5 s todo queda en su lugar final, pase lo que pase
  setTimeout(() => {
    tl.progress(1).kill();
    gsap.set('.tagline, .hero h1 .line, .hero h1 .highlight, .hero-content p, .hero-buttons, .speech-bubble',
      { clearProps: 'transform,opacity' });
    gsap.set('.mario-hugo-card', { clearProps: 'transform,opacity' });
  }, 2500);
}

// ---------- Utilidades ----------
function calcularPuntajeTotal(plan) {
  return (plan.ganas || 0) + (plan.impacto || 0) + (plan.costo || 0) + (plan.factibilidad || 0);
}

function escaparHTML(texto) {
  return String(texto ?? '').replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));
}

function infoCategoria(nombre) {
  return CATEGORIAS[nombre] || { emoji: '🐾', color: 'var(--ink)' };
}

// Foto del plan o, si no hay (o falla), una ilustración con el emoji de la categoría
function htmlMedia(plan) {
  const cat = infoCategoria(plan.categoria);
  const arte = `<span class="card-art" aria-hidden="true">${cat.emoji}</span>`;
  if (!plan.imagen) return arte;
  return `${arte}<img src="${escaparHTML(plan.imagen)}" alt="" class="card-img" loading="lazy" onerror="this.remove()">`;
}

// ---------- Render ----------
function crearTarjeta(plan) {
  const total = calcularPuntajeTotal(plan);
  const cat = infoCategoria(plan.categoria);

  const barras = CRITERIOS.map(k => {
    const valor = plan[k.campo] || 0;
    // En modo edición, la barra se reemplaza por 5 perritos que se pueden tocar
    const control = modoEditor
      ? `<span class="paws" role="group" aria-label="${k.label}" style="--k:${k.color}">${
          [1, 2, 3, 4, 5].map(n => `<button type="button" class="paw${n <= valor ? ' on' : ''}"
            data-campo="${k.campo}" data-valor="${n}" aria-label="${k.label}: ${n} de 5"
            aria-pressed="${n <= valor}">🐾</button>`).join('')
        }</span>`
      : `<span class="meter" style="--k:${k.color}"><i style="--v:${valor}"></i></span>`;
    return `
    <li class="meter-row">
      <span>${k.label}</span>
      ${control}
      <span class="meter-num">${valor}</span>
    </li>`;
  }).join('');

  const puntaje = total > 0
    ? `<span class="dogs-score">${total} <small>/ 20 🐾</small></span>`
    : `<span class="pending-score">Por evaluar 🐾</span>`;

  return `
    <article class="card" data-id="${plan.id}" style="--cat:${cat.color}">
      <div class="card-media">
        ${htmlMedia(plan)}
        <span class="card-category">${escaparHTML(plan.categoria)} ${cat.emoji}</span>
      </div>
      <div class="card-body">
        <h3 class="card-title">${escaparHTML(plan.titulo)}</h3>
        <ul class="meters">${barras}</ul>
        <div class="total-score-badge">
          <span>Puntaje total</span>
          ${puntaje}
        </div>
        ${modoEditor ? `<button type="button" class="card-borrar" data-borrar="${plan.id}">Borrar plan</button>` : ''}
      </div>
    </article>`;
}

let primeraVez = true;
// Orden en que se ven las tarjetas ahora. Las actualizaciones silenciosas
// (guardar un puntaje, cambios desde Firebase) lo respetan para que nada salte.
let ordenVisible = [];

function renderizarAventuras(lista, silencioso = false) {
  const container = document.getElementById('grid-aventuras');

  if (lista.length === 0) {
    ordenVisible = [];
    container.innerHTML = '<p class="empty-state">No hay planes en esta categoría todavía. Prueba con otra 🐾</p>';
    return;
  }

  // Si son las mismas tarjetas en el mismo orden, solo se actualiza su contenido:
  // la pantalla no se mueve y no se pierde la tarjeta que estás editando.
  const ids = lista.map(p => p.id);
  const mismas = silencioso && ids.length === ordenVisible.length && ids.every((id, i) => id === ordenVisible[i]);
  if (mismas) {
    lista.forEach(reemplazarTarjeta);
    return;
  }

  ordenVisible = ids;
  container.innerHTML = lista.map(crearTarjeta).join('');

  // Actualizaciones de datos (Firebase, modo edición): sin animación de entrada
  if (silencioso) return;

  // Avisa a los personajes que la lista cambió
  document.dispatchEvent(new CustomEvent('planes:render'));

  if (!animar) return;
  const tarjetas = container.querySelectorAll('.card');
  const barras = container.querySelectorAll('.meter i');

  const entrar = () => {
    sinBloquear(gsap.from(tarjetas, { y: 30, opacity: 0, duration: 0.5, stagger: 0.05, ease: 'power2.out', clearProps: 'transform,opacity' }));
    sinBloquear(gsap.from(barras, { scaleX: 0, duration: 0.8, delay: 0.25, stagger: 0.02, ease: 'power2.out' }));
  };

  // La primera vez esperamos a que la lista entre en pantalla
  // (las tarjetas no se ocultan antes: si algo falla, igual se ven)
  if (primeraVez && hayScroll) {
    primeraVez = false;
    ScrollTrigger.create({
      trigger: container,
      start: 'top 85%',
      once: true,
      onEnter: entrar
    });
  } else {
    entrar();
  }
}

function filtrarAventuras(silencioso = false) {
  const categoria = document.getElementById('filter-category').value;
  const orden = document.getElementById('sort-by').value;

  let resultado = [...aventuras];

  if (categoria !== 'todos') {
    resultado = resultado.filter(plan => plan.categoria === categoria);
  }

  if (silencioso && ordenVisible.length) {
    // Mantener el orden actual; los planes nuevos van al final
    const pos = id => { const i = ordenVisible.indexOf(id); return i === -1 ? Infinity : i; };
    resultado.sort((a, b) => pos(a.id) - pos(b.id));
  } else if (orden === 'score-desc') {
    resultado.sort((a, b) => calcularPuntajeTotal(b) - calcularPuntajeTotal(a));
  } else if (orden === 'score-asc') {
    resultado.sort((a, b) => calcularPuntajeTotal(a) - calcularPuntajeTotal(b));
  } else if (orden === 'nombre') {
    resultado.sort((a, b) => a.titulo.localeCompare(b.titulo));
  }

  renderizarAventuras(resultado, silencioso);
}

// ---------- Modales ----------
function abrirModal(id) {
  const modal = document.getElementById(id);
  modal.style.display = 'flex';
  if (animar) {
    sinBloquear(gsap.fromTo(modal, { opacity: 0 }, { opacity: 1, duration: 0.2 }));
    gsap.fromTo(modal.querySelector('.modal-content'),
      { y: 40, scale: 0.95 },
      { y: 0, scale: 1, duration: 0.4, ease: 'back.out(2)' });
  }
}

function cerrarModalPorId(id) {
  const modal = document.getElementById(id);
  if (!animar) { modal.style.display = 'none'; return; }
  sinBloquear(gsap.to(modal, { opacity: 0, duration: 0.15, onComplete: () => { modal.style.display = 'none'; } }));
}

function obtenerAventuraAleatoria() {
  const planElegido = aventuras[Math.floor(Math.random() * aventuras.length)];
  const total = calcularPuntajeTotal(planElegido);

  document.getElementById('random-result').innerHTML = `
    <h4>${escaparHTML(planElegido.titulo)}</h4>
    <p>Categoría: <strong>${escaparHTML(planElegido.categoria)}</strong></p>
    <p style="font-size:1.2rem; margin-top:10px;">Puntaje: <strong>${total} / 20 🐾</strong></p>
  `;
  abrirModal('random-modal');
}

function cerrarModal() { cerrarModalPorId('random-modal'); }
function abrirModalAgregar() { abrirModal('add-modal'); }
function cerrarModalAgregar() { cerrarModalPorId('add-modal'); }

function guardarNuevoPlan(event) {
  event.preventDefault();

  const nuevoPlan = {
    id: Date.now(),
    titulo: document.getElementById('plan-titulo').value,
    categoria: document.getElementById('plan-categoria').value,
    estado: 'proximo',
    imagen: document.getElementById('plan-imagen').value,
    ganas: parseInt(document.getElementById('score-ganas').value),
    impacto: parseInt(document.getElementById('score-impacto').value),
    costo: parseInt(document.getElementById('score-costo').value),
    factibilidad: parseInt(document.getElementById('score-factibilidad').value)
  };

  if (modoEditor && window.FB) {
    // Se guarda en Firebase; la lista se actualiza sola al llegar el cambio
    window.FB.guardarPlan(nuevoPlan).then(() => {
      aventuras.push(nuevoPlan);
      filtrarAventuras(true);
    }).catch(() => {});
  } else {
    aventuras.push(nuevoPlan);
    guardarEnLocalStorage();
    filtrarAventuras();
  }
  cerrarModalAgregar();
  document.getElementById('add-form').reset();
}

// ---------- Firebase y modo edición (los llama js/firebase.js) ----------
// Combina los planes de data.js con los guardados en Firebase (Firebase manda)
function cargarAventurasRemotas(listaRemota) {
  datosRemotos = true;
  const porId = new Map(aventurasIniciales.map(p => [p.id, { ...p }]));
  listaRemota.forEach(p => porId.set(p.id, { ...porId.get(p.id), ...p }));
  aventuras = [...porId.values()].filter(p => !p.borrado);
  filtrarAventuras(true);
}

function activarModoEditor(activo) {
  if (modoEditor === activo) return;
  modoEditor = activo;
  document.body.classList.toggle('es-editor', activo);
  filtrarAventuras(true);
}

function reemplazarTarjeta(plan) {
  const vieja = document.querySelector(`.card[data-id="${plan.id}"]`);
  if (!vieja) return;
  const tmp = document.createElement('div');
  tmp.innerHTML = crearTarjeta(plan).trim();
  const nueva = tmp.firstElementChild;
  if (nueva.innerHTML === vieja.innerHTML) return; // sin cambios: no tocar
  vieja.replaceWith(nueva);
}

async function manejarClickEdicion(e) {
  if (!modoEditor || !window.FB) return;

  // Tocar un perrito: cambia el puntaje de ese criterio
  const paw = e.target.closest('.paw');
  if (paw) {
    const id = Number(paw.closest('.card').dataset.id);
    const plan = aventuras.find(p => p.id === id);
    if (!plan) return;
    const campo = paw.dataset.campo;
    const anterior = plan[campo] || 0;
    let valor = Number(paw.dataset.valor);
    if (valor === anterior) valor = valor - 1; // tocar el mismo perrito otra vez baja uno

    plan[campo] = valor;
    reemplazarTarjeta(plan);
    if (animar) {
      const tarjeta = document.querySelector(`.card[data-id="${id}"]`);
      const tocados = tarjeta.querySelectorAll(`.paw[data-campo="${campo}"].on`);
      gsap.fromTo(tocados, { scale: 0.6 }, { scale: 1, duration: 0.35, stagger: 0.04, ease: 'back.out(3)', clearProps: 'transform' });
    }
    try {
      await window.FB.actualizarPuntaje({ ...plan, [campo]: anterior }, campo, valor);
    } catch {
      plan[campo] = anterior; // si no se pudo guardar, vuelve al valor anterior
      reemplazarTarjeta(plan);
    }
    return;
  }

  // Borrar un plan
  const borrar = e.target.closest('.card-borrar');
  if (borrar) {
    const id = Number(borrar.dataset.borrar);
    const plan = aventuras.find(p => p.id === id);
    if (!plan || !confirm(`¿Borrar "${plan.titulo}" de la lista? No se puede deshacer.`)) return;
    try {
      await window.FB.borrarPlan(plan);
      aventuras = aventuras.filter(p => p.id !== id);
      filtrarAventuras(true);
    } catch {}
  }
}

function guardarEnLocalStorage() {
  localStorage.setItem('mario_hugo_aventuras', JSON.stringify(aventuras));
}
