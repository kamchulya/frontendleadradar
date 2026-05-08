import { useState, useEffect, useRef } from "react";

// ── Config ────────────────────────────────────────────────────────────────
const API = import.meta.env.VITE_API_URL || "http://localhost:8000";

// ── API helpers ───────────────────────────────────────────────────────────
const api = {
  token: () => localStorage.getItem("lr_token"),
  headers: () => ({ "Content-Type": "application/json", Authorization: `Bearer ${api.token()}` }),

  post: async (path, body) => {
    const r = await fetch(`${API}${path}`, { method: "POST", headers: api.headers(), body: JSON.stringify(body) });
    const data = await r.json();
    if (!r.ok) throw new Error(data.detail || "Error");
    return data;
  },
  get: async (path) => {
    const r = await fetch(`${API}${path}`, { headers: api.headers() });
    const data = await r.json();
    if (!r.ok) throw new Error(data.detail || "Error");
    return data;
  },
};

const PLATFORMS = [
  { id: "tiktok", label: "TikTok", color: "#ff2d55", icon: "♪" },
  { id: "instagram", label: "Instagram", color: "#c13584", icon: "◈" },
  { id: "youtube", label: "YouTube", color: "#ff0000", icon: "▶" },
  { id: "reddit", label: "Reddit", color: "#ff4500", icon: "◉" },
];

const DEMO_LEADS = [
  { id: "d1", platform: "tiktok", user: "@masha_biznes", group: "TikTok Search", time: "12 мин назад",
    intent: "hot", score: 94, text: "Девочки, кто знает нормальное smm-агентство? Нужен кто-то кто реально умеет работать с Instagram и TikTok. Бюджет есть, готовы платить нормально.",
    reason: "Явный запрос на услугу, бюджет подтверждён, высокая срочность", keywords: ["smm-агентство", "TikTok"], saved: false, ignored: false },
  { id: "d2", platform: "instagram", user: "@urban_cafe_almaty", group: "Instagram", time: "38 мин назад",
    intent: "hot", score: 88, text: "Хотим раскрутить кафе в соцсетях, сами не справляемся. Смотрим smm специалистов или агентство. Какие цены сейчас?",
    reason: "Активно ищет исполнителя, спрашивает цены", keywords: ["smm специалистов", "агентство"], saved: false, ignored: false },
  { id: "d3", platform: "tiktok", user: "@nails_by_dinara", group: "TikTok", time: "1 ч назад",
    intent: "hot", score: 82, text: "Мне агентство говорит 200к тенге в месяц за ведение инстаграм. Нормальная цена?",
    reason: "Сравнивает цены, готов к покупке", keywords: ["агентство", "ведение инстаграм"], saved: false, ignored: false },
  { id: "d4", platform: "youtube", user: "@business_woman_rk", group: "YouTube", time: "2 ч назад",
    intent: "warm", score: 67, text: "Понимаю что надо заняться соцсетями серьёзно. Раньше всё сама но уже не успеваю.",
    reason: "Перегружена, рассматривает делегирование", keywords: ["соцсетями", "не успеваю"], saved: false, ignored: false },
  { id: "d5", platform: "reddit", user: "u/startup_kz", group: "r/Kazakhstan", time: "3 ч назад",
    intent: "warm", score: 61, text: "Стоит ли нанимать smm-менеджера в штат или лучше агентство? Мы стартап, бюджет ограничен.",
    reason: "На стадии принятия решения", keywords: ["smm-менеджера", "агентство"], saved: false, ignored: false },
  { id: "d6", platform: "instagram", user: "@fitness_coach_nur", group: "Instagram", time: "4 ч назад",
    intent: "cold", score: 38, text: "Читаю про продвижение в соцсетях. Пока просто изучаю тему для себя.",
    reason: "Ранняя стадия, не готов покупать", keywords: ["продвижение"], saved: false, ignored: false },
];

// ── Styles ────────────────────────────────────────────────────────────────
const S = {
  app: { minHeight: "100vh", background: "#0a0a0f", color: "#e2e8f0", fontFamily: "'DM Sans','Segoe UI',sans-serif" },
  header: { borderBottom: "1px solid #1e1e2e", padding: "14px 24px", display: "flex", alignItems: "center", justifyContent: "space-between" },
  logo: { display: "flex", alignItems: "center", gap: 10 },
  logoIcon: { width: 30, height: 30, borderRadius: 8, background: "linear-gradient(135deg,#6366f1,#8b5cf6)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 15 },
  card: { background: "#13131f", border: "1px solid #1e1e2e", borderRadius: 12, padding: "20px" },
  input: { width: "100%", background: "#0d0d18", border: "1px solid #2d2d3d", borderRadius: 10, padding: "11px 14px", color: "#e2e8f0", fontSize: 14, outline: "none", boxSizing: "border-box" },
  label: { fontSize: 12, color: "#64748b", display: "block", marginBottom: 6, textTransform: "uppercase", letterSpacing: "0.05em" },
  btn: (variant = "primary") => ({
    padding: "11px 20px", borderRadius: 10, fontSize: 14, fontWeight: 600, cursor: "pointer", border: "none",
    background: variant === "primary" ? "linear-gradient(135deg,#6366f1,#8b5cf6)" : variant === "ghost" ? "transparent" : "#1e1e2e",
    color: variant === "ghost" ? "#64748b" : "#fff",
    border: variant === "ghost" ? "1px solid #2d2d3d" : "none",
  }),
};

// ── Components ────────────────────────────────────────────────────────────
function Tag({ color, children }) {
  return <span style={{ fontSize: 11, padding: "2px 8px", borderRadius: 6, background: `${color}22`, color, border: `1px solid ${color}44` }}>{children}</span>;
}

function IntentBadge({ intent }) {
  const map = { hot: ["#22c55e", "🔥 горячий"], warm: ["#f59e0b", "⚡ тёплый"], cold: ["#64748b", "❄️ холодный"] };
  const [c, l] = map[intent] || map.cold;
  return <Tag color={c}>{l}</Tag>;
}

function ScoreCircle({ score, intent }) {
  const c = intent === "hot" ? "#22c55e" : intent === "warm" ? "#f59e0b" : "#64748b";
  return <span style={{ fontSize: 22, fontWeight: 800, color: c }}>{score}</span>;
}

// ── Auth Screen ───────────────────────────────────────────────────────────
function AuthScreen({ onAuth }) {
  const [mode, setMode] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    if (!email || !password) return;
    setLoading(true); setError("");
    try {
      const data = await api.post(`/auth/${mode}`, { email, password });
      localStorage.setItem("lr_token", data.token);
      onAuth(data);
    } catch (e) { setError(e.message); }
    setLoading(false);
  };

  return (
    <div style={{ minHeight: "100vh", background: "#0a0a0f", display: "flex", alignItems: "center", justifyContent: "center", padding: 24 }}>
      <div style={{ width: "100%", maxWidth: 380 }}>
        <div style={{ textAlign: "center", marginBottom: 36 }}>
          <div style={{ width: 48, height: 48, borderRadius: 14, background: "linear-gradient(135deg,#6366f1,#8b5cf6)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24, margin: "0 auto 16px" }}>◎</div>
          <h1 style={{ fontSize: 26, fontWeight: 800, letterSpacing: "-0.5px", marginBottom: 4 }}>Lead Radar</h1>
          <p style={{ color: "#475569", fontSize: 14 }}>{mode === "login" ? "Войдите в аккаунт" : "Создайте аккаунт"}</p>
        </div>

        <div style={{ ...S.card, display: "flex", flexDirection: "column", gap: 14 }}>
          <div>
            <label style={S.label}>Email</label>
            <input style={S.input} type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" onKeyDown={e => e.key === "Enter" && submit()} />
          </div>
          <div>
            <label style={S.label}>Пароль</label>
            <input style={S.input} type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" onKeyDown={e => e.key === "Enter" && submit()} />
          </div>
          {error && <div style={{ fontSize: 13, color: "#f87171", background: "#f8717122", padding: "8px 12px", borderRadius: 8 }}>{error}</div>}
          <button onClick={submit} disabled={loading} style={{ ...S.btn("primary"), marginTop: 4 }}>
            {loading ? "..." : mode === "login" ? "Войти" : "Зарегистрироваться"}
          </button>
          <button onClick={() => setMode(mode === "login" ? "register" : "login")} style={{ background: "none", border: "none", color: "#6366f1", fontSize: 13, cursor: "pointer" }}>
            {mode === "login" ? "Нет аккаунта? Зарегистрироваться" : "Уже есть аккаунт? Войти"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Settings Screen ───────────────────────────────────────────────────────
function SettingsScreen({ user, onBack }) {
  const [scKey, setScKey] = useState("");
  const [claudeKey, setClaudeKey] = useState("");
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(false);

  const save = async () => {
    setLoading(true);
    try {
      await api.post("/auth/keys", { sc_key: scKey, claude_key: claudeKey });
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (e) { alert(e.message); }
    setLoading(false);
  };

  return (
    <div style={{ maxWidth: 520, margin: "40px auto", padding: "0 24px" }}>
      <button onClick={onBack} style={{ ...S.btn("ghost"), marginBottom: 24, fontSize: 13 }}>← Назад</button>
      <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 24 }}>Настройки</h2>

      <div style={{ ...S.card, marginBottom: 16 }}>
        <div style={{ fontSize: 13, color: "#94a3b8", marginBottom: 16 }}>
          <strong style={{ color: "#e2e8f0" }}>{user.email}</strong> · план <strong style={{ color: "#818cf8" }}>{user.plan}</strong>
          {user.has_sc_key && <span style={{ marginLeft: 8, color: "#4ade80" }}>✓ SC ключ</span>}
          {user.has_claude_key && <span style={{ marginLeft: 8, color: "#4ade80" }}>✓ Claude ключ</span>}
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <div>
            <label style={S.label}>ScrapeCreators API Key</label>
            <input style={S.input} type="password" value={scKey} onChange={e => setScKey(e.target.value)} placeholder={user.has_sc_key ? "••• сохранён •••" : "sc_..."} />
            <div style={{ fontSize: 11, color: "#334155", marginTop: 4 }}>
              Получить на <a href="https://scrapecreators.com" target="_blank" rel="noreferrer" style={{ color: "#6366f1" }}>scrapecreators.com</a> — от $10/мес
            </div>
          </div>
          <div>
            <label style={S.label}>Anthropic (Claude) API Key</label>
            <input style={S.input} type="password" value={claudeKey} onChange={e => setClaudeKey(e.target.value)} placeholder={user.has_claude_key ? "••• сохранён •••" : "sk-ant-..."} />
            <div style={{ fontSize: 11, color: "#334155", marginTop: 4 }}>
              Получить на <a href="https://console.anthropic.com" target="_blank" rel="noreferrer" style={{ color: "#6366f1" }}>console.anthropic.com</a>
            </div>
          </div>
          <button onClick={save} disabled={loading} style={{ ...S.btn("primary"), marginTop: 4 }}>
            {saved ? "✓ Сохранено!" : loading ? "..." : "Сохранить ключи"}
          </button>
        </div>
      </div>

      <div style={{ ...S.card, background: "#0d0d18" }}>
        <div style={{ fontSize: 12, color: "#475569", lineHeight: 1.7 }}>
          🔒 Ключи хранятся на сервере и не передаются третьим лицам.<br />
          Используются только для запросов от твоего имени.
        </div>
      </div>
    </div>
  );
}

// ── Lead Card ─────────────────────────────────────────────────────────────
function LeadCard({ lead, scanId, onSave, onIgnore, onScript, isDemo }) {
  const pc = PLATFORMS.find(p => p.id === lead.platform)?.color || "#888";
  const pl = PLATFORMS.find(p => p.id === lead.platform)?.label || lead.platform;

  return (
    <div style={{ ...S.card, borderLeft: `3px solid ${lead.intent === "hot" ? "#22c55e" : lead.intent === "warm" ? "#f59e0b" : "#334155"}`, padding: 16 }}>
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12, marginBottom: 10 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          <Tag color={pc}>{pl}</Tag>
          <span style={{ fontSize: 12, color: "#64748b" }}>{lead.user}</span>
          {lead.group && <span style={{ fontSize: 11, color: "#334155" }}>· {lead.group}</span>}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 10, flexShrink: 0 }}>
          <IntentBadge intent={lead.intent} />
          <ScoreCircle score={lead.score} intent={lead.intent} />
        </div>
      </div>

      <p style={{ fontSize: 13, color: "#cbd5e1", lineHeight: 1.6, marginBottom: 10 }}>{lead.text}</p>

      {lead.keywords?.length > 0 && (
        <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 10 }}>
          {lead.keywords.map((kw, i) => <span key={i} style={{ fontSize: 11, padding: "2px 8px", background: "#fbbf2422", color: "#fbbf24", borderRadius: 4 }}>{kw}</span>)}
        </div>
      )}

      <div style={{ fontSize: 12, color: "#475569", marginBottom: 12 }}>💡 {lead.reason}</div>

      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        <button onClick={() => onScript(lead)} style={{ fontSize: 12, padding: "7px 14px", borderRadius: 8, cursor: "pointer", background: "linear-gradient(135deg,#6366f1,#8b5cf6)", border: "none", color: "#fff", fontWeight: 600 }}>
          Написать скрипт →
        </button>
        <button onClick={() => onSave(lead)} style={{ fontSize: 12, padding: "7px 14px", borderRadius: 8, cursor: "pointer", background: "transparent", border: "1px solid #2d2d3d", color: lead.saved ? "#818cf8" : "#94a3b8" }}>
          {lead.saved ? "★ Сохранено" : "☆ Сохранить"}
        </button>
        {lead.url && lead.url !== "https://instagram.com" && lead.url !== "https://tiktok.com" && (
          <a href={lead.url} target="_blank" rel="noreferrer" style={{ fontSize: 12, padding: "7px 14px", borderRadius: 8, textDecoration: "none", background: "transparent", border: "1px solid #2d2d3d", color: "#64748b" }}>↗</a>
        )}
        <button onClick={() => onIgnore(lead)} style={{ fontSize: 12, padding: "7px 14px", borderRadius: 8, cursor: "pointer", background: "transparent", border: "none", color: "#334155", marginLeft: "auto" }}>Игнор</button>
      </div>
    </div>
  );
}

// ── Script Modal ──────────────────────────────────────────────────────────
function ScriptModal({ lead, niche, onClose, claudeKey }) {
  const [script, setScript] = useState("");
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => { generate(); }, []);

  const generate = async () => {
    setLoading(true); setScript("");
    try {
      const data = await api.post("/script", { lead_text: lead.text, platform: lead.platform, niche });
      setScript(data.script);
    } catch (e) { setScript("Ошибка генерации. Проверьте Claude API ключ."); }
    setLoading(false);
  };

  const copy = () => { navigator.clipboard.writeText(script); setCopied(true); setTimeout(() => setCopied(false), 2000); };

  return (
    <div style={{ position: "fixed", inset: 0, background: "#000000cc", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100, padding: 24 }}>
      <div style={{ background: "#13131f", border: "1px solid #2d2d3d", borderRadius: 16, padding: 24, maxWidth: 480, width: "100%" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
          <h3 style={{ fontSize: 15, fontWeight: 700 }}>Скрипт для {lead.user}</h3>
          <button onClick={onClose} style={{ background: "none", border: "none", color: "#64748b", fontSize: 22, cursor: "pointer", lineHeight: 1 }}>×</button>
        </div>

        <div style={{ fontSize: 11, color: "#334155", marginBottom: 12, padding: "8px 12px", background: "#0a0a0f", borderRadius: 8, lineHeight: 1.5 }}>
          "{lead.text.substring(0, 120)}..."
        </div>

        <div style={{ background: "#0a0a0f", border: "1px solid #1e1e2e", borderRadius: 10, padding: 14, minHeight: 90, fontSize: 13, color: "#e2e8f0", lineHeight: 1.7, marginBottom: 14 }}>
          {loading ? <span style={{ color: "#475569" }}>Генерирую через Claude AI...</span> : script}
        </div>

        {!loading && (
          <div style={{ display: "flex", gap: 8 }}>
            <button onClick={copy} style={{ flex: 1, padding: "10px", borderRadius: 8, cursor: "pointer", background: copied ? "#16a34a22" : "linear-gradient(135deg,#6366f1,#8b5cf6)", border: copied ? "1px solid #16a34a66" : "none", color: copied ? "#4ade80" : "#fff", fontWeight: 600, fontSize: 13 }}>
              {copied ? "✓ Скопировано!" : "Скопировать"}
            </button>
            <button onClick={generate} style={{ padding: "10px 16px", borderRadius: 8, cursor: "pointer", background: "transparent", border: "1px solid #2d2d3d", color: "#64748b", fontSize: 13 }}>↺</button>
          </div>
        )}
      </div>
    </div>
  );
}

// ── Main App ──────────────────────────────────────────────────────────────
export default function App() {
  const [user, setUser] = useState(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [screen, setScreen] = useState("setup"); // setup | scanning | dashboard | settings | history
  const [niche, setNiche] = useState("");
  const [keywords, setKeywords] = useState("");
  const [platforms, setPlatforms] = useState(["tiktok", "instagram"]);
  const [leads, setLeads] = useState([]);
  const [currentScanId, setCurrentScanId] = useState(null);
  const [scanLog, setScanLog] = useState([]);
  const [filterIntent, setFilterIntent] = useState("all");
  const [filterPlatform, setFilterPlatform] = useState("all");
  const [scriptTarget, setScriptTarget] = useState(null);
  const [scanHistory, setScanHistory] = useState([]);
  const [isDemo, setIsDemo] = useState(false);
  const logRef = useRef(null);

  useEffect(() => {
    const token = localStorage.getItem("lr_token");
    if (token) {
      api.get("/auth/me").then(setUser).catch(() => localStorage.removeItem("lr_token")).finally(() => setAuthChecked(true));
    } else {
      setAuthChecked(true);
    }
  }, []);

  useEffect(() => { if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight; }, [scanLog]);

  const addLog = (msg) => setScanLog(prev => [...prev, { time: new Date().toLocaleTimeString(), msg }]);

  const startScan = async () => {
    if (!niche.trim()) return;
    setScreen("scanning"); setScanLog([]); setLeads([]);

    if (!user) {
      // demo mode без авторизации
      addLog("Демо-режим (без авторизации)...");
      for (const msg of ["Сканируем TikTok...", "Найдено 3 поста", "Сканируем Instagram...", "Найдено 3 поста", "Анализируем AI..."]) {
        await new Promise(r => setTimeout(r, 700));
        addLog(msg);
      }
      await new Promise(r => setTimeout(r, 900));
      addLog("✓ Готово! Найдено 6 лидов");
      setLeads(DEMO_LEADS);
      setIsDemo(true);
      setCurrentScanId("demo");
      setScreen("dashboard");
      return;
    }

    try {
      addLog(`Запускаем поиск по нише: "${niche}"...`);
      const kws = keywords.split(",").map(k => k.trim()).filter(Boolean);
      addLog(`Ключевые слова: ${kws.length ? kws.join(", ") : niche}`);
      addLog(`Платформы: ${platforms.join(", ")}`);

      platforms.forEach(p => addLog(`Сканируем ${p}...`));
      addLog("Анализируем через Claude AI...");

      const scan = await api.post("/scan", { niche, keywords: kws, platforms });

      addLog(`✓ Готово! Найдено ${scan.leads_count} лидов (горячих: ${scan.hot_count})`);
      setLeads(scan.leads);
      setCurrentScanId(scan.id);
      setIsDemo(false);
      setScreen("dashboard");

      const me = await api.get("/auth/me");
      setUser(prev => ({ ...prev, ...me }));
    } catch (e) {
      addLog(`✗ Ошибка: ${e.message}`);
      setTimeout(() => setScreen("setup"), 2000);
    }
  };

  const handleSave = async (lead) => {
    if (isDemo) { setLeads(prev => prev.map(l => l.id === lead.id ? { ...l, saved: !l.saved } : l)); return; }
    try {
      const data = await api.post(`/leads/${currentScanId}/${lead.id}/save`, {});
      setLeads(prev => prev.map(l => l.id === lead.id ? { ...l, saved: data.saved } : l));
    } catch {}
  };

  const handleIgnore = async (lead) => {
    if (isDemo) { setLeads(prev => prev.filter(l => l.id !== lead.id)); return; }
    try {
      await api.post(`/leads/${currentScanId}/${lead.id}/ignore`, {});
      setLeads(prev => prev.filter(l => l.id !== lead.id));
    } catch {}
  };

  const loadHistory = async () => {
    try { setScanHistory(await api.get("/scans")); } catch {}
    setScreen("history");
  };

  const logout = () => { localStorage.removeItem("lr_token"); setUser(null); setScreen("setup"); };

  const visibleLeads = leads.filter(l => {
    if (filterIntent !== "all" && l.intent !== filterIntent) return false;
    if (filterPlatform !== "all" && l.platform !== filterPlatform) return false;
    return true;
  });

  const hotCount = leads.filter(l => l.intent === "hot").length;
  const warmCount = leads.filter(l => l.intent === "warm").length;

  if (!authChecked) return <div style={{ ...S.app, display: "flex", alignItems: "center", justifyContent: "center" }}>
    <span style={{ color: "#475569" }}>Загрузка...</span>
  </div>;

  if (!user && screen !== "setup" && screen !== "scanning" && screen !== "dashboard") {
    return <AuthScreen onAuth={data => { setUser(data); setScreen("setup"); }} />;
  }

  return (
    <div style={S.app}>
      {/* HEADER */}
      <div style={S.header}>
        <div style={S.logo}>
          <div style={S.logoIcon}>◎</div>
          <span style={{ fontWeight: 700, fontSize: 17, letterSpacing: "-0.3px" }}>Lead Radar</span>
          {screen === "dashboard" && <span style={{ fontSize: 11, background: "#16a34a22", color: "#4ade80", padding: "2px 8px", borderRadius: 20, border: "1px solid #16a34a44" }}>● live</span>}
        </div>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          {screen === "dashboard" && (
            <button onClick={() => { setScreen("setup"); setLeads([]); }} style={{ ...S.btn("ghost"), fontSize: 12, padding: "6px 12px" }}>← Новый поиск</button>
          )}
          {user ? (
            <>
              <button onClick={loadHistory} style={{ ...S.btn("ghost"), fontSize: 12, padding: "6px 12px" }}>История</button>
              <button onClick={() => setScreen("settings")} style={{ ...S.btn("ghost"), fontSize: 12, padding: "6px 12px" }}>Настройки</button>
              <span style={{ fontSize: 12, color: "#475569" }}>{user.email}</span>
              <button onClick={logout} style={{ ...S.btn("ghost"), fontSize: 12, padding: "6px 12px" }}>Выйти</button>
            </>
          ) : (
            <button onClick={() => setScreen("auth")} style={{ ...S.btn("primary"), fontSize: 12, padding: "7px 14px" }}>Войти</button>
          )}
        </div>
      </div>

      {/* AUTH */}
      {screen === "auth" && <AuthScreen onAuth={data => { setUser(data); setScreen("setup"); }} />}

      {/* SETTINGS */}
      {screen === "settings" && <SettingsScreen user={user} onBack={() => setScreen("setup")} />}

      {/* HISTORY */}
      {screen === "history" && (
        <div style={{ maxWidth: 600, margin: "32px auto", padding: "0 24px" }}>
          <button onClick={() => setScreen("setup")} style={{ ...S.btn("ghost"), marginBottom: 20, fontSize: 13 }}>← Назад</button>
          <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 20 }}>История сканирований</h2>
          {scanHistory.length === 0 ? <div style={{ color: "#475569", textAlign: "center", padding: 40 }}>Сканирований пока нет</div> : (
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {scanHistory.map(s => (
                <div key={s.id} style={{ ...S.card, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div>
                    <div style={{ fontWeight: 600, marginBottom: 4 }}>{s.niche}</div>
                    <div style={{ fontSize: 12, color: "#64748b" }}>{new Date(s.created_at).toLocaleDateString("ru")} · {s.leads_count} лидов · <span style={{ color: "#22c55e" }}>🔥 {s.hot_count}</span></div>
                  </div>
                  <button onClick={async () => {
                    const scan = await api.get(`/scans/${s.id}`);
                    setLeads(scan.leads); setCurrentScanId(s.id); setNiche(s.niche); setIsDemo(false); setScreen("dashboard");
                  }} style={{ ...S.btn("ghost"), fontSize: 12, padding: "6px 12px" }}>Открыть</button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* SETUP */}
      {screen === "setup" && (
        <div style={{ maxWidth: 540, margin: "50px auto", padding: "0 24px" }}>
          <div style={{ marginBottom: 36 }}>
            <h1 style={{ fontSize: 30, fontWeight: 800, letterSpacing: "-1px", marginBottom: 8, background: "linear-gradient(135deg,#e2e8f0,#94a3b8)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
              Найди горячих лидов
            </h1>
            <p style={{ color: "#64748b", fontSize: 14, lineHeight: 1.6 }}>
              Сканируем TikTok, Instagram, YouTube, Reddit — находим людей которые прямо сейчас ищут то что ты продаёшь.
            </p>
          </div>

          {user && (
            <div style={{ ...S.card, marginBottom: 20, background: "#0d0d18", padding: "10px 16px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span style={{ fontSize: 12, color: "#475569" }}>
                Сканирований сегодня: <strong style={{ color: "#e2e8f0" }}>{user.scans_today || 0}</strong> / {user.plan === "free" ? "3" : "100"}
              </span>
              {user.plan === "free" && <span style={{ fontSize: 11, color: "#818cf8" }}>Free план</span>}
            </div>
          )}

          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div>
              <label style={S.label}>Что ты продаёшь / ниша *</label>
              <input style={S.input} value={niche} onChange={e => setNiche(e.target.value)} placeholder="напр. SMM-агентство, CRM для бизнеса, фитнес-тренер..." />
            </div>
            <div>
              <label style={S.label}>Ключевые слова (через запятую)</label>
              <input style={S.input} value={keywords} onChange={e => setKeywords(e.target.value)} placeholder="ищу smm, ведение инстаграм, продвижение тикток..." />
            </div>
            <div>
              <label style={S.label}>Платформы</label>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                {PLATFORMS.map(p => (
                  <button key={p.id} onClick={() => setPlatforms(prev => prev.includes(p.id) ? prev.filter(x => x !== p.id) : [...prev, p.id])}
                    style={{ padding: "8px 14px", borderRadius: 8, fontSize: 13, cursor: "pointer", transition: "all 0.15s",
                      background: platforms.includes(p.id) ? `${p.color}22` : "#13131f",
                      border: `1px solid ${platforms.includes(p.id) ? p.color + "66" : "#2d2d3d"}`,
                      color: platforms.includes(p.id) ? p.color : "#64748b" }}>
                    {p.icon} {p.label}
                  </button>
                ))}
              </div>
            </div>

            {!user && (
              <div style={{ ...S.card, background: "#0d0d18", fontSize: 12, color: "#475569", lineHeight: 1.6 }}>
                💡 Без авторизации запустится демо. <button onClick={() => setScreen("auth")} style={{ background: "none", border: "none", color: "#6366f1", cursor: "pointer", fontSize: 12, padding: 0 }}>Войдите</button> для реального поиска.
              </div>
            )}

            <button onClick={startScan} disabled={!niche.trim()} style={{ ...S.btn("primary"), marginTop: 4, opacity: niche.trim() ? 1 : 0.5 }}>
              {user?.has_sc_key ? "Запустить поиск →" : user ? "Запустить (нужны API ключи в настройках)" : "Запустить демо →"}
            </button>
          </div>
        </div>
      )}

      {/* SCANNING */}
      {screen === "scanning" && (
        <div style={{ maxWidth: 460, margin: "80px auto", padding: "0 24px", textAlign: "center" }}>
          <div style={{ width: 56, height: 56, borderRadius: "50%", background: "#1e1e2e", border: "2px solid #6366f1", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24, margin: "0 auto 20px",
            animation: "lr-spin 2s linear infinite" }}>◎</div>
          <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 6 }}>Сканируем платформы</h2>
          <p style={{ color: "#64748b", marginBottom: 28, fontSize: 14 }}>Ищем людей которые говорят о "{niche}"</p>
          <div ref={logRef} style={{ background: "#13131f", border: "1px solid #1e1e2e", borderRadius: 12, padding: 14, textAlign: "left", maxHeight: 200, overflowY: "auto", fontSize: 12, fontFamily: "monospace" }}>
            {scanLog.map((l, i) => (
              <div key={i} style={{ marginBottom: 3, color: l.msg.startsWith("✓") ? "#4ade80" : l.msg.startsWith("✗") ? "#f87171" : "#64748b" }}>
                <span style={{ color: "#2d2d3d" }}>{l.time}</span> {l.msg}
              </div>
            ))}
          </div>
          <style>{`@keyframes lr-spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}`}</style>
        </div>
      )}

      {/* DASHBOARD */}
      {screen === "dashboard" && (
        <div style={{ maxWidth: 740, margin: "0 auto", padding: "24px" }}>
          {isDemo && (
            <div style={{ background: "#fbbf2411", border: "1px solid #fbbf2433", borderRadius: 10, padding: "10px 16px", marginBottom: 16, fontSize: 13, color: "#fbbf24", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span>⚠ Демо-режим — данные тестовые</span>
              <button onClick={() => setScreen("auth")} style={{ background: "none", border: "none", color: "#f59e0b", cursor: "pointer", fontSize: 12, textDecoration: "underline" }}>Войти для реального поиска</button>
            </div>
          )}

          {/* Stats */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 10, marginBottom: 20 }}>
            {[["Найдено", leads.length, "#e2e8f0"], ["Горячих 🔥", hotCount, "#4ade80"], ["Тёплых ⚡", warmCount, "#fbbf24"], ["Сохранено ★", leads.filter(l => l.saved).length, "#818cf8"]].map(([l, v, c]) => (
              <div key={l} style={{ background: "#13131f", border: "1px solid #1e1e2e", borderRadius: 10, padding: "12px 14px" }}>
                <div style={{ fontSize: 24, fontWeight: 800, color: c, letterSpacing: "-1px" }}>{v}</div>
                <div style={{ fontSize: 11, color: "#475569", marginTop: 2 }}>{l}</div>
              </div>
            ))}
          </div>

          {/* Filters */}
          <div style={{ display: "flex", gap: 6, marginBottom: 18, flexWrap: "wrap" }}>
            {["all", "hot", "warm", "cold"].map(i => (
              <button key={i} onClick={() => setFilterIntent(i)} style={{ fontSize: 11, padding: "5px 12px", borderRadius: 20, cursor: "pointer",
                background: filterIntent === i ? "#6366f122" : "transparent",
                border: `1px solid ${filterIntent === i ? "#6366f1" : "#2d2d3d"}`,
                color: filterIntent === i ? "#818cf8" : "#64748b" }}>
                {i === "all" ? "Все" : i === "hot" ? "🔥 Горячие" : i === "warm" ? "⚡ Тёплые" : "❄️ Холодные"}
              </button>
            ))}
            <div style={{ width: 1, background: "#2d2d3d" }} />
            {["all", ...PLATFORMS.map(p => p.id)].map(p => (
              <button key={p} onClick={() => setFilterPlatform(p)} style={{ fontSize: 11, padding: "5px 12px", borderRadius: 20, cursor: "pointer",
                background: filterPlatform === p ? "#ffffff11" : "transparent",
                border: `1px solid ${filterPlatform === p ? "#ffffff33" : "#2d2d3d"}`,
                color: filterPlatform === p ? "#e2e8f0" : "#64748b" }}>
                {p === "all" ? "Все платформы" : PLATFORMS.find(x => x.id === p)?.label}
              </button>
            ))}
          </div>

          {/* Leads */}
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {visibleLeads.length === 0 && (
              <div style={{ textAlign: "center", padding: "50px 0", color: "#334155" }}>
                <div style={{ fontSize: 36, marginBottom: 10 }}>◎</div>
                <div>Нет лидов по фильтрам</div>
              </div>
            )}
            {visibleLeads.map(lead => (
              <LeadCard key={lead.id} lead={lead} scanId={currentScanId}
                onSave={handleSave} onIgnore={handleIgnore}
                onScript={setScriptTarget} isDemo={isDemo} />
            ))}
          </div>
        </div>
      )}

      {/* Script modal */}
      {scriptTarget && (
        <ScriptModal lead={scriptTarget} niche={niche} onClose={() => setScriptTarget(null)} />
      )}
    </div>
  );
}
