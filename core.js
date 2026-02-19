// ══════════════════════════════════════════════
// core.js — PBClient, Auth, Toast, Tokens, Hooks
// ══════════════════════════════════════════════
const { useState, useEffect, useRef, useCallback, createContext, useContext } = React;

// ══════════════════════════════════════════════
// POCKETBASE CLIENT
// ══════════════════════════════════════════════
const PB_URL = "https://manojdb.sanskrit.dev";

class PBClient {
  constructor(baseUrl) {
    this.baseUrl = baseUrl;
    this.authStore = { token: null, model: null };
    this._loadAuth();
  }
  _loadAuth() {
    try {
      const saved = localStorage.getItem("pb_auth");
      if (saved) { const p = JSON.parse(saved); this.authStore.token = p.token; this.authStore.model = p.model; }
    } catch (e) {}
  }
  _saveAuth() {
    try {
      if (this.authStore.token) localStorage.setItem("pb_auth", JSON.stringify({ token: this.authStore.token, model: this.authStore.model }));
      else localStorage.removeItem("pb_auth");
    } catch (e) {}
  }
  get isValid() {
    if (!this.authStore.token) return false;
    try { const p = JSON.parse(atob(this.authStore.token.split(".")[1])); return p.exp > Date.now() / 1000; } catch { return false; }
  }
  get userId() { return this.authStore.model?.id || null; }
  get user() { return this.authStore.model; }

  async _fetch(path, opts = {}) {
    const headers = { ...opts.headers };
    if (opts.body) headers["Content-Type"] = "application/json";
    if (this.authStore.token) headers["Authorization"] = `Bearer ${this.authStore.token}`;
    const res = await fetch(`${this.baseUrl}${path}`, { ...opts, headers });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ message: res.statusText }));
      throw { status: res.status, data: err, message: err.message || res.statusText };
    }
    return res.status === 204 ? null : res.json();
  }

  async register(data) {
    await this._fetch("/api/collections/users/records", { method: "POST", body: JSON.stringify(data) });
    return this.login(data.email, data.password);
  }
  async login(email, password) {
    const res = await this._fetch("/api/collections/users/auth-with-password", { method: "POST", body: JSON.stringify({ identity: email, password }) });
    this.authStore.token = res.token; this.authStore.model = res.record; this._saveAuth(); return res;
  }
  logout() { this.authStore.token = null; this.authStore.model = null; this._saveAuth(); }
  async refreshUser() {
    if (!this.isValid) return null;
    try { const u = await this._fetch(`/api/collections/users/records/${this.userId}`); this.authStore.model = u; this._saveAuth(); return u; } catch { return null; }
  }
  async requestPasswordReset(email) {
    return this._fetch("/api/collections/users/request-password-reset", { method: "POST", body: JSON.stringify({ email }) });
  }
  async confirmPasswordReset(token, password, passwordConfirm) {
    return this._fetch("/api/collections/users/confirm-password-reset", { method: "POST", body: JSON.stringify({ token, password, passwordConfirm }) });
  }

  async list(collection, { page = 1, perPage = 50, sort = "", filter = "" } = {}) {
    const params = new URLSearchParams();
    if (page) params.set("page", page);
    if (perPage) params.set("perPage", perPage);
    if (sort) params.set("sort", sort);
    if (filter && filter !== "undefined") params.set("filter", filter);
    return this._fetch(`/api/collections/${collection}/records?${params}`);
  }
  async getOne(collection, id) { return this._fetch(`/api/collections/${collection}/records/${id}`); }
  async create(collection, data) { return this._fetch(`/api/collections/${collection}/records`, { method: "POST", body: JSON.stringify(data) }); }
  async update(collection, id, data) { return this._fetch(`/api/collections/${collection}/records/${id}`, { method: "PATCH", body: JSON.stringify(data) }); }
  async delete(collection, id) { return this._fetch(`/api/collections/${collection}/records/${id}`, { method: "DELETE" }); }
  async count(collection, filter = "") {
    const params = new URLSearchParams({ page: "1", perPage: "1" });
    if (filter && filter !== "undefined") params.set("filter", filter);
    const res = await this._fetch(`/api/collections/${collection}/records?${params}`);
    return res.totalItems || 0;
  }
}

const pb = new PBClient(PB_URL);
window.pb = pb;

// ══════════════════════════════════════════════
// AUTH CONTEXT
// ══════════════════════════════════════════════
const AuthContext = createContext(null);

const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(pb.isValid ? pb.user : null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (pb.isValid) {
      pb.refreshUser().then(u => { setUser(u); setLoading(false); });
    } else { pb.logout(); setUser(null); setLoading(false); }
  }, []);

  const login = async (email, password) => { const res = await pb.login(email, password); setUser(res.record); return res; };
  const register = async (data) => { const res = await pb.register(data); setUser(res.record); return res; };
  const logout = () => { pb.logout(); setUser(null); };
  const refreshUser = async () => { const u = await pb.refreshUser(); if (u) setUser(u); return u; };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, refreshUser, isLoggedIn: !!user }}>
      {children}
    </AuthContext.Provider>
  );
};
window.AuthProvider = AuthProvider;

const useAuth = () => useContext(AuthContext);
window.useAuth = useAuth;

// ══════════════════════════════════════════════
// TOAST CONTEXT
// ══════════════════════════════════════════════
const ToastContext = createContext(null);

const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);
  const show = (message, type = "success") => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 3500);
  };
  return (
    <ToastContext.Provider value={show}>
      {children}
      <div style={{ position: "fixed", top: 16, left: "50%", transform: "translateX(-50%)", zIndex: 2000, display: "flex", flexDirection: "column", gap: 8 }}>
        {toasts.map(t => (
          <div key={t.id} style={{
            background: t.type === "error" ? "#DC2626" : t.type === "warning" ? "#B45309" : "#059669",
            color: "#fff", padding: "10px 20px", borderRadius: 10, fontSize: 12, fontWeight: 600,
            boxShadow: "0 4px 16px rgba(0,0,0,0.15)", animation: "toastIn 0.3s ease-out", whiteSpace: "nowrap",
          }}>
            {t.type === "error" ? "⚠️" : t.type === "warning" ? "⚡" : "✔"} {t.message}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
};
window.ToastProvider = ToastProvider;

const useToast = () => useContext(ToastContext);
window.useToast = useToast;

// ══════════════════════════════════════════════
// DESIGN TOKENS
// ══════════════════════════════════════════════
const C = {
  bg: "#FAF7F2", bgDark: "#F0EBE3", card: "#FFFFFF",
  primary: "#B45309", primaryLight: "#F59E0B", primaryBg: "#FEF3C7",
  accent: "#7C3AED", accentBg: "#EDE9FE", accentDark: "#5B21B6",
  green: "#059669", greenBg: "#D1FAE5", greenDark: "#047857",
  red: "#DC2626", redBg: "#FEE2E2",
  blue: "#2563EB", blueBg: "#DBEAFE",
  text: "#1C1917", textMuted: "#78716C", textLight: "#A8A29E",
  border: "#E7E5E4", borderDark: "#D6D3D1",
};
window.C = C;

// ══════════════════════════════════════════════
// सप्त ऊर्ध्वलोकाः — SEVEN REALMS BADGE SYSTEM
// ══════════════════════════════════════════════
const LOKAS = [
  { id: "bhu",    name: "भूलोकः",    en: "Earth",      pts: 0,    color: "#78716C", bg: "#F5F5F4", icon: "🌍" },
  { id: "bhuvar", name: "भुवर्लोकः", en: "Atmosphere", pts: 50,   color: "#2563EB", bg: "#DBEAFE", icon: "🌤️" },
  { id: "svar",   name: "स्वर्लोकः", en: "Celestial",  pts: 150,  color: "#7C3AED", bg: "#EDE9FE", icon: "⭐" },
  { id: "mahar",  name: "महर्लोकः",  en: "Saints",     pts: 400,  color: "#B45309", bg: "#FEF3C7", icon: "🔥" },
  { id: "jana",   name: "जनलोकः",   en: "Devotees",   pts: 800,  color: "#059669", bg: "#D1FAE5", icon: "💎" },
  { id: "tapa",   name: "तपोलोकः",  en: "Tapas",      pts: 1500, color: "#DC2626", bg: "#FEE2E2", icon: "🪔" },
  { id: "satya",  name: "सत्यलोकः", en: "Truth",      pts: 3000, color: "#B45309", bg: "#FEF3C7", icon: "👑" },
];
window.LOKAS = LOKAS;

const getLoka = (points) => {
  for (let i = LOKAS.length - 1; i >= 0; i--) {
    if (points >= LOKAS[i].pts) return { current: LOKAS[i], next: LOKAS[i + 1] || null, index: i };
  }
  return { current: LOKAS[0], next: LOKAS[1], index: 0 };
};
window.getLoka = getLoka;

// ══════════════════════════════════════════════
// HELPERS
// ══════════════════════════════════════════════
const formatDate = (dateStr) => {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
};
window.formatDate = formatDate;

const timeAgo = (dateStr) => {
  if (!dateStr) return "";
  const diff = Date.now() - new Date(dateStr).getTime();
  const days = Math.floor(diff / 86400000);
  if (days === 0) return "today";
  if (days === 1) return "yesterday";
  if (days < 7) return `${days}d ago`;
  if (days < 30) return `${Math.floor(days / 7)}w ago`;
  return formatDate(dateStr);
};
window.timeAgo = timeAgo;

// ══════════════════════════════════════════════
// POINT SYSTEM — award points + check loka upgrade
// ══════════════════════════════════════════════
const POINT_ACTIONS = {
  vote: 2,
  community_suggestion: 3,
  expert_suggestion: 5,
  request_accepted: 5,
  first_vote_bonus: 1,
  suggestion_quality_bonus: 10,
  suggestion_top_bonus: 15,
};
window.POINT_ACTIONS = POINT_ACTIONS;

async function awardPoints(userId, action, relatedId, toast, refreshUser) {
  const pts = POINT_ACTIONS[action];
  if (!pts) return;

  const oldUser = pb.user;
  const oldPts = oldUser?.points || 0;
  const newPts = oldPts + pts;

  try {
    await pb.create("point_events", { user: userId, action, points: pts, relatedId: relatedId || "" });
    await pb.update("users", userId, { points: newPts });
    if (refreshUser) await refreshUser();

    // Check loka upgrade
    const oldLoka = getLoka(oldPts);
    const newLoka = getLoka(newPts);
    if (newLoka.index > oldLoka.index && toast) {
      setTimeout(() => toast(`🎉 You've reached ${newLoka.current.icon} ${newLoka.current.name}!`, "success"), 500);
    }
  } catch (e) { console.warn("Points award failed:", e); }
}
window.awardPoints = awardPoints;

// Check first-vote bonus: is this the first vote on a newly added word?
async function checkFirstVoteBonus(wordId, userId, toast, refreshUser) {
  try {
    // Get all options for this word, then check if any have more than 1 total vote
    const optionsRes = await pb._fetch(`/api/collections/options/records?filter=word%3D%22${wordId}%22&perPage=50`);
    const opts = optionsRes.items || [];
    // If all options combined have very few votes, this is likely early engagement
    const totalVotes = opts.reduce((s, o) => s + (o.upvotes || 0) + (o.downvotes || 0), 0);
    if (totalVotes <= 1) {
      await awardPoints(userId, "first_vote_bonus", wordId, toast, refreshUser);
    }
  } catch (e) { console.warn("First vote bonus check failed:", e); }
}
window.checkFirstVoteBonus = checkFirstVoteBonus;

// ══════════════════════════════════════════════
// DATA HOOKS
// ══════════════════════════════════════════════

function useCategories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    pb._fetch("/api/collections/categories/records?perPage=50")
      .then(res => setCategories(res.items || []))
      .catch(err => console.error("Categories fetch error:", err))
      .finally(() => setLoading(false));
  }, []);
  return { categories, loading };
}
window.useCategories = useCategories;

function useWords(categoryId = null) {
  const [words, setWords] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchWords = useCallback(async () => {
    setLoading(true);
    try {
      let url = `/api/collections/words/records?perPage=100`;
      if (categoryId) url += `&filter=category%3D%22${categoryId}%22`;
      const wordsRes = await pb._fetch(url);
      if (!wordsRes.items || wordsRes.items.length === 0) { setWords([]); setLoading(false); return; }

      const wordsWithOptions = await Promise.all(
        wordsRes.items.map(async (word) => {
          try {
            let catLabel = "";
            if (word.category) {
              try { const cat = await pb._fetch(`/api/collections/categories/records/${word.category}`); catLabel = cat.label; } catch(e) {}
            }
            const optionsRes = await pb._fetch(`/api/collections/options/records?filter=word%3D%22${word.id}%22&perPage=50`);
            const optionsEnriched = (optionsRes.items || []).map(opt => ({ ...opt, _comments: [], _commentCount: 0, expand: { suggestedBy: null } }));
            return { ...word, _options: optionsEnriched, _catLabel: catLabel };
          } catch (e) { return { ...word, _options: [], _catLabel: "" }; }
        })
      );
      setWords(wordsWithOptions);
    } catch (err) { console.error("[useWords] fetch error:", err); }
    finally { setLoading(false); }
  }, [categoryId]);

  useEffect(() => { fetchWords(); }, [fetchWords]);
  return { words, loading, refetch: fetchWords };
}
window.useWords = useWords;

function useWordDetail(wordId) {
  const [word, setWord] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchWord = useCallback(async () => {
    if (!wordId) return;
    setLoading(true);
    try {
      const wordData = await pb._fetch(`/api/collections/words/records/${wordId}`);
      let catLabel = "";
      if (wordData.category) {
        try { const cat = await pb._fetch(`/api/collections/categories/records/${wordData.category}`); catLabel = cat.label; } catch(e) {}
      }
      const optionsRes = await pb._fetch(`/api/collections/options/records?filter=word%3D%22${wordId}%22&perPage=50`);

      const optionsWithComments = await Promise.all(
        (optionsRes.items || []).map(async (opt) => {
          let suggestedByUser = null;
          if (opt.suggestedBy) {
            try { suggestedByUser = await pb._fetch(`/api/collections/users/records/${opt.suggestedBy}`); } catch(e) {}
          }
          let comments = [];
          try {
            const commentsRes = await pb._fetch(`/api/collections/comments/records?filter=option%3D%22${opt.id}%22&perPage=100`);
            comments = await Promise.all(
              (commentsRes.items || []).map(async (c) => {
                let commentUser = null; let commentVote = null;
                if (c.user) { try { commentUser = await pb._fetch(`/api/collections/users/records/${c.user}`); } catch(e) {} }
                if (c.vote) { try { commentVote = await pb._fetch(`/api/collections/votes/records/${c.vote}`); } catch(e) {} }
                return { ...c, expand: { user: commentUser, vote: commentVote } };
              })
            );
          } catch(e) {}

          let userVote = null;
          if (pb.isValid) {
            try {
              const voteRes = await pb._fetch(`/api/collections/votes/records?filter=option%3D%22${opt.id}%22%20%26%26%20user%3D%22${pb.userId}%22&perPage=1`);
              if (voteRes.items?.length > 0) userVote = voteRes.items[0];
            } catch (e) {}
          }
          return { ...opt, _comments: comments, _userVote: userVote, expand: { suggestedBy: suggestedByUser } };
        })
      );
      setWord({ ...wordData, _options: optionsWithComments, _catLabel: catLabel });
    } catch (err) { console.error("Word detail fetch error:", err); }
    finally { setLoading(false); }
  }, [wordId]);

  useEffect(() => { fetchWord(); }, [fetchWord]);
  return { word, loading, refetch: fetchWord };
}
window.useWordDetail = useWordDetail;

function useStats() {
  const [stats, setStats] = useState({ words: 0, options: 0, users: 0, experts: 0, votes: 0, comments: 0, pending: 0 });
  useEffect(() => {
    const getCount = async (collection, filter) => {
      try {
        const params = filter ? `?perPage=1&filter=${encodeURIComponent(filter)}` : "?perPage=1";
        const res = await pb._fetch(`/api/collections/${collection}/records${params}`);
        return res.totalItems || 0;
      } catch { return 0; }
    };
    const fetchStats = async () => {
      const [words, options, votes, comments] = await Promise.all([
        getCount("words"), getCount("options"),
        getCount("votes"), getCount("comments"),
      ]);

      // Users count — try public access; PB users collection listRule must be "" (public)
      let users = 0;
      try { users = await getCount("users"); } catch {}

      // Expert count — filter users where isExpert = true
      let experts = 0;
      try { experts = await getCount("users", "isExpert=true"); } catch {}

      // Pending word requests — only works if user is authenticated
      let pending = 0;
      if (pb.isValid) {
        try { pending = await getCount("word_requests", 'status="pending"'); } catch {}
      }

      setStats({ words, options, users, experts, votes, comments, pending });
    };
    fetchStats();
  }, []);
  return stats;
}
window.useStats = useStats;

// Dashboard data hooks
function useUserVotes(userId) {
  const [votes, setVotes] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    if (!userId) { setLoading(false); return; }
    pb._fetch(`/api/collections/votes/records?filter=user%3D%22${userId}%22&perPage=50`)
      .then(async (res) => {
        // Enrich with option + word info
        const enriched = await Promise.all((res.items || []).map(async (v) => {
          let optionData = null, wordData = null;
          try { optionData = await pb._fetch(`/api/collections/options/records/${v.option}`); } catch(e) {}
          if (optionData?.word) {
            try { wordData = await pb._fetch(`/api/collections/words/records/${optionData.word}`); } catch(e) {}
          }
          return { ...v, _option: optionData, _word: wordData };
        }));
        setVotes(enriched);
      })
      .catch(err => console.error("Votes fetch error:", err))
      .finally(() => setLoading(false));
  }, [userId]);
  return { votes, loading };
}
window.useUserVotes = useUserVotes;

function useUserRequests(userId) {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    if (!userId) { setLoading(false); return; }
    pb._fetch(`/api/collections/word_requests/records?filter=requestedBy%3D%22${userId}%22&perPage=50`)
      .then(res => setRequests(res.items || []))
      .catch(err => console.error("Requests fetch error:", err))
      .finally(() => setLoading(false));
  }, [userId]);
  return { requests, loading, refetch: () => {
    pb._fetch(`/api/collections/word_requests/records?filter=requestedBy%3D%22${userId}%22&perPage=50`)
      .then(res => setRequests(res.items || [])).catch(() => {});
  }};
}
window.useUserRequests = useUserRequests;

function useUserSuggestions(userId) {
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    if (!userId) { setLoading(false); return; }
    pb._fetch(`/api/collections/options/records?filter=suggestedBy%3D%22${userId}%22&perPage=50`)
      .then(async (res) => {
        const enriched = await Promise.all((res.items || []).map(async (o) => {
          let wordData = null;
          if (o.word) { try { wordData = await pb._fetch(`/api/collections/words/records/${o.word}`); } catch(e) {} }
          return { ...o, _word: wordData };
        }));
        setSuggestions(enriched);
      })
      .catch(err => console.error("Suggestions fetch error:", err))
      .finally(() => setLoading(false));
  }, [userId]);
  return { suggestions, loading };
}
window.useUserSuggestions = useUserSuggestions;

function usePointHistory(userId) {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    if (!userId) { setLoading(false); return; }
    pb._fetch(`/api/collections/point_events/records?filter=user%3D%22${userId}%22&perPage=50`)
      .then(res => setEvents(res.items || []))
      .catch(err => console.error("Point events fetch error:", err))
      .finally(() => setLoading(false));
  }, [userId]);
  return { events, loading };
}
window.usePointHistory = usePointHistory;
