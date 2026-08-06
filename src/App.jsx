import { useState, useEffect, useCallback, useMemo, useRef } from "react";

const GRADES = ["9", "10", "11"];
const DAY_ORDER = ["Thu", "Fri", "Sat", "Sun"];
const ROUND_ORDER = ["Pool", "Knockout", "Quarterfinal", "Semifinal", "Final"];
const COACH_PIN = "2468";
const STORAGE_KEY = "be-tournament-schedule-v9";

const CARD_W = 220;
const CARD_H = 118;
const GAP_X = 60;
const GAP_Y = 30;

function mk(id, day, time, venue, court, opponent, ourTeam, round, gameNum, note, parents) {
  return {
    id, day, time, venue, court: court || "", opponent, ourTeam: !!ourTeam, round,
    gameNum: gameNum || "", note: note || "", parents: parents || [], resolvedChildId: null,
    homeAway: "", status: "upcoming", usScore: null, oppScore: null,
  };
}

function defaultData() {
  return {
    "9": [
      mk("g9-1", "Thu", "10:00 PM", "Skillz Lab", "Court 1", "Norwood Stars", true, "Pool", "", "", []),
      mk("g9-2", "Fri", "10:00 PM", "Skillz Lab", "Court 3", "London Venom Grey", true, "Pool", "", "", ["g9-1"]),
      mk("g9-3", "Sat", "8:30 PM", "HoopDome", "Court 4", "Winner of Game 3", false, "Knockout", "G9", "If 1st in group", ["g9-2"]),
      mk("g9-4", "Sun", "10:05 AM", "HoopDome", "Court 1", "1st in Group F", false, "Knockout", "G12", "If 2nd in group", ["g9-2"]),
      mk("g9-5", "Sat", "12:15 PM", "Skillz Lab", "Court 2", "4th in Group E", false, "Knockout", "G4", "If 3rd in group", ["g9-2"]),
      mk("g9-6", "Sun", "9:05 AM", "HoopDome", "Court 3", "1st in Group C", false, "Knockout", "G11", "", ["g9-5"]),
      mk("g9-7", "Sun", "11:05 AM", "HoopDome", "Court 3", "Winner of Game 10", false, "Quarterfinal", "G15", "", ["g9-3"]),
      mk("g9-8", "Sun", "11:05 AM", "HoopDome", "Court 3", "Winner of Game 11 or 12", false, "Quarterfinal", "G16", "", ["g9-4", "g9-6"]),
      mk("g9-9", "Sun", "3:05 PM", "HoopDome", "Court 1", "Winner of G15 or G16", false, "Semifinal", "G18", "", ["g9-7", "g9-8"]),
      mk("g9-10", "Sun", "5:35 PM", "HoopDome", "Court 2", "Championship", false, "Final", "", "", ["g9-9"]),
    ],
    "10": [
      mk("g10-1", "Thu", "8:00 PM", "Skillz Lab", "Court 2", "Simcoe United", true, "Pool", "", "", []),
      mk("g10-2", "Fri", "7:00 PM", "Skillz Lab", "Court 2", "London Basketball Academy", true, "Pool", "", "", ["g10-1"]),
      mk("g10-3", "Sat", "5:15 PM", "Skillz Lab", "Court 1", "Winner of Game 2", false, "Knockout", "G7", "If 1st in group", ["g10-2"]),
      mk("g10-4", "Sat", "4:15 PM", "Skillz Lab", "Court 3", "2nd in Group E", false, "Knockout", "G6", "If 2nd in group", ["g10-2"]),
      mk("g10-5", "Sat", "12:15 PM", "Skillz Lab", "Court 1", "3rd in Group E", false, "Knockout", "G1", "If 3rd in group", ["g10-2"]),
      mk("g10-6", "Sat", "4:15 PM", "Skillz Lab", "Court 2", "1st in Group A", false, "Knockout", "G5", "", ["g10-5"]),
      mk("g10-7", "Sat", "9:15 PM", "Skillz Lab", "Court 2", "Winner of Game 8", false, "Quarterfinal", "G14", "", ["g10-3"]),
      mk("g10-8", "Sat", "8:15 PM", "Skillz Lab", "Court 2", "Winner of G5 or G6", false, "Quarterfinal", "G13", "", ["g10-4", "g10-6"]),
      mk("g10-9", "Sun", "12:05 PM", "HoopDome", "Court 4", "Winner of G14 or G13", false, "Semifinal", "G17", "", ["g10-7", "g10-8"]),
      mk("g10-10", "Sun", "5:35 PM", "HoopDome", "Court 3", "Winner of Game 18", false, "Final", "G19", "", ["g10-9"]),
    ],
    "11": [
      mk("g11-1", "Thu", "6:00 PM", "HoopDome", "Court 4", "Uplay", true, "Pool", "", "", []),
      mk("g11-2", "Fri", "6:00 PM", "HoopDome", "Court 4", "Out the Mud Basketball", true, "Pool", "", "", ["g11-1"]),
      mk("g11-3", "Sat", "4:30 PM", "HoopDome", "Court 3", "Winner of Game 1", false, "Knockout", "G6", "If 1st in group", ["g11-2"]),
      mk("g11-4", "Sat", "4:30 PM", "HoopDome", "Court 2", "2nd in Group A or 4th in Group A", false, "Knockout", "G3", "If 2nd or 4th in group", ["g11-2"]),
      mk("g11-5", "Sat", "3:15 PM", "Skillz Lab", "Court 1", "4th in Group E", false, "Knockout", "G2", "If 3rd in group", ["g11-2"]),
      mk("g11-6", "Sat", "7:30 PM", "HoopDome", "Court 2", "1st in Group E", false, "Knockout", "G9", "", ["g11-4"]),
      mk("g11-7", "Sat", "5:15 PM", "Skillz Lab", "Court 2", "1st in Group D", false, "Knockout", "G8", "", ["g11-5"]),
      mk("g11-8", "Sat", "7:30 PM", "HoopDome", "Court 4", "Winner of Game 7", false, "Quarterfinal", "G14", "", ["g11-3"]),
      mk("g11-9", "Sat", "9:30 PM", "HoopDome", "Court 3", "Winner of G8 or G9", false, "Quarterfinal", "G15", "", ["g11-6", "g11-7"]),
      mk("g11-10", "Sun", "2:05 PM", "HoopDome", "Court 2", "Winner of G14 or G15", false, "Semifinal", "G18", "", ["g11-8", "g11-9"]),
      mk("g11-11", "Sun", "6:05 PM", "HoopDome", "Court 1", "Winner of Game 19", false, "Final", "", "", ["g11-10"]),
    ],
  };
}

const emptyForm = {
  day: "Fri", time: "", venue: "Skillz Lab", court: "", opponent: "", ourTeam: false,
  round: "Pool", gameNum: "", note: "", status: "upcoming", usScore: "", oppScore: "", parents: "", resolvedChildId: "",
  homeAway: "",
};

export default function App() {
  const [data, setData] = useState(null);
  const [loaded, setLoaded] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const [grade, setGrade] = useState("9");
  const [coach, setCoach] = useState(false);
  const [showPin, setShowPin] = useState(false);
  const [pin, setPin] = useState("");
  const [pinError, setPinError] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/schedule");
        const json = await res.json();
        if (json && json.data) setData(json.data);
        else {
          const def = defaultData();
          setData(def);
          await fetch("/api/schedule", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ data: def }) });
        }
      } catch (e) {
        setData(defaultData());
      } finally {
        setLoaded(true);
      }
    })();
  }, []);

  const persist = useCallback(async (next) => {
    setData(next);
    try {
      const res = await fetch("/api/schedule", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ data: next }) });
      setSaveError(!res.ok);
    } catch (e) {
      setSaveError(true);
    }
  }, []);

  const resetAllToDefaults = () => {
    if (!window.confirm("Reset ALL grades to the latest built-in schedule? Any live edits (scores, results, manual changes) will be lost.")) return;
    persist(defaultData());
  };

  const unlock = () => {
    if (pin === COACH_PIN) { setCoach(true); setShowPin(false); setPin(""); setPinError(false); }
    else setPinError(true);
  };

  const startEdit = (g) => {
    setEditingId(g.id);
    setAdding(false);
    setForm({
      day: g.day, time: g.time, venue: g.venue, court: g.court, opponent: g.opponent,
      ourTeam: g.ourTeam, round: g.round, gameNum: g.gameNum, note: g.note, status: g.status,
      usScore: g.usScore === null ? "" : String(g.usScore), oppScore: g.oppScore === null ? "" : String(g.oppScore),
      parents: (g.parents || []).join(", "), resolvedChildId: g.resolvedChildId || "", homeAway: g.homeAway || "",
    });
  };
  const startAdd = () => { setAdding(true); setEditingId(null); setForm(emptyForm); };
  const cancelEdit = () => { setEditingId(null); setAdding(false); setForm(emptyForm); };

  const saveForm = () => {
    const built = {
      day: form.day, time: form.time.trim(), venue: form.venue, court: form.court.trim(),
      opponent: form.opponent.trim(), ourTeam: !!form.ourTeam, round: form.round,
      gameNum: form.gameNum.trim(), note: form.note.trim(), status: form.status,
      usScore: form.usScore === "" ? null : Number(form.usScore),
      oppScore: form.oppScore === "" ? null : Number(form.oppScore),
      parents: form.parents.split(",").map((s) => s.trim()).filter(Boolean),
      resolvedChildId: form.resolvedChildId || null,
      homeAway: form.homeAway || "",
    };
    const list = data[grade].slice();
    if (adding) list.push({ id: grade + "-" + Date.now(), ...built });
    else {
      const idx = list.findIndex((g) => g.id === editingId);
      if (idx !== -1) list[idx] = { ...list[idx], ...built };
    }
    persist({ ...data, [grade]: list });
    cancelEdit();
  };

  const deleteGame = (id) => {
    const list = data[grade].filter((g) => g.id !== id).map((g) => ({ ...g, parents: g.parents.filter((p) => p !== id) }));
    persist({ ...data, [grade]: list });
    cancelEdit();
  };

  if (!loaded || !data) {
    return <div style={S.pageLoading}><div style={S.loadingText}>Loading schedule…</div></div>;
  }

  const games = data[grade];
  const editingGame = editingId ? games.find((g) => g.id === editingId) : null;

  return (
    <div style={S.page}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Big+Shoulders+Display:wght@600;800&family=Manrope:wght@400;500;700&family=JetBrains+Mono:wght@400;600&display=swap');
        * { box-sizing: border-box; }
        .be-app { font-family: 'Manrope', sans-serif; }
        input, select { font-family: 'Manrope', sans-serif; }
        @keyframes bePulse { 0%,100% { opacity: 1; } 50% { opacity: 0.4; } }
        @keyframes beCardIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes beEdgeIn { from { opacity: 0; } to { opacity: 1; } }
        .be-card-enter { opacity: 0; animation: beCardIn 0.45s ease forwards; }
        .be-edge { opacity: 0; animation: beEdgeIn 0.5s ease forwards; }
        .be-edge-dim { opacity: 0.25 !important; }
      `}</style>
      <div className="be-app" style={S.app}>
        <div style={S.header}>
          <div style={S.woodStrip} />
          <div style={S.headerInner}>
            <div>
              <div style={S.kicker}>Jane &amp; Finch Tournament</div>
              <div style={S.title}>Brotherhood Elite</div>
            </div>
            {saveError && <div style={S.saveErr}>Sync failed — check connection</div>}
          </div>
        </div>

        <div style={S.controlsRow}>
          <div style={S.gradeTabs}>
            {GRADES.map((gnum) => (
              <button key={gnum} onClick={() => { setGrade(gnum); cancelEdit(); }}
                style={{ ...S.gradePill, ...(grade === gnum ? S.gradePillActive : {}) }}>
                GR {gnum}
              </button>
            ))}
          </div>
          {coach && <button onClick={startAdd} style={S.addBtn}>+ Add game</button>}
        </div>

        <BracketGraph games={games} grade={grade} coach={coach} onEdit={startEdit} />

        <div style={S.footer}>
          <button onClick={() => (coach ? setCoach(false) : setShowPin(true))} style={S.coachBtn}>
            {coach ? "Exit coach mode" : "Coach mode"}
          </button>
          {coach && (
            <button onClick={resetAllToDefaults} style={S.resetBtn}>
              Reset all to latest schedule
            </button>
          )}
        </div>

        {showPin && (
          <div style={S.modalOverlay}>
            <div style={S.modal}>
              <div style={S.modalTitle}>Enter coach PIN</div>
              <input type="password" inputMode="numeric" value={pin}
                onChange={(e) => { setPin(e.target.value); setPinError(false); }}
                style={S.pinInput} autoFocus onKeyDown={(e) => e.key === "Enter" && unlock()} />
              {pinError && <div style={S.pinError}>Wrong PIN</div>}
              <div style={S.modalRow}>
                <button onClick={() => { setShowPin(false); setPin(""); setPinError(false); }} style={S.modalBtnGhost}>Cancel</button>
                <button onClick={unlock} style={S.modalBtnPrimary}>Unlock</button>
              </div>
            </div>
          </div>
        )}

        {(editingGame || adding) && (
          <div style={S.modalOverlay}>
            <div style={S.editModal}>
              <EditForm form={form} setForm={setForm} isNew={adding} games={games} editingGame={editingGame}
                onSave={saveForm} onCancel={cancelEdit} onDelete={editingGame ? () => deleteGame(editingGame.id) : null} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function buildGraphMeta(games) {
  const byId = new Map(games.map((g) => [g.id, g]));
  const childrenOf = new Map(games.map((g) => [g.id, []]));
  games.forEach((g) => (g.parents || []).forEach((pid) => {
    if (childrenOf.has(pid)) childrenOf.get(pid).push(g.id);
  }));
  const layerMemo = new Map();
  function layerOf(id) {
    if (layerMemo.has(id)) return layerMemo.get(id);
    layerMemo.set(id, 0);
    const g = byId.get(id);
    const parents = (g.parents || []).filter((p) => byId.has(p));
    const l = parents.length ? 1 + Math.max(...parents.map(layerOf)) : 0;
    layerMemo.set(id, l);
    return l;
  }
  games.forEach((g) => layerOf(g.id));
  const maxLayer = Math.max(0, ...games.map((g) => layerMemo.get(g.id)));
  return { byId, childrenOf, layerOf: (id) => layerMemo.get(id), maxLayer };
}

function collectAncestors(id, byId, acc) {
  const g = byId.get(id);
  if (!g) return acc;
  (g.parents || []).forEach((pid) => {
    if (!acc.has(pid)) { acc.add(pid); collectAncestors(pid, byId, acc); }
  });
  return acc;
}
function collectDescendants(id, childrenOf, acc) {
  (childrenOf.get(id) || []).forEach((cid) => {
    if (!acc.has(cid)) { acc.add(cid); collectDescendants(cid, childrenOf, acc); }
  });
  return acc;
}

function BracketGraph({ games, grade, coach, onEdit }) {
  const { byId, childrenOf, layerOf, maxLayer } = useMemo(() => buildGraphMeta(games), [games]);
  const [collapsed, setCollapsed] = useState(() => new Set());
  const [selectedId, setSelectedId] = useState(null);
  const [edgePaths, setEdgePaths] = useState([]);
  const [canvasSize, setCanvasSize] = useState({ w: 0, h: 0 });
  const wrapRef = useRef(null);
  const cardRefs = useRef(new Map());

  useEffect(() => { setCollapsed(new Set()); setSelectedId(null); }, [grade]);

  const visible = useMemo(() => {
    const memo = new Map();
    function isVisible(id) {
      if (memo.has(id)) return memo.get(id);
      memo.set(id, true);
      const g = byId.get(id);
      const parents = (g.parents || []).filter((p) => byId.has(p));
      const v = parents.length === 0 || parents.some((pid) => {
        const parent = byId.get(pid);
        const notCollapsed = isVisible(pid) && !collapsed.has(pid);
        const notPrunedOut = !parent.resolvedChildId || parent.resolvedChildId === id;
        return notCollapsed && notPrunedOut;
      });
      memo.set(id, v);
      return v;
    }
    games.forEach((g) => isVisible(g.id));
    return games.filter((g) => memo.get(g.id));
  }, [games, byId, collapsed]);

  const layers = useMemo(() => {
    const rows = [];
    for (let l = 0; l <= maxLayer; l++) rows.push(visible.filter((g) => layerOf(g.id) === l));
    return rows.filter((r) => r.length);
  }, [visible, layerOf, maxLayer]);

  const measure = useCallback(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const wrapRect = wrap.getBoundingClientRect();
    const centers = new Map();
    visible.forEach((g) => {
      const el = cardRefs.current.get(g.id);
      if (!el) return;
      const r = el.getBoundingClientRect();
      centers.set(g.id, {
        top: r.top - wrapRect.top, bottom: r.bottom - wrapRect.top,
        cx: r.left - wrapRect.left + r.width / 2,
      });
    });
    const paths = [];
    visible.forEach((g) => {
      (g.parents || []).forEach((pid) => {
        const from = centers.get(pid);
        const to = centers.get(g.id);
        if (!from || !to) return;
        const y1 = from.bottom, y2 = to.top, midY = (y1 + y2) / 2;
        const fromGame = byId.get(pid);
        paths.push({
          id: pid + ">" + g.id, fromId: pid, toId: g.id,
          d: `M ${from.cx} ${y1} C ${from.cx} ${midY}, ${to.cx} ${midY}, ${to.cx} ${y2}`,
          final: fromGame && fromGame.status === "final",
        });
      });
    });
    setEdgePaths(paths);
    setCanvasSize({ w: wrapRect.width, h: wrap.scrollHeight });
  }, [visible, byId]);

  useEffect(() => {
    const t = setTimeout(measure, 60);
    window.addEventListener("resize", measure);
    return () => { clearTimeout(t); window.removeEventListener("resize", measure); };
  }, [measure, collapsed, grade]);

  const highlighted = useMemo(() => {
    if (!selectedId) return null;
    const set = new Set([selectedId]);
    collectAncestors(selectedId, byId, set);
    collectDescendants(selectedId, childrenOf, set);
    return set;
  }, [selectedId, byId, childrenOf]);

  const toggleCollapse = (id, e) => {
    e.stopPropagation();
    setCollapsed((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };
  const selectCard = (id) => setSelectedId((prev) => (prev === id ? null : id));

  return (
    <div style={S.graphWrap}>
      <div style={S.graphHint}>Tap a game to trace its path · tap the arrow to fold a branch</div>
      <div key={grade} ref={wrapRef} style={{ position: "relative" }}>
        <svg width={canvasSize.w} height={canvasSize.h} style={{ position: "absolute", top: 0, left: 0, pointerEvents: "none", overflow: "visible" }}>
          {edgePaths.map((p, i) => {
            const dim = highlighted && !(highlighted.has(p.fromId) && highlighted.has(p.toId));
            const onPath = highlighted && highlighted.has(p.fromId) && highlighted.has(p.toId);
            const stroke = onPath ? "#22C55E" : p.final ? "rgba(22,163,74,0.55)" : "rgba(34,197,94,0.28)";
            return (
              <path key={p.id} d={p.d} stroke={stroke} strokeWidth={onPath ? 3 : 2} fill="none"
                className={`be-edge${dim ? " be-edge-dim" : ""}`} style={{ animationDelay: `${i * 40}ms` }} />
            );
          })}
        </svg>
        {layers.map((row, li) => (
          <div key={li} style={S.layerRow}>
            {row.map((g, ci) => {
              const kids = childrenOf.get(g.id) || [];
              const isCollapsed = collapsed.has(g.id);
              const dim = highlighted && !highlighted.has(g.id);
              const onPath = highlighted && highlighted.has(g.id);
              return (
                <div key={g.id} ref={(el) => cardRefs.current.set(g.id, el)}
                  className="be-card-enter" style={{ ...S.treeCardWrap, animationDelay: `${(li * 3 + ci) * 50}ms` }}>
                  <GameCard g={g} coach={coach} onEdit={() => onEdit(g)} onSelect={() => selectCard(g.id)}
                    dim={dim} onPath={onPath}
                    hasChildren={kids.length > 0} collapsed={isCollapsed}
                    hiddenCount={isCollapsed ? countHidden(g.id, childrenOf) : 0}
                    onToggleCollapse={(e) => toggleCollapse(g.id, e)} />
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}

function countHidden(id, childrenOf) {
  const kids = childrenOf.get(id) || [];
  return kids.reduce((sum, cid) => sum + 1 + countHidden(cid, childrenOf), 0);
}

function GameCard({ g, coach, onEdit, onSelect, dim, onPath, hasChildren, collapsed, hiddenCount, onToggleCollapse }) {
  return (
    <div onClick={onSelect}
      style={{
        ...S.gameNode,
        borderLeftColor: g.ourTeam ? "#F5F7F4" : "rgba(245,247,244,0.14)",
        opacity: dim ? 0.35 : 1,
        boxShadow: onPath ? "0 0 0 1.5px #22C55E" : "none",
        cursor: "pointer",
      }}>
      <div style={S.gnTopRow}>
        <span style={S.gnEyebrow}>{g.round}{g.gameNum ? ` · ${g.gameNum}` : ""}</span>
        {g.homeAway && <span style={g.homeAway === "home" ? S.pillHome : S.pillAway}>{g.homeAway === "home" ? "Home" : "Away"}</span>}
        <StatusPill status={g.status} />
      </div>
      {g.note && <div style={S.branchTag}>{g.note}</div>}
      {g.resolvedChildId && <div style={S.resolvedTag}>Outcome confirmed</div>}
      <div style={S.gnMatchup}>
        {g.ourTeam ? (<><span style={S.usLabel}>Brotherhood Elite</span> vs {g.opponent}</>) : g.opponent}
      </div>
      {g.status === "final" && (g.usScore !== null || g.oppScore !== null) && (
        <div style={S.gnScoreRow}>
          <span style={{
            ...S.gnScore,
            color: !g.ourTeam || g.usScore === g.oppScore ? "#F5F7F4"
              : g.usScore > g.oppScore ? "#22C55E" : "#E24B4A",
          }}>{g.usScore ?? "–"} : {g.oppScore ?? "–"}</span>
          {g.ourTeam && g.usScore !== null && g.oppScore !== null && g.usScore !== g.oppScore && (
            <span style={g.usScore > g.oppScore ? S.pillWin : S.pillLoss}>{g.usScore > g.oppScore ? "WIN" : "LOSS"}</span>
          )}
        </div>
      )}
      <div style={S.gnMeta}>{g.day} {g.time} · {g.venue}{g.court ? ` ${g.court}` : ""}</div>
      <div style={S.gnFooterRow}>
        {coach && <button onClick={(e) => { e.stopPropagation(); onEdit(); }} style={S.gnEditBtn}>Edit</button>}
        {hasChildren && (
          <button onClick={onToggleCollapse} style={S.gnCaretBtn} aria-label={collapsed ? "Expand branch" : "Collapse branch"}>
            {collapsed ? `+${hiddenCount}` : "▾"}
          </button>
        )}
      </div>
    </div>
  );
}

function StatusPill({ status }) {
  const map = {
    upcoming: { label: "Upcoming", style: S.pillUpcoming },
    live: { label: "Live", style: S.pillLive },
    final: { label: "Final", style: S.pillFinal },
  };
  const s = map[status] || map.upcoming;
  return <span style={s.style}>{s.label}</span>;
}

function EditForm({ form, setForm, isNew, games, editingGame, onSave, onCancel, onDelete }) {
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const children = !isNew && editingGame ? (games || []).filter((g) => (g.parents || []).includes(editingGame.id)) : [];
  return (
    <div style={S.editFormWrap}>
      <div style={S.modalTitle}>{isNew ? "Add game" : "Edit game"}</div>
      {children.length > 1 && (
        <label style={S.label}>Result — which one actually happened?
          <select value={form.resolvedChildId} onChange={set("resolvedChildId")} style={S.input}>
            <option value="">Not decided yet — show all outcomes</option>
            {children.map((c) => (
              <option key={c.id} value={c.id}>{c.note || `${c.opponent}${c.gameNum ? ` (${c.gameNum})` : ""}`}</option>
            ))}
          </select>
        </label>
      )}
      <div style={S.editGrid}>
        <label style={S.label}>Day
          <select value={form.day} onChange={set("day")} style={S.input}>
            {DAY_ORDER.map((d) => <option key={d} value={d}>{d}</option>)}
          </select>
        </label>
        <label style={S.label}>Time
          <input value={form.time} onChange={set("time")} placeholder="8:00 PM" style={S.input} />
        </label>
        <label style={S.label}>Venue
          <select value={form.venue} onChange={set("venue")} style={S.input}>
            <option>Skillz Lab</option><option>HoopDome</option>
          </select>
        </label>
        <label style={S.label}>Court
          <input value={form.court} onChange={set("court")} placeholder="Court 1" style={S.input} />
        </label>
      </div>
      <label style={S.label}>Opponent / matchup
        <input value={form.opponent} onChange={set("opponent")} style={S.input} />
      </label>
      <div style={S.editGrid}>
        <label style={S.label}>Round
          <select value={form.round} onChange={set("round")} style={S.input}>
            {ROUND_ORDER.map((r) => <option key={r} value={r}>{r}</option>)}
          </select>
        </label>
        <label style={S.label}>Status
          <select value={form.status} onChange={set("status")} style={S.input}>
            <option value="upcoming">Upcoming</option><option value="live">Live</option><option value="final">Final</option>
          </select>
        </label>
        <label style={S.label}>Game #
          <input value={form.gameNum} onChange={set("gameNum")} placeholder="G10" style={S.input} />
        </label>
        <label style={S.label}>Home or Away?
          <select value={form.homeAway} onChange={set("homeAway")} style={S.input}>
            <option value="">Not set</option>
            <option value="home">Home</option>
            <option value="away">Away</option>
          </select>
        </label>
        <label style={S.labelCheck}>
          <input type="checkbox" checked={form.ourTeam} onChange={(e) => setForm({ ...form, ourTeam: e.target.checked })} />
          Our game
        </label>
      </div>
      <label style={S.label}>Branches from (game id(s), comma separated)
        <input value={form.parents} onChange={set("parents")} placeholder="g9-2, g9-3" style={S.input} />
      </label>
      <label style={S.label}>Scenario label
        <input value={form.note} onChange={set("note")} placeholder="If 1st in group" style={S.input} />
      </label>
      {form.status === "final" && (
        <div style={S.editGrid}>
          <label style={S.label}>Us<input value={form.usScore} onChange={set("usScore")} inputMode="numeric" style={S.input} /></label>
          <label style={S.label}>Opp<input value={form.oppScore} onChange={set("oppScore")} inputMode="numeric" style={S.input} /></label>
        </div>
      )}
      <div style={S.editActions}>
        {onDelete && <button onClick={onDelete} style={S.deleteBtn}>Delete</button>}
        <div style={{ flex: 1 }} />
        <button onClick={onCancel} style={S.modalBtnGhost}>Cancel</button>
        <button onClick={onSave} style={S.modalBtnPrimary}>Save</button>
      </div>
    </div>
  );
}

const S = {
  page: { background: "#0A0A0A", minHeight: "100%", padding: 0 },
  pageLoading: { background: "#0A0A0A", minHeight: 300, display: "flex", alignItems: "center", justifyContent: "center" },
  loadingText: { color: "#93A196", fontFamily: "Manrope, sans-serif", fontSize: 14 },
  app: { maxWidth: 1000, margin: "0 auto", paddingBottom: 24 },
  header: { position: "relative", padding: "24px 20px 16px" },
  woodStrip: { position: "absolute", top: 0, left: 0, right: 0, height: 4, background: "repeating-linear-gradient(90deg, #F5F7F4 0px, #F5F7F4 18px, #22C55E 18px, #22C55E 22px)" },
  headerInner: { display: "flex", alignItems: "flex-end", justifyContent: "space-between", flexWrap: "wrap", gap: 8 },
  kicker: { color: "#93A196", fontSize: 12, letterSpacing: "0.08em", textTransform: "uppercase", fontWeight: 600, marginBottom: 2 },
  title: { fontFamily: "'Big Shoulders Display', sans-serif", fontWeight: 800, fontSize: 40, lineHeight: 1, color: "#F2EFE9", textTransform: "uppercase" },
  saveErr: { color: "#F5F7F4", fontSize: 12, fontWeight: 600 },
  controlsRow: { display: "flex", alignItems: "center", justifyContent: "space-between", padding: "8px 20px", gap: 12, flexWrap: "wrap" },
  gradeTabs: { display: "flex", gap: 6 },
  gradePill: { fontFamily: "'Big Shoulders Display', sans-serif", fontWeight: 600, fontSize: 14, padding: "6px 14px", borderRadius: 20, border: "1px solid rgba(245,247,244,0.15)", background: "transparent", color: "#93A196", cursor: "pointer" },
  gradePillActive: { background: "#22C55E", color: "#062B12", border: "1px solid #22C55E" },
  addBtn: { padding: "7px 14px", borderRadius: 20, border: "1px dashed rgba(34,197,94,0.5)", background: "transparent", color: "#22C55E", fontWeight: 600, fontSize: 12, cursor: "pointer" },
  graphWrap: { padding: "4px 20px 8px" },
  graphHint: { color: "#6E7A70", fontSize: 11, marginBottom: 10 },
  layerRow: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(130px, 165px))", justifyContent: "center", gap: 10, marginBottom: 40, position: "relative", zIndex: 1 },
  treeCardWrap: { minWidth: 0 },
  gnFooterRow: { display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 6, gap: 6 },
  gnCaretBtn: { fontSize: 11, fontWeight: 700, color: "#22C55E", background: "rgba(34,197,94,0.1)", border: "1px solid rgba(34,197,94,0.3)", borderRadius: 6, padding: "2px 7px", cursor: "pointer", marginLeft: "auto" },
  gameNode: { background: "#17181A", borderLeft: "4px solid", borderRadius: "2px 10px 10px 2px", padding: "10px 12px", position: "relative" },
  gnTopRow: { display: "flex", alignItems: "center", gap: 6 },
  gnEyebrow: { fontSize: 10, color: "#93A196", textTransform: "uppercase", fontWeight: 600, flex: 1 },
  branchTag: { fontSize: 10, fontWeight: 600, color: "#22C55E", marginTop: 4 },
  resolvedTag: { fontSize: 10, fontWeight: 600, color: "#16A34A", marginTop: 4 },
  gnMatchup: { color: "#F2EFE9", fontSize: 13, fontWeight: 500, margin: "4px 0 2px" },
  usLabel: { color: "#F5F7F4", fontWeight: 700 },
  gnScoreRow: { display: "flex", alignItems: "center", gap: 8, margin: "2px 0 2px" },
  pillWin: { fontSize: 10, fontWeight: 800, letterSpacing: "0.04em", padding: "2px 7px", borderRadius: 8, background: "rgba(34,197,94,0.18)", color: "#22C55E" },
  pillLoss: { fontSize: 10, fontWeight: 800, letterSpacing: "0.04em", padding: "2px 7px", borderRadius: 8, background: "rgba(226,75,74,0.18)", color: "#E24B4A" },
  gnScore: { fontFamily: "'JetBrains Mono', monospace", fontSize: 15, fontWeight: 600, color: "#16A34A" },
  gnMeta: { fontFamily: "'JetBrains Mono', monospace", fontSize: 10.5, color: "#93A196", marginTop: 2 },
  gnEditBtn: { marginTop: 6, fontSize: 10, fontWeight: 600, color: "#22C55E", background: "transparent", border: "1px solid rgba(34,197,94,0.4)", borderRadius: 6, padding: "2px 8px", cursor: "pointer" },
  pillHome: { fontSize: 9, fontWeight: 700, textTransform: "uppercase", padding: "2px 6px", borderRadius: 8, background: "rgba(34,197,94,0.15)", color: "#22C55E" },
  pillAway: { fontSize: 9, fontWeight: 700, textTransform: "uppercase", padding: "2px 6px", borderRadius: 8, border: "1px solid rgba(245,247,244,0.25)", color: "#F5F7F4" },
  pillUpcoming: { fontSize: 9, fontWeight: 700, textTransform: "uppercase", padding: "2px 6px", borderRadius: 8, border: "1px solid rgba(245,247,244,0.2)", color: "#93A196" },
  pillLive: { fontSize: 9, fontWeight: 700, textTransform: "uppercase", padding: "2px 6px", borderRadius: 8, background: "#22C55E", color: "#062B12", animation: "bePulse 1.6s ease-in-out infinite" },
  pillFinal: { fontSize: 9, fontWeight: 700, textTransform: "uppercase", padding: "2px 6px", borderRadius: 8, background: "rgba(22,163,74,0.18)", color: "#16A34A" },
  footer: { padding: "12px 20px 4px", display: "flex", justifyContent: "center", gap: 10, flexWrap: "wrap" },
  resetBtn: { fontSize: 12, fontWeight: 600, color: "#93A196", background: "transparent", border: "1px solid rgba(245,247,244,0.1)", borderRadius: 20, padding: "6px 14px", cursor: "pointer" },
  coachBtn: { fontSize: 12, fontWeight: 600, color: "#6E7A70", background: "transparent", border: "1px solid rgba(245,247,244,0.1)", borderRadius: 20, padding: "6px 14px", cursor: "pointer" },
  modalOverlay: { minHeight: 300, position: "fixed", inset: 0, background: "rgba(0,0,0,0.6)", display: "flex", alignItems: "center", justifyContent: "center", padding: 20, zIndex: 10 },
  modal: { background: "#17181A", border: "1px solid rgba(245,247,244,0.15)", borderRadius: 12, padding: 20, width: "100%", maxWidth: 280 },
  editModal: { background: "#17181A", border: "1px solid rgba(245,247,244,0.15)", borderRadius: 12, padding: 20, width: "100%", maxWidth: 420, maxHeight: "85vh", overflowY: "auto" },
  modalTitle: { color: "#F2EFE9", fontWeight: 600, fontSize: 15, marginBottom: 10 },
  editFormWrap: { display: "flex", flexDirection: "column", gap: 10 },
  editGrid: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 },
  label: { display: "flex", flexDirection: "column", gap: 4, fontSize: 12, color: "#93A196", fontWeight: 600 },
  labelCheck: { display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: "#93A196", fontWeight: 600, alignSelf: "end", paddingBottom: 6 },
  input: { background: "#0A0A0A", border: "1px solid rgba(245,247,244,0.15)", borderRadius: 6, color: "#F2EFE9", padding: "7px 8px", fontSize: 13 },
  editActions: { display: "flex", alignItems: "center", gap: 8, marginTop: 4 },
  deleteBtn: { fontSize: 12, fontWeight: 600, color: "#E24B4A", background: "transparent", border: "1px solid rgba(226,75,74,0.4)", borderRadius: 6, padding: "6px 10px", cursor: "pointer" },
  modalBtnGhost: { fontSize: 13, fontWeight: 600, color: "#93A196", background: "transparent", border: "1px solid rgba(245,247,244,0.15)", borderRadius: 8, padding: "7px 14px", cursor: "pointer" },
  modalBtnPrimary: { fontSize: 13, fontWeight: 700, color: "#062B12", background: "#22C55E", border: "1px solid #22C55E", borderRadius: 8, padding: "7px 14px", cursor: "pointer" },
  pinInput: { width: "100%", background: "#0A0A0A", border: "1px solid rgba(245,247,244,0.15)", borderRadius: 8, color: "#F2EFE9", padding: "10px 12px", fontSize: 18, letterSpacing: "0.3em", textAlign: "center" },
  pinError: { color: "#E24B4A", fontSize: 12, marginTop: 6 },
  modalRow: { display: "flex", gap: 8, marginTop: 14, justifyContent: "flex-end" },
};
