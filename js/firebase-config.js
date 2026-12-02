/**
 * Configuración pública de Firebase para Aetheris Systems.
 *
 * CÓMO OBTENER ESTOS DATOS (GRATIS):
 * 1. Ve a https://console.firebase.google.com/ y crea un proyecto (ej. "aetheris-systems").
 * 2. En el menú izquierdo ve a "Compilación > Authentication" -> "Comenzar"
 *    y habilita los proveedores: "Google" y "Correo electrónico/contraseña".
 * 3. Ve a "Compilación > Firestore Database" -> "Crear base de datos" (modo producción).
 * 4. Ve a Configuración del Proyecto (engranaje) -> "Tus apps" -> ícono Web (</>)
 *    y copia el objeto firebaseConfig aquí abajo.
 */
export const FIREBASE_CONFIG = {
  apiKey: 'AIzaSyBDJ5RRmzKWkevW6D31gK4oOldtgWUkU9g',
  authDomain: 'aetheris-systems.firebaseapp.com',
  projectId: 'aetheris-systems',
  storageBucket: 'aetheris-systems.firebasestorage.app',
  messagingSenderId: '354676338623',
  appId: '1:354676338623:web:344a0acdc5802b08d1bb0a'
};

export function isFirebaseConfigured() {
  return (
    Boolean(FIREBASE_CONFIG.apiKey) &&
    !FIREBASE_CONFIG.apiKey.startsWith('REEMPLAZAR_') &&
    Boolean(FIREBASE_CONFIG.projectId) &&
    FIREBASE_CONFIG.projectId !== 'tu-proyecto'
  );
}
