import { getStore } from "@netlify/blobs";
export const config = { path: "/api/room" };
const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { "content-type": "application/json", "cache-control": "no-store" } });
const rnd = (n) => Array.from(crypto.getRandomValues(new Uint8Array(n)), (b) => "abcdefghjkmnpqrstuvwxyz23456789"[b % 31]).join("");
const okPid = (p) => /^[a-z0-9]{8}$/.test(p || "");
export default async (req) => {
  const store = getStore("rooms");
  const url = new URL(req.url);
  let b = {};
  if (req.method === "POST") { try { b = await req.json(); } catch { return json({ e: "bad" }, 400); } }
  if (b.a === "create") {
    for (let t = 0; t < 20; t++) {
      const c = String(1000 + Math.floor(Math.random() * 9000));
      if (!(await store.get(c + "/state"))) {
        const st = { idx: 0, phase: "vote", tk: rnd(16) };
        await store.setJSON(c + "/state", st);
        return json({ code: c, token: st.tk });
      }
    }
    return json({ e: "full" }, 503);
  }
  const code = String(b.code || url.searchParams.get("code") || "").replace(/\D/g, "").slice(0, 4);
  if (code.length !== 4) return json({ e: "code" }, 400);
  const st = await store.get(code + "/state", { type: "json" });
  if (!st) return json({ e: "none" }, 404);
  const isT = (b.tk || url.searchParams.get("tk")) === st.tk;

  if (req.method === "GET") {
    const out = { idx: st.idx, phase: st.phase };
    if (isT || st.phase === "result") {
      const { blobs } = await store.list({ prefix: `${code}/v/${st.idx}/` });
      const counts = {}, voters = {};
      for (const { key } of blobs) {
        const [, c, a] = key.split("/").pop().split("~");
        counts[c] = (counts[c] || 0) + 1;
        (voters[c] = voters[c] || []).push(Number(a));
      }
      out.counts = counts; out.total = blobs.length;
      if (isT) { out.voters = voters; out.n = (await store.list({ prefix: `${code}/p/` })).blobs.length; }
    }
    return json(out);
  }
  if (b.a === "join") {
    if (!okPid(b.pid)) return json({ e: "pid" }, 400);
    await store.set(`${code}/p/${b.pid}`, String(Number(b.av) || 0));
    return json({ ok: true });
  }
  if (b.a === "vote") {
    const ch = Number(b.choice), av = Number(b.av) || 0;
    if (!okPid(b.pid) || !(ch >= 0 && ch <= 9) || st.phase !== "vote") return json({ e: "vote" }, 400);
    const { blobs } = await store.list({ prefix: `${code}/v/${st.idx}/${b.pid}~` });
    for (const { key } of blobs) await store.delete(key);
    await store.set(`${code}/v/${st.idx}/${b.pid}~${ch}~${av}`, "1");
    return json({ ok: true });
  }
  if (!isT) return json({ e: "auth" }, 403);
  if (b.a === "phase") { st.phase = "result"; await store.setJSON(code + "/state", st); return json({ ok: true }); }
  if (b.a === "next") { st.idx += 1; st.phase = "vote"; await store.setJSON(code + "/state", st); return json({ ok: true }); }
  return json({ e: "act" }, 400);
};
