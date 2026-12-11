// =====================================================
//  FIREBASE — guarda los planes y permite editarlos
//  Solo dos cuentas pueden modificar los datos. Quien lo decide de verdad
//  son las reglas de Firestore (en la consola de Firebase), no este archivo.
// =====================================================
import { initializeApp } from 'https://www.gstatic.com/firebasejs/13.5.0/firebase-app.js';
import {
  getAuth, GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged
} from 'https://www.gstatic.com/firebasejs/13.5.0/firebase-auth.js';
import {
  getFirestore, collection, doc, onSnapshot, setDoc, serverTimestamp
} from 'https://www.gstatic.com/firebasejs/13.5.0/firebase-firestore.js';

// Configuración pública del proyecto (no es una contraseña: las reglas protegen los datos)
const firebaseConfig = {
  apiKey: 'AIzaSyDi36ZVd-miUBvGjfstmEZayYOOfLsoBLU',
  authDomain: 'lista-mario-hugo.firebaseapp.com',
  projectId: 'lista-mario-hugo',
  storageBucket: 'lista-mario-hugo.firebasestorage.app',
  messagingSenderId: '850880346083',
  appId: '1:850880346083:web:3ecbb62c1bd61b6088d2d6'
};

// Huella SHA-256 de los correos que pueden editar.
// Así los correos no quedan escritos en el código público de la página.
// Para cambiar un correo: actualiza las reglas en Firebase y genera la huella nueva.
const EDITORES = [
  'da8b9f7d089bb9b87592a4316e774787f3cdf87fae6f6f20a349cf0a0f5a98e9',
  'a0b44d9ff57af5d5e99ab2b15122af2d426091273e5feb373de3ba162ab8ef4d'
];

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const planesRef = collection(db, 'planes');

let usuario = null;
let esEditor = false;
let conectado = false;

// ---------- Utilidades ----------
async function huella(texto) {
  const datos = new TextEncoder().encode(texto.trim().toLowerCase());
  const hash = await crypto.subtle.digest('SHA-256', datos);
  return [...new Uint8Array(hash)].map(b => b.toString(16).padStart(2, '0')).join('');
}

function aviso(texto, tipo = 'info') {
  const el = document.createElement('div');
  el.className = `aviso aviso-${tipo}`;
  el.setAttribute('role', 'status');
  el.textContent = texto;
  document.body.appendChild(el);
  requestAnimationFrame(() => el.classList.add('visible'));
  setTimeout(() => { el.classList.remove('visible'); setTimeout(() => el.remove(), 400); }, 4200);
}

function mensajeError(err) {
  if (err?.code === 'permission-denied') return 'No tienes permiso para editar la lista.';
  if (err?.code === 'unavailable') return 'Sin conexión. Revisa internet e inténtalo de nuevo.';
  return 'Algo falló al guardar. Inténtalo de nuevo.';
}

const nombreCorto = u => (u.displayName || u.email || '').split(' ')[0];

// ---------- Sesión ----------
const ICONO_PERSONA = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 20c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg>';
const ICONO_SALIR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h4"/><path d="M15 16l4-4-4-4"/><path d="M19 12H9"/></svg>';

function pintarSesion() {
  const caja = document.getElementById('auth-box');
  if (!caja) return;

  if (!usuario) {
    caja.innerHTML = `<button class="auth-btn" type="button" id="btn-entrar">${ICONO_PERSONA}<span>Entrar</span></button>`;
    caja.querySelector('#btn-entrar').addEventListener('click', entrar);
    return;
  }

  const inicial = (nombreCorto(usuario)[0] || '?').toUpperCase();
  caja.innerHTML = `
    <span class="auth-avatar${esEditor ? ' es-editor' : ''}" title="${usuario.email}${esEditor ? ' · puede editar' : ''}">
      ${usuario.photoURL
        ? `<img src="${usuario.photoURL}" alt="" referrerpolicy="no-referrer">`
        : `<span>${inicial}</span>`}
    </span>
    <button class="icon-btn" type="button" id="btn-salir" title="Cerrar sesión" aria-label="Cerrar sesión">${ICONO_SALIR}</button>`;
  caja.querySelector('#btn-salir').addEventListener('click', () => signOut(auth));
}

async function entrar() {
  try {
    await signInWithPopup(auth, new GoogleAuthProvider());
  } catch (err) {
    if (err?.code === 'auth/popup-closed-by-user' || err?.code === 'auth/cancelled-popup-request') return;
    if (err?.code === 'auth/popup-blocked') {
      aviso('El navegador bloqueó la ventana de Google. Permite las ventanas emergentes para esta página.', 'error');
    } else if (err?.code === 'auth/unauthorized-domain') {
      aviso('Este sitio no está autorizado en Firebase (Authentication → Dominios autorizados).', 'error');
    } else {
      aviso('No se pudo iniciar sesión. Inténtalo de nuevo.', 'error');
    }
    console.warn(err);
  }
}

onAuthStateChanged(auth, async (u) => {
  usuario = u;
  esEditor = !!u && u.emailVerified && EDITORES.includes(await huella(u.email || ''));
  pintarSesion();
  activarModoEditor(esEditor);
  if (u && !esEditor) aviso('Puedes ver la lista, pero solo los dueños pueden editarla 🐾');
  if (u && esEditor) aviso(`¡Hola, ${nombreCorto(u)}! Ya puedes editar los puntajes 🐾`, 'ok');
});

// ---------- Datos en tiempo real ----------
// Firebase guarda solo los planes que se han editado, agregado o borrado.
// main.js los combina con los de data.js: lo que está en Firebase manda.
onSnapshot(planesRef, (snap) => {
  // Si el cambio lo acabamos de hacer nosotros, la tarjeta ya se actualizó sola
  if (snap.metadata.hasPendingWrites) return;
  conectado = true;
  const lista = snap.docs.map(d => {
    const datos = d.data();
    return { ...datos, id: datos.id ?? Number(d.id) };
  });
  cargarAventurasRemotas(lista);
}, (err) => {
  console.warn('Firestore:', err);
  aviso('No se pudo conectar con la base de datos. Se muestran los planes guardados en la página.', 'error');
});

// Guarda el plan completo (si aún no existía en Firebase, lo crea)
async function guardarEnNube(plan, extra = {}) {
  const { actualizado, actualizadoPor, ...datos } = plan;
  await setDoc(doc(planesRef, String(plan.id)), {
    ...datos,
    ...extra,
    actualizado: serverTimestamp(),
    actualizadoPor: usuario.email
  }, { merge: true });
}

// ---------- Acciones que usa main.js ----------
async function actualizarPuntaje(plan, campo, valor) {
  try {
    await guardarEnNube(plan, { [campo]: valor });
  } catch (err) {
    console.warn(err);
    aviso(mensajeError(err), 'error');
    throw err;
  }
}

async function guardarPlan(plan) {
  try {
    await guardarEnNube(plan);
    aviso('Plan agregado 🐾', 'ok');
  } catch (err) {
    console.warn(err);
    aviso(mensajeError(err), 'error');
    throw err;
  }
}

// Borrar = marcarlo como borrado, para que no reaparezca desde data.js
async function borrarPlan(plan) {
  try {
    await guardarEnNube(plan, { borrado: true });
    aviso('Plan borrado', 'ok');
  } catch (err) {
    console.warn(err);
    aviso(mensajeError(err), 'error');
    throw err;
  }
}

window.FB = {
  actualizarPuntaje,
  guardarPlan,
  borrarPlan,
  get esEditor() { return esEditor; },
  get conectado() { return conectado; }
};

pintarSesion();
