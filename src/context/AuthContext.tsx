import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  type User,
} from "firebase/auth";
import { auth, firebaseEnvError, googleProvider } from "../lib/firebase";

type AuthContextValue = {
  user: User | null;
  loading: boolean;
  firebaseReady: boolean;
  configError: string | null;
  loginWithGoogle: () => Promise<void>;
  loginWithEmail: (email: string, password: string) => Promise<void>;
  registerWithEmail: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function assertAuthReady() {
  if (!auth || !googleProvider) {
    throw new Error(
      firebaseEnvError ??
        "Firebase no esta configurado. Revisa las variables de entorno.",
    );
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(!firebaseEnvError);

  useEffect(() => {
    if (!auth) {
      setLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const loginWithGoogle = useCallback(async () => {
    assertAuthReady();
    await signInWithPopup(auth!, googleProvider!);
  }, []);

  const loginWithEmail = useCallback(
    async (email: string, password: string) => {
      assertAuthReady();
      await signInWithEmailAndPassword(auth!, email, password);
    },
    [],
  );

  const registerWithEmail = useCallback(
    async (email: string, password: string) => {
      assertAuthReady();
      await createUserWithEmailAndPassword(auth!, email, password);
    },
    [],
  );

  const logout = useCallback(async () => {
    assertAuthReady();
    await signOut(auth!);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      firebaseReady: !firebaseEnvError,
      configError: firebaseEnvError,
      loginWithGoogle,
      loginWithEmail,
      registerWithEmail,
      logout,
    }),
    [loading, loginWithEmail, loginWithGoogle, logout, registerWithEmail, user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth debe usarse dentro de AuthProvider.");
  }

  return context;
}
