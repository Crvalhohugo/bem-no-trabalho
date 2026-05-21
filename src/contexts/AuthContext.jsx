import { createContext, useContext, useEffect, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInAnonymously,
  signOut,
  GoogleAuthProvider,
  signInWithPopup,
  sendPasswordResetEmail,
} from 'firebase/auth';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '../firebase/firebaseConfig';
import { ROLES } from '../utils/roles';

const AuthContext = createContext(null);

// Documento padrão criado no Firestore quando um usuário se registra
const buildUserDoc = (uid, email, displayName, role = ROLES.VICTIM, extra = {}) => ({
  uid,
  email: email ?? null,
  displayName: displayName ?? null,
  role,
  createdAt: serverTimestamp(),
  profileComplete: false,
  ...extra,
});

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [userRole, setUserRole] = useState(null);
  const [userDoc, setUserDoc] = useState(null);
  const [loading, setLoading] = useState(true);

  // Carrega o documento do usuário no Firestore e extrai o role.
  // Usuários anônimos também têm doc (criado após escolher pseudônimo).
  const loadUserDoc = async (firebaseUser) => {
    if (!firebaseUser) {
      setUserDoc(null);
      setUserRole(null);
      return;
    }

    if (firebaseUser.isAnonymous) {
      const ref = doc(db, 'users', firebaseUser.uid);
      const snap = await getDoc(ref);
      if (snap.exists()) {
        const data = snap.data();
        setUserDoc(data);
        setUserRole(data.role ?? ROLES.VICTIM);
      }
      // Se não existe doc ainda (pré-pseudônimo), mantém null
      return;
    }

    const ref = doc(db, 'users', firebaseUser.uid);
    const snap = await getDoc(ref);

    if (snap.exists()) {
      const data = snap.data();
      setUserDoc(data);
      setUserRole(data.role ?? ROLES.VICTIM);
    } else {
      // Cria o documento caso ainda não exista (ex.: primeiro login com Google)
      const newDoc = buildUserDoc(
        firebaseUser.uid,
        firebaseUser.email,
        firebaseUser.displayName
      );
      await setDoc(ref, newDoc);
      setUserDoc(newDoc);
      setUserRole(ROLES.VICTIM);
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setCurrentUser(firebaseUser);
      await loadUserDoc(firebaseUser);
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  // --- Métodos de autenticação ---

  const loginWithEmail = (email, password) =>
    signInWithEmailAndPassword(auth, email, password);

  const registerWithEmail = async (email, password, displayName, role = ROLES.VICTIM, extra = {}) => {
    const { user } = await createUserWithEmailAndPassword(auth, email, password);
    const ref = doc(db, 'users', user.uid);
    await setDoc(ref, buildUserDoc(user.uid, email, displayName, role, extra));
    return user;
  };

  const loginWithGoogle = async () => {
    const provider = new GoogleAuthProvider();
    const { user } = await signInWithPopup(auth, provider);
    // loadUserDoc já é disparado pelo onAuthStateChanged, mas garantimos o doc aqui
    const ref = doc(db, 'users', user.uid);
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, buildUserDoc(user.uid, user.email, user.displayName));
    }
    return user;
  };

  const loginAnonymously = () => signInAnonymously(auth);

  // Cria sessão anônima e salva pseudônimo no Firestore
  const registerAnonymous = async (pseudonym) => {
    const { user } = await signInAnonymously(auth);
    const ref = doc(db, 'users', user.uid);
    const anonDoc = buildUserDoc(user.uid, null, pseudonym, ROLES.VICTIM, {
      pseudonym,
      isAnonymous: true,
    });
    await setDoc(ref, anonDoc);
    setUserDoc(anonDoc);
    setUserRole(ROLES.VICTIM);
    return user;
  };

  const resetPassword = (email) => sendPasswordResetEmail(auth, email);

  const logout = async () => {
    await signOut(auth);
    setUserDoc(null);
    setUserRole(null);
  };

  // --- Helpers de role ---

  const isAnonymous = currentUser?.isAnonymous ?? true;
  const isVictim = userRole === ROLES.VICTIM;
  const isProducer = userRole === ROLES.PRODUCER;
  const isAdmin = userRole === ROLES.ADMIN;
  const isAuthenticated = !!currentUser && !currentUser.isAnonymous;

  const value = {
    // Estado
    currentUser,
    userRole,
    userDoc,
    loading,

    // Flags de role
    isAnonymous,
    isAuthenticated,
    isVictim,
    isProducer,
    isAdmin,

    // Ações
    loginWithEmail,
    registerWithEmail,
    loginWithGoogle,
    loginAnonymously,
    registerAnonymous,
    resetPassword,
    logout,

    // Utilitário para recarregar o doc (útil após atualizar o perfil)
    reloadUserDoc: () => loadUserDoc(currentUser),
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
}

// Hook de consumo
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth deve ser usado dentro de <AuthProvider>');
  return ctx;
}
