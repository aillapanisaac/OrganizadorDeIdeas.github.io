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
  getFirestore, collection, doc, onSnapshot, setDoc, updateDoc, deleteDoc, writeBatch, serverTimestamp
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
let planesEnNube = null; // null = aún no sabemos; 0 = colección vacía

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
function pintarSesion() {
  const caja = document.getElementById('auth-box');
  if (!caja) return;

  if (!usuario) {
    caja.innerHTML = `<button class="auth-btn" type="button" id="btn-entrar">Entrar</button>`;
    caja.querySelector('#btn-entrar').addEventListener('click', entrar);
    return;
  }

  caja.innerHTML = `
    <span class="auth-user" title="${usuario.email}">
      ${usuario.photoURL ? `<img src="${usuario.photoURL}" alt="" referrerpolicy="no-referrer">` : ''}
      ${nombreCorto(usuario)}${esEditor ? ' ✏️' : ''}
    </span>
    <button class="auth-btn auth-salir" type="button" id="btn-salir">Salir</button>`;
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
  actualizarCajaMigrar();
  if (u && !esEditor) aviso('Puedes ver la lista, pero solo los dueños pueden editarla 🐾');
  if (u && esEditor) aviso(`¡Hola, ${nombreCorto(u)}! Ya puedes editar los puntajes 🐾`, 'ok');
});

// ---------- Datos en tiempo real ----------
onSnapshot(planesRef, (snap) => {
  // Si el cambio lo acabamos de hacer nosotros, la tarjeta ya se actualizó sola
  if (snap.metadata.hasPendingWrites) return;
  planesEnNube = snap.size;
  actualizarCajaMigrar();
  if (snap.empty) return; // sin datos en la nube: se siguen mostrando los de data.js

  const lista = snap.docs.map(d => {
    const datos = d.data();
    return { ...datos, id: datos.id ?? Number(d.id) };
  });
  cargarAventurasRemotas(lista);
}, (err) => {
  console.warn('Firestore:', err);
  aviso('No se pudo conectar con la base de datos. Se muestran los planes guardados en la página.', 'error');
});

// ---------- Subir los planes de data.js (una sola vez) ----------
function actualizarCajaMigrar() {
  const caja = document.getElementById('migrar-box');
  if (!caja) return;
  caja.hidden = !(esEditor && planesEnNube === 0);
}

async function subirPlanesIniciales() {
  const boton = document.getElementById('btn-migrar');
  boton.disabled = true;
  boton.textContent = 'Subiendo…';
  try {
    const lote = writeBatch(db);
    aventurasIniciales.forEach(plan => {
      lote.set(doc(planesRef, String(plan.id)), {
        ...plan,
        actualizado: serverTimestamp(),
        actualizadoPor: usuario.email
      });
    });
    await lote.commit();
    aviso(`¡Listo! Se subieron ${aventurasIniciales.length} planes a Firebase 🎉`, 'ok');
  } catch (err) {
    console.warn(err);
    aviso(mensajeError(err), 'error');
    boton.disabled = false;
    boton.textContent = 'Subir los planes';
  }
}

// ---------- Acciones que usa main.js ----------
async function actualizarPuntaje(id, campo, valor) {
  try {
    await updateDoc(doc(planesRef, String(id)), {
      [campo]: valor,
      actualizado: serverTimestamp(),
      actualizadoPor: usuario.email
    });
  } catch (err) {
    console.warn(err);
    aviso(mensajeError(err), 'error');
    throw err;
  }
}

async function guardarPlan(plan) {
  try {
    await setDoc(doc(planesRef, String(plan.id)), {
      ...plan,
      actualizado: serverTimestamp(),
      actualizadoPor: usuario.email
    });
    aviso('Plan agregado 🐾', 'ok');
  } catch (err) {
    console.warn(err);
    aviso(mensajeError(err), 'error');
    throw err;
  }
}

async function borrarPlan(id) {
  try {
    await deleteDoc(doc(planesRef, String(id)));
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
  get conectado() { return planesEnNube !== null && planesEnNube > 0; }
};

document.getElementById('btn-migrar')?.addEventListener('click', subirPlanesIniciales);
pintarSesion();
