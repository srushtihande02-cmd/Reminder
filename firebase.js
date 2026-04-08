// Firebase config for reminder-11fab
const firebaseConfig = {
  apiKey: "AIzaSyD7RBlkXarZQl0GvW13y8m-6i39j8xFe4c",
  authDomain: "reminder-11fab.firebaseapp.com",
  projectId: "reminder-11fab",
  storageBucket: "reminder-11fab.firebasestorage.app",
  messagingSenderId: "607813116902",
  appId: "1:607813116902:web:b72c9fa1b19fa96dce2c27",
  measurementId: "G-VCD1CWXBHY"
};

// Firebase v10 imports (modular)
import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js';
import { getAuth, signInWithEmailAndPassword, createUserWithEmailAndPassword, updateProfile, onAuthStateChanged } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js';
import { getFirestore, doc, setDoc, getDoc } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);

// Signup with role to Firestore
export async function signup(email, password, name, role) {
  try {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    await updateProfile(userCredential.user, { displayName: name });
    
    // Store user profile with role in Firestore
    await setDoc(doc(db, 'users', userCredential.user.uid), {
      name,
      email,
      role,
      createdAt: new Date().toISOString()
    });

    return { user: userCredential.user, role };
  } catch (error) {
    console.error('Signup error:', error);
    throw error;
  }
}

// Login and fetch role from Firestore
export async function login(email, password) {
  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;

    // Fetch role from Firestore
    const userDoc = await getDoc(doc(db, 'users', user.uid));
    if (!userDoc.exists()) {
      throw new Error('User profile not found. Please signup first.');
    }

    const data = userDoc.data();
    return {
      user: {
        uid: user.uid,
        email: user.email,
        name: data.name || user.displayName || 'User',
        user_type: data.role
      },
      role: data.role
    };
  } catch (error) {
    console.error('Login error:', error);
    throw error;
  }
}

// Role-based logout
export async function logout() {
  await signOut(auth);
}

// Auth state listener
export function onAuthChange(callback) {
  return onAuthStateChanged(auth, async (user) => {
    if (user) {
      const userDoc = await getDoc(doc(db, 'users', user.uid));
      const role = userDoc.exists() ? userDoc.data().role : null;
      callback({ user, role });
    } else {
      callback(null);
    }
  });
}

