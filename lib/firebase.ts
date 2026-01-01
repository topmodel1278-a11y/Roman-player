
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getStorage } from "firebase/storage";
import { 
  initializeFirestore, 
  persistentLocalCache, 
  persistentMultipleTabManager 
} from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBTssCH8nODUGF8YT0sA4gdHRSNPktbTi4",
  authDomain: "vista-player-video.firebaseapp.com",
  projectId: "vista-player-video",
  storageBucket: "vista-player-video.firebasestorage.app",
  messagingSenderId: "926187051632",
  appId: "1:926187051632:web:bfc44467cbf14fd1bd72b5",
  measurementId: "G-PTBMRHNEKP"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const storage = getStorage(app);

// initializeFirestore with improved networking settings to fix connectivity timeouts
export const db = initializeFirestore(app, {
  experimentalForceLongPolling: true,
  useFetchStreams: false, // Disable fetch streams as they can cause issues with long polling in some browsers
  localCache: persistentLocalCache({
    tabManager: persistentMultipleTabManager()
  })
});
