import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { AuthContext } from "./AuthContext.jsx";

export const ConversationContext = createContext(null);

const API_BASE = "http://localhost:5000/api";
const ACTIVE_KEY = "activeConversationId";

function getToken() {
  return localStorage.getItem("token");
}

function headersJson() {
  const t = getToken();
  return {
    Authorization: t ? `Bearer ${t}` : "",
    "Content-Type": "application/json",
  };
}

export function ConversationProvider({ children }) {
  const { user } = useContext(AuthContext);
  const [conversations, setConversations] = useState([]);
  const [activeConversationId, setActiveConversationIdState] = useState(() =>
    typeof sessionStorage !== "undefined"
      ? sessionStorage.getItem(ACTIVE_KEY) || null
      : null
  );

  const setActiveConversationId = useCallback((id) => {
    setActiveConversationIdState(id);
    if (id) sessionStorage.setItem(ACTIVE_KEY, id);
    else sessionStorage.removeItem(ACTIVE_KEY);
  }, []);

  const refreshConversations = useCallback(async () => {
    if (!user || !getToken()) {
      setConversations([]);
      return;
    }
    try {
      const res = await fetch(`${API_BASE}/conversations`, {
        headers: { Authorization: `Bearer ${getToken()}` },
      });
      if (res.status === 401) {
        setConversations([]);
        return;
      }
      if (!res.ok) return;
      const data = await res.json();
      setConversations(Array.isArray(data) ? data : []);
    } catch (e) {
      console.error(e);
    }
  }, [user]);

  useEffect(() => {
    refreshConversations();
  }, [refreshConversations]);

  useEffect(() => {
    if (!user) {
      setConversations([]);
      setActiveConversationId(null);
    }
  }, [user, setActiveConversationId]);

  const createConversation = useCallback(async () => {
    if (!getToken()) throw new Error("Not logged in");
    const res = await fetch(`${API_BASE}/conversations`, {
      method: "POST",
      headers: headersJson(),
    });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(
        body.message || `Could not create chat (${res.status})`
      );
    }
    const c = body;
    await refreshConversations();
    setActiveConversationId(c._id);
    return c;
  }, [refreshConversations, setActiveConversationId]);

  const fetchConversation = useCallback(async (id) => {
    const res = await fetch(`${API_BASE}/conversations/${id}`, {
      headers: { Authorization: `Bearer ${getToken()}` },
    });
    if (!res.ok) return null;
    return res.json();
  }, []);

  const deleteConversation = useCallback(
    async (id) => {
      const res = await fetch(`${API_BASE}/conversations/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${getToken()}` },
      });
      if (!res.ok) throw new Error("Delete failed");
      if (activeConversationId === id) {
        setActiveConversationId(null);
      }
      await refreshConversations();
    },
    [activeConversationId, refreshConversations, setActiveConversationId]
  );

  const renameConversation = useCallback(
    async (id, title) => {
      const res = await fetch(`${API_BASE}/conversations/${id}`, {
        method: "PATCH",
        headers: headersJson(),
        body: JSON.stringify({ title }),
      });
      if (!res.ok) throw new Error("Rename failed");
      await refreshConversations();
    },
    [refreshConversations]
  );

  const appendMessage = useCallback(async (conversationId, payload) => {
    const res = await fetch(
      `${API_BASE}/conversations/${conversationId}/messages`,
      {
        method: "POST",
        headers: headersJson(),
        body: JSON.stringify(payload),
      }
    );
    const body = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(body.message || `Failed to save message (${res.status})`);
    }
    return body;
  }, []);

  const value = useMemo(
    () => ({
      conversations,
      activeConversationId,
      setActiveConversationId,
      refreshConversations,
      createConversation,
      fetchConversation,
      deleteConversation,
      renameConversation,
      appendMessage,
    }),
    [
      conversations,
      activeConversationId,
      setActiveConversationId,
      refreshConversations,
      createConversation,
      fetchConversation,
      deleteConversation,
      renameConversation,
      appendMessage,
    ]
  );

  return (
    <ConversationContext.Provider value={value}>
      {children}
    </ConversationContext.Provider>
  );
}

export function useConversations() {
  const ctx = useContext(ConversationContext);
  if (!ctx)
    throw new Error("useConversations must be used within ConversationProvider");
  return ctx;
}
