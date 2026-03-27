import { useState, useCallback } from "react";
import { parsePerformanceCSV } from "./utils/csvParser";
import { defaultInfluencers } from "./data/defaultData";
import { fmt, totalViews, totalLikes, engRate, allPosts } from "./utils/helpers";

// ── Avatar (iniciais coloridas) ───────────────────────────────────────────────
function Avatar({ name, color, size = 48 }) {
  const initials = name.slice(0, 1).toUpperCase();
  return (
    <div
      style={{ width: size, height: size, background: color, flexShrink: 0 }}
      className="rounded-full flex items-center justify-center text-white font-bold shadow-sm"
    >
      <span style={{ fontSize: size * 0.38 }}>{initials}</span>
    </div>
  );
}

// ── Status badge ──────────────────────────────────────────────────────────────
const STATUS_COLORS = {
  "Ativo ✅": "bg-green-100 text-green-700",
  "Em andamento": "bg-yellow-100 text-yellow-700",
  "Sem posts": "bg-gray-100 text-gray-400",
};
function StatusBadge({ status }) {
  return (
    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${STATUS_COLORS[status] || "bg-gray-100 text-gray-500"}`}>
      {status}
    </span>
  );
}

// ── Stat Card ─────────────────────────────────────────────────────────────────
function StatCard({ icon, label, value, color }) {
  return (
    <div className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm">
      <div className="flex items-center justify-between mb-1">
        <span className="text-xs text-gray-400">{label}</span>
        <span className="text-lg">{icon}</span>
      </div>
      <div className={`text-2xl font-bold ${color}`}>{value}</div>
    </div>
  );
}

// ── Bar (for analytics) ───────────────────────────────────────────────────────
function Bar({ value, max, color, label, sublabel }) {
  const pct = max > 0 ? (value / max) * 100 : 0;
  return (
    <div className="flex items-center gap-3 mb-3">
      <div className="w-20 text-xs text-gray-500 text-right shrink-0">{label}</div>
      <div className="flex-1 bg-gray-100 rounded-full h-5 overflow-hidden">
        <div
          className="h-5 rounded-full flex items-center pl-2 transition-all"
          style={{ width: `${Math.max(pct, 2)}%`, background: color }}
        >
          {pct > 20 && <span className="text-white text-xs font-semibold">{sublabel}</span>}
        </div>
      </div>
      {pct <= 20 && <span className="text-xs font-semibold text-gray-600 w-12">{sublabel}</span>}
    </div>
  );
}

// ── Post Row ──────────────────────────────────────────────────────────────────
function PostRow({ post, idx, showInfluencer }) {
  const v = parseInt(post.views || 0);
  const l = parseInt(post.likes || 0);
  const er = v ? ((l / v) * 100).toFixed(1) : "0";
  return (
    <tr className="border-b border-gray-50 hover:bg-purple-50/20 transition-colors">
      <td className="py-2 px-3 text-gray-300 text-xs">{idx + 1}</td>
      {showInfluencer && (
        <td className="py-2 px-3">
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 rounded-full flex items-center justify-center text-white text-xs font-bold" style={{ background: post.color }}>
              {post.influencer?.slice(0, 1)}
            </div>
            <span className="text-xs text-gray-600 font-medium">{post.influencer}</span>
          </div>
        </td>
      )}
      <td className="py-2 px-3">
        <span className={`text-xs px-1.5 py-0.5 rounded font-medium ${post.account === "Principal" ? "bg-purple-100 text-purple-700" : "bg-pink-100 text-pink-700"}`}>
          {post.account}
        </span>
      </td>
      <td className="py-2 px-3">
        {post.link ? (
          <a href={post.link} target="_blank" rel="noreferrer" className="text-purple-600 hover:underline text-xs font-mono">
            {post.link.replace("https://", "").slice(0, 38)}…
          </a>
        ) : <span className="text-gray-300 text-xs">—</span>}
      </td>
      <td className="py-2 px-3 text-xs text-gray-400 text-center">{post.date}</td>
      <td className="py-2 px-3 text-xs font-semibold text-gray-800 text-right">{fmt(v)}</td>
      <td className="py-2 px-3 text-xs font-semibold text-red-400 text-right">{fmt(l)}</td>
      <td className="py-2 px-3 text-right">
        <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${parseFloat(er) >= 10 ? "bg-green-100 text-green-700" : parseFloat(er) >= 5 ? "bg-yellow-100 text-yellow-700" : "bg-gray-100 text-gray-500"}`}>
          {er}%
        </span>
      </td>
    </tr>
  );
}

// ── Modal ─────────────────────────────────────────────────────────────────────
function Modal({ inf, onClose }) {
  const totalV = totalViews(inf.principal.posts) + totalViews(inf.novo.posts);
  const totalL = totalLikes(inf.principal.posts) + totalLikes(inf.novo.posts);
  const posts = allPosts(inf);

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div className="bg-white rounded-2xl w-full max-w-3xl max-h-[92vh] overflow-y-auto shadow-2xl" onClick={e => e.stopPropagation()}>
        <div className="sticky top-0 bg-white border-b border-gray-100 px-6 py-4 rounded-t-2xl z-10">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <Avatar name={inf.name} color={inf.color} size={48} />
              <div>
                <h2 className="text-lg font-bold text-gray-900">{inf.name}</h2>
                <p className="text-xs text-gray-400">{inf.principal.handle} · {inf.novo.handle}</p>
              </div>
              <StatusBadge status={inf.status} />
            </div>
            <button onClick={onClose} className="text-gray-200 hover:text-gray-500 text-2xl">✕</button>
          </div>
          <div className="grid grid-cols-4 gap-3">
            {[
              { icon: "🎬", label: "Posts", value: posts.length },
              { icon: "👁️", label: "Views", value: fmt(totalV) },
              { icon: "❤️", label: "Likes", value: fmt(totalL) },
              { icon: "📈", label: "Engajamento", value: engRate(totalL, totalV) },
            ].map(k => (
              <div key={k.label} className="bg-gray-50 rounded-xl p-3 text-center">
                <div>{k.icon}</div>
                <div className="text-base font-bold text-gray-900">{k.value}</div>
                <div className="text-xs text-gray-400">{k.label}</div>
              </div>
            ))}
          </div>
        </div>
        <div className="p-4 overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="text-left text-xs text-gray-300 border-b border-gray-100">
              <th className="py-1 px-3">#</th>
              <th className="py-1 px-3">Conta</th>
              <th className="py-1 px-3">Link</th>
              <th className="py-1 px-3 text-center">Data</th>
              <th className="py-1 px-3 text-right">Views</th>
              <th className="py-1 px-3 text-right">Likes</th>
              <th className="py-1 px-3 text-right">Eng.</th>
            </tr></thead>
            <tbody>
              {posts.map((p, i) => <PostRow key={i} post={p} idx={i} showInfluencer={false} />)}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ── Dashboard Tab ─────────────────────────────────────────────────────────────
function DashboardTab({ influencers, onSelectInf }) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("Todos");
  const statuses = [...new Set(influencers.map(i => i.status))];

  const filtered = influencers.filter(inf => {
    const q = search.toLowerCase();
    return (inf.name.toLowerCase().includes(q) || inf.principal.handle.includes(q) || inf.novo.handle.includes(q))
      && (filter === "Todos" || inf.status === filter);
  });

  return (
    <>
      <div className="flex items-center gap-3 mb-5 flex-wrap">
        <input type="text" placeholder="🔍  Buscar..." value={search} onChange={e => setSearch(e.target.value)}
          className="bg-white border border-gray-200 rounded-xl px-4 py-2 text-sm w-52 focus:outline-none focus:ring-2 focus:ring-purple-300" />
        {["Todos", ...statuses].map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className={`text-sm font-medium px-3 py-1.5 rounded-xl transition-colors ${filter === f ? "bg-purple-600 text-white" : "bg-white border border-gray-200 text-gray-500 hover:bg-gray-50"}`}>
            {f}
          </button>
        ))}
        <span className="ml-auto text-sm text-gray-400">{filtered.length} influencers</span>
      </div>
      <div className="grid gap-4" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))" }}>
        {filtered.map(inf => {
          const totalV = totalViews(inf.principal.posts) + totalViews(inf.novo.posts);
          const totalL = totalLikes(inf.principal.posts) + totalLikes(inf.novo.posts);
          const posts = inf.principal.posts.length + inf.novo.posts.length;
          const er = totalV ? ((totalL / totalV) * 100).toFixed(1) : 0;
          const best = allPosts(inf).reduce((b, p) => parseInt(p.views) > parseInt(b.views) ? p : b, allPosts(inf)[0] || {});
          return (
            <div key={inf.id} onClick={() => onSelectInf(inf)}
              className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 hover:shadow-lg hover:-translate-y-0.5 transition-all cursor-pointer">
              <div className="flex items-center gap-3 mb-4">
                <Avatar name={inf.name} color={inf.color} size={46} />
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-gray-900">{inf.name}</h3>
                  <p className="text-xs text-gray-400 truncate">{inf.principal.handle} · {inf.novo.handle}</p>
                </div>
                <StatusBadge status={inf.status} />
              </div>
              <div className="grid grid-cols-2 gap-2 mb-3">
                {[
                  { label: "Views", value: fmt(totalV), color: "text-gray-800" },
                  { label: "Likes", value: fmt(totalL), color: "text-red-400" },
                  { label: "Engajamento", value: `${er}%`, color: parseFloat(er) >= 10 ? "text-green-600" : parseFloat(er) >= 5 ? "text-yellow-600" : "text-gray-400" },
                  { label: "Posts", value: posts, color: "text-purple-600" },
                ].map(s => (
                  <div key={s.label} className="bg-gray-50 rounded-xl p-2.5 text-center">
                    <div className={`text-sm font-bold ${s.color}`}>{s.value}</div>
                    <div className="text-xs text-gray-400">{s.label}</div>
                  </div>
                ))}
              </div>
              {best?.views && (
                <div className="bg-purple-50 rounded-xl px-3 py-2 mb-3">
                  <p className="text-xs text-purple-400 font-semibold mb-0.5">🏆 Melhor post</p>
                  <div className="flex justify-between text-xs">
                    <span className="text-purple-600 font-medium">{best.date}</span>
                    <span className="text-gray-500">👁️ {fmt(parseInt(best.views))} · ❤️ {fmt(parseInt(best.likes))}</span>
                  </div>
                </div>
              )}
              <button className="w-full text-sm text-purple-600 font-semibold border border-purple-200 rounded-xl py-2 hover:bg-purple-50 transition-colors">
                Ver todos os posts →
              </button>
            </div>
          );
        })}
      </div>
    </>
  );
}

// ── Influencers Tab ───────────────────────────────────────────────────────────
function InfluencersTab({ influencers, onSelectInf }) {
  const [sortBy, setSortBy] = useState("views");

  const rows = influencers.map(inf => {
    const totalV = totalViews(inf.principal.posts) + totalViews(inf.novo.posts);
    const totalL = totalLikes(inf.principal.posts) + totalLikes(inf.novo.posts);
    const posts = inf.principal.posts.length + inf.novo.posts.length;
    const er = totalV ? parseFloat(((totalL / totalV) * 100).toFixed(1)) : 0;
    const principalV = totalViews(inf.principal.posts);
    const novoV = totalViews(inf.novo.posts);
    return { ...inf, totalV, totalL, posts, er, principalV, novoV };
  }).sort((a, b) => {
    if (sortBy === "views") return b.totalV - a.totalV;
    if (sortBy === "likes") return b.totalL - a.totalL;
    if (sortBy === "eng") return b.er - a.er;
    if (sortBy === "posts") return b.posts - a.posts;
    return 0;
  });

  const SortBtn = ({ field, label }) => (
    <button onClick={() => setSortBy(field)}
      className={`text-xs px-2 py-1 rounded-lg font-medium transition-colors ${sortBy === field ? "bg-purple-600 text-white" : "bg-gray-100 text-gray-500 hover:bg-gray-200"}`}>
      {label}
    </button>
  );

  return (
    <div>
      <div className="flex items-center gap-2 mb-4">
        <span className="text-xs text-gray-400 mr-1">Ordenar por:</span>
        <SortBtn field="views" label="👁️ Views" />
        <SortBtn field="likes" label="❤️ Likes" />
        <SortBtn field="eng" label="📈 Engajamento" />
        <SortBtn field="posts" label="🎬 Posts" />
      </div>
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="bg-gray-50 text-left text-xs text-gray-400 border-b border-gray-100">
              <th className="py-3 px-4">#</th>
              <th className="py-3 px-4">Influencer</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4 text-right">Views</th>
              <th className="py-3 px-4 text-right">Likes</th>
              <th className="py-3 px-4 text-right">Eng.</th>
              <th className="py-3 px-4 text-right">Posts</th>
              <th className="py-3 px-4 text-right">Views Principal</th>
              <th className="py-3 px-4 text-right">Views Novo</th>
              <th className="py-3 px-4"></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((inf, i) => (
              <tr key={inf.id} className="border-b border-gray-50 hover:bg-purple-50/20 transition-colors">
                <td className="py-3 px-4 text-gray-300 text-sm">{i + 1}</td>
                <td className="py-3 px-4">
                  <div className="flex items-center gap-2">
                    <Avatar name={inf.name} color={inf.color} size={36} />
                    <div>
                      <div className="font-semibold text-gray-900 text-sm">{inf.name}</div>
                      <div className="text-xs text-gray-400">{inf.principal.handle}</div>
                    </div>
                  </div>
                </td>
                <td className="py-3 px-4"><StatusBadge status={inf.status} /></td>
                <td className="py-3 px-4 text-right font-semibold text-sm text-gray-800">{fmt(inf.totalV)}</td>
                <td className="py-3 px-4 text-right font-semibold text-sm text-red-400">{fmt(inf.totalL)}</td>
                <td className="py-3 px-4 text-right">
                  <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${inf.er >= 10 ? "bg-green-100 text-green-700" : inf.er >= 5 ? "bg-yellow-100 text-yellow-700" : "bg-gray-100 text-gray-500"}`}>
                    {inf.er}%
                  </span>
                </td>
                <td className="py-3 px-4 text-right text-sm text-purple-600 font-semibold">{inf.posts}</td>
                <td className="py-3 px-4 text-right text-sm text-gray-600">{fmt(inf.principalV)}</td>
                <td className="py-3 px-4 text-right text-sm text-gray-600">{fmt(inf.novoV)}</td>
                <td className="py-3 px-4">
                  <button onClick={() => onSelectInf(inf)} className="text-xs text-purple-600 hover:underline">Ver posts →</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ── Posts Tab ─────────────────────────────────────────────────────────────────
function PostsTab({ influencers }) {
  const [sortBy, setSortBy] = useState("views");
  const [filterInf, setFilterInf] = useState("Todos");

  let posts = influencers.flatMap(allPosts);
  if (filterInf !== "Todos") posts = posts.filter(p => p.influencer === filterInf);
  posts = [...posts].sort((a, b) => {
    if (sortBy === "views") return parseInt(b.views) - parseInt(a.views);
    if (sortBy === "likes") return parseInt(b.likes) - parseInt(a.likes);
    if (sortBy === "eng") {
      const erA = parseInt(a.views) ? parseInt(a.likes) / parseInt(a.views) : 0;
      const erB = parseInt(b.views) ? parseInt(b.likes) / parseInt(b.views) : 0;
      return erB - erA;
    }
    return 0;
  });

  const SortBtn = ({ field, label }) => (
    <button onClick={() => setSortBy(field)}
      className={`text-xs px-2 py-1 rounded-lg font-medium transition-colors ${sortBy === field ? "bg-purple-600 text-white" : "bg-gray-100 text-gray-500 hover:bg-gray-200"}`}>
      {label}
    </button>
  );

  return (
    <div>
      <div className="flex items-center gap-3 mb-4 flex-wrap">
        <div className="flex gap-2">
          <SortBtn field="views" label="👁️ Views" />
          <SortBtn field="likes" label="❤️ Likes" />
          <SortBtn field="eng" label="📈 Eng." />
        </div>
        <div className="flex gap-2 ml-4">
          {["Todos", ...influencers.map(i => i.name)].map(name => (
            <button key={name} onClick={() => setFilterInf(name)}
              className={`text-xs px-2 py-1 rounded-lg font-medium transition-colors ${filterInf === name ? "bg-purple-600 text-white" : "bg-gray-100 text-gray-500 hover:bg-gray-200"}`}>
              {name}
            </button>
          ))}
        </div>
        <span className="ml-auto text-sm text-gray-400">{posts.length} posts</span>
      </div>
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50 text-left text-xs text-gray-400 border-b border-gray-100">
              <th className="py-3 px-3">#</th>
              <th className="py-3 px-3">Influencer</th>
              <th className="py-3 px-3">Conta</th>
              <th className="py-3 px-3">Link</th>
              <th className="py-3 px-3 text-center">Data</th>
              <th className="py-3 px-3 text-right">Views</th>
              <th className="py-3 px-3 text-right">Likes</th>
              <th className="py-3 px-3 text-right">Eng.</th>
            </tr>
          </thead>
          <tbody>
            {posts.map((p, i) => <PostRow key={i} post={p} idx={i} showInfluencer={true} />)}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ── Analytics Tab ─────────────────────────────────────────────────────────────
function AnalyticsTab({ influencers }) {
  const rows = influencers.map(inf => {
    const totalV = totalViews(inf.principal.posts) + totalViews(inf.novo.posts);
    const totalL = totalLikes(inf.principal.posts) + totalLikes(inf.novo.posts);
    const er = totalV ? parseFloat(((totalL / totalV) * 100).toFixed(1)) : 0;
    const principalV = totalViews(inf.principal.posts);
    const novoV = totalViews(inf.novo.posts);
    const principalL = totalLikes(inf.principal.posts);
    const novoL = totalLikes(inf.novo.posts);
    return { name: inf.name, color: inf.color, totalV, totalL, er, principalV, novoV, principalL, novoL };
  });

  const maxV = Math.max(...rows.map(r => r.totalV));
  const maxL = Math.max(...rows.map(r => r.totalL));
  const maxEr = Math.max(...rows.map(r => r.er));

  // All posts sorted by date for timeline
  const allPostsList = influencers.flatMap(inf =>
    allPosts(inf).map(p => ({ ...p, viewsNum: parseInt(p.views || 0) }))
  ).sort((a, b) => {
    const [da, ma] = a.date.split("/").map(Number);
    const [db, mb] = b.date.split("/").map(Number);
    return (ma * 100 + da) - (mb * 100 + db);
  });

  // Top 5 posts
  const top5 = [...allPostsList].sort((a, b) => b.viewsNum - a.viewsNum).slice(0, 5);

  return (
    <div className="grid grid-cols-1 gap-6">
      {/* Views por influencer */}
      <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
        <h3 className="font-bold text-gray-800 mb-4">👁️ Views Totais por Influencer</h3>
        {rows.sort((a, b) => b.totalV - a.totalV).map(r => (
          <Bar key={r.name} value={r.totalV} max={maxV} color={r.color} label={r.name} sublabel={fmt(r.totalV)} />
        ))}
      </div>

      {/* Principal vs Novo */}
      <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
        <h3 className="font-bold text-gray-800 mb-4">📊 Conta Principal vs Conta Nova</h3>
        <div className="grid grid-cols-2 gap-6">
          <div>
            <p className="text-xs text-gray-400 font-semibold mb-3 uppercase tracking-wide">Views — Principal</p>
            {rows.sort((a, b) => b.principalV - a.principalV).map(r => (
              <Bar key={r.name} value={r.principalV} max={Math.max(...rows.map(x => x.principalV))} color={r.color} label={r.name} sublabel={fmt(r.principalV)} />
            ))}
          </div>
          <div>
            <p className="text-xs text-gray-400 font-semibold mb-3 uppercase tracking-wide">Views — Novo</p>
            {rows.sort((a, b) => b.novoV - a.novoV).map(r => (
              <Bar key={r.name} value={r.novoV} max={Math.max(...rows.map(x => x.novoV))} color={r.color} label={r.name} sublabel={fmt(r.novoV)} />
            ))}
          </div>
        </div>
      </div>

      {/* Engajamento */}
      <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
        <h3 className="font-bold text-gray-800 mb-4">📈 Taxa de Engajamento (%)</h3>
        {rows.sort((a, b) => b.er - a.er).map(r => (
          <Bar key={r.name} value={r.er} max={maxEr} color={r.color} label={r.name} sublabel={`${r.er}%`} />
        ))}
      </div>

      {/* Top 5 posts */}
      <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
        <h3 className="font-bold text-gray-800 mb-4">🏆 Top 5 Posts por Views</h3>
        <div className="space-y-3">
          {top5.map((p, i) => {
            const v = p.viewsNum;
            const l = parseInt(p.likes || 0);
            const er = v ? ((l / v) * 100).toFixed(1) : "0";
            return (
              <div key={i} className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                <div className="w-7 h-7 rounded-full flex items-center justify-center text-white text-sm font-bold shrink-0" style={{ background: p.color }}>
                  {i + 1}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="font-semibold text-sm text-gray-800">{p.influencer}</span>
                    <span className={`text-xs px-1.5 py-0.5 rounded font-medium ${p.account === "Principal" ? "bg-purple-100 text-purple-700" : "bg-pink-100 text-pink-700"}`}>{p.account}</span>
                    <span className="text-xs text-gray-400">{p.date}</span>
                  </div>
                  {p.link && (
                    <a href={p.link} target="_blank" rel="noreferrer" className="text-xs text-purple-600 hover:underline font-mono">
                      {p.link.replace("https://", "").slice(0, 45)}…
                    </a>
                  )}
                </div>
                <div className="text-right shrink-0">
                  <div className="text-sm font-bold text-gray-800">👁️ {fmt(v)}</div>
                  <div className="text-xs text-gray-400">❤️ {fmt(l)} · {er}%</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ── Import Modal ──────────────────────────────────────────────────────────────
function ImportModal({ onData, onClose }) {
  const [error, setError] = useState("");

  const handleFile = useCallback((file) => {
    if (!file) return;
    setError("");
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const result = parsePerformanceCSV(e.target.result);
        if (!result || result.length === 0) {
          setError("Não consegui ler os dados. Verifique se é a planilha PERFORMANCE no formato correto.");
        } else {
          onData(result);
          onClose();
        }
      } catch (err) {
        setError("Erro: " + err.message);
      }
    };
    reader.readAsText(file, "UTF-8");
  }, [onData, onClose]);

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-2xl" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-gray-900">📂 Importar nova planilha</h2>
          <button onClick={onClose} className="text-gray-300 hover:text-gray-500 text-xl">✕</button>
        </div>
        <p className="text-sm text-gray-500 mb-4">
          Baixe a planilha PERFORMANCE como CSV no Google Sheets:<br />
          <span className="font-medium text-gray-700">Arquivo → Fazer download → CSV (.csv)</span>
        </p>
        <button
          onClick={() => document.getElementById("csv-upload").click()}
          className="w-full bg-gradient-to-r from-purple-600 to-pink-500 text-white font-semibold py-3 rounded-xl hover:opacity-90 transition-opacity"
        >
          Selecionar arquivo CSV
        </button>
        <input id="csv-upload" type="file" accept=".csv" className="hidden" onChange={e => handleFile(e.target.files[0])} />
        {error && <p className="mt-3 text-red-500 text-sm">{error}</p>}
        <p className="text-xs text-gray-300 mt-3 text-center">Os dados ficam apenas no seu navegador</p>
      </div>
    </div>
  );
}

// ── Sidebar ───────────────────────────────────────────────────────────────────
const TABS = [
  { id: "dashboard", icon: "📊", label: "Dashboard" },
  { id: "influencers", icon: "👥", label: "Influencers" },
  { id: "posts", icon: "🎬", label: "Posts" },
  { id: "analytics", icon: "📈", label: "Analytics" },
];

// ── Root App ──────────────────────────────────────────────────────────────────
export default function App() {
  const [data, setData] = useState(defaultInfluencers);
  const [tab, setTab] = useState("dashboard");
  const [selectedInf, setSelectedInf] = useState(null);
  const [showImport, setShowImport] = useState(false);

  const totalV = data.reduce((s, i) => s + totalViews(i.principal.posts) + totalViews(i.novo.posts), 0);
  const totalL = data.reduce((s, i) => s + totalLikes(i.principal.posts) + totalLikes(i.novo.posts), 0);
  const totalPosts = data.reduce((s, i) => s + i.principal.posts.length + i.novo.posts.length, 0);

  const tabTitles = { dashboard: "Dashboard", influencers: "Influencers", posts: "Todos os Posts", analytics: "Analytics" };

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <aside className="w-52 bg-white border-r border-gray-100 flex flex-col p-5 shrink-0">
        <div className="mb-7">
          <div className="flex items-center gap-2 mb-1">
            <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl flex items-center justify-center">
              <span className="text-white text-xs font-bold">S</span>
            </div>
            <span className="font-bold text-gray-900">Sentiments</span>
          </div>
          <p className="text-xs text-gray-400 pl-10">Gestão de Influencers</p>
        </div>
        {TABS.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)}
            className={`flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium mb-1 transition-colors ${tab === t.id ? "bg-purple-50 text-purple-700" : "text-gray-400 hover:bg-gray-50"}`}>
            <span>{t.icon}</span>{t.label}
          </button>
        ))}
        <div className="mt-auto pt-4 border-t border-gray-100">
          <button onClick={() => setShowImport(true)}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs text-gray-400 hover:bg-purple-50 hover:text-purple-600 transition-colors font-medium">
            <span>📂</span> Importar planilha
          </button>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 overflow-y-auto p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{tabTitles[tab]}</h1>
            <p className="text-gray-400 text-sm">Campanha Sentiments · Mar/2026</p>
          </div>
          <button onClick={() => setShowImport(true)}
            className="bg-gradient-to-r from-purple-600 to-pink-500 hover:opacity-90 text-white text-sm font-semibold px-4 py-2 rounded-xl transition-opacity flex items-center gap-2 shadow-sm">
            📂 Importar planilha
          </button>
        </div>

        {/* KPIs */}
        <div className="grid grid-cols-4 gap-4 mb-6">
          <StatCard icon="👥" label="Influencers" value={data.length} color="text-purple-600" />
          <StatCard icon="🎬" label="Posts totais" value={totalPosts} color="text-blue-600" />
          <StatCard icon="👁️" label="Views totais" value={fmt(totalV)} color="text-indigo-600" />
          <StatCard icon="❤️" label="Likes totais" value={fmt(totalL)} color="text-pink-600" />
        </div>

        {tab === "dashboard" && <DashboardTab influencers={data} onSelectInf={setSelectedInf} />}
        {tab === "influencers" && <InfluencersTab influencers={data} onSelectInf={setSelectedInf} />}
        {tab === "posts" && <PostsTab influencers={data} />}
        {tab === "analytics" && <AnalyticsTab influencers={data} />}
      </main>

      {selectedInf && <Modal inf={selectedInf} onClose={() => setSelectedInf(null)} />}
      {showImport && <ImportModal onData={setData} onClose={() => setShowImport(false)} />}
    </div>
  );
}
