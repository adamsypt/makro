import { useEffect, useState } from 'react'
import { Graph, CIRC } from '../lib/Graph.jsx'
import { GB, axisOk, curveOk, labelTip } from '../data/graphs.js'
import { SymBar } from './Test.jsx'
import { EPS } from '../data/episodes.js'
import { LS } from '../lib/util.js'

// Rychlý dril: prázdný graf → napiš osy a křivky. Popsaný graf jsou na zápočtu jisté body.
// Pořadí podle Káji: Solow, kříž, IS-LM, Mundell-Fleming, pak zbytek.
const MODELS = [
  ['SO', 'Solowův model', 7, 1], ['KC', 'Keynesiánský kříž', 8, 3], ['IL', 'IS-LM', 9, 2], ['MF', 'Mundell-Fleming (IS*-LM*)', 10, 2],
  ['MM', 'Trh peněz', 4, 3], ['LF', 'Zapůjčitelné fondy, uzavřená ekonomika', 3, 4], ['LFO', 'Zapůjčitelné fondy, malá otevřená ekonomika', 12, 1], ['AS', 'AS-AD', 1, 1],
]
const KEY = 'm2v_osy'
const KNOWN = 2
export const osyStats = () => { const s = LS.get(KEY, {}); return { known: MODELS.filter(([m]) => (s[m] || 0) >= KNOWN).length, total: MODELS.length } }
const short = (l) => l.split(' (')[0]

export function AxisDrill({ goVideo, onBack }) {
  const [st, setSt] = useState(() => LS.get(KEY, {}))
  const [queue, setQueue] = useState(() => MODELS.map((x) => x[0]))
  const [v, setV] = useState({})
  const [res, setRes] = useState(null)
  const [n, setN] = useState(0)
  const [fk, setFk] = useState('ax0')
  const ins = (ch) => { setV((o) => ({ ...o, [fk]: (o[fk] || '') + ch })); const el = document.getElementById('osy-' + fk); if (el) el.focus() }
  const m = queue[0], M = GB[m], info = MODELS.find((x) => x[0] === m)
  const eq = M.eqs ? M.eqs.map(([a, b, lab, xl]) => [a, b, lab, 'a', '', M.up, xl]) : [[M.eq[0], M.eq[1], 'E', 'a', '', M.up]]
  const items = [
    { k: 'ax0', t: 'Vodorovná osa (x)', show: short(M.ax[0]), ok: (x) => axisOk(M.ax[0], x) },
    { k: 'ax1', t: 'Svislá osa (y)', show: short(M.ax[1]), ok: (x) => axisOk(M.ax[1], x) },
    ...M.cur.map((c, i) => ({ k: 'c' + i, t: `Křivka ${CIRC[i]}`, show: short(c.l), ok: (x) => curveOk(c.id, c.l, x) })),
  ]
  function check() {
    const bad = items.filter((it) => !it.ok(v[it.k] || '')).map((it) => it.k), ok = !bad.length
    const ns = { ...st, [m]: ok ? (st[m] || 0) + 1 : 0 }
    setSt(ns); LS.set(KEY, ns); setRes({ bad, ok })
  }
  function next() {
    const q = queue.slice(1)
    // nepovedený graf se vrátí brzo (za 2), povedený jde na konec
    if (res && !res.ok) q.splice(Math.min(2, q.length), 0, m); else q.push(m)
    setQueue(q); setV({}); setRes(null); setN((x) => x + 1)
  }
  useEffect(() => {
    const h = (e) => { if (res && (e.key === 'Enter' || e.key === ' ') && e.target.tagName !== 'INPUT') { e.preventDefault(); next() } }
    window.addEventListener('keydown', h); return () => window.removeEventListener('keydown', h)
  })
  const known = MODELS.filter(([x]) => (st[x] || 0) >= KNOWN).length
  return (
    <section>
      <div className="card drill">
        <div className="dtop">
          <button className="btn ghost sm" onClick={onBack}>← Zpět</button>
          <h2>Osy a křivky: popiš graf</h2>
          <span className="muted">umíš {known} z {MODELS.length} grafů</span>
        </div>
        <div className="zbar big"><i style={{ width: (known / MODELS.length) * 100 + '%' }} /></div>
        <p className="muted small">Kája: „hlavně popsat ten graf“. Napiš, co je na osách a jak se jmenují křivky. Zkratky stačí (r, Y, S, I, LM…). Graf, který nevyjde, se vrátí za dva další. Hotový je, když ho dáš dvakrát po sobě.</p>
        <div className="dq" key={m + n}>
          <div className="tags"><span className="tag">{info[1]}</span>{(st[m] || 0) >= KNOWN && <span className="tag">✓ umíš</span>}</div>
          <div className="graphbox"><Graph ax={M.ax} curves={M.cur} eq={eq} blind={!res} /></div>
          <div className="labgrid">
            {items.map((it, i) => (
              <label key={it.k} className={'labrow' + (res && res.bad.includes(it.k) ? ' no' : res ? ' ok' : '')}>
                <span className="labk">{it.t}</span>
                <input id={'osy-' + it.k} onFocus={() => setFk(it.k)} value={v[it.k] || ''} autoComplete="off" spellCheck={false} aria-label={it.t} autoFocus={i === 0} disabled={!!res}
                  onChange={(e) => setV({ ...v, [it.k]: e.target.value })} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); res ? next() : check() } }} />
                {res && res.bad.includes(it.k) && <small className="right">→ {it.show}{labelTip(it.show) && <span className="tip"> · {labelTip(it.show)}</span>}</small>}
              </label>
            ))}
          </div>
          {!res && <SymBar onIns={ins} />}
          {res && <div className={'exp ' + (res.ok ? 'good' : 'bad')}><b>{res.ok ? '✓ Všechno správně.' : `✗ ${res.bad.length} ${res.bad.length === 1 ? 'popisek chybí' : 'popisky chybí'}. Správně je to v grafu nahoře.`}</b></div>}
          <div className="row">
            {!res ? <button className="btn" onClick={check}>Zkontrolovat</button> : <button className="btn" autoFocus onClick={next}>Další graf ▶</button>}
            {EPS[info[2]] && <button className="btn ghost sm" onClick={() => goVideo(info[2], info[3])}>▶ Video: {EPS[info[2]].t}</button>}
          </div>
        </div>
      </div>
    </section>
  )
}
