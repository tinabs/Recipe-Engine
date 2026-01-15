
import { initializeApp } from "firebase/app";
import { 
  getFirestore, 
  collection, 
  addDoc, 
  onSnapshot, 
  deleteDoc, 
  doc, 
  query, 
  orderBy,
  serverTimestamp 
} from "firebase/firestore";
import { Ingredient } from "./types";

const firebaseConfig = {
  apiKey: "AIzaSyDnswo3DYfx9C7HUZeYuAvOutuHnVKehT4",
  authDomain: "recipe-engine-37ff7.firebaseapp.com",
  projectId: "recipe-engine-37ff7",
  storageBucket: "recipe-engine-37ff7.firebasestorage.app",
  messagingSenderId: "447929491253",
  appId: "1:447929491253:web:31578e059c47307d5ab67c",
  measurementId: "G-K4L6GE7N36"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

const pantryCollection = collection(db, "user_pantry");

export const subscribeToPantry = (callback: (ingredients: Ingredient[]) => void) => {
  const q = query(pantryCollection, orderBy("addedAt", "desc"));
  return onSnapshot(q, (snapshot) => {
    const ingredients: Ingredient[] = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    } as Ingredient));
    callback(ingredients);
  });
};

export const addIngredient = async (name: string) => {
  try {
    await addDoc(pantryCollection, {
      name: name.toLowerCase(),
      addedAt: Date.now(),
      createdAt: serverTimestamp()
    });
  } catch (e) {
    console.error("Error adding document: ", e);
  }
};

export const deleteIngredient = async (id: string) => {
  try {
    await deleteDoc(doc(db, "user_pantry", id));
  } catch (e) {
    console.error("Error deleting document: ", e);
  }
};

export { db };
