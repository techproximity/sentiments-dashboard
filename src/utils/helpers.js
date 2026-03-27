export function fmt(n) {
  if (!n && n !== 0) return "0";
  const num = typeof n === "string" ? parseInt(n) : n;
  if (num >= 1_000_000) return (num / 1_000_000).toFixed(1) + "M";
  if (num >= 1_000) return (num / 1_000).toFixed(1) + "k";
  return String(num);
}

export function totalViews(posts) {
  return posts.reduce((s, p) => s + parseInt(p.views || 0), 0);
}

export function totalLikes(posts) {
  return posts.reduce((s, p) => s + parseInt(p.likes || 0), 0);
}

export function engRate(likes, views) {
  if (!views) return "0.0%";
  return ((likes / views) * 100).toFixed(1) + "%";
}

export function allPosts(inf) {
  return [
    ...inf.principal.posts.map(p => ({ ...p, account: "Principal", handle: inf.principal.handle, influencer: inf.name, color: inf.color })),
    ...inf.novo.posts.map(p => ({ ...p, account: "Novo", handle: inf.novo.handle, influencer: inf.name, color: inf.color })),
  ];
}
