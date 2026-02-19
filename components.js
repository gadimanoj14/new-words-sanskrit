// ══════════════════════════════════════════════
// components.js — Shared UI Components
// ══════════════════════════════════════════════

const Badge = ({ children, color, bg, style: sx }) => (
  <span style={{ fontSize: 10, fontWeight: 700, color, background: bg, padding: "2px 8px", borderRadius: 12, whiteSpace: "nowrap", display: "inline-block", ...sx }}>{children}</span>
);
window.Badge = Badge;

const LokaBadge = ({ points, size }) => {
  const { current } = getLoka(points || 0);
  const sm = size !== "large";
  return (
    <span style={{
      display: "inline-flex", alignItems: "center", gap: sm ? 3 : 5,
      fontSize: sm ? 9 : 11, fontWeight: 700, color: current.color, background: current.bg,
      padding: sm ? "1px 7px" : "3px 10px", borderRadius: 12, border: `1px solid ${current.color}22`,
    }}>{current.icon} {current.name}</span>
  );
};
window.LokaBadge = LokaBadge;

const StatBox = ({ number, label, color, icon }) => (
  <div style={{ textAlign: "center", flex: 1 }}>
    {icon && <div style={{ fontSize: 16, marginBottom: 2 }}>{icon}</div>}
    <div style={{ fontSize: 20, fontWeight: 800, color: color || C.primary, fontFamily: "'Noto Sans', system-ui, sans-serif" }}>{number}</div>
    <div style={{ fontSize: 9, color: C.textMuted, marginTop: 1 }}>{label}</div>
  </div>
);
window.StatBox = StatBox;

const Card = ({ children, style: sx, highlight, onClick }) => (
  <div onClick={onClick} style={{
    background: "#fff", borderRadius: 12, padding: 14,
    border: highlight ? `2px solid ${highlight}` : `1px solid ${C.border}`,
    marginBottom: 12, cursor: onClick ? "pointer" : "default",
    transition: "box-shadow 0.2s, transform 0.15s", ...sx,
  }}
  onMouseEnter={e => { if(onClick) { e.currentTarget.style.boxShadow = "0 4px 16px rgba(0,0,0,0.08)"; e.currentTarget.style.transform = "translateY(-1px)"; }}}
  onMouseLeave={e => { if(onClick) { e.currentTarget.style.boxShadow = "none"; e.currentTarget.style.transform = "none"; }}}
  >{children}</div>
);
window.Card = Card;

const Btn = ({ children, primary, accent, green, blue, red, small, style: sx, onClick, disabled, type }) => {
  const bgc = primary ? C.primary : accent ? C.accent : green ? C.green : blue ? C.blue : red ? C.red : "transparent";
  const clr = primary || accent || green || blue || red ? "#fff" : C.text;
  const bdr = primary || accent || green || blue || red ? "none" : `1.5px solid ${C.borderDark}`;
  return (
    <button type={type || "button"} onClick={onClick} disabled={disabled} style={{
      display: "inline-flex", alignItems: "center", gap: 6, fontFamily: "inherit",
      padding: small ? "5px 14px" : "9px 20px", background: disabled ? C.bgDark : bgc, color: disabled ? C.textMuted : clr, border: bdr,
      borderRadius: 8, fontSize: small ? 11 : 13, fontWeight: 600,
      cursor: disabled ? "not-allowed" : "pointer", whiteSpace: "nowrap", transition: "opacity 0.15s",
      opacity: disabled ? 0.6 : 1, ...sx,
    }}>{children}</button>
  );
};
window.Btn = Btn;

const Input = ({ label, required, type = "text", value, onChange, placeholder, error, multiline, rows = 3 }) => (
  <div style={{ marginBottom: 10 }}>
    <div style={{ fontSize: 11, fontWeight: 700, marginBottom: 4 }}>
      {label} {required && <span style={{ color: C.red }}>*</span>}
    </div>
    {multiline ? (
      <textarea
        value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} rows={rows}
        style={{ width: "100%", padding: "8px 10px", border: `1px solid ${error ? C.red : C.borderDark}`, borderRadius: 8, fontSize: 12, fontFamily: "inherit", color: C.text, background: C.bg, resize: "vertical", outline: "none" }}
      />
    ) : (
      <input
        type={type} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder}
        style={{ width: "100%", padding: "8px 10px", border: `1px solid ${error ? C.red : C.borderDark}`, borderRadius: 6, fontSize: 12, fontFamily: "inherit", color: C.text, background: C.bg, outline: "none" }}
      />
    )}
    {error && <div style={{ fontSize: 10, color: C.red, marginTop: 3 }}>{error}</div>}
  </div>
);
window.Input = Input;

const SectionLabel = ({ children, color, right }) => (
  <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 10, color: color || C.text, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
    <span>{children}</span>{right}
  </div>
);
window.SectionLabel = SectionLabel;

const Modal = ({ children, onClose }) => (
  <div style={{
    position: "fixed", top: 0, left: 0, right: 0, bottom: 0, zIndex: 1000,
    background: "rgba(0,0,0,0.5)", display: "flex", justifyContent: "center", alignItems: "center",
    padding: 16, backdropFilter: "blur(2px)",
  }} onClick={e => e.target === e.currentTarget && onClose()}>
    <div style={{
      background: "#fff", borderRadius: 16, padding: 20, width: "100%", maxWidth: 360,
      maxHeight: "90vh", overflow: "auto", boxShadow: "0 10px 40px rgba(0,0,0,0.2)",
      animation: "modalIn 0.25s ease-out",
    }}>
      {children}
    </div>
  </div>
);
window.Modal = Modal;

const Spinner = () => (
  <div style={{ textAlign: "center", padding: 40 }}>
    <div style={{ width: 32, height: 32, border: `3px solid ${C.border}`, borderTop: `3px solid ${C.primary}`, borderRadius: "50%", animation: "spin 0.8s linear infinite", margin: "0 auto" }} />
    <div style={{ fontSize: 11, color: C.textMuted, marginTop: 10 }}>Loading...</div>
  </div>
);
window.Spinner = Spinner;

// ══════════════════════════════════════════════
// HEADER
// ══════════════════════════════════════════════
const Header = ({ onNavigate, searchQuery, onSearchChange }) => {
  const { user, isLoggedIn, logout } = useAuth();
  const [showMenu, setShowMenu] = useState(false);

  return (
    <div style={{
      background: "#fff", borderBottom: `1px solid ${C.border}`,
      padding: "10px 16px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8,
      position: "sticky", top: 0, zIndex: 100,
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer" }} onClick={() => onNavigate("home")}>
        <div style={{ fontSize: 18, fontWeight: 900, color: C.primary, lineHeight: 1 }}>नवशब्दकोशः</div>
        <div style={{ fontSize: 9, color: C.textMuted, lineHeight: 1.2 }}>Sanskrit<br/>Neologism</div>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
        {onSearchChange && (
          <div style={{
            width: 140, height: 32, background: C.bgDark, borderRadius: 8,
            display: "flex", alignItems: "center", padding: "0 10px", fontSize: 11, color: C.textMuted,
            border: `1px solid ${C.border}`,
          }}>
            <span style={{ marginRight: 6, fontSize: 13 }}>🔍</span>
            <input type="text" placeholder="Search words..." value={searchQuery || ""} onChange={e => onSearchChange(e.target.value)}
              style={{ border: "none", outline: "none", background: "transparent", fontSize: 11, color: C.text, width: "100%", fontFamily: "inherit" }}
            />
          </div>
        )}
        {!isLoggedIn ? (
          <>
            <Btn small onClick={() => onNavigate("login")}>Login</Btn>
            <Btn small primary onClick={() => onNavigate("register")}>Register</Btn>
          </>
        ) : (
          <div style={{ position: "relative" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 6, cursor: "pointer" }} onClick={() => setShowMenu(!showMenu)}>
              <LokaBadge points={user?.points || 0} />
              <div style={{
                width: 28, height: 28, borderRadius: "50%", background: C.primaryBg,
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 13, fontWeight: 700, color: C.primary,
              }}>{(user?.name || "?")[0]}</div>
            </div>
            {showMenu && (
              <div style={{
                position: "absolute", top: 36, right: 0, background: "#fff", borderRadius: 10,
                border: `1px solid ${C.border}`, boxShadow: "0 8px 24px rgba(0,0,0,0.12)",
                width: 180, zIndex: 200, overflow: "hidden",
              }}>
                <div style={{ padding: "10px 14px", borderBottom: `1px solid ${C.border}` }}>
                  <div style={{ fontWeight: 700, fontSize: 12 }}>{user?.name}</div>
                  <div style={{ fontSize: 9, color: C.textMuted, marginTop: 2 }}>{user?.email}</div>
                  <div style={{ marginTop: 4 }}><LokaBadge points={user?.points || 0} /></div>
                </div>
                <div style={{ padding: "10px 14px", fontSize: 11, cursor: "pointer", display: "flex", alignItems: "center", gap: 6 }}
                  onClick={() => { setShowMenu(false); onNavigate("dashboard"); }}
                  onMouseEnter={e => e.currentTarget.style.background = C.bg}
                  onMouseLeave={e => e.currentTarget.style.background = "transparent"}
                >📊 Dashboard</div>
                <div style={{ padding: "10px 14px", fontSize: 11, cursor: "pointer", display: "flex", alignItems: "center", gap: 6 }}
                  onClick={() => { setShowMenu(false); onNavigate("home"); }}
                  onMouseEnter={e => e.currentTarget.style.background = C.bg}
                  onMouseLeave={e => e.currentTarget.style.background = "transparent"}
                >🏠 Home</div>
                <div style={{ padding: "10px 14px", fontSize: 11, cursor: "pointer", color: C.red, display: "flex", alignItems: "center", gap: 6 }}
                  onClick={() => { logout(); setShowMenu(false); onNavigate("home"); }}
                  onMouseEnter={e => e.currentTarget.style.background = C.redBg}
                  onMouseLeave={e => e.currentTarget.style.background = "transparent"}
                >🚪 Logout</div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
window.Header = Header;

// ══════════════════════════════════════════════
// THREE-PILLAR SECTION TABS
// ══════════════════════════════════════════════
const SectionTabs = ({ active, onSelect }) => {
  const tabs = [
    { id: "request", icon: "📝", label: "Request", sk: "शब्दयाचना", color: C.primary, bg: C.primaryBg },
    { id: "suggest", icon: "💡", label: "Suggest", sk: "शब्दसूचना", color: C.accent, bg: C.accentBg },
    { id: "vote",    icon: "🗳️", label: "Vote & Use", sk: "मतदानम्", color: C.green, bg: C.greenBg },
  ];
  return (
    <div style={{ display: "flex", gap: 6, padding: "14px 16px 0", background: C.bg }}>
      {tabs.map(t => (
        <div key={t.id} onClick={() => onSelect(t.id)} style={{
          flex: 1, padding: "10px 8px 8px",
          background: active === t.id ? t.bg : "#fff",
          border: `2px solid ${active === t.id ? t.color : C.border}`,
          borderBottom: active === t.id ? `3px solid ${t.color}` : `2px solid ${C.border}`,
          borderRadius: "10px 10px 0 0", cursor: "pointer", textAlign: "center",
          transition: "all 0.2s ease",
        }}>
          <div style={{ fontSize: 18 }}>{t.icon}</div>
          <div style={{ fontSize: 12, fontWeight: 700, color: t.color, marginTop: 2 }}>{t.label}</div>
          <div style={{ fontSize: 9, color: C.textMuted, marginTop: 1 }}>{t.sk}</div>
        </div>
      ))}
    </div>
  );
};
window.SectionTabs = SectionTabs;

// ══════════════════════════════════════════════
// FOOTER
// ══════════════════════════════════════════════
const Footer = () => {
  const stats = useStats();
  return (
    <div style={{ background: C.text, color: "#A8A29E", padding: "20px 16px", textAlign: "center", fontSize: 10, lineHeight: 1.7 }}>
      <div style={{ fontWeight: 700, color: "#fff", fontSize: 14, marginBottom: 2 }}>दिव्यवाणी संस्कृतम्</div>
      <div style={{ marginBottom: 12 }}>A project to popularize Sanskrit words for modern concepts</div>
      <div style={{ display: "flex", justifyContent: "center", gap: 16, marginBottom: 12 }}>
        <StatBox number={stats.words} label="Words" color="#F59E0B" />
        <StatBox number={stats.options} label="Options" color="#A78BFA" />
        <StatBox number={stats.users} label="Users" color="#34D399" />
        <StatBox number={stats.votes.toLocaleString()} label="Votes" color="#F59E0B" />
      </div>
      <div style={{ fontSize: 9, color: "#57534E", borderTop: "1px solid #292524", paddingTop: 10 }}>
        Contact: gadimanoj1987@zohomail.in · newwords.sanskrit.dev
      </div>
    </div>
  );
};
window.Footer = Footer;
