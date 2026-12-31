// Guarda cada día en este dispositivo (localStorage), con una clave por documento.
{
  const P = 'inn:', subs = new Set();
  const read = p => { try { return JSON.parse(localStorage.getItem(P + p)) } catch (e) { return null } };
  const fire = () => subs.forEach(f => f());
  const listen = f => { subs.add(f); queueMicrotask(f); return () => subs.delete(f) };
  const metadata = { fromCache: false };
  const db = {
    doc: p => ({
      set: async v => { localStorage.setItem(P + p, JSON.stringify(v)); fire() },
      onSnapshot: next => listen(() => { const v = read(p); next({ exists: !!v, data: () => v, metadata }) })
    }),
    collection: c => ({
      limit: () => ({
        onSnapshot: next => listen(() => {
          const pre = P + c + '/', docs = [];
          for (let i = 0; i < localStorage.length; i++) {
            const k = localStorage.key(i);
            if (k.startsWith(pre)) { const v = read(k.slice(P.length)); docs.push({ id: k.slice(pre.length), data: () => v }) }
          }
          next({ docs, metadata });
        })
      })
    })
  };
  addEventListener('storage', fire);
  let ok = true;
  try { localStorage.setItem(P + '_', '1'); localStorage.removeItem(P + '_') } catch (e) { ok = false }
  if (ok && navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
  window.almacen = { use: async n => n === 'db' && ok ? db : null };
}
