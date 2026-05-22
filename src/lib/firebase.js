// Firebase config — RestaQR
// Cuando tengas el proyecto Firebase, pega aquí el firebaseConfig real.
// Mientras los valores sean los placeholders ("TU_..."), la app funciona
// en modo DEMO (simula la cocina con temporizadores, sin backend).

import { initializeApp } from 'firebase/app'
import { getDatabase } from 'firebase/database'

const firebaseConfig = {
  apiKey: 'AIzaSyCA2VGmuS3-W3w8vBgzCbfuTUtrI3dEXNs',
  authDomain: 'restaqr-4966d.firebaseapp.com',
  databaseURL: 'https://restaqr-4966d-default-rtdb.europe-west1.firebasedatabase.app',
  projectId: 'restaqr-4966d',
  storageBucket: 'restaqr-4966d.firebasestorage.app',
  messagingSenderId: '559607485568',
  appId: '1:559607485568:web:abbf8605fe97648f0e8265',
}

export const DEMO_MODE = firebaseConfig.apiKey === 'TU_API_KEY'

export const app = DEMO_MODE ? null : initializeApp(firebaseConfig)
export const db = DEMO_MODE ? null : getDatabase(app)
