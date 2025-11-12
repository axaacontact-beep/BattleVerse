
import { initializeApp } from 'firebase/app';
import { getDatabase } from 'firebase/database';

const firebaseConfig = {
  apiKey: "AIzaSyA1wX2_Ea4z5T1dNd-Q_kl8WlMUYJvwGBg",
  authDomain: "battleverse-private.firebaseapp.com",
  databaseURL: "https://battleverse-private-default-rtdb.firebaseio.com",
  projectId: "battleverse-private",
  storageBucket: "battleverse-private.firebasestorage.app",
  messagingSenderId: "804088562317",
  appId: "1:804088562317:web:f183fd5d7c21d8ec60d8c4",
};

const app = initializeApp(firebaseConfig);
export const db = getDatabase(app);
