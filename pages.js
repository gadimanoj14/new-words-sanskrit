// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
// pages.js â€” HomePage, WordDetailPage, RegisterPage, LoginPage, DashboardPage
// â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•

// â”€â”€ HOME PAGE â”€â”€
const HomePage = ({ onNavigate }) => {
  const { isLoggedIn } = useAuth();
  const { categories } = useCategories();
  const [section, setSection] = useState("vote");
  const [activeCat, setActiveCat] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [requestModal, setRequestModal] = useState(false);
  const stats = useStats();
  const selectedCatId = activeCat === "All" ? null : categories.find(c => c.label === activeCat)?.id;
  const { words, loading: wordsLoading } = useWords(selectedCatId);
  const catLabels = ["All", ...categories.map(c => c.label)];
  const filteredWords = words.filter(w => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return w.english?.toLowerCase().includes(q) || w._options?.some(o => o.sanskrit?.includes(searchQuery));
  });
  const getTopOption = (word) => {
    if (!word._options?.length) return null;
    return word._options.reduce((a, b) => ((b.upvotes - b.downvotes) > (a.upvotes - a.downvotes)) ? b : a);
  };
  const wotw = words.find(w => w.isWordOfWeek);

  return (
    <div style={{ minHeight: "100vh", background: C.bg }}>
      <Header onNavigate={onNavigate} searchQuery={searchQuery} onSearchChange={setSearchQuery} />
      {/* HERO */}
      <div style={{ background: `linear-gradient(135deg, ${C.primaryBg} 0%, #FDE68A 50%, #FEF3C7 100%)`, padding: "28px 16px 22px", textAlign: "center" }}>
        <div style={{ fontSize: 28, fontWeight: 900, color: C.primary }}>à¤¨à¤µà¤¶à¤¬à¥à¤¦à¤•à¥‹à¤¶à¤ƒ</div>
        <div style={{ fontSize: 13, color: C.text, marginTop: 5, fontWeight: 500 }}>Crowdsourcing Sanskrit words for modern concepts</div>
        <div style={{ display: "flex", justifyContent: "center", gap: 24, marginTop: 16 }}>
          {[{ n: stats.words, l: "Words", c: C.primary }, { n: stats.options, l: "Options", c: C.accent }, { n: stats.users, l: "Contributors", c: C.green }, { n: stats.votes, l: "Votes", c: C.primary }].map(s => (
            <div key={s.l}><div style={{ fontSize: 22, fontWeight: 800, color: s.c, fontFamily: "'Noto Sans', system-ui" }}>{typeof s.n === "number" ? s.n.toLocaleString() : s.n}</div><div style={{ fontSize: 9, color: C.textMuted }}>{s.l}</div></div>
          ))}
        </div>
        {wotw && (
          <div onClick={() => onNavigate("detail", wotw.id)} style={{ marginTop: 16, background: "rgba(255,255,255,0.85)", borderRadius: 12, padding: "10px 14px", display: "flex", alignItems: "center", gap: 10, cursor: "pointer", border: `1.5px solid ${C.primaryLight}`, textAlign: "left", backdropFilter: "blur(4px)" }}>
            <div style={{ fontSize: 9, fontWeight: 800, color: C.primary, writingMode: "vertical-rl", textOrientation: "mixed", letterSpacing: "0.08em" }}>WORD OF THE WEEK</div>
            <div style={{ width: 38, height: 38, background: C.bgDark, borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20 }}>ðŸ’¡</div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontWeight: 700, fontSize: 13 }}>{wotw.english}</div>
              <div style={{ fontWeight: 800, fontSize: 15, color: C.primary }}>{getTopOption(wotw)?.sanskrit || "â€”"}</div>
              <div style={{ fontSize: 9, color: C.textMuted }}>{wotw._options?.length || 0} options Â· {wotw._options?.reduce((s, o) => s + (o.upvotes || 0) + (o.downvotes || 0), 0) || 0} votes</div>
            </div>
            <div style={{ fontSize: 16, color: C.textMuted }}>â†’</div>
          </div>
        )}
      </div>

      <SectionTabs active={section} onSelect={setSection} />

      <div style={{ padding: "12px 16px 0", background: C.bg, borderTop: `2px solid ${section === "request" ? C.primary : section === "suggest" ? C.accent : C.green}` }}>
        {section === "request" && (
          <div>
            <div style={{ fontSize: 12, fontWeight: 700, color: C.primary, marginBottom: 8 }}>ðŸ“ Request modern words that need Sanskrit equivalents</div>
            {!isLoggedIn ? (
              <div style={{ textAlign: "center", padding: 20, color: C.textMuted, fontSize: 11 }}>
                <div style={{ fontSize: 28, marginBottom: 6 }}>ðŸ“</div>Login to submit word requests.<br/><Btn primary onClick={() => onNavigate("register")} style={{ marginTop: 12 }}>Register Now</Btn>
              </div>
            ) : (
              <div style={{ textAlign: "center", padding: 16 }}>
                <div style={{ fontSize: 11, color: C.textMuted, marginBottom: 10 }}>Know a modern word that needs a Sanskrit equivalent?</div>
                <Btn primary onClick={() => setRequestModal(true)}>ðŸ“ Request New Word</Btn>
                <div style={{ fontSize: 9, color: C.textMuted, marginTop: 6 }}>+5 points when accepted by admin</div>
              </div>
            )}
          </div>
        )}
        {section === "suggest" && (
          <div>
            <div style={{ fontSize: 12, fontWeight: 700, color: C.accent, marginBottom: 8 }}>ðŸ’¡ Suggest Sanskrit words â€” experts & community welcome!</div>
            <div style={{ display: "flex", gap: 8, marginBottom: 10 }}>
              <div style={{ flex: 1, background: "#fff", borderRadius: 8, padding: 10, fontSize: 9, textAlign: "center", border: `1px solid ${C.accent}33` }}><Badge color={C.accent} bg={C.accentBg}>â­ à¤¶à¤¬à¥à¤¦à¤¨à¤¿à¤°à¥à¤®à¤¾à¤¤à¤¾</Badge><div style={{ marginTop: 4, color: C.textMuted }}>Expert suggestions +5 pts</div></div>
              <div style={{ flex: 1, background: "#fff", borderRadius: 8, padding: 10, fontSize: 9, textAlign: "center", border: `1px solid ${C.blue}33` }}><Badge color={C.blue} bg={C.blueBg}>ðŸ‘¥ à¤¸à¤®à¥à¤¦à¤¾à¤¯à¤¸à¥‚à¤šà¤¨à¤¾</Badge><div style={{ marginTop: 4, color: C.textMuted }}>Community suggestions +3 pts</div></div>
            </div>
            <div style={{ textAlign: "center", padding: 10, color: C.textMuted, fontSize: 11 }}>
              {!isLoggedIn ? <Btn accent onClick={() => onNavigate("register")}>Register to Suggest</Btn> : <div>Open any word to suggest a Sanskrit option!</div>}
            </div>
          </div>
        )}
        {section === "vote" && (
          <div>
            <div style={{ fontSize: 12, fontWeight: 700, color: C.green, marginBottom: 8 }}>ðŸ—³ï¸ Vote on the best Sanskrit equivalents!</div>
            <div style={{ display: "flex", gap: 4, flexWrap: "wrap", marginBottom: 8 }}>
              {catLabels.map(c => (<div key={c} onClick={() => setActiveCat(c)} style={{ padding: "4px 14px", borderRadius: 16, fontSize: 10, fontWeight: 600, cursor: "pointer", background: activeCat === c ? C.green : "#fff", color: activeCat === c ? "#fff" : C.text, border: `1px solid ${activeCat === c ? C.green : C.border}` }}>{c}</div>))}
            </div>
          </div>
        )}
      </div>

      <div style={{ padding: "8px 16px 20px", background: C.bg }}>
        {section === "vote" && wordsLoading && <Spinner />}
        {section === "vote" && !wordsLoading && filteredWords.map(w => {
          const top = getTopOption(w);
          const expertCount = w._options?.filter(o => o.suggestionType === "expert").length || 0;
          const communityCount = w._options?.filter(o => o.suggestionType !== "expert").length || 0;
          const catLabel = w._catLabel || "";
          return (
            <Card key={w.id} onClick={() => onNavigate("detail", w.id)}>
              <div style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
                <div style={{ width: 48, height: 48, background: C.bgDark, borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24, flexShrink: 0 }}>ðŸ’¡</div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                    <span style={{ fontWeight: 700, fontSize: 14 }}>{w.english}</span>
                    {catLabel && <Badge color={C.textMuted} bg={C.bgDark}>{catLabel}</Badge>}
                    {w.isWordOfWeek && <Badge color={C.primary} bg={C.primaryBg}>â­ WotW</Badge>}
                  </div>
                  <div style={{ fontSize: 10, color: C.textMuted, marginTop: 3, lineHeight: 1.4, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>{w.meaning}</div>
                  <div style={{ marginTop: 8, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
                      <span style={{ fontWeight: 800, fontSize: 15, color: C.primary }}>{top?.sanskrit || "â€”"}</span>
                      {top && <span style={{ fontSize: 11, color: C.green, fontWeight: 700 }}>+{(top.upvotes || 0) - (top.downvotes || 0)}</span>}
                    </div>
                    <div style={{ fontSize: 9, color: C.textMuted, display: "flex", gap: 4, alignItems: "center" }}>
                      <Badge color={C.accent} bg={C.accentBg}>{expertCount}â­</Badge>
                      <Badge color={C.blue} bg={C.blueBg}>{communityCount}ðŸ‘¥</Badge>
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          );
        })}
        {section === "vote" && !wordsLoading && filteredWords.length === 0 && (
          <div style={{ textAlign: "center", padding: 30, color: C.textMuted, fontSize: 12 }}>{words.length === 0 ? "No words added yet." : "No words found."}</div>
        )}
      </div>

      <div style={{ padding: "16px", background: "#fff", borderTop: `1px solid ${C.border}`, borderBottom: `1px solid ${C.border}` }}>
        <SectionLabel color={C.primary}>ðŸ“Š Platform Statistics</SectionLabel>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 8, marginBottom: 8 }}>
          <StatBox number={stats.words} label="Words" color={C.primary} icon="ðŸ“–" />
          <StatBox number={stats.options} label="Options" color={C.accent} icon="ðŸ’¡" />
          <StatBox number={stats.users} label="Users" color={C.green} icon="ðŸ‘¤" />
          <StatBox number={stats.experts} label="à¤¶à¤¬à¥à¤¦à¤¨à¤¿à¤°à¥à¤®à¤¾à¤¤à¤¾" color={C.blue} icon="â­" />
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8 }}>
          <StatBox number={stats.votes.toLocaleString()} label="Votes" color={C.green} icon="ðŸ—³ï¸" />
          <StatBox number={stats.comments} label="Comments" color={C.textMuted} icon="ðŸ’¬" />
          <StatBox number={stats.pending} label="Pending" color={C.red} icon="â³" />
        </div>
      </div>
      <Footer />
      {requestModal && <RequestWordModal onClose={() => setRequestModal(false)} onSuccess={() => setRequestModal(false)} />}
    </div>
  );
};
window.HomePage = HomePage;

// â”€â”€ WORD DETAIL PAGE â”€â”€
const WordDetailPage = ({ wordId, onNavigate }) => {
  const { user, isLoggedIn } = useAuth();
  const toast = useToast();
  const { word, loading, refetch } = useWordDetail(wordId);
  const [expandedComments, setExpandedComments] = useState({});
  const [voteModal, setVoteModal] = useState(null);
  const [loginPrompt, setLoginPrompt] = useState(false);
  const [suggestionModal, setSuggestionModal] = useState(false);

  if (loading) return <div style={{ minHeight: "100vh", background: C.bg }}><Header onNavigate={onNavigate} /><Spinner /></div>;
  if (!word) return <div style={{ minHeight: "100vh", background: C.bg }}><Header onNavigate={onNavigate} /><div style={{ padding: 40, textAlign: "center", color: C.textMuted }}>Word not found.</div></div>;

  const options = [...(word._options || [])].sort((a, b) => ((b.upvotes || 0) - (b.downvotes || 0)) - ((a.upvotes || 0) - (a.downvotes || 0)));
  const expertCount = options.filter(o => o.suggestionType === "expert").length;
  const communityCount = options.filter(o => o.suggestionType !== "expert").length;
  const catLabel = word._catLabel || "";

  const toggleComments = (optId) => { setExpandedComments(prev => ({ ...prev, [optId]: prev[optId] === false ? true : prev[optId] === undefined ? false : !prev[optId] })); };
  const handleVoteClick = (option) => { if (!isLoggedIn) { setLoginPrompt(true); return; } setVoteModal(option); };
  const handleSuggestClick = () => { if (!isLoggedIn) { setLoginPrompt(true); return; } setSuggestionModal(true); };

  return (
    <div style={{ minHeight: "100vh", background: C.bg }}>
      <Header onNavigate={onNavigate} />
      <div style={{ padding: "8px 16px", fontSize: 11, color: C.textMuted, background: C.bg, borderBottom: `1px solid ${C.border}` }}>
        <span style={{ cursor: "pointer", color: C.primary, fontWeight: 600 }} onClick={() => onNavigate("home")}>â† Back</span>
        {catLabel && <> / {catLabel}</>} / <strong style={{ color: C.text }}>{word.english}</strong>
      </div>
      <div style={{ padding: "12px 16px", background: C.bg }}>
        <div style={{ background: "#fff", borderRadius: 12, padding: 16, border: `1px solid ${C.border}`, display: "flex", gap: 12 }}>
          <div style={{ width: 64, height: 64, background: C.bgDark, borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 32, flexShrink: 0 }}>ðŸ’¡</div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 20, fontWeight: 800 }}>{word.english}</div>
            <div style={{ fontSize: 11, color: C.textMuted, marginTop: 4, lineHeight: 1.5 }}>{word.meaning}</div>
            <div style={{ display: "flex", gap: 6, marginTop: 8, alignItems: "center", flexWrap: "wrap" }}>
              {catLabel && <Badge color={C.primary} bg={C.primaryBg}>{catLabel}</Badge>}
              {word.isWordOfWeek && <Badge color={C.primaryLight} bg={C.primaryBg}>â­ WotW</Badge>}
              <span style={{ fontSize: 9, color: C.textMuted }}>Added: {formatDate(word.created)}</span>
            </div>
          </div>
        </div>
      </div>
      <div style={{ padding: "0 16px 10px", background: C.bg, display: "flex", gap: 8 }}>
        <div style={{ flex: 1, background: C.accentBg, borderRadius: 8, padding: "7px 10px", fontSize: 10, display: "flex", alignItems: "center", gap: 4 }}><span style={{ fontWeight: 700, color: C.accent }}>â­ Expert</span><span style={{ color: C.textMuted }}>â€” {expertCount}</span></div>
        <div style={{ flex: 1, background: C.blueBg, borderRadius: 8, padding: "7px 10px", fontSize: 10, display: "flex", alignItems: "center", gap: 4 }}><span style={{ fontWeight: 700, color: C.blue }}>ðŸ‘¥ Community</span><span style={{ color: C.textMuted }}>â€” {communityCount}</span></div>
      </div>
      <div style={{ padding: "0 16px 16px", background: C.bg }}>
        <SectionLabel>Sanskrit Options ({options.length}) â€” sorted by votes</SectionLabel>
        {options.map((o, i) => {
          const isLeading = i === 0 && options.length > 1;
          const commentsExpanded = expandedComments[o.id] !== false;
          const sugName = o.expand?.suggestedBy?.name || "Anonymous";
          const sugPts = o.expand?.suggestedBy?.points || 0;
          return (
            <Card key={o.id} highlight={isLeading ? C.green : null}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                  <span style={{ fontSize: 20, fontWeight: 800, color: C.primary }}>{o.sanskrit}</span>
                  {o.suggestionType === "expert" ? <Badge color={C.accent} bg={C.accentBg}>â­ à¤¶à¤¬à¥à¤¦à¤¨à¤¿à¤°à¥à¤®à¤¾à¤¤à¤¾</Badge> : <Badge color={C.blue} bg={C.blueBg}>ðŸ‘¥ à¤¸à¤®à¥à¤¦à¤¾à¤¯à¤¸à¥‚à¤šà¤¨à¤¾</Badge>}
                  {isLeading && <Badge color={C.green} bg={C.greenBg}>ðŸ† Leading</Badge>}
                </div>
                <div style={{ display: "flex", gap: 6, flexShrink: 0 }}>
                  <div style={{ background: C.greenBg, padding: "4px 10px", borderRadius: 6, fontSize: 14, fontWeight: 800, color: C.green }}>â–²{o.upvotes || 0}</div>
                  <div style={{ background: C.redBg, padding: "4px 10px", borderRadius: 6, fontSize: 14, fontWeight: 800, color: C.red }}>â–¼{o.downvotes || 0}</div>
                </div>
              </div>
              <div style={{ fontSize: 11, color: C.textMuted, marginTop: 6 }}>{o.description}</div>
              <div style={{ fontSize: 10, color: C.textMuted, marginTop: 4, display: "flex", alignItems: "center", gap: 5, flexWrap: "wrap" }}>
                <span>By: <strong style={{ color: C.text }}>{sugName}</strong></span><LokaBadge points={sugPts} />{o.source && <span>Â· {o.source}</span>}
              </div>
              {o.usageExample && (
                <div style={{ marginTop: 10, background: C.primaryBg, borderRadius: 8, padding: "9px 12px", borderLeft: `3px solid ${C.primary}` }}>
                  <div style={{ fontSize: 9, fontWeight: 800, color: C.primary, marginBottom: 3 }}>USAGE EXAMPLE</div>
                  <div style={{ fontSize: 13, fontWeight: 600, lineHeight: 1.5 }}>{o.usageExample}</div>
                </div>
              )}
              <div style={{ marginTop: 10, display: "flex", gap: 6, alignItems: "center" }}>
                <Btn small green onClick={(e) => { e.stopPropagation(); handleVoteClick(o); }}>{o._userVote ? "âœï¸ Change Vote" : "ðŸ—³ï¸ Vote & Comment"}</Btn>
                {!o._userVote && <span style={{ fontSize: 9, color: C.textMuted }}>+2 pts</span>}
                {o._userVote && <Badge color={o._userVote.voteType === "up" ? C.green : C.red} bg={o._userVote.voteType === "up" ? C.greenBg : C.redBg}>You voted {o._userVote.voteType === "up" ? "â–²" : "â–¼"}</Badge>}
              </div>
              {(o._comments?.length || 0) > 0 && (
                <div style={{ borderTop: `1px solid ${C.border}`, marginTop: 10, paddingTop: 8 }}>
                  <div style={{ fontSize: 10, fontWeight: 700, color: C.textMuted, marginBottom: 6, cursor: "pointer", display: "flex", justifyContent: "space-between" }} onClick={() => toggleComments(o.id)}>
                    <span>Comments ({o._comments.length})</span><span style={{ fontSize: 9, color: C.primary }}>{commentsExpanded ? "â–² Collapse" : "â–¼ Expand"}</span>
                  </div>
                  {commentsExpanded && o._comments.map(c => {
                    const cu = c.expand?.user; const cv = c.expand?.vote;
                    return (
                      <div key={c.id} style={{ background: C.bg, borderRadius: 8, padding: "8px 10px", marginBottom: 4, fontSize: 10 }}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                          <span style={{ fontWeight: 700, display: "flex", alignItems: "center", gap: 4 }}>
                            {cu?.name || "User"}<LokaBadge points={cu?.points || 0} />
                            {cv?.voteType && <span style={{ color: cv.voteType === "up" ? C.green : C.red, fontSize: 9, fontWeight: 800 }}>({cv.voteType === "up" ? "â–²" : "â–¼"})</span>}
                          </span>
                          <span style={{ color: C.textMuted, fontSize: 9 }}>{timeAgo(c.created)}</span>
                        </div>
                        <div style={{ color: C.textMuted, marginTop: 4, lineHeight: 1.4 }}>{c.text}</div>
                      </div>
                    );
                  })}
                </div>
              )}
              {(o._comments?.length || 0) === 0 && <div style={{ fontSize: 9, color: C.textLight, marginTop: 8, fontStyle: "italic" }}>No comments yet. Be the first!</div>}
            </Card>
          );
        })}
        {options.length === 0 && <div style={{ textAlign: "center", padding: 20, color: C.textMuted, fontSize: 12 }}>No options yet. Be the first to suggest!</div>}
        <div style={{ background: C.blueBg, borderRadius: 12, padding: 16, textAlign: "center", border: `1.5px dashed ${C.blue}`, marginTop: 4 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: C.blue }}>ðŸ’¡ Have a better Sanskrit word?</div>
          <div style={{ fontSize: 10, color: C.textMuted, marginTop: 5 }}>Community suggestions are welcome!</div>
          <Btn small blue style={{ marginTop: 10 }} onClick={handleSuggestClick}>+ Suggest a Sanskrit Word</Btn>
        </div>
      </div>
      <Footer />
      {voteModal && <VoteCommentModal option={voteModal} word={word} onClose={() => setVoteModal(null)} onSuccess={refetch} />}
      {loginPrompt && <LoginModal onClose={() => setLoginPrompt(false)} onSuccess={() => { setLoginPrompt(false); refetch(); }} onSwitchToRegister={() => { setLoginPrompt(false); onNavigate("register"); }} />}
      {suggestionModal && <SuggestionModal word={word} onClose={() => setSuggestionModal(false)} onSuccess={() => { setSuggestionModal(false); refetch(); }} />}
    </div>
  );
};
window.WordDetailPage = WordDetailPage;

// â”€â”€ REGISTER PAGE â”€â”€
const RegisterPage = ({ onNavigate }) => {
  const { register } = useAuth();
  const { categories } = useCategories();
  const toast = useToast();
  const [form, setForm] = useState({ name: "", email: "", mobile: "", password: "", passwordConfirm: "", sanskritEducation: "", organization: "", designation: "", place: "", notificationPref: "immediate", categoryInterests: [] });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState("");
  const up = (f, v) => { setForm(p => ({ ...p, [f]: v })); setErrors(p => ({ ...p, [f]: "" })); };
  const toggleCat = (id) => setForm(p => ({ ...p, categoryInterests: p.categoryInterests.includes(id) ? p.categoryInterests.filter(c => c !== id) : [...p.categoryInterests, id] }));
  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = "Required"; if (!form.email.trim()) e.email = "Required"; else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = "Invalid";
    if (!form.mobile.trim()) e.mobile = "Required"; if (!form.password) e.password = "Required"; else if (form.password.length < 8) e.password = "Min 8 chars";
    if (form.password !== form.passwordConfirm) e.passwordConfirm = "Don't match"; if (form.categoryInterests.length === 0) e.categories = "Select at least one";
    setErrors(e); return Object.keys(e).length === 0;
  };
  const handleSubmit = async () => {
    if (!validate()) return; setSubmitting(true); setServerError("");
    try {
      await register({ name: form.name.trim(), email: form.email.trim(), password: form.password, passwordConfirm: form.passwordConfirm, mobile: form.mobile.trim(), sanskritEducation: form.sanskritEducation.trim(), organization: form.organization.trim(), designation: form.designation.trim(), place: form.place.trim(), notificationPref: form.notificationPref, categoryInterests: JSON.stringify(form.categoryInterests), isExpert: false, isAdmin: false, points: 0 });
      toast("Welcome to à¤¨à¤µà¤¶à¤¬à¥à¤¦à¤•à¥‹à¤¶à¤ƒ! ðŸŒ You begin at à¤­à¥‚à¤²à¥‹à¤•à¤ƒ"); onNavigate("home");
    } catch (err) { if (err?.data?.data) { const fe = {}; Object.entries(err.data.data).forEach(([k, v]) => fe[k] = v.message); setErrors(fe); } setServerError(err?.data?.message || "Registration failed."); }
    finally { setSubmitting(false); }
  };
  return (
    <div style={{ minHeight: "100vh", background: C.bg }}>
      <Header onNavigate={onNavigate} />
      <div style={{ padding: 16, display: "flex", justifyContent: "center" }}>
        <div style={{ background: "#fff", borderRadius: 16, padding: 20, width: "100%", maxWidth: 400, border: `1px solid ${C.border}` }}>
          <div style={{ textAlign: "center", marginBottom: 16 }}><div style={{ fontSize: 22, fontWeight: 900, color: C.primary }}>Join à¤¨à¤µà¤¶à¤¬à¥à¤¦à¤•à¥‹à¤¶à¤ƒ</div><div style={{ fontSize: 11, color: C.textMuted, marginTop: 4 }}>Help shape Sanskrit for the modern world</div></div>
          <div style={{ display: "flex", gap: 6, marginBottom: 14 }}>
            {[{ i: "ðŸ“", l: "Request", c: C.primary, b: C.primaryBg }, { i: "ðŸ’¡", l: "Suggest", c: C.accent, b: C.accentBg }, { i: "ðŸ—³ï¸", l: "Vote", c: C.green, b: C.greenBg }].map(f => <div key={f.l} style={{ flex: 1, textAlign: "center", padding: 6, background: f.b, borderRadius: 8, fontSize: 9, fontWeight: 600, color: f.c }}><div style={{ fontSize: 14 }}>{f.i}</div>{f.l}</div>)}
          </div>
          <div style={{ background: C.bgDark, borderRadius: 8, padding: 10, marginBottom: 14, textAlign: "center" }}>
            <div style={{ fontSize: 10, color: C.textMuted }}>Begin your journey at</div>
            <div style={{ display: "flex", justifyContent: "center", marginTop: 4 }}><LokaBadge points={0} size="large" /></div>
            <div style={{ fontSize: 9, color: C.textMuted, marginTop: 4 }}>Earn points â†’ Rise through à¤¸à¤ªà¥à¤¤ à¤Šà¤°à¥à¤§à¥à¤µà¤²à¥‹à¤•à¤¾à¤ƒ</div>
          </div>
          <Input label="Name" required value={form.name} onChange={v => up("name", v)} placeholder="Your full name" error={errors.name} />
          <Input label="Email" required type="email" value={form.email} onChange={v => up("email", v)} placeholder="you@example.com" error={errors.email} />
          <Input label="Mobile" required value={form.mobile} onChange={v => up("mobile", v)} placeholder="+91 9876543210" error={errors.mobile} />
          <Input label="Password" required type="password" value={form.password} onChange={v => up("password", v)} placeholder="Min 8 characters" error={errors.password} />
          <Input label="Confirm Password" required type="password" value={form.passwordConfirm} onChange={v => up("passwordConfirm", v)} placeholder="Re-enter" error={errors.passwordConfirm} />
          <div style={{ borderTop: `1px solid ${C.border}`, marginTop: 6, paddingTop: 10, marginBottom: 6 }}><div style={{ fontSize: 10, color: C.textMuted, fontWeight: 600, marginBottom: 8 }}>Optional</div></div>
          <Input label="Sanskrit Education" value={form.sanskritEducation} onChange={v => up("sanskritEducation", v)} placeholder="e.g., Shastri, MA Sanskrit" />
          <Input label="Organization" value={form.organization} onChange={v => up("organization", v)} placeholder="e.g., University" />
          <Input label="Designation" value={form.designation} onChange={v => up("designation", v)} placeholder="e.g., Professor" />
          <Input label="Place" value={form.place} onChange={v => up("place", v)} placeholder="e.g., Varanasi" />
          <div style={{ marginBottom: 10 }}>
            <div style={{ fontSize: 11, fontWeight: 700, marginBottom: 6 }}>Categories <span style={{ color: C.red }}>*</span></div>
            <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
              {categories.map(cat => { const s = form.categoryInterests.includes(cat.id); return <span key={cat.id} onClick={() => toggleCat(cat.id)} style={{ padding: "4px 10px", borderRadius: 12, fontSize: 10, cursor: "pointer", border: `1px solid ${s ? C.green : C.border}`, background: s ? C.greenBg : "#fff", color: s ? C.green : C.textMuted, fontWeight: s ? 700 : 400 }}>{s && "âœ“ "}{cat.label}</span>; })}
            </div>
            {errors.categories && <div style={{ fontSize: 10, color: C.red, marginTop: 3 }}>{errors.categories}</div>}
          </div>
          <div style={{ marginBottom: 14 }}>
            <div style={{ fontSize: 11, fontWeight: 700, marginBottom: 6 }}>Notifications</div>
            <div style={{ display: "flex", gap: 12, fontSize: 11 }}>
              {["immediate", "weekly"].map(n => <label key={n} style={{ display: "flex", alignItems: "center", gap: 4, cursor: "pointer", fontWeight: form.notificationPref === n ? 700 : 400, color: form.notificationPref === n ? C.primary : C.textMuted }}><input type="radio" name="notif" checked={form.notificationPref === n} onChange={() => up("notificationPref", n)} />{n === "immediate" ? "Immediate" : "Weekly Digest"}</label>)}
            </div>
          </div>
          {serverError && <div style={{ background: C.redBg, borderRadius: 8, padding: 8, marginBottom: 10, fontSize: 10, color: C.red }}>{serverError}</div>}
          <Btn primary onClick={handleSubmit} disabled={submitting} style={{ width: "100%", justifyContent: "center" }}>{submitting ? "Creating..." : "Create Account"}</Btn>
          <div style={{ textAlign: "center", fontSize: 10, color: C.textMuted, marginTop: 10 }}>Already registered? <span style={{ color: C.primary, fontWeight: 600, cursor: "pointer" }} onClick={() => onNavigate("login")}>Login</span></div>
        </div>
      </div>
      <Footer />
    </div>
  );
};
window.RegisterPage = RegisterPage;

// â”€â”€ LOGIN PAGE + PASSWORD RESET (2.4) â”€â”€
const LoginPage = ({ onNavigate }) => {
  const { login } = useAuth();
  const toast = useToast();
  const [email, setEmail] = useState(""); const [password, setPassword] = useState("");
  const [error, setError] = useState(""); const [submitting, setSubmitting] = useState(false);
  const [showReset, setShowReset] = useState(false); const [resetEmail, setResetEmail] = useState("");
  const [resetSent, setResetSent] = useState(false); const [resetSubmitting, setResetSubmitting] = useState(false);

  const handleLogin = async () => {
    if (!email.trim() || !password) { setError("Please enter email and password"); return; }
    setSubmitting(true); setError("");
    try { await login(email.trim(), password); toast("Welcome back! ðŸ™"); onNavigate("home"); }
    catch { setError("Invalid email or password."); } finally { setSubmitting(false); }
  };
  const handleReset = async () => {
    if (!resetEmail.trim()) { setError("Enter your email"); return; }
    setResetSubmitting(true); setError("");
    try { await pb.requestPasswordReset(resetEmail.trim()); } catch {}
    setResetSent(true); toast("If an account exists, a reset link was sent.");
    setResetSubmitting(false);
  };

  if (showReset) return (
    <div style={{ minHeight: "100vh", background: C.bg }}>
      <Header onNavigate={onNavigate} />
      <div style={{ padding: 16, display: "flex", justifyContent: "center", marginTop: 20 }}>
        <div style={{ background: "#fff", borderRadius: 16, padding: 24, width: "100%", maxWidth: 360, border: `1px solid ${C.border}` }}>
          <div style={{ textAlign: "center", marginBottom: 20 }}>
            <div style={{ fontSize: 32, marginBottom: 8 }}>ðŸ”</div>
            <div style={{ fontSize: 20, fontWeight: 900, color: C.primary }}>Reset Password</div>
            <div style={{ fontSize: 11, color: C.textMuted, marginTop: 4 }}>{resetSent ? "Check your email" : "Enter your email"}</div>
          </div>
          {resetSent ? (
            <div>
              <div style={{ background: C.greenBg, borderRadius: 10, padding: 16, textAlign: "center", marginBottom: 16 }}>
                <div style={{ fontSize: 28, marginBottom: 8 }}>ðŸ“§</div>
                <div style={{ fontSize: 12, fontWeight: 700, color: C.green }}>Reset link sent!</div>
                <div style={{ fontSize: 10, color: C.textMuted, marginTop: 4, lineHeight: 1.5 }}>If an account exists for <strong>{resetEmail}</strong>, you'll receive a reset email. Link expires in 1 hour.</div>
              </div>
              <Btn primary onClick={() => { setShowReset(false); setResetSent(false); }} style={{ width: "100%", justifyContent: "center" }}>Back to Login</Btn>
            </div>
          ) : (
            <div>
              <Input label="Email" required type="email" value={resetEmail} onChange={setResetEmail} placeholder="you@example.com" />
              {error && <div style={{ background: C.redBg, borderRadius: 8, padding: 8, marginBottom: 10, fontSize: 10, color: C.red }}>{error}</div>}
              <Btn primary onClick={handleReset} disabled={resetSubmitting} style={{ width: "100%", justifyContent: "center", marginBottom: 10 }}>{resetSubmitting ? "Sending..." : "Send Reset Link"}</Btn>
              <div style={{ textAlign: "center", fontSize: 10 }}><span style={{ color: C.primary, fontWeight: 600, cursor: "pointer" }} onClick={() => { setShowReset(false); setError(""); }}>â† Back to Login</span></div>
            </div>
          )}
        </div>
      </div>
      <Footer />
    </div>
  );

  return (
    <div style={{ minHeight: "100vh", background: C.bg }}>
      <Header onNavigate={onNavigate} />
      <div style={{ padding: 16, display: "flex", justifyContent: "center", marginTop: 20 }}>
        <div style={{ background: "#fff", borderRadius: 16, padding: 24, width: "100%", maxWidth: 360, border: `1px solid ${C.border}` }}>
          <div style={{ textAlign: "center", marginBottom: 20 }}>
            <div style={{ fontSize: 32, marginBottom: 8 }}>ðŸ”‘</div>
            <div style={{ fontSize: 22, fontWeight: 900, color: C.primary }}>à¤¨à¤µà¤¶à¤¬à¥à¤¦à¤•à¥‹à¤¶à¤ƒ</div>
            <div style={{ fontSize: 11, color: C.textMuted, marginTop: 4 }}>Login to vote, comment, and suggest</div>
          </div>
          <Input label="Email" required type="email" value={email} onChange={setEmail} placeholder="you@example.com" />
          <Input label="Password" required type="password" value={password} onChange={setPassword} placeholder="Enter password" />
          <div style={{ textAlign: "right", marginBottom: 10, marginTop: -4 }}>
            <span style={{ fontSize: 10, color: C.primary, fontWeight: 600, cursor: "pointer" }} onClick={() => { setShowReset(true); setResetEmail(email); setError(""); }}>Forgot password?</span>
          </div>
          {error && <div style={{ background: C.redBg, borderRadius: 8, padding: 8, marginBottom: 10, fontSize: 10, color: C.red }}>{error}</div>}
          <Btn primary onClick={handleLogin} disabled={submitting} style={{ width: "100%", justifyContent: "center", marginBottom: 12 }}>{submitting ? "Logging in..." : "Login"}</Btn>
          <div style={{ textAlign: "center", fontSize: 10, color: C.textMuted }}>Don't have an account? <span style={{ color: C.primary, fontWeight: 600, cursor: "pointer" }} onClick={() => onNavigate("register")}>Register</span></div>
        </div>
      </div>
      <Footer />
    </div>
  );
};
window.LoginPage = LoginPage;

// â”€â”€ FOCUS-DRIVEN DASHBOARD (2.8) â”€â”€
const DashboardPage = ({ onNavigate }) => {
  const { user, isLoggedIn } = useAuth();
  const toast = useToast();
  const [tab, setTab] = useState("overview");

  if (!isLoggedIn) return <div style={{ minHeight: "100vh", background: C.bg }}><Header onNavigate={onNavigate} /><div style={{ padding: 40, textAlign: "center" }}><div style={{ fontSize: 28, marginBottom: 12 }}>ðŸ”’</div><div style={{ fontSize: 14, fontWeight: 700, marginBottom: 8 }}>Login required</div><Btn primary onClick={() => onNavigate("login")}>Login</Btn></div></div>;

  const pts = user?.points || 0;
  const { current, next } = getLoka(pts);
  const pct = next ? Math.min(100, ((pts - current.pts) / (next.pts - current.pts)) * 100) : 100;

  const tabs = [
    { id: "overview", label: "Overview", icon: "ðŸ“Š" },
    { id: "votes", label: "My Votes", icon: "ðŸ—³ï¸" },
    { id: "requests", label: "Requests", icon: "ðŸ“" },
    { id: "suggestions", label: "Suggestions", icon: "ðŸ’¡" },
  ];

  return (
    <div style={{ minHeight: "100vh", background: C.bg }}>
      <Header onNavigate={onNavigate} />
      <div style={{ padding: "14px 16px 0", background: C.bg }}>
        {/* Welcome */}
        <div style={{ display: "flex", gap: 12, marginBottom: 14, alignItems: "center" }}>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 16, fontWeight: 800 }}>Namaste, {user?.name?.split(" ")[0] || "User"}</div>
            <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 4 }}>
              <LokaBadge points={pts} size="large" />
              <span style={{ fontSize: 10, color: C.textMuted }}>{pts} points</span>
            </div>
          </div>
          <div style={{ width: 50, height: 50, borderRadius: "50%", background: C.primaryBg, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24, fontWeight: 800, color: C.primary }}>{(user?.name || "?")[0]}</div>
        </div>

        {/* Loka Progress */}
        {next && (
          <Card style={{ marginBottom: 14 }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10, marginBottom: 6 }}>
              <span style={{ fontWeight: 700, color: current.color }}>{current.icon} {current.name}</span>
              <span style={{ fontWeight: 700, color: next.color }}>{next.icon} {next.name}</span>
            </div>
            <div style={{ height: 8, background: C.bgDark, borderRadius: 4, overflow: "hidden" }}>
              <div style={{ height: "100%", width: `${pct}%`, background: `linear-gradient(90deg, ${current.color}, ${next.color})`, borderRadius: 4, transition: "width 0.5s ease" }} />
            </div>
            <div style={{ fontSize: 9, color: C.textMuted, marginTop: 4, textAlign: "center" }}>
              {next.pts - pts} points to {next.name}
            </div>
          </Card>
        )}
        {!next && (
          <Card style={{ marginBottom: 14, background: `linear-gradient(135deg, ${C.primaryBg}, #FDE68A)` }}>
            <div style={{ textAlign: "center" }}>
              <div style={{ fontSize: 28 }}>ðŸ‘‘</div>
              <div style={{ fontSize: 14, fontWeight: 800, color: C.primary, marginTop: 4 }}>à¤¸à¤¤à¥à¤¯à¤²à¥‹à¤•à¤ƒ â€” Highest Realm!</div>
              <div style={{ fontSize: 10, color: C.textMuted, marginTop: 4 }}>You are among the most impactful contributors</div>
            </div>
          </Card>
        )}

        {/* YOUR ACTION card */}
        <DashboardAction user={user} onNavigate={onNavigate} />

        {/* Tab bar */}
        <div style={{ display: "flex", gap: 4, marginBottom: 12 }}>
          {tabs.map(t => (
            <div key={t.id} onClick={() => setTab(t.id)} style={{
              flex: 1, padding: "8px 4px", textAlign: "center", borderRadius: 8, cursor: "pointer", fontSize: 10, fontWeight: 600,
              background: tab === t.id ? C.primary : "#fff", color: tab === t.id ? "#fff" : C.textMuted,
              border: `1px solid ${tab === t.id ? C.primary : C.border}`,
            }}>{t.icon} {t.label}</div>
          ))}
        </div>
      </div>

      <div style={{ padding: "0 16px 16px", background: C.bg }}>
        {tab === "overview" && <DashboardOverview user={user} onNavigate={onNavigate} />}
        {tab === "votes" && <DashboardVotes user={user} onNavigate={onNavigate} />}
        {tab === "requests" && <DashboardRequests user={user} onNavigate={onNavigate} />}
        {tab === "suggestions" && <DashboardSuggestions user={user} onNavigate={onNavigate} />}
      </div>
      <Footer />
    </div>
  );
};
window.DashboardPage = DashboardPage;

// Dashboard sub-components
const DashboardAction = ({ user, onNavigate }) => {
  const { words } = useWords();
  // Find a word the user hasn't voted on yet
  const unvotedWord = words.find(w => w._options?.length > 0);
  return (
    <Card highlight={C.green} style={{ background: `linear-gradient(135deg, ${C.greenBg}, #fff)`, marginBottom: 14 }}>
      <div style={{ fontSize: 9, fontWeight: 800, color: C.green, textTransform: "uppercase", letterSpacing: "0.06em" }}>â˜… YOUR ACTION</div>
      <div style={{ fontSize: 13, fontWeight: 800, marginTop: 6 }}>
        {unvotedWord ? `Vote on "${unvotedWord.english}" options` : "Explore words and cast your votes!"}
      </div>
      <div style={{ fontSize: 10, color: C.textMuted, marginTop: 4 }}>
        {unvotedWord ? `${unvotedWord._options?.length || 0} Sanskrit options need your opinion` : "Your votes shape which Sanskrit words get adopted"}
      </div>
      <Btn small green style={{ marginTop: 8 }} onClick={() => unvotedWord ? onNavigate("detail", unvotedWord.id) : onNavigate("home")}>
        {unvotedWord ? "Vote Now â†’" : "Browse Words â†’"}
      </Btn>
    </Card>
  );
};

const DashboardOverview = ({ user, onNavigate }) => {
  const { events } = usePointHistory(user?.id);
  const { votes } = useUserVotes(user?.id);
  const { requests } = useUserRequests(user?.id);
  const { suggestions } = useUserSuggestions(user?.id);

  const actionLabels = { vote: "ðŸ—³ï¸ Vote", community_suggestion: "ðŸ’¡ Suggestion", expert_suggestion: "â­ Expert Suggestion", request_accepted: "ðŸ“ Request Accepted", first_vote_bonus: "ðŸŽ¯ First Vote Bonus" };

  return (
    <div>
      {/* Your Impact */}
      <Card>
        <SectionLabel>ðŸŽ¯ Your Impact</SectionLabel>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8 }}>
          <StatBox number={votes.length} label="Votes Cast" color={C.green} icon="ðŸ—³ï¸" />
          <StatBox number={suggestions.length} label="Suggestions" color={C.accent} icon="ðŸ’¡" />
          <StatBox number={requests.length} label="Requests" color={C.primary} icon="ðŸ“" />
        </div>
        {votes.length > 0 && (
          <div style={{ fontSize: 10, color: C.textMuted, marginTop: 8, textAlign: "center", fontStyle: "italic" }}>
            Your votes are helping shape Sanskrit vocabulary!
          </div>
        )}
      </Card>

      {/* Recent Points */}
      <SectionLabel>ðŸª” Recent Points</SectionLabel>
      {events.length === 0 ? (
        <div style={{ textAlign: "center", padding: 16, color: C.textMuted, fontSize: 11 }}>No point events yet. Start voting to earn points!</div>
      ) : (
        events.slice(0, 8).map(e => (
          <div key={e.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 10px", background: "#fff", borderRadius: 8, marginBottom: 4, fontSize: 10, border: `1px solid ${C.border}` }}>
            <span>{actionLabels[e.action] || e.action}</span>
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <Badge color={C.green} bg={C.greenBg}>+{e.points}</Badge>
              <span style={{ color: C.textMuted, fontSize: 9 }}>{timeAgo(e.created)}</span>
            </div>
          </div>
        ))
      )}
    </div>
  );
};

const DashboardVotes = ({ user, onNavigate }) => {
  const { votes, loading } = useUserVotes(user?.id);
  if (loading) return <Spinner />;
  if (votes.length === 0) return <div style={{ textAlign: "center", padding: 20, color: C.textMuted, fontSize: 11 }}>No votes yet. <span style={{ color: C.primary, cursor: "pointer", fontWeight: 600 }} onClick={() => onNavigate("home")}>Browse words</span></div>;
  return (
    <div>
      {votes.map(v => (
        <Card key={v.id} onClick={() => v._word?.id && onNavigate("detail", v._word.id)} style={{ cursor: "pointer" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <div style={{ fontWeight: 700, fontSize: 12 }}>{v._option?.sanskrit || "â€”"}</div>
              <div style={{ fontSize: 10, color: C.textMuted }}>for: {v._word?.english || "â€”"}</div>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <Badge color={v.voteType === "up" ? C.green : C.red} bg={v.voteType === "up" ? C.greenBg : C.redBg}>{v.voteType === "up" ? "â–² Upvote" : "â–¼ Downvote"}</Badge>
              <span style={{ fontSize: 9, color: C.textMuted }}>{timeAgo(v.created)}</span>
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
};

const DashboardRequests = ({ user, onNavigate }) => {
  const { requests, loading, refetch } = useUserRequests(user?.id);
  const [showModal, setShowModal] = useState(false);
  if (loading) return <Spinner />;

  const statusColors = { pending: { c: C.primary, bg: C.primaryBg, icon: "â³" }, accepted: { c: C.green, bg: C.greenBg, icon: "âœ“" }, rejected: { c: C.red, bg: C.redBg, icon: "âœ•" } };

  return (
    <div>
      <Btn primary onClick={() => setShowModal(true)} style={{ width: "100%", justifyContent: "center", marginBottom: 12 }}>ðŸ“ Request New Word</Btn>
      {requests.length === 0 && <div style={{ textAlign: "center", padding: 16, color: C.textMuted, fontSize: 11 }}>No requests yet.</div>}
      {requests.map(r => {
        const s = statusColors[r.status] || statusColors.pending;
        return (
          <Card key={r.id}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <div style={{ fontWeight: 700, fontSize: 13 }}>{r.englishWord}</div>
                <div style={{ fontSize: 10, color: C.textMuted, marginTop: 2 }}>{r.meaning?.substring(0, 60)}{r.meaning?.length > 60 ? "..." : ""}</div>
              </div>
              <Badge color={s.c} bg={s.bg}>{s.icon} {r.status}</Badge>
            </div>
            {r.adminNotes && <div style={{ fontSize: 9, color: C.textMuted, marginTop: 6, fontStyle: "italic" }}>Admin: {r.adminNotes}</div>}
            {(() => { const ts = r.createdAt || r.created; return ts ? <div style={{ fontSize: 10, color: C.textMuted, marginTop: 6 }}>🕐 Submitted: {timeAgo(ts)} ({formatDate(ts)})</div> : null; })()}
          </Card>
        );
      })}
      {showModal && <RequestWordModal onClose={() => setShowModal(false)} onSuccess={() => { setShowModal(false); refetch(); }} />}
    </div>
  );
};

const DashboardSuggestions = ({ user, onNavigate }) => {
  const { suggestions, loading } = useUserSuggestions(user?.id);
  if (loading) return <Spinner />;
  if (suggestions.length === 0) return <div style={{ textAlign: "center", padding: 20, color: C.textMuted, fontSize: 11 }}>No suggestions yet. Open a word to suggest!</div>;
  return (
    <div>
      {suggestions.map(s => (
        <Card key={s.id} onClick={() => s._word?.id && onNavigate("detail", s._word.id)} style={{ cursor: "pointer" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <div>
              <div style={{ fontWeight: 800, fontSize: 14, color: C.primary }}>{s.sanskrit}</div>
              <div style={{ fontSize: 10, color: C.textMuted }}>for: {s._word?.english || "â€”"}</div>
              <div style={{ fontSize: 9, color: C.textMuted, marginTop: 2 }}>{s.description?.substring(0, 80)}</div>
            </div>
            <div style={{ textAlign: "right" }}>
              {s.suggestionType === "expert" ? <Badge color={C.accent} bg={C.accentBg}>â­ Expert</Badge> : <Badge color={C.blue} bg={C.blueBg}>ðŸ‘¥ Community</Badge>}
              <div style={{ display: "flex", gap: 4, marginTop: 4 }}>
                <span style={{ fontSize: 10, fontWeight: 700, color: C.green }}>â–²{s.upvotes || 0}</span>
                <span style={{ fontSize: 10, fontWeight: 700, color: C.red }}>â–¼{s.downvotes || 0}</span>
              </div>
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
};
