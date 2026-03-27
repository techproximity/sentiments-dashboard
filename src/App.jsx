import { useState, useCallback } from "react";
import { parsePerformanceCSV } from "./utils/csvParser";

// ── Helpers ───────────────────────────────────────────────────────────────────
function fmt(n) {
  if (!n) return "0";
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1) + "M";
  if (n >= 1_000) return (n / 1_000).toFixed(1) + "k";
  return String(n);
}
function totalViews(posts) {
  return posts.reduce((s, p) => s + (p.viewsNum || 0), 0);
}
function totalLikes(posts) {
  return posts.reduce((s, p) => s + (p.likesNum || 0), 0);
}
function engRate(likes, views) {
  if (!views) return "0%";
  return ((likes / views) * 100).toFixed(1) + "%";
}

const STATUS_COLORS = {
  "Ativo ✅": "bg-green-100 text-green-700",
  "Em andamento": "bg-yellow-100 text-yellow-700",
  "Sem posts": "bg-gray-100 text-gray-400",
};

// ── Upload Screen ─────────────────────────────────────────────────────────────
function UploadScreen({ onData }) {
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState("");

  const handleFile = (file) => {
    if (!file) return;
    setError("");
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const result = parsePerformanceCSV(e.target.result);
        if (!result || result.length === 0) {
          setError(
            "Não consegui ler os dados. Verifique se é a planilha PERFORMANCE no formato correto."
          );
        } else {
          onData(result);
        }
      } catch (err) {
        setError("Erro ao processar o arquivo: " + err.message);
      }
    };
    reader.readAsText(file, "UTF-8");
  };

  const onDrop = useCallback(
    (e) => {
      e.preventDefault();
      setDragging(false);
      handleFile(e.dataTransfer.files[0]);
    },
    []
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50 flex items-center justify-center p-6">
      <div className="max-w-lg w-full text-center">
        {/* Logo */}
        <div className="flex items-center justify-center gap-3 mb-8">
          <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center shadow-lg">
            <span className="text-white text-xl font-bold">S</span>
          </div>
          <div className="text-left">
            <h1 className="text-2xl font-bold text-gray-900">Sentiments</h1>
            <p className="text-sm text-gray-400">Gestão de Influencers</p>
          </div>
        </div>

        {/* Drop zone */}
        <div
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          className={`border-2 border-dashed rounded-2xl p-12 transition-all cursor-pointer ${
            dragging
              ? "border-purple-400 bg-purple-50"
              : "border-gray-200 bg-white hover:border-purple-300 hover:bg-purple-50/40"
          }`}
          onClick={() => document.getElementById("csv-input").click()}
        >
          <div className="text-5xl mb-4">📊</div>
          <h2 className="text-lg font-bold text-gray-800 mb-2">
            Importe a planilha PERFORMANCE
          </h2>
          <p className="text-sm text-gray-400 mb-6">
            Arraste o arquivo aqui ou clique para selecionar
          </p>
          <div className="inline-flex items-center gap-2 bg-purple-600 hover:bg-purple-700 text-white font-semibold text-sm px-5 py-2.5 rounded-xl transition-colors shadow-sm">
            📂 Selecionar arquivo CSV
          </div>
          <p className="text-xs text-gray-300 mt-4">
            Arquivo → Fazer download → CSV (.csv) no Google Sheets
          </p>
        </div>
        <input
          id="csv-input"
          type="file"
          accept=".csv,.tsv,text/csv"
          className="hidden"
          onChange={(e) => handleFile(e.target.files[0])}
        />

        {error && (
          <div className="mt-4 bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-xl">
            ⚠️ {error}
          </div>
        )}

        <p className="text-xs text-gray-300 mt-6">
          Os dados ficam apenas no seu navegador — nada é enviado para servidores.
        </p>
      </div>
    </div>
  );
}

// ── Post Row ──────────────────────────────────────────────────────────────────
function PostRow({ post, idx }) {
  const er = post.viewsNum
    ? ((post.likesNum / post.viewsNum) * 100).toFixed(1)
    : "0";
  return (
    <tr className="border-b border-gray-50 hover:bg-purple-50/30 transition-colors">
      <td className="py-2 px-3 text-gray-300 text-xs">{idx + 1}</td>
      <td className="py-2 px-3">
        {post.link ? (
          <a
            href={post.link}
            target="_blank"
            rel="noreferrer"
            className="text-purple-600 hover:underline text-xs font-mono"
          >
            {post.link.replace("https://", "").slice(0, 42)}…
          </a>
        ) : (
          <span className="text-gray-300 text-xs">—</span>
        )}
      </td>
      <td className="py-2 px-3 text-xs text-gray-400 text-center">{post.date}</td>
      <td className="py-2 px-3 text-xs font-semibold text-gray-800 text-right">
        {fmt(post.viewsNum)}
      </td>
      <td className="py-2 px-3 text-xs font-semibold text-red-400 text-right">
        {fmt(post.likesNum)}
      </td>
      <td className="py-2 px-3 text-right">
        <span
          className={`text-xs font-bold px-2 py-0.5 rounded-full ${
            parseFloat(er) >= 10
              ? "bg-green-100 text-green-700"
              : parseFloat(er) >= 5
              ? "bg-yellow-100 text-yellow-700"
              : "bg-gray-100 text-gray-500"
          }`}
        >
          {er}%
        </span>
      </td>
    </tr>
  );
}

// ── Account Section ───────────────────────────────────────────────────────────
function AccountSection({ label, account, colorClass }) {
  const v = totalViews(account.posts);
  const l = totalLikes(account.posts);
  return (
    <div className="mb-5">
      <div className={`flex flex-wrap items-center justify-between px-4 py-2.5 rounded-xl mb-2 gap-2 ${colorClass}`}>
        <div>
          <span className="font-bold text-sm">{label}</span>
          <span className="ml-2 text-xs opacity-60">{account.handle}</span>
        </div>
        <div className="flex gap-4 text-xs font-semibold opacity-80">
          <span>👁️ {fmt(v)}</span>
          <span>❤️ {fmt(l)}</span>
          <span>📈 {engRate(l, v)}</span>
        </div>
      </div>
      {account.posts.length === 0 ? (
        <p className="text-center text-sm text-gray-300 py-4">Sem posts registrados</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-gray-300 border-b border-gray-100">
                <th className="py-1 px-3">#</th>
                <th className="py-1 px-3">Link</th>
                <th className="py-1 px-3 text-center">Data</th>
                <th className="py-1 px-3 text-right">Views</th>
                <th className="py-1 px-3 text-right">Likes</th>
                <th className="py-1 px-3 text-right">Eng.</th>
              </tr>
            </thead>
            <tbody>
              {account.posts.map((p, i) => (
                <PostRow key={i} post={p} idx={i} />
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// ── Modal ─────────────────────────────────────────────────────────────────────
function Modal({ inf, onClose }) {
  const totalV = totalViews(inf.principal.posts) + totalViews(inf.novo.posts);
  const totalL = totalLikes(inf.principal.posts) + totalLikes(inf.novo.posts);
  const totalPosts = inf.principal.posts.length + inf.novo.posts.length;

  return (
    <div
      className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl w-full max-w-3xl max-h-[92vh] overflow-y-auto shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Sticky header */}
        <div className="sticky top-0 bg-white border-b border-gray-100 px-6 py-4 rounded-t-2xl z-10">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <img
                src={inf.avatar}
                alt={inf.name}
                className="w-12 h-12 rounded-full object-cover ring-2 ring-purple-200"
              />
              <div>
                <h2 className="text-lg font-bold text-gray-900 capitalize">
                  {inf.name.charAt(0) + inf.name.slice(1).toLowerCase()}
                </h2>
                <span
                  className={`text-xs font-semibold px-2 py-0.5 rounded-full ${STATUS_COLORS[inf.status] || "bg-gray-100 text-gray-500"}`}
                >
                  {inf.status}
                </span>
              </div>
            </div>
            <button
              onClick={onClose}
              className="text-gray-200 hover:text-gray-500 text-2xl leading-none transition-colors"
            >
              ✕
            </button>
          </div>
          <div className="grid grid-cols-4 gap-3">
            {[
              { icon: "🎬", label: "Posts", value: totalPosts },
              { icon: "👁️", label: "Views totais", value: fmt(totalV) },
              { icon: "❤️", label: "Likes totais", value: fmt(totalL) },
              { icon: "📈", label: "Engajamento", value: engRate(totalL, totalV) },
            ].map((k) => (
              <div key={k.label} className="bg-gray-50 rounded-xl p-3 text-center">
                <div className="text-base">{k.icon}</div>
                <div className="text-base font-bold text-gray-900">{k.value}</div>
                <div className="text-xs text-gray-400">{k.label}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="p-6">
          <AccountSection
            label="Conta Principal"
            account={inf.principal}
            colorClass="bg-purple-50 text-purple-800"
          />
          <AccountSection
            label="Conta Nova · Sentiments"
            account={inf.novo}
            colorClass="bg-pink-50 text-pink-800"
          />
        </div>
      </div>
    </div>
  );
}

// ── Influencer Card ───────────────────────────────────────────────────────────
function InfluencerCard({ inf, onClick }) {
  const totalV = totalViews(inf.principal.posts) + totalViews(inf.novo.posts);
  const totalL = totalLikes(inf.principal.posts) + totalLikes(inf.novo.posts);
  const totalPosts = inf.principal.posts.length + inf.novo.posts.length;
  const er = totalV ? ((totalL / totalV) * 100).toFixed(1) : 0;

  const allPosts = [...inf.principal.posts, ...inf.novo.posts];
  const best =
    allPosts.length > 0
      ? allPosts.reduce((b, p) => (p.viewsNum > b.viewsNum ? p : b), allPosts[0])
      : null;

  const displayName =
    inf.name.charAt(0).toUpperCase() + inf.name.slice(1).toLowerCase();

  return (
    <div
      onClick={onClick}
      className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 hover:shadow-lg hover:-translate-y-0.5 transition-all cursor-pointer"
    >
      <div className="flex items-center gap-3 mb-4">
        <img
          src={inf.avatar}
          alt={inf.name}
          className="w-12 h-12 rounded-full object-cover ring-2 ring-purple-100"
        />
        <div className="flex-1 min-w-0">
          <h3 className="font-bold text-gray-900">{displayName}</h3>
          <p className="text-xs text-gray-400 truncate">
            {inf.principal.handle} · {inf.novo.handle}
          </p>
        </div>
        <span
          className={`text-xs font-semibold px-2 py-0.5 rounded-full ${STATUS_COLORS[inf.status] || "bg-gray-100 text-gray-500"}`}
        >
          {inf.status}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-2 mb-3">
        {[
          { label: "Views totais", value: fmt(totalV), color: "text-gray-800" },
          { label: "Likes totais", value: fmt(totalL), color: "text-red-400" },
          {
            label: "Engajamento",
            value: `${er}%`,
            color:
              parseFloat(er) >= 10
                ? "text-green-600"
                : parseFloat(er) >= 5
                ? "text-yellow-600"
                : "text-gray-400",
          },
          { label: "Posts", value: totalPosts, color: "text-purple-600" },
        ].map((s) => (
          <div key={s.label} className="bg-gray-50 rounded-xl p-2.5 text-center">
            <div className={`text-sm font-bold ${s.color}`}>{s.value}</div>
            <div className="text-xs text-gray-400">{s.label}</div>
          </div>
        ))}
      </div>

      {best && (
        <div className="bg-purple-50 rounded-xl px-3 py-2 mb-3">
          <p className="text-xs text-purple-400 font-semibold mb-0.5">🏆 Melhor post</p>
          <div className="flex justify-between text-xs">
            <span className="text-purple-600 font-medium">{best.date}</span>
            <span className="text-gray-500">
              👁️ {fmt(best.viewsNum)} · ❤️ {fmt(best.likesNum)}
            </span>
          </div>
        </div>
      )}

      <button className="w-full text-sm text-purple-600 font-semibold border border-purple-200 rounded-xl py-2 hover:bg-purple-50 transition-colors">
        Ver todos os posts →
      </button>
    </div>
  );
}

// ── Dashboard ─────────────────────────────────────────────────────────────────
function Dashboard({ influencers, onReset }) {
  const [selected, setSelected] = useState(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("Todos");

  const filtered = influencers.filter((inf) => {
    const q = search.toLowerCase();
    const matchSearch =
      inf.name.toLowerCase().includes(q) ||
      inf.principal.handle.includes(q) ||
      inf.novo.handle.includes(q);
    const matchFilter = filter === "Todos" || inf.status === filter;
    return matchSearch && matchFilter;
  });

  const totalV = influencers.reduce(
    (s, i) => s + totalViews(i.principal.posts) + totalViews(i.novo.posts),
    0
  );
  const totalL = influencers.reduce(
    (s, i) => s + totalLikes(i.principal.posts) + totalLikes(i.novo.posts),
    0
  );
  const totalPosts = influencers.reduce(
    (s, i) => s + i.principal.posts.length + i.novo.posts.length,
    0
  );

  const statuses = [...new Set(influencers.map((i) => i.status))];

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

        {[
          { icon: "📊", label: "Dashboard", active: true },
          { icon: "👥", label: "Influencers", active: false },
          { icon: "🎬", label: "Posts", active: false },
          { icon: "📈", label: "Analytics", active: false },
        ].map((item) => (
          <button
            key={item.label}
            className={`flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium mb-1 transition-colors ${
              item.active
                ? "bg-purple-50 text-purple-700"
                : "text-gray-400 hover:bg-gray-50"
            }`}
          >
            <span>{item.icon}</span>
            {item.label}
          </button>
        ))}

        <div className="mt-auto pt-4 border-t border-gray-100">
          <button
            onClick={onReset}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs text-gray-400 hover:bg-red-50 hover:text-red-400 transition-colors"
          >
            <span>🔄</span> Trocar planilha
          </button>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 overflow-y-auto p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Performance Influencers</h1>
            <p className="text-gray-400 text-sm">Campanha Sentiments · Dados da planilha importada</p>
          </div>
          <button
            onClick={onReset}
            className="bg-gradient-to-r from-purple-600 to-pink-500 hover:opacity-90 text-white text-sm font-semibold px-4 py-2 rounded-xl transition-opacity flex items-center gap-2 shadow-sm"
          >
            📂 Importar nova planilha
          </button>
        </div>

        {/* KPIs */}
        <div className="grid grid-cols-4 gap-4 mb-6">
          {[
            { icon: "👥", label: "Influencers", value: influencers.length, color: "text-purple-600" },
            { icon: "🎬", label: "Posts totais", value: totalPosts, color: "text-blue-600" },
            { icon: "👁️", label: "Views totais", value: fmt(totalV), color: "text-indigo-600" },
            { icon: "❤️", label: "Likes totais", value: fmt(totalL), color: "text-pink-600" },
          ].map((k) => (
            <div
              key={k.label}
              className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm"
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs text-gray-400">{k.label}</span>
                <span className="text-lg">{k.icon}</span>
              </div>
              <div className={`text-2xl font-bold ${k.color}`}>{k.value}</div>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div className="flex items-center gap-3 mb-5 flex-wrap">
          <input
            type="text"
            placeholder="🔍  Buscar influencer..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="bg-white border border-gray-200 rounded-xl px-4 py-2 text-sm w-56 focus:outline-none focus:ring-2 focus:ring-purple-300"
          />
          {["Todos", ...statuses].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`text-sm font-medium px-3 py-1.5 rounded-xl transition-colors ${
                filter === f
                  ? "bg-purple-600 text-white"
                  : "bg-white border border-gray-200 text-gray-500 hover:bg-gray-50"
              }`}
            >
              {f}
            </button>
          ))}
          <span className="ml-auto text-sm text-gray-400">
            {filtered.length} influencers
          </span>
        </div>

        {/* Grid */}
        <div
          className="grid gap-4"
          style={{ gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))" }}
        >
          {filtered.map((inf) => (
            <InfluencerCard key={inf.id} inf={inf} onClick={() => setSelected(inf)} />
          ))}
        </div>
      </main>

      {selected && <Modal inf={selected} onClose={() => setSelected(null)} />}
    </div>
  );
}

// ── Root ──────────────────────────────────────────────────────────────────────
export default function App() {
  const [data, setData] = useState(null);
  return data ? (
    <Dashboard influencers={data} onReset={() => setData(null)} />
  ) : (
    <UploadScreen onData={setData} />
  );
}
