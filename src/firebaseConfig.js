import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
    apiKey: "AIzaSyA6MthAtYH1wxPDzH4_kVLhI9IyyRsuBOs",
    authDomain: "employee-project-6c7bd.firebaseapp.com",
    projectId: "employee-project-6c7bd",
    storageBucket: "employee-project-6c7bd.appspot.com",
    messagingSenderId: "1019216508619",
    appId: "1:1019216508619:web:d31e110c778241fddc0d4e"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

export { db };