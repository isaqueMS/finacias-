import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

// TODO: Replace with your actual Firebase configuration from the Firebase Console
const firebaseConfig = {
  apiKey: "AIzaSyDPpI3hdOCBNy9QTFAgjIxJdCuYlNmxVTU",
  authDomain: "barbearia-c573d.firebaseapp.com",
  databaseURL: "https://barbearia-c573d-default-rtdb.firebaseio.com",
  projectId: "barbearia-c573d",
  storageBucket: "barbearia-c573d.appspot.com",
  messagingSenderId: "1008462506099",
  appId: "1:1008462506099:web:edab95910708c124302206"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);

export default app;
