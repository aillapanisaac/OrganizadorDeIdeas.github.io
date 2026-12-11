// =====================================================
//  PERSONAJES ANIMADOS 🐾
//  Pasean por el header y por encima de la lista de planes.
//
//  Para usar tus propias imágenes:
//   1. Guarda un PNG con fondo transparente en assets/personajes/
//      (nombre en minúscula, sin espacios ni tildes; ej. "mi-personaje.png").
//      Funciona mejor si el personaje mira hacia la DERECHA.
//   2. Agrégalo a la lista PERSONAJES de abajo:
//        { nombre: 'Mi personaje', imagen: 'assets/personajes/mi-personaje.png', frase: '¡Hola!' }
//   Si una imagen no carga, se usa el perrito original de la página.
// =====================================================

// tipo: 'perrito' | 'gato' | 'conejo' | 'pajarito'  (animales originales en SVG)
// donde: 'header', 'planes' o 'ambos'
// Para una imagen propia usa imagen: 'assets/personajes/archivo.png' (se mueve como el tipo indicado)
const PERSONAJES = [
  { nombre: 'Perrito',  tipo: 'perrito',  donde: 'ambos',  frase: '¡Guau! 🐾' },
  { nombre: 'Gato',     tipo: 'gato',     donde: 'ambos',  frase: 'Miau 😼' },
  { nombre: 'Conejo',   tipo: 'conejo',   donde: 'ambos',  frase: '¡Boing! 🥕' },
  { nombre: 'Pajarito', tipo: 'pajarito', donde: 'header', frase: '¡Pío pío! 🎵' }
  // { nombre: 'Mi personaje', tipo: 'perrito', donde: 'ambos', imagen: 'assets/personajes/mi-personaje.png', frase: '¡Vamos!' },
];

const FRASES_PLANES = ['¡Este se ve bueno!', '¿Y si vamos?', '¡Este! 🐾', 'Me tinca este 👀', '¡A la aventura!'];
const FRASES_PAJARITO = ['🎵', '¡Pío!', '¡Felicidades! 💛', '¡Qué lindo! 🎶'];

// Animales originales dibujados en SVG (todos miran hacia la derecha)
const TRAZO = 'stroke="#1E2A4A" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"';

const SVG_ANIMALES = {
  perrito: `
<svg viewBox="0 0 80 72" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <g ${TRAZO}>
    <path class="cola" d="M14 36 Q4 30 6 18" fill="none"/>
    <rect class="pata-b" x="20" y="48" width="8" height="16" rx="4" fill="#E9A100"/>
    <rect class="pata-b" x="46" y="48" width="8" height="16" rx="4" fill="#E9A100"/>
    <ellipse cx="36" cy="42" rx="24" ry="15" fill="#FFC93C"/>
    <rect class="pata-a" x="27" y="50" width="8" height="15" rx="4" fill="#FFC93C"/>
    <rect class="pata-a" x="53" y="50" width="8" height="15" rx="4" fill="#FFC93C"/>
    <ellipse cx="49" cy="25" rx="6" ry="11" transform="rotate(28 49 25)" fill="#E9A100"/>
    <circle cx="62" cy="26" r="15" fill="#FFC93C"/>
    <ellipse cx="57" cy="20" rx="5.5" ry="10" transform="rotate(30 57 20)" fill="#E9A100"/>
    <path d="M50 34 Q60 40 72 34" fill="none" stroke="#E8483B" stroke-width="5"/>
  </g>
  <circle class="ojo" cx="66" cy="23" r="2.6" fill="#1E2A4A"/>
  <ellipse cx="76" cy="27" rx="3.2" ry="2.6" fill="#1E2A4A"/>
  <circle cx="58" cy="28" r="3" fill="#E8483B" opacity="0.35"/>
</svg>`,

  gato: `
<svg viewBox="0 0 80 72" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <g ${TRAZO}>
    <path class="cola" d="M14 40 Q2 34 6 16 Q8 10 12 12" fill="none" stroke-width="5"/>
    <path class="cola" d="M14 40 Q2 34 6 16 Q8 10 12 12" fill="none" stroke="#B9AFFF" stroke-width="2"/>
    <rect class="pata-b" x="20" y="48" width="7" height="16" rx="3.5" fill="#8F80F5"/>
    <rect class="pata-b" x="46" y="48" width="7" height="16" rx="3.5" fill="#8F80F5"/>
    <ellipse cx="36" cy="43" rx="23" ry="13" fill="#B9AFFF"/>
    <rect class="pata-a" x="27" y="50" width="7" height="15" rx="3.5" fill="#B9AFFF"/>
    <rect class="pata-a" x="53" y="50" width="7" height="15" rx="3.5" fill="#B9AFFF"/>
    <path d="M51 18 L52 4 L61 13 Z" fill="#B9AFFF"/>
    <path d="M65 13 L74 4 L74 19 Z" fill="#B9AFFF"/>
    <circle cx="63" cy="27" r="14" fill="#B9AFFF"/>
    <path d="M28 33 L30 40 M36 31 L37 38" fill="none" stroke="#8F80F5" stroke-width="3"/>
  </g>
  <ellipse class="ojo" cx="67" cy="23" rx="2.2" ry="3" fill="#1E2A4A"/>
  <path d="M72 28 l3 2 l-3 2 z" fill="#E8483B"/>
  <path d="M74 33 L84 31 M74 35 L84 37" stroke="#1E2A4A" stroke-width="1.4" stroke-linecap="round"/>
  <circle cx="60" cy="31" r="3" fill="#E8483B" opacity="0.35"/>
</svg>`,

  conejo: `
<svg viewBox="0 0 80 72" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <g ${TRAZO}>
    <circle cx="14" cy="40" r="6" fill="#FFFFFF"/>
    <ellipse class="pata-b" cx="24" cy="58" rx="10" ry="5" fill="#E2E7F1"/>
    <ellipse cx="34" cy="44" rx="20" ry="15" fill="#FFFFFF"/>
    <ellipse class="pata-a" cx="48" cy="60" rx="6" ry="4.5" fill="#FFFFFF"/>
    <ellipse cx="50" cy="12" rx="5" ry="14" transform="rotate(-18 50 12)" fill="#FFFFFF"/>
    <ellipse cx="60" cy="10" rx="5" ry="14" transform="rotate(8 60 10)" fill="#FFFFFF"/>
    <circle cx="58" cy="30" r="13" fill="#FFFFFF"/>
  </g>
  <ellipse cx="60" cy="10" rx="2" ry="9" transform="rotate(8 60 10)" fill="#F7B8C4"/>
  <circle class="ojo" cx="62" cy="27" r="2.6" fill="#1E2A4A"/>
  <circle cx="70" cy="32" r="2.4" fill="#E8483B"/>
  <circle cx="56" cy="33" r="3" fill="#F7B8C4" opacity="0.8"/>
</svg>`,

  pajarito: `
<svg viewBox="0 0 80 72" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <g ${TRAZO}>
    <path d="M12 34 L2 28 L4 40 Z" fill="#2A6FC2"/>
    <ellipse cx="34" cy="38" rx="22" ry="16" fill="#3B8EEA"/>
    <circle cx="54" cy="28" r="12" fill="#3B8EEA"/>
    <path d="M64 26 L76 30 L64 33 Z" fill="#FFC93C"/>
    <path class="ala" d="M24 34 Q34 10 46 30 Z" fill="#8FC2FF"/>
  </g>
  <ellipse cx="38" cy="44" rx="12" ry="7" fill="#DCEBFF"/>
  <circle class="ojo" cx="57" cy="25" r="2.6" fill="#1E2A4A"/>
  <circle cx="51" cy="31" r="2.6" fill="#E8483B" opacity="0.35"/>
</svg>`
};

(function () {
  const reducir = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (typeof window.gsap === 'undefined' || reducir) return;

  const paraZona = zona => PERSONAJES.filter(p => (p.donde || 'ambos') === zona || (p.donde || 'ambos') === 'ambos');

  function crearPersonaje(datos) {
    const el = document.createElement('div');
    el.className = `personaje personaje-${datos.tipo || 'perrito'}`;
    el.dataset.tipo = datos.tipo || 'perrito';
    el.setAttribute('role', 'img');
    el.setAttribute('aria-label', datos.nombre);
    el.innerHTML = `<div class="personaje-flip"></div><span class="personaje-globo"></span>`;
    const flip = el.querySelector('.personaje-flip');

    if (datos.imagen) {
      const img = new Image();
      img.alt = '';
      img.src = datos.imagen;
      img.onerror = () => { flip.innerHTML = SVG_ANIMALES[datos.tipo] || SVG_ANIMALES.perrito; };
      flip.appendChild(img);
    } else {
      flip.innerHTML = SVG_ANIMALES[datos.tipo] || SVG_ANIMALES.perrito;
    }

    // Cada animal parpadea a su ritmo
    el.style.setProperty('--blink-delay', `${(Math.random() * 3).toFixed(2)}s`);

    // Al tocarlo: salta, dice su frase y suelta corazones
    el.addEventListener('click', () => {
      decir(el, datos.frase || '🐾');
      gsap.fromTo(flip, { y: 0 }, { y: -22, duration: 0.22, yoyo: true, repeat: 1, ease: 'power2.out', overwrite: 'auto' });
      soltarCorazones(el);
    });
    return el;
  }

  function decir(el, texto, duracion = 1.4) {
    const globo = el.querySelector('.personaje-globo');
    globo.textContent = texto;
    gsap.killTweensOf(globo);
    gsap.timeline()
      .fromTo(globo, { opacity: 0, y: 6, scale: 0.7 }, { opacity: 1, y: 0, scale: 1, duration: 0.25, ease: 'back.out(3)' })
      .to(globo, { opacity: 0, duration: 0.25, delay: duracion });
  }

  function soltarCorazones(el) {
    const emojis = ['💛', '❤️', '🐾'];
    for (let i = 0; i < 5; i++) {
      const c = document.createElement('span');
      c.className = 'personaje-corazon';
      c.textContent = emojis[i % emojis.length];
      el.appendChild(c);
      gsap.fromTo(c,
        { x: 0, y: 0, opacity: 1, scale: 0.5 },
        {
          x: (Math.random() - 0.5) * 70,
          y: -40 - Math.random() * 40,
          scale: 1,
          opacity: 0,
          rotate: (Math.random() - 0.5) * 60,
          duration: 0.9 + Math.random() * 0.4,
          ease: 'power2.out',
          onComplete: () => c.remove()
        });
    }
  }

  // Mirar a la izquierda o derecha
  const mirar = (el, derecha) => gsap.set(el.querySelector('.personaje-flip'), { scaleX: derecha ? 1 : -1 });

  // Moverse de x1 a x2 (en px). El estilo depende del animal:
  // camina con rebote corto, el conejo da saltos y el pajarito vuela ondulando.
  function caminar(el, desde, hasta, velocidad = 120) {
    const tipo = el.dataset.tipo;
    const duracion = Math.abs(hasta - desde) / velocidad;
    mirar(el, hasta > desde);
    el.classList.add('is-walking');
    const flip = el.querySelector('.personaje-flip');

    let mov;
    if (tipo === 'conejo') {
      mov = gsap.to(flip, { y: -22, duration: 0.24, yoyo: true, repeat: -1, ease: 'power1.out' });
    } else if (tipo === 'pajarito') {
      mov = gsap.to(flip, { y: -14, duration: 0.6, yoyo: true, repeat: -1, ease: 'sine.inOut' });
    } else {
      mov = gsap.to(flip, { y: -4, duration: 0.16, yoyo: true, repeat: -1, ease: 'sine.inOut' });
    }

    return gsap.fromTo(el, { x: desde }, {
      x: hasta,
      duration: duracion,
      ease: 'none',
      onComplete: () => { el.classList.remove('is-walking'); mov.kill(); gsap.set(flip, { y: 0 }); }
    });
  }

  // ---------- 1. Header: escenas que se turnan ----------
  function paseoHeader() {
    const nav = document.querySelector('.navbar');
    const lista = paraZona('header');
    if (!nav || !lista.length) return;
    const porTipo = t => lista.find(p => p.tipo === t);
    let turno = 0;

    const velocidad = tipo => tipo === 'pajarito' ? 190 : tipo === 'conejo' ? 150 : 120;
    const siguienteVuelta = () => gsap.delayedCall(10 + Math.random() * 8, vuelta);

    // Un animal cruza, se detiene a saludar y sigue
    const escenaSolo = (datos) => {
      const el = crearPersonaje(datos);
      nav.appendChild(el);
      const ancho = nav.clientWidth;
      const ida = Math.random() > 0.5;
      const a = ida ? -70 : ancho + 10;
      const b = ida ? ancho + 10 : -70;
      const medio = ancho * (0.3 + Math.random() * 0.4);
      const vel = velocidad(datos.tipo);

      gsap.timeline({ onComplete: () => { el.remove(); siguienteVuelta(); } })
        .add(caminar(el, a, medio, vel))
        .call(() => decir(el, datos.frase || '🐾'))
        .add(caminar(el, medio, b, vel), '+=1.2');
    };

    // El perrito persigue al gato de lado a lado
    const escenaPersecucion = () => {
      const gato = crearPersonaje(porTipo('gato'));
      const perro = crearPersonaje(porTipo('perrito'));
      nav.append(gato, perro);
      const ancho = nav.clientWidth;
      const ida = Math.random() > 0.5;
      const a = ida ? -70 : ancho + 10;
      const b = ida ? ancho + 90 : -150;

      gsap.timeline({ onComplete: () => { gato.remove(); perro.remove(); siguienteVuelta(); } })
        .add(caminar(gato, a, b, 300))
        .call(() => decir(gato, '¡Miau! 🙀', 1.2), null, 0.4)
        .add(caminar(perro, a, b, 280), 0.7)
        .call(() => decir(perro, '¡Guau guau!', 1.2), null, 1.4);
    };

    const vuelta = () => {
      // Cada cuatro vueltas, si están ambos, toca persecución
      if (turno % 4 === 3 && porTipo('gato') && porTipo('perrito')) {
        turno++;
        escenaPersecucion();
        return;
      }
      escenaSolo(lista[turno++ % lista.length]);
    };
    gsap.delayedCall(2.5, vuelta); // espera a que termine la animación del hero
  }

  // ---------- 2. Paseo sobre la lista de planes ----------
  function paseoPlanes() {
    const escenario = document.getElementById('plans-stage');
    const lista = paraZona('planes');
    if (!escenario || !lista.length) return;
    let el = null;

    let tl = null;

    const visitarPlan = () => {
      const tarjetas = [...escenario.querySelectorAll('.card')];
      // Solo tarjetas de la primera fila (donde el personaje camina)
      const primera = tarjetas.filter(t => t.offsetTop === tarjetas[0]?.offsetTop);
      if (!primera.length) return;

      const destino = primera[Math.floor(Math.random() * primera.length)];
      const salida = escenario.clientWidth + 10;

      if (tl) tl.kill();
      if (el) el.remove();
      const yo = crearPersonaje(lista[Math.floor(Math.random() * lista.length)]);
      el = yo;
      escenario.appendChild(yo);
      const xDestino = destino.offsetLeft + destino.offsetWidth / 2 - yo.offsetWidth / 2;

      const flip = yo.querySelector('.personaje-flip');
      const tipo = yo.dataset.tipo;
      const saltarTarjeta = () => gsap.to(destino, { y: -6, duration: 0.25, yoyo: true, repeat: 1, ease: 'power2.out', clearProps: 'transform' });

      tl = gsap.timeline().add(caminar(yo, -80, xDestino, 160));

      if (tipo === 'gato') {
        // Se acomoda, duerme una siesta y se estira
        tl.to(flip, { scaleY: 0.82, y: 6, duration: 0.3, ease: 'power2.out' })
          .call(() => decir(yo, 'z', 0.4))
          .call(() => decir(yo, 'z z', 0.4), null, '+=0.8')
          .call(() => decir(yo, 'z z z 💤', 0.8), null, '+=0.8')
          .to(flip, { scaleY: 0.78, duration: 0.6, yoyo: true, repeat: 3, ease: 'sine.inOut' }, '<')
          .to(flip, { scaleY: 1, y: 0, duration: 0.25 }, '+=0.3')
          .to(flip, { scaleX: 1.18, duration: 0.35, yoyo: true, repeat: 1, ease: 'power1.inOut' })
          .call(() => decir(yo, 'Miau… ¡este me gusta!', 1.4))
          .add(saltarTarjeta, '<');
      } else if (tipo === 'conejo') {
        // Saltitos en el lugar
        tl.to(flip, { y: -26, duration: 0.22, yoyo: true, repeat: 5, ease: 'power1.out' })
          .call(() => decir(yo, '¡Boing! 🥕 ¿Vamos?', 1.6))
          .add(saltarTarjeta, '<');
      } else {
        // Perrito: salta, mueve la cola y opina
        tl.call(() => yo.classList.add('is-wagging'))
          .to(flip, { y: -18, duration: 0.2, yoyo: true, repeat: 3, ease: 'power2.out' })
          .call(() => decir(yo, FRASES_PLANES[Math.floor(Math.random() * FRASES_PLANES.length)], 1.6))
          .add(saltarTarjeta, '<')
          .call(() => yo.classList.remove('is-wagging'), null, '+=1.6');
      }

      tl.add(() => {}, '+=1.4')
        .add(caminar(yo, xDestino, salida, 160))
        .call(() => { yo.remove(); if (el === yo) el = null; });
    };

    // Cuando la lista entra en pantalla, y cada vez que se filtra u ordena
    if (typeof ScrollTrigger !== 'undefined') {
      ScrollTrigger.create({ trigger: escenario, start: 'top 70%', once: true, onEnter: () => gsap.delayedCall(0.8, visitarPlan) });
    } else {
      gsap.delayedCall(3, visitarPlan);
    }
    document.addEventListener('planes:render', () => {
      const r = escenario.getBoundingClientRect();
      if (r.top < window.innerHeight && r.bottom > 0) gsap.delayedCall(0.6, visitarPlan);
    });
  }

  // ---------- 3. Pajarito que se posa sobre el contador de días ----------
  function pajaritoContador() {
    const caja = document.getElementById('juntos');
    const datos = PERSONAJES.find(p => p.tipo === 'pajarito');
    if (!caja || !datos) return;
    let visible = false;

    const visita = () => {
      if (!visible) { gsap.delayedCall(6, visita); return; }
      const ave = crearPersonaje(datos);
      ave.classList.add('personaje-posado');
      caja.appendChild(ave);

      const ancho = caja.clientWidth;
      const xPosa = ancho * (0.55 + Math.random() * 0.3);
      const flip = ave.querySelector('.personaje-flip');

      gsap.set(ave, { x: ancho + 40, y: -90 });
      mirar(ave, false);
      ave.classList.add('is-walking');

      gsap.timeline({ onComplete: () => { ave.remove(); gsap.delayedCall(18 + Math.random() * 12, visita); } })
        // Llega volando y aterriza
        .to(ave, { x: xPosa, y: 0, duration: 1.6, ease: 'power2.out' })
        .call(() => ave.classList.remove('is-walking'))
        .to(flip, { scaleY: 0.85, duration: 0.12, yoyo: true, repeat: 1 })
        // Mira a un lado y al otro, canta
        .call(() => mirar(ave, true), null, '+=0.6')
        .call(() => decir(ave, FRASES_PAJARITO[Math.floor(Math.random() * FRASES_PAJARITO.length)], 1.6))
        .call(() => mirar(ave, false), null, '+=1.2')
        .to(flip, { y: -6, duration: 0.15, yoyo: true, repeat: 3 }, '+=0.4')
        // Se va volando hacia arriba
        .call(() => { ave.classList.add('is-walking'); mirar(ave, false); }, null, '+=0.8')
        .to(ave, { x: -80, y: -140, duration: 1.8, ease: 'power1.in' });
    };

    if (typeof ScrollTrigger !== 'undefined') {
      ScrollTrigger.create({
        trigger: caja,
        start: 'top 85%',
        end: 'bottom 10%',
        onToggle: self => { visible = self.isActive; }
      });
    } else {
      visible = true;
    }
    gsap.delayedCall(4, visita);
  }

  document.addEventListener('DOMContentLoaded', () => {
    paseoHeader();
    paseoPlanes();
    pajaritoContador();
  });
})();
