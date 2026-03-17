import * as Google from 'expo-auth-session/providers/google';
import * as WebBrowser from 'expo-web-browser';
import { 
  GoogleAuthProvider, 
  signInWithCredential, 
  onAuthStateChanged,
  signOut as firebaseSignOut,
  User as FirebaseUser
} from 'firebase/auth';
import { auth, db } from './firebase';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { useEffect } from 'react';
import { useFinanceStore } from '../store/useFinanceStore';

WebBrowser.maybeCompleteAuthSession();

export const useGoogleAuth = () => {
  const setUser = useFinanceStore((state: any) => state.setUser);
  
  // TODO: Replace with your actual Client IDs from the Google Cloud Console
  const [request, response, promptAsync] = Google.useAuthRequest({
    iosClientId: '1008462506099-ios-client-id.apps.googleusercontent.com',
    androidClientId: '1008462506099-android-client-id.apps.googleusercontent.com',
    webClientId: '1008462506099-web-client-id.apps.googleusercontent.com',
  });

  useEffect(() => {
    if (response?.type === 'success') {
      const { id_token } = response.params;
      const credential = GoogleAuthProvider.credential(id_token);
      signInWithCredential(auth, credential);
    }
  }, [response]);

  useEffect(() => {
    let unsubscribeData: (() => void) | undefined;

    const unsubscribeAuth = onAuthStateChanged(auth, async (firebaseUser: FirebaseUser | null) => {
      if (firebaseUser) {
        const userDoc = {
          id: firebaseUser.uid,
          name: firebaseUser.displayName || 'Usuário',
          email: firebaseUser.email || undefined,
          avatar: firebaseUser.photoURL || undefined,
        };
        
        // Save user to Firestore if it doesn't exist
        await setDoc(doc(db, 'users', firebaseUser.uid), userDoc, { merge: true });
        
        setUser(userDoc);

        // Enable Cloud Sync and start subscriptions
        const store = useFinanceStore.getState();
        store.setCloudSync(true);
        await store.downloadDataFromCloud();
        const unsub = store.subscribeToData();
        if (typeof unsub === 'function') {
          unsubscribeData = unsub;
        }
      } else {
        setUser(null);
        if (unsubscribeData) {
          unsubscribeData();
          unsubscribeData = undefined;
        }
        useFinanceStore.getState().setCloudSync(false);
      }
    });

    return () => {
      unsubscribeAuth();
      if (unsubscribeData) {
        unsubscribeData();
      }
    };
  }, []);

  return { request, promptAsync };
};

export const signOut = async () => {
  await firebaseSignOut(auth);
};
