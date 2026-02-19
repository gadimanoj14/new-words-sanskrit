// ══════════════════════════════════════════════
// modals.js — VoteComment, Login, Suggestion, RequestWord
// ══════════════════════════════════════════════

// ══════════════════════════════════════════════
// VOTE & COMMENT MODAL
// ══════════════════════════════════════════════
const VoteCommentModal = ({ option, word, onClose, onSuccess }) => {
  const { user, refreshUser } = useAuth();
  const toast = useToast();
  const [voteType, setVoteType] = useState(option._userVote?.voteType || null);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const isChangeVote = !!option._userVote;

  const handleSubmit = async () => {
    if (!voteType) { setError("Please select upvote or downvote"); return; }
    if (!comment.trim()) { setError("Comment is required — explain your vote!"); return; }
    if (comment.trim().length < 5) { setError("Please write a more detailed comment (at least 5 characters)"); return; }

    setSubmitting(true);
    setError("");

    try {
      let voteRecord;
      if (isChangeVote) {
        voteRecord = await pb.update("votes", option._userVote.id, { voteType });
      } else {
        voteRecord = await pb.create("votes", { option: option.id, user: user.id, voteType });
      }

      await pb.create("comments", { option: option.id, user: user.id, vote: voteRecord.id, text: comment.trim(), isDeleted: false });

      // Update option vote counts
      if (isChangeVote && option._userVote.voteType !== voteType) {
        const wasUp = option._userVote.voteType === "up";
        await pb.update("options", option.id, {
          upvotes: (option.upvotes || 0) + (wasUp ? -1 : 1),
          downvotes: (option.downvotes || 0) + (wasUp ? 1 : -1),
        });
      } else if (!isChangeVote) {
        await pb.update("options", option.id, {
          upvotes: (option.upvotes || 0) + (voteType === "up" ? 1 : 0),
          downvotes: (option.downvotes || 0) + (voteType === "down" ? 1 : 0),
        });
      }

      // Award points — only for new votes
      if (!isChangeVote) {
        await awardPoints(user.id, "vote", option.id, toast, refreshUser);
        // Check first-vote bonus
        if (word?.id) {
          await checkFirstVoteBonus(word.id, user.id, toast, refreshUser);
        }
      }

      toast(isChangeVote ? "Vote updated! New comment added." : "Vote submitted! +2 points earned");
      onSuccess();
      onClose();
    } catch (err) {
      console.error("Vote submit error:", err);
      if (err?.data?.data?.option?.message?.includes("unique")) {
        setError("You've already voted on this option. Your vote will be updated.");
      } else {
        setError(err?.data?.message || "Failed to submit vote. Please try again.");
      }
    } finally { setSubmitting(false); }
  };

  return (
    <Modal onClose={onClose}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12 }}>
        <span style={{ fontWeight: 800, fontSize: 15 }}>🗳️ Vote & Comment</span>
        <span style={{ cursor: "pointer", fontSize: 16, color: C.textMuted }} onClick={onClose}>✕</span>
      </div>
      <div style={{ fontSize: 11, color: C.textMuted, marginBottom: 4 }}>
        Voting on: <strong style={{ color: C.primary, fontSize: 14 }}>{option.sanskrit}</strong>
      </div>
      <div style={{ fontSize: 10, color: C.textMuted, marginBottom: 12 }}>
        For: <strong>{word?.english || "—"}</strong>
      </div>
      {isChangeVote && (
        <div style={{ background: C.primaryBg, borderRadius: 8, padding: 8, marginBottom: 12, fontSize: 10, color: C.primary }}>
          ℹ️ You previously voted <strong>{option._userVote.voteType === "up" ? "▲ Upvote" : "▼ Downvote"}</strong>. You can change your vote and a new comment will be added.
        </div>
      )}
      <div style={{ marginBottom: 12 }}>
        <div style={{ fontSize: 11, fontWeight: 700, marginBottom: 6 }}>Your Vote <span style={{ color: C.red }}>*</span></div>
        <div style={{ display: "flex", gap: 8 }}>
          <div onClick={() => setVoteType("up")} style={{
            flex: 1, padding: 12, border: `2px solid ${voteType === "up" ? C.green : C.border}`,
            borderRadius: 10, textAlign: "center", cursor: "pointer",
            background: voteType === "up" ? C.greenBg : "#fff", transition: "all 0.15s ease",
          }}>
            <div style={{ fontSize: 22 }}>👍</div>
            <div style={{ fontSize: 11, fontWeight: 700, color: voteType === "up" ? C.green : C.textMuted, marginTop: 4 }}>Upvote</div>
          </div>
          <div onClick={() => setVoteType("down")} style={{
            flex: 1, padding: 12, border: `2px solid ${voteType === "down" ? C.red : C.border}`,
            borderRadius: 10, textAlign: "center", cursor: "pointer",
            background: voteType === "down" ? C.redBg : "#fff", transition: "all 0.15s ease",
          }}>
            <div style={{ fontSize: 22 }}>👎</div>
            <div style={{ fontSize: 11, fontWeight: 700, color: voteType === "down" ? C.red : C.textMuted, marginTop: 4 }}>Downvote</div>
          </div>
        </div>
      </div>
      <Input label="Comment" required multiline rows={3} value={comment} onChange={setComment}
        placeholder="Explain your vote — why do you support or oppose this word?" />
      {!isChangeVote && (
        <div style={{ background: C.greenBg, borderRadius: 8, padding: 8, marginBottom: 10, fontSize: 10, color: C.green, textAlign: "center" }}>
          🗳️ +2 points for voting with comment
        </div>
      )}
      {error && <div style={{ background: C.redBg, borderRadius: 8, padding: 8, marginBottom: 10, fontSize: 10, color: C.red }}>{error}</div>}
      <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
        <Btn small onClick={onClose}>Cancel</Btn>
        <Btn small green onClick={handleSubmit} disabled={submitting}>
          {submitting ? "Submitting..." : isChangeVote ? "Update Vote" : "Submit Vote"}
        </Btn>
      </div>
    </Modal>
  );
};
window.VoteCommentModal = VoteCommentModal;

// ══════════════════════════════════════════════
// LOGIN MODAL (inline prompt)
// ══════════════════════════════════════════════
const LoginModal = ({ onClose, onSuccess, onSwitchToRegister }) => {
  const { login } = useAuth();
  const toast = useToast();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!email.trim() || !password) { setError("Please enter email and password"); return; }
    setSubmitting(true); setError("");
    try {
      await login(email.trim(), password);
      toast("Welcome back! 🙏");
      onSuccess?.();
      onClose();
    } catch (err) { setError("Invalid email or password. Please try again."); }
    finally { setSubmitting(false); }
  };

  return (
    <Modal onClose={onClose}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 16 }}>
        <span style={{ fontWeight: 800, fontSize: 17 }}>🔑 Login</span>
        <span style={{ cursor: "pointer", fontSize: 16, color: C.textMuted }} onClick={onClose}>✕</span>
      </div>
      <div style={{ textAlign: "center", marginBottom: 16 }}>
        <div style={{ fontSize: 18, fontWeight: 900, color: C.primary }}>नवशब्दकोशः</div>
        <div style={{ fontSize: 10, color: C.textMuted, marginTop: 3 }}>Continue your Sanskrit word journey</div>
      </div>
      <Input label="Email" required type="email" value={email} onChange={setEmail} placeholder="you@example.com" />
      <Input label="Password" required type="password" value={password} onChange={setPassword} placeholder="Enter password" />
      {error && <div style={{ background: C.redBg, borderRadius: 8, padding: 8, marginBottom: 10, fontSize: 10, color: C.red }}>{error}</div>}
      <Btn primary onClick={handleSubmit} disabled={submitting} style={{ width: "100%", justifyContent: "center", marginBottom: 10 }}>
        {submitting ? "Logging in..." : "Login"}
      </Btn>
      <div style={{ textAlign: "center", fontSize: 10, color: C.textMuted }}>
        Don't have an account? <span style={{ color: C.primary, fontWeight: 600, cursor: "pointer" }} onClick={onSwitchToRegister}>Register</span>
      </div>
    </Modal>
  );
};
window.LoginModal = LoginModal;

// ══════════════════════════════════════════════
// COMMUNITY SUGGESTION MODAL (2.6)
// ══════════════════════════════════════════════
const SuggestionModal = ({ word, onClose, onSuccess }) => {
  const { user, refreshUser } = useAuth();
  const toast = useToast();
  const [sanskrit, setSanskrit] = useState("");
  const [description, setDescription] = useState("");
  const [usageExample, setUsageExample] = useState("");
  const [source, setSource] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const isExpert = user?.isExpert === true;
  const suggestionType = isExpert ? "expert" : "community";
  const pointsAwarded = isExpert ? 5 : 3;

  const handleSubmit = async () => {
    if (!sanskrit.trim()) { setError("Sanskrit word is required"); return; }
    if (!description.trim()) { setError("Etymology / description is required"); return; }
    if (sanskrit.trim().length < 2) { setError("Please enter a valid Sanskrit word"); return; }

    setSubmitting(true);
    setError("");

    try {
      // Check for duplicate suggestion
      try {
        const dupFilter = encodeURIComponent(`word="${word.id}" && sanskrit="${sanskrit.trim()}"`);
        const existing = await pb._fetch(`/api/collections/options/records?perPage=1&filter=${dupFilter}`);
        if (existing.items?.length > 0) {
          setError("This Sanskrit word has already been suggested for this English word.");
          setSubmitting(false);
          return;
        }
      } catch (e) { /* duplicate check failed, proceed anyway */ }

      await pb.create("options", {
        word: word.id,
        sanskrit: sanskrit.trim(),
        description: description.trim(),
        usageExample: usageExample.trim(),
        source: source.trim(),
        suggestedBy: user.id,
        suggestionType,
        upvotes: 0,
        downvotes: 0,
      });

      // Award points
      const action = isExpert ? "expert_suggestion" : "community_suggestion";
      await awardPoints(user.id, action, word.id, toast, refreshUser);

      toast(`Suggestion submitted! +${pointsAwarded} points earned`);
      onSuccess?.();
      onClose();
    } catch (err) {
      console.error("Suggestion submit error:", err);
      setError(err?.data?.message || "Failed to submit suggestion. Please try again.");
    } finally { setSubmitting(false); }
  };

  return (
    <Modal onClose={onClose}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12 }}>
        <span style={{ fontWeight: 800, fontSize: 15 }}>💡 Suggest Sanskrit Word</span>
        <span style={{ cursor: "pointer", fontSize: 16, color: C.textMuted }} onClick={onClose}>✕</span>
      </div>

      <div style={{ background: C.bgDark, borderRadius: 8, padding: 10, marginBottom: 12 }}>
        <div style={{ fontSize: 10, color: C.textMuted }}>Suggesting for:</div>
        <div style={{ fontSize: 14, fontWeight: 800, color: C.text, marginTop: 2 }}>{word?.english}</div>
        <div style={{ fontSize: 10, color: C.textMuted, marginTop: 2, lineHeight: 1.4 }}>{word?.meaning}</div>
      </div>

      {/* Type indicator */}
      <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
        <div style={{
          flex: 1, padding: 8, borderRadius: 8, textAlign: "center", fontSize: 10,
          background: isExpert ? C.accentBg : C.blueBg,
          border: `2px solid ${isExpert ? C.accent : C.blue}`,
        }}>
          <Badge color={isExpert ? C.accent : C.blue} bg={isExpert ? C.accentBg : C.blueBg}>
            {isExpert ? "⭐ शब्दनिर्माता" : "👥 समुदायसूचना"}
          </Badge>
          <div style={{ marginTop: 4, color: C.textMuted }}>
            {isExpert ? "Expert suggestion (+5 pts)" : "Community suggestion (+3 pts)"}
          </div>
        </div>
      </div>

      <Input label="Sanskrit Word (देवनागरी)" required value={sanskrit} onChange={setSanskrit} placeholder="e.g., ऋणपत्रिका" />
      <Input label="Etymology / Description" required multiline rows={2} value={description} onChange={setDescription}
        placeholder="e.g., From ऋण (debt) + पत्रिका (card/document)" />
      <Input label="Usage Example (recommended)" multiline rows={2} value={usageExample} onChange={setUsageExample}
        placeholder="e.g., मम ऋणपत्रिकया क्रयणं कृतम्।" />
      <Input label="Source / Reference" value={source} onChange={setSource}
        placeholder="e.g., Classical derivation, New coinage..." />

      <div style={{ background: C.greenBg, borderRadius: 8, padding: 8, marginBottom: 10, fontSize: 10, color: C.green, textAlign: "center" }}>
        💡 +{pointsAwarded} points for submitting, +10 bonus if 10+ net upvotes
      </div>

      {error && <div style={{ background: C.redBg, borderRadius: 8, padding: 8, marginBottom: 10, fontSize: 10, color: C.red }}>{error}</div>}

      <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
        <Btn small onClick={onClose}>Cancel</Btn>
        <Btn small accent onClick={handleSubmit} disabled={submitting}>
          {submitting ? "Submitting..." : "Submit Suggestion"}
        </Btn>
      </div>
    </Modal>
  );
};
window.SuggestionModal = SuggestionModal;

// ══════════════════════════════════════════════
// REQUEST NEW WORD MODAL (2.7)
// ══════════════════════════════════════════════
const RequestWordModal = ({ onClose, onSuccess }) => {
  const { user } = useAuth();
  const toast = useToast();
  const { categories } = useCategories();
  const [english, setEnglish] = useState("");
  const [meaning, setMeaning] = useState("");
  const [category, setCategory] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async () => {
    if (!english.trim()) { setError("English word is required"); return; }
    if (!meaning.trim()) { setError("Meaning / definition is required"); return; }
    if (english.trim().length < 2) { setError("Please enter a valid word"); return; }

    setSubmitting(true);
    setError("");
    const wordTrimmed = english.trim();

    try {
      // ── Duplicate check 1: existing words ──
      try {
        const wordFilter = encodeURIComponent(`english~"${wordTrimmed}"`);
        const existingWords = await pb._fetch(`/api/collections/words/records?perPage=5&filter=${wordFilter}`);
        if (existingWords.items?.length > 0) {
          // Check for case-insensitive exact match
          const exactMatch = existingWords.items.find(
            w => w.english.toLowerCase() === wordTrimmed.toLowerCase()
          );
          if (exactMatch) {
            setError(`"${exactMatch.english}" already exists on the platform. Check the home page!`);
            setSubmitting(false);
            return;
          }
        }
      } catch (e) { /* proceed if search fails */ }

      // ── Duplicate check 2: pending word requests ──
      try {
        const reqFilter = encodeURIComponent(`englishWord~"${wordTrimmed}" && status="pending"`);
        const existingReqs = await pb._fetch(`/api/collections/word_requests/records?perPage=5&filter=${reqFilter}`);
        if (existingReqs.items?.length > 0) {
          const exactMatch = existingReqs.items.find(
            r => r.englishWord.toLowerCase() === wordTrimmed.toLowerCase()
          );
          if (exactMatch) {
            setError(`A request for "${exactMatch.englishWord}" is already pending review.`);
            setSubmitting(false);
            return;
          }
        }
      } catch (e) { /* proceed if search fails */ }

      // ── Submit via pb.create ──
      const reqBody = {
        englishWord: wordTrimmed,
        meaning: meaning.trim(),
        requestedBy: user.id,
        status: "pending",
        createdAt: new Date().toISOString(),
      };
      if (category) reqBody.category = category;

      await pb.create("word_requests", reqBody);
      toast("Word request submitted! +5 points when accepted by admin");
      onSuccess?.();
      onClose();
    } catch (err) {
      console.error("Word request error:", err);
      setError("Failed to submit request: " + (err?.message || "Unknown error"));
    } finally { setSubmitting(false); }
  };

  return (
    <Modal onClose={onClose}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12 }}>
        <span style={{ fontWeight: 800, fontSize: 15 }}>📝 Request New Word</span>
        <span style={{ cursor: "pointer", fontSize: 16, color: C.textMuted }} onClick={onClose}>✕</span>
      </div>

      <div style={{ fontSize: 10, color: C.textMuted, marginBottom: 12, lineHeight: 1.5 }}>
        Suggest a modern English word that needs a Sanskrit equivalent. An admin will review and add it to the platform.
      </div>

      <Input label="English Word" required value={english} onChange={setEnglish} placeholder="e.g., Podcast, Streaming, Dashboard..." />
      <Input label="Meaning / Definition" required multiline rows={2} value={meaning} onChange={setMeaning}
        placeholder="Brief definition of the word..." />

      <div style={{ marginBottom: 10 }}>
        <div style={{ fontSize: 11, fontWeight: 700, marginBottom: 4 }}>Suggested Category</div>
        <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
          {categories.map(cat => (
            <span key={cat.id} onClick={() => setCategory(category === cat.id ? "" : cat.id)}
              style={{
                padding: "4px 10px", borderRadius: 12, fontSize: 10, cursor: "pointer",
                border: `1px solid ${category === cat.id ? C.green : C.border}`,
                background: category === cat.id ? C.greenBg : "#fff",
                color: category === cat.id ? C.green : C.textMuted,
                fontWeight: category === cat.id ? 700 : 400,
              }}
            >{category === cat.id && "✓ "}{cat.label}</span>
          ))}
        </div>
      </div>

      <div style={{ background: C.primaryBg, borderRadius: 8, padding: 8, marginBottom: 10, fontSize: 10, color: C.primary, textAlign: "center" }}>
        📝 +5 points when your request is accepted by admin
      </div>

      {error && <div style={{ background: C.redBg, borderRadius: 8, padding: 8, marginBottom: 10, fontSize: 10, color: C.red }}>{error}</div>}

      <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
        <Btn small onClick={onClose}>Cancel</Btn>
        <Btn small primary onClick={handleSubmit} disabled={submitting}>
          {submitting ? "Submitting..." : "Submit Request"}
        </Btn>
      </div>
    </Modal>
  );
};
window.RequestWordModal = RequestWordModal;
