// firebase-config.js
import { initializeApp } from "https://www.gstatic.com/firebasejs/11.9.1/firebase-app.js";
import { getDatabase } from "https://www.gstatic.com/firebasejs/11.9.1/firebase-database.js";

const firebaseConfig = {
  apiKey: "AIzaSyDHtnR0MaoGxN1V6IJnoBDmuzOEEu9k-lw",
  authDomain: "mahi-x-cheats2.firebaseapp.com",
  databaseURL: "https://mahi-x-cheats2-default-rtdb.firebaseio.com",
  projectId: "mahi-x-cheats2",
  storageBucket: "mahi-x-cheats2.firebasestorage.app",
  messagingSenderId: "242724937072",
  appId: "1:242724937072:web:e65ef133748ea3438003b5",
  measurementId: "G-70MQN1NN83"
};

const app = initializeApp(firebaseConfig);
const db = getDatabase(app);

export { app, db };