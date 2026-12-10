import { useEffect, useState } from 'react'
import { AUTO } from '../data/zapocet.js'
import { EPS } from '../data/episodes.js'
import { LS, shuffle } from '../lib/util.js'

// Autoškola: otázky 1–4 pořád dokola. Krabičky jako u kartiček:
// správně = o krabičku výš, špatně = zpátky na nulu. Od krabičky 2 (dvakrát po sobě správně) to „umíš“.
const KEY = 'm2v_auto'
const KNOWN = 2
export const autoStats = () => {
  const b = LS.get(KEY, {})
  return { known: AUTO.filter((q) => (b[q.id] || 0) >= KNOWN).length, seen: AUTO.filter((q) => b[q.id] != null).length, total: AUTO.length }
}
const FILTERS = [['all', 'Vše'], ['yn', 'ANO/NE'], ['abc', 'a–e'], ['src', 'Jen ze zápočtů'], ['bad', 'Jen moje chyby']]
const inFilter = (f, q, b) => f === 'all' || (f === 'yn' && q.k === 'yn') || (f === 'abc' && q.k === 'abc') || (f === 'src' && q.src) || (f === 'bad' && b[q.id] === 0)
// čím hůř to umíš, tím častěji to přijde
const weight = (x) => (x == null ? 3 : x === 0 ? 7 : x === 1 ? 3 : x === 2 ? 0.7 : 0.25)
function nextQ(pool, b, recent) {
  const cand = pool.filter((q) => !recent.includes(q.id)), list = cand.length ? cand : pool
  let r = Math.random() * list.reduce((a, q) => a + weight(b[q.id]), 0)
  for (const q of list) { r -= weight(b[q.id]); if (r <= 0) return q }
  return list[list.length - 1]
}
// a–e zamíchat, ať se učíš obsah a ne písmeno; „nic z výše uvedeného“ zůstane poslední
const order = (q) => {
  const o = q.o.map((t, j) => ({ t, ok: j === q.a }))
  if (q.k === 'yn') return o
  const keep = o.filter((x) => /výše|uveden/.test(x.t))
  return [...shuffle(o.filter((x) => !keep.includes(x))), ...keep]
}

export function Drill({ goVideo, onBack, onDraw }) {
  const [b, setB] = useState(() => LS.get(KEY, {}))
  const [flt, setFlt] = useState(() => LS.get('m2v_autoF', 'all'))
  const [recent, setRecent] = useState([])
  const [cur, setCur] = useState(null)
  const [sess, setSess] = useState({ n: 0, ok: 0, streak: 0 })

  function draw(f = flt, bb = b, rec = recent) {
    const pool = AUTO.filter((q) => inFilter(f, q, bb))
    if (!pool.length) { setCur(null); return }
    const q = nextQ(pool, bb, rec)
    setCur({ q, opts: order(q), pick: null })
    setRecent([q.id, ...rec].slice(0, Math.min(8, Math.floor(pool.length / 2))))
  }
  useEffect(() => { draw() }, []) // eslint-disable-line react-hooks/exhaustive-deps

  function answer(j) {
    if (!cur || cur.pick != null) return
    const ok = cur.opts[j].ok, id = cur.q.id
    const nb = { ...b, [id]: ok ? Math.min((b[id] ?? 0) + 1, 5) : 0 }
    setB(nb); LS.set(KEY, nb)
    setCur({ ...cur, pick: j })
    setSess((s) => ({ n: s.n + 1, ok: s.ok + (ok ? 1 : 0), streak: ok ? s.streak + 1 : 0 }))
  }
  const setFilter = (f) => { setFlt(f); LS.set('m2v_autoF', f); draw(f, b, []) }

  // klávesnice: 1–5 nebo a–e vybere, A/N u ANO/NE, Enter = další
  useEffect(() => {
    const h = (e) => {
      if (!cur || e.target.tagName === 'INPUT' || e.metaKey || e.ctrlKey || e.altKey) return
      const k = e.key.toLowerCase()
      if (cur.pick == null) {
        let j = '12345'.indexOf(k)
        if (j < 0 && cur.q.k === 'abc') j = 'abcde'.indexOf(k)
        if (j < 0 && cur.q.k === 'yn') j = k === 'a' ? 0 : k === 'n' ? 1 : -1
        if (j >= 0 && j < cur.opts.length) { e.preventDefault(); answer(j) }
      } else if (k === 'enter' || k === ' ') { e.preventDefault(); draw() }
    }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  })

  const known = AUTO.filter((q) => (b[q.id] || 0) >= KNOWN).length
  const pool = AUTO.filter((q) => inFilter(flt, q, b))
  const poolKnown = pool.filter((q) => (b[q.id] || 0) >= KNOWN).length
  const q = cur && cur.q, box = q ? b[q.id] : null

  return (
    <section>
      <div className="card drill">
        <div className="dtop">
          <button className="btn ghost sm" onClick={onBack}>← Zpět</button>
          <h2>Autoškola: otázky 1–4</h2>
          <span className="muted">dnes {sess.n} · správně {sess.ok}{sess.streak >= 3 ? ` · série ${sess.streak}` : ''}</span>
        </div>
        <div className="zbar big" aria-label={`umíš ${known} z ${AUTO.length}`}><i style={{ width: (known / AUTO.length) * 100 + '%' }} /></div>
        <p className="muted small">Umíš <b>{known}</b> z {AUTO.length} otázek (dvakrát po sobě správně). Co nevíš, vrací se častěji. Klávesy: 1–5 nebo a–e, u ANO/NE písmena A a N, Enter = další.</p>
        <div className="chips" role="group" aria-label="Které otázky">
          {FILTERS.map(([k, t]) => <button key={k} className="chip" aria-pressed={flt === k} onClick={() => setFilter(k)}>{t}</button>)}
        </div>
        {pool.length > 0 && poolKnown === pool.length && (
          <div className="warnbox ok">V tomhle výběru už umíš všechno. Klidně jeď dál pro jistotu, nebo přejdi na kreslení: <button className="btn sm" onClick={() => onDraw(5)}>Kreslení úloha 5 ▶</button></div>
        )}
        {!q ? (
          <p>{flt === 'bad' ? 'Žádné chyby, které by bylo potřeba opakovat.' : 'Nic k zobrazení.'}</p>
        ) : (
          <div className="dq" key={q.id + ':' + sess.n}>
            <div className="tags">
              <span className="tag">{q.k === 'yn' ? 'ANO / NE · 2 b' : 'a–e · 3 b'}</span>
              {q.src && <span className="tag s">padlo ve variantě {q.src}</span>}
              <span className="dots" title="kolikrát po sobě správně">{[0, 1].map((i) => <i key={i} className={(box || 0) > i ? 'on' : ''} />)}{box == null ? <small>nová</small> : null}</span>
            </div>
            <p className="q big">{q.q}</p>
            <div className={'opts' + (q.k === 'yn' ? ' yn' : '')}>
              {cur.opts.map((o, j) => (
                <button key={j} className={'opt' + (cur.pick != null && o.ok ? ' ok' : '') + (cur.pick === j && !o.ok ? ' no' : '')} disabled={cur.pick != null} onClick={() => answer(j)}>
                  {q.k === 'abc' && <span className="let">{'abcde'[j]})</span>}{o.t}
                </button>
              ))}
            </div>
            {cur.pick != null && (
              <div className={'exp ' + (cur.opts[cur.pick].ok ? 'good' : 'bad')}>
                <b>{cur.opts[cur.pick].ok ? '✓ Správně.' : '✗ Špatně. Správně je: ' + cur.opts.find((o) => o.ok).t + '.'}</b>
                <span>{q.x}</span>
                <div className="row">
                  <button className="btn" autoFocus onClick={() => draw()}>Další otázka ▶</button>
                  {q.ep != null && EPS[q.ep] && <button className="btn ghost sm" onClick={() => goVideo(q.ep, q.sc || 0)}>▶ Video: {EPS[q.ep].t}</button>}
                </div>
              </div>
            )}
          </div>
        )}
        <div className="row">
          <button className="btn ghost sm" onClick={() => { if (window.confirm('Smazat postup v autoškole a začít od nuly?')) { setB({}); LS.set(KEY, {}); setSess({ n: 0, ok: 0, streak: 0 }); draw(flt, {}, []) } }}>Začít od nuly</button>
        </div>
      </div>
    </section>
  )
}
