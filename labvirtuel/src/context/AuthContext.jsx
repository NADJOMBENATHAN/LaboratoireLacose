import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import * as userService from '../services/userService';
import { getToken, getUser, setToken, setUser as persistUser, clearToken } from '../services/config';

/**
 * Contexte d'authentification branche sur l'API reelle.
 * Le token JWT et l'utilisateur sont conserves dans localStorage (cf. services/config.js),
 * et c'est CE contexte qui est la source de verite pour le reste de l'app (Header, routes
 * protegees, dashboard admin) : toute connexion/deconnexion doit passer par lui pour que
 * l'interface se mette a jour immediatement.
 */
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUserState] = useState(getUser);
  const [token, setTokenState] = useState(getToken);

  const persistSession = useCallback((nextUser, nextToken) => {
    setUserState(nextUser);
    setTokenState(nextToken);
    persistUser(nextUser);
    setToken(nextToken);
  }, []);

  // Connexion : { email, motDePasse } -> renvoie l'utilisateur connecte
  const login = useCallback(
    async ({ email, motDePasse }) => {
      const data = await userService.loginUser({ email, motDePasse });
      persistSession(data.user, data.accessToken);
      return data.user;
    },
    [persistSession]
  );

  // Inscription etudiant : ne connecte pas automatiquement (l'API ne renvoie pas de token a l'inscription)
  const register = useCallback(async ({ nom, prenom, email, motDePasse }) => {
    const data = await userService.signUpEtudiant({ nom, prenom, email, motDePasse });
    return data.user;
  }, []);

  const logout = useCallback(() => {
    clearToken();
    setUserState(null);
    setTokenState(null);
  }, []);

  const value = useMemo(() => {
    const role = (user?.role ?? '').toLowerCase(); // "administrateur" | "enseignant" | "etudiant"
    return {
      user,
      token,
      isAdmin: role === 'administrateur',
      isEnseignant: role === 'enseignant',
      isEtudiant: role === 'etudiant',
      login,
      register,
      logout,
    };
  }, [user, token, login, register, logout]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth doit etre utilise dans <AuthProvider>.');
  return ctx;
}
