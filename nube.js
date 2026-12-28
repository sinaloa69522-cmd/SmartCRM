// Conexión con Firebase para la página propia (GitHub Pages).
import { firebaseConfig } from './firebase-config.js';
import * as F from './vendor/firebase.js';

// Avisa si no hay internet o si el servidor tarda, en vez de dejar el formulario esperando.
const cuida = f => {
  if (!navigator.onLine) return Promise.reject({ code: 'sin-red' });
  let t;
  return Promise.race([f(), new Promise((_, no) => { t = setTimeout(() => no({ code: 'lento' }), 12000); })])
    .finally(() => clearTimeout(t));
};

export async function abre() {
  if (!firebaseConfig?.projectId) return null;
  const app = F.initializeApp(firebaseConfig), auth = F.getAuth(app), fs = F.getFirestore(app);
  const local = new URLSearchParams(location.search).has('emulador') && location.hostname === 'localhost';
  if (local) {
    F.connectAuthEmulator(auth, 'http://localhost:9099', { disableWarnings: true });
    F.connectFirestoreEmulator(fs, 'localhost', 8085);
  }
  auth.languageCode = 'es';
  const nube = {
    correo: '',
    entrar: (correo, clave) => F.signInWithEmailAndPassword(auth, correo, clave),
    salir: () => F.signOut(auth),
    olvide: correo => F.sendPasswordResetEmail(auth, correo),
    alCambiar: avisa => F.onAuthStateChanged(auth, u => { nube.correo = u?.email || ''; avisa(u); }),
    fotos: trabajo => cuida(() => F.getDocs(F.query(F.collection(fs, 'fotos'), F.where('ventaId', '==', trabajo)))),
    lista: ruta => cuida(() => F.getDocs(F.collection(fs, ruta))),
    // Crea el usuario de un empleado sin cerrar la sesión del dueño.
    crea: async (correo, clave) => {
      const otra = F.initializeApp(firebaseConfig, 'alta-' + Date.now()), a = F.getAuth(otra);
      if (local) F.connectAuthEmulator(a, 'http://localhost:9099', { disableWarnings: true });
      try { await F.createUserWithEmailAndPassword(a, correo, clave); await F.signOut(a); } finally { await F.deleteApp(otra); }
    },
    db: {
      doc: ruta => {
        const r = F.doc(fs, ruta);
        return {
          set: d => cuida(() => F.setDoc(r, d)),
          update: d => cuida(() => F.updateDoc(r, d)),
          delete: () => cuida(() => F.deleteDoc(r)),
        };
      },
      collection: ruta => ({ onSnapshot: (bien, mal) => F.onSnapshot(F.collection(fs, ruta), { includeMetadataChanges: true }, bien, mal) }),
    },
  };
  return nube;
}
