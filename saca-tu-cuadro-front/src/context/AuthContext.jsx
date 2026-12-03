import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";
import {
  loginRequest,
  registerRequest,
  updatePerfilRequest,
} from "../api/auth";
import { normalizeUsuario } from "../utils/data";

const AuthContext = createContext(null);
const USER_KEY = "stc_usuario";
const SAVED_USERS_KEY = "stc_usuarios_guardados";

function safeParse(value, fallback) {
  try {
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}

function readUser() {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? normalizeUsuario(safeParse(raw, null)) : null;
  } catch {
    return null;
  }
}

function readSavedUsers() {
  try {
    const list = safeParse(localStorage.getItem(SAVED_USERS_KEY), []);
    return Array.isArray(list) ? list.map(normalizeUsuario) : [];
  } catch {
    return [];
  }
}

function userKey(user) {
  return String(user?.id ?? user?.email ?? user?.apodo ?? "");
}

function persistSavedUsers(users) {
  try {
    localStorage.setItem(SAVED_USERS_KEY, JSON.stringify(users));
  } catch {
    /* ignorar */
  }
}

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(readUser);
  const [usuariosGuardados, setUsuariosGuardados] = useState(readSavedUsers);

  const rememberUser = useCallback((user) => {
    if (!user) return;
    setUsuariosGuardados((prev) => {
      const key = userKey(user);
      const filtered = prev.filter((item) => userKey(item) !== key);
      const next = [user, ...filtered].slice(0, 6);
      persistSavedUsers(next);
      return next;
    });
  }, []);

  const startSession = useCallback(
    (user) => {
      const normalized = normalizeUsuario(user);
      setUsuario(normalized);
      rememberUser(normalized);
      try {
        localStorage.setItem(USER_KEY, JSON.stringify(normalized));
      } catch {
        /* ignorar */
      }
      return normalized;
    },
    [rememberUser]
  );

  const login = useCallback(
    async (email, password) => {
      const user = await loginRequest(email, password);
      return startSession(user);
    },
    [startSession]
  );

  const register = useCallback(
    async (payload) => {
      const user = await registerRequest(payload);
      if (user?.id !== null && user?.id !== undefined) {
        startSession(user);
      }
      return user;
    },
    [startSession]
  );

  const updatePerfil = useCallback(
    async (id, payload) => {
      const currentId = id ?? usuario?.id;
      const updated = await updatePerfilRequest(currentId, payload);
      const merged = normalizeUsuario({
        ...usuario,
        ...payload,
        ...updated,
        id: updated.id ?? currentId,
      });
      setUsuario(merged);
      rememberUser(merged);
      try {
        localStorage.setItem(USER_KEY, JSON.stringify(merged));
      } catch {
        /* ignorar */
      }
      return merged;
    },
    [usuario, rememberUser]
  );

  const logout = useCallback(() => {
    setUsuario(null);
    try {
      localStorage.removeItem(USER_KEY);
    } catch {
      /* ignorar */
    }
  }, []);

  const switchUser = useCallback(
    (user) => {
      if (!user) return;
      startSession(user);
    },
    [startSession]
  );

  const forgetUser = useCallback((user) => {
    const key = userKey(user);
    setUsuariosGuardados((prev) => {
      const next = prev.filter((item) => userKey(item) !== key);
      persistSavedUsers(next);
      return next;
    });
    setUsuario((current) => {
      if (userKey(current) !== key) return current;
      try {
        localStorage.removeItem(USER_KEY);
      } catch {
        /* ignorar */
      }
      return null;
    });
  }, []);

  const value = useMemo(
    () => ({
      usuario,
      userId: usuario?.id ?? null,
      isAuthenticated: Boolean(usuario),
      usuariosGuardados,
      login,
      register,
      updatePerfil,
      logout,
      switchUser,
      forgetUser,
    }),
    [
      usuario,
      usuariosGuardados,
      login,
      register,
      updatePerfil,
      logout,
      switchUser,
      forgetUser,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth debe usarse dentro de AuthProvider");
  return context;
}
