export async function fetchJSON(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Request failed: ${res.status}`);
  return res.json();
}

export function timeAgo(isoDate) {
  if (!isoDate) return 'Just now';
  const diffSec = Math.max(0, Math.floor((Date.now() - new Date(isoDate).getTime()) / 1000));
  if (diffSec < 60) return 'Just now';
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
  const days = Math.floor(diffSec / 86400);
  if (days < 30) return `${days}d ago`;
  return new Date(isoDate).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function getMatchCountdown(isoDate) {
  const diffMs = new Date(isoDate).getTime() - Date.now();
  if (diffMs <= 0) return 'LIVE / COMPLETED';
  const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diffMs / (1000 * 60 * 60)) % 24);
  if (days > 1) return `In ${days}d ${hours}h`;
  if (days === 1) return `Tomorrow • ${hours}h`;
  return `In ${hours}h`;
}

export function getSavedSet(key) {
  try {
    const raw = localStorage.getItem(key);
    return new Set(raw ? JSON.parse(raw) : []);
  } catch {
    return new Set();
  }
}

export function toggleSavedSet(key, id) {
  const set = getSavedSet(key);
  if (set.has(id)) {
    set.delete(id);
  } else {
    set.add(id);
  }
  try {
    localStorage.setItem(key, JSON.stringify([...set]));
  } catch {
    // ignore storage errors
  }
  return set;
}
