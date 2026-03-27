/**
 * Parser para a planilha PERFORMANCE do Sentiments.
 * Suporta o formato com seções dispostas horizontalmente,
 * cada uma com colunas: LINK DO POST | DATA | VIEWS | LIKES
 */

// Regex para detectar nomes de seção, ex: "EDUARDA (PRINCIPAL) 10 POSTS"
const SECTION_RE = /^(.+?)\s*\((PRINCIPAL|NOVO)\)/i;

function parseCSVLine(line) {
  const result = [];
  let cur = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      inQuotes = !inQuotes;
    } else if (ch === "," && !inQuotes) {
      result.push(cur.trim());
      cur = "";
    } else {
      cur += ch;
    }
  }
  result.push(cur.trim());
  return result;
}

function parseViews(v) {
  if (!v && v !== 0) return 0;
  const s = String(v).replace(",", ".").trim().toLowerCase();
  if (s.endsWith("k")) return Math.round(parseFloat(s) * 1000);
  if (s.endsWith("m")) return Math.round(parseFloat(s) * 1000000);
  const n = parseInt(s.replace(/[^\d]/g, ""));
  return isNaN(n) ? 0 : n;
}

export function parsePerformanceCSV(text) {
  const lines = text.split(/\r?\n/);
  const grid = lines.map(parseCSVLine);

  // 1. Encontrar todas as seções: { name, type, rowIdx, colIdx }
  const sections = [];
  grid.forEach((row, ri) => {
    row.forEach((cell, ci) => {
      const match = cell.match(SECTION_RE);
      if (match) {
        sections.push({
          name: match[1].trim().toUpperCase(),
          type: match[2].toUpperCase(), // PRINCIPAL | NOVO
          rowIdx: ri,
          colIdx: ci,
        });
      }
    });
  });

  if (sections.length === 0) return null;

  // 2. Para cada seção, extrair os posts a partir da linha seguinte
  const byInfluencer = {};

  sections.forEach((sec) => {
    // A linha do cabeçalho de colunas fica logo após a linha da seção
    // Procura a linha com "LINK DO POST" nas proximidades
    let headerRow = sec.rowIdx + 1;
    while (
      headerRow < grid.length &&
      !grid[headerRow][sec.colIdx]?.toLowerCase().includes("link")
    ) {
      headerRow++;
      if (headerRow > sec.rowIdx + 3) break; // evita loop
    }

    const posts = [];
    for (let r = headerRow + 1; r < grid.length; r++) {
      const row = grid[r];
      const link = row[sec.colIdx] || "";
      const date = row[sec.colIdx + 1] || "";
      const views = row[sec.colIdx + 2] || "";
      const likes = row[sec.colIdx + 3] || "";

      // Para quando acha outra seção ou fim de dados dessa seção
      if (!link && !date && !views) break;
      // Ignora linhas que parecem outro cabeçalho de seção
      if (link.match && link.match(SECTION_RE)) break;
      if (link.toLowerCase().includes("link do post")) continue;

      if (link || views) {
        posts.push({
          link: link.startsWith("http") ? link : "",
          date,
          views,
          likes,
          viewsNum: parseViews(views),
          likesNum: parseViews(likes),
        });
      }
    }

    if (!byInfluencer[sec.name]) {
      byInfluencer[sec.name] = { name: sec.name, principal: null, novo: null };
    }

    const handle = inferHandle(sec.name, sec.type, posts);
    const accountData = { handle, posts };

    if (sec.type === "PRINCIPAL") {
      byInfluencer[sec.name].principal = accountData;
    } else {
      byInfluencer[sec.name].novo = accountData;
    }
  });

  // 3. Montar array final de influencers
  const avatars = [
    "https://i.pravatar.cc/150?img=47",
    "https://i.pravatar.cc/150?img=32",
    "https://i.pravatar.cc/150?img=25",
    "https://i.pravatar.cc/150?img=12",
    "https://i.pravatar.cc/150?img=67",
    "https://i.pravatar.cc/150?img=51",
  ];

  return Object.values(byInfluencer)
    .filter((inf) => inf.principal || inf.novo)
    .map((inf, i) => ({
      ...inf,
      id: i + 1,
      avatar: avatars[i % avatars.length],
      status: guessStatus(inf),
      // garante que ambas as contas existam
      principal: inf.principal || { handle: "—", posts: [] },
      novo: inf.novo || { handle: "—", posts: [] },
    }));
}

function inferHandle(name, type, posts) {
  // Tenta extrair handle dos links dos posts
  for (const p of posts) {
    if (!p.link) continue;
    const m = p.link.match(/tiktok\.com\/@([^/]+)/);
    if (m) return "@" + m[1];
  }
  const slug = name.toLowerCase().replace(/\s+/g, "");
  return type === "NOVO" ? `@${slug}.sentiments` : `@${slug}`;
}

function guessStatus(inf) {
  const allPosts = [
    ...(inf.principal?.posts || []),
    ...(inf.novo?.posts || []),
  ];
  if (allPosts.length === 0) return "Sem posts";
  const totalViews = allPosts.reduce((s, p) => s + p.viewsNum, 0);
  if (totalViews > 50000) return "Ativo ✅";
  return "Em andamento";
}
