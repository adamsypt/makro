import { useEffect, useRef, useState } from 'react'
import { RM, RITEMS } from '../data/rychlo.js'
import { LS, shuffle } from '../lib/util.js'

// Rychlovka: slovo ze zadání → křivka a směr. Jedno kliknutí. Správně = hned další, špatně = vrátí se za 3.
const KEY = 'm2v_rych'
const KNOWN = 2
const FILTERS = [['kaja', 'Kájiny grafy'], ['all', 'Všechny grafy'], ...RM.map((M) => [M.m, M.t])]
const inF = (f, it) => (f === 'all' ? true : f === 'kaja' ? RM.find((M) => M.m === it.m).kaja : it.m === f)
export const rychStats = () => { const b = LS.get(KEY, {}); return { known: RITEMS.filter((it) => (b[it.id] || 0) >= KNOWN).length, total: RITEMS.length } }
// neznámé napřed, pak ostatní; obojí zamíchané
const deck = (f, b) => { const L = RITEMS.filter((it) => inF(f, it)); return [...shuffle(L.filter((it) => (b[it.id] || 0) < KNOWN)), ...shuffle(L.filter((it) => (b[it.id] || 0) >= KNOWN))].map((it) => it.id) }

export function Rychlo({ onBack }) {
  const [b, setB] = useState(() => LS.get(KEY, {}))
  const [f, setF] = useState(() => LS.get('m2v_rychF', 'kaja'))
  const [q, setQ] = useState(() => deck(LS.get('m2v_rychF', 'kaja'), LS.get(KEY, {})))
  const [pick, setPick] = useState(null)
  const [sess, setSess] = useState({ n: 0, ok: 0, streak: 0, best: 0 })
  const timer = useRef(null)
  const it = RITEMS.find((x) => x.id === q[0]), M = RM.find((x) => x.m === it.m)

  const choose = (fl) => { clearTimeout(timer.current); LS.set('m2v_rychF', fl); setF(fl); setQ(deck(fl, b)); setPick(null) }
  function next(wasOk) {
    clearTimeout(timer.current)
    setQ((qq) => {
      const r = qq.slice(1)
      if (!wasOk) r.splice(Math.min(3, r.length), 0, qq[0])
      return r.length ? r : deck(f, LS.get(KEY, {}))
    })
    setPick(null)
  }
  function answer(j) {
    if (pick != null || j >= M.o.length) return
    const ok = j === it.a
    const nb = { ...b, [it.id]: ok ? Math.min((b[it.id] || 0) + 1, 5) : 0 }
    setB(nb); LS.set(KEY, nb); setPick(j)
    setSess((s) => { const st = ok ? s.streak + 1 : 0; return { n: s.n + 1, ok: s.ok + (ok ? 1 : 0), streak: st, best: Math.max(s.best, st) } })
    if (ok) timer.current = setTimeout(() => next(true), 900)
  }
  useEffect(() => () => clearTimeout(timer.current), [])
  useEffect(() => {
    const h = (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') return
      const j = '123456'.indexOf(e.key)
      if (pick == null && j >= 0) { e.preventDefault(); answer(j) } else if (pick != null && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); next(pick === it.a) }
    }
    window.addEventListener('keydown', h); return () => window.removeEventListener('keydown', h)
  })

  const L = RITEMS.filter((x) => inF(f, x)), known = L.filter((x) => (b[x.id] || 0) >= KNOWN).length
  const ok = pick != null && pick === it.a
  const shown = RM.filter((Mx) => f === 'all' || (f === 'kaja' ? Mx.kaja : Mx.m === f))
  return (
    <section>
      <div className="card drill rych">
        <div className="dtop">
          <button className="btn ghost sm" onClick={onBack}>← Zpět</button>
          <h2>⚡ Rychlovka: slovo → křivka → kam</h2>
          <span className="muted">dnes {sess.ok}/{sess.n} · série {sess.streak} (rekord {sess.best})</span>
        </div>
        <div className="zbar big" aria-label={`umíš ${known} z ${L.length}`}><i style={{ width: (known / L.length) * 100 + '%' }} /></div>
        <p className="muted small">Umíš <b>{known}</b> z {L.length} situací (dvakrát po sobě správně). Klikni nebo zmáčkni 1–{M.o.length}. Správně = hned další, špatně = vrátí se za 3 otázky.</p>
        <div className="sets" role="group" aria-label="Které grafy">
          <select className="rsel" value={f} onChange={(e) => choose(e.target.value)} aria-label="Které grafy">
            {FILTERS.map(([k, t]) => <option key={k} value={k}>{t}</option>)}
          </select>
        </div>

        <div className={'dq rq' + (pick == null ? '' : ok ? ' good' : ' bad')} key={it.id + ':' + sess.n}>
          <div className="tags"><span className="tag">{M.t}</span></div>
          <p className="q big">{it.q}</p>
          <div className="ropts">
            {M.o.map((o, j) => (
              <button key={j} className={'opt' + (pick != null && j === it.a ? ' ok' : '') + (pick === j && !ok ? ' no' : '')} disabled={pick != null} onClick={() => answer(j)}>
                <span className="let">{j + 1}</span>{o}
              </button>
            ))}
          </div>
          {pick != null && (
            <div className={'exp ' + (ok ? 'good' : 'bad')}>
              <b>{ok ? '✓ ' : '✗ Správně: ' + M.o[it.a] + '. '}Co se stane: {it.e}</b>
              {!ok && <ul className="rrules">{M.r.map((r, i) => <li key={i}>{r}</li>)}</ul>}
              <div className="row"><button className="btn" autoFocus onClick={() => next(ok)}>{ok ? 'Další ▶' : 'Jasně, další ▶'}</button></div>
            </div>
          )}
        </div>

        <details className="rtahak">
          <summary>📋 Tahák: pravidla pro {f === 'all' ? 'všechny grafy' : f === 'kaja' ? 'Kájiny grafy' : M.t}</summary>
          {shown.map((Mx) => (
            <div key={Mx.m} className="rblock"><b>{Mx.t}</b><ul>{Mx.r.map((r, i) => <li key={i}>{r}</li>)}</ul></div>
          ))}
          <p className="muted small">Postup vždy stejný: najdi trh podle slova (zboží: G, daně, transfery, I, C, NX, clo / peníze: M, centrální banka, dluhopisy, P) → na tom trhu je křivka → expanze = doprava nebo nahoru.</p>
        </details>
        <div className="row">
          <button className="btn ghost sm" onClick={() => { if (window.confirm('Smazat postup v rychlovce?')) { setB({}); LS.set(KEY, {}); setQ(deck(f, {})); setPick(null) } }}>Začít od nuly</button>
        </div>
      </div>
    </section>
  )
}
