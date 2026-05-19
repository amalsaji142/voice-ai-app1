import { initializeApp } from 'firebase/app';
import { initializeAuth, getReactNativePersistence } from 'firebase/auth';
import AsyncStorage from '@react-native-async-storage/async-storage';


const firebaseConfig = {
  apiKey: "AIzaSyBrPqgfsa9uSomkQxwmPmh1Pn9-y46V6o8",
  authDomain: "aris-ai-7e685.firebaseapp.com",
  projectId: "aris-ai-7e685",
  storageBucket: "aris-ai-7e685.firebasestorage.app",
  messagingSenderId: "246707055626",
  appId: "1:246707055626:web:f281923b4607bbbca4c3f3"
};


const app = initializeApp(firebaseConfig);

export const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage),
});

export default app;