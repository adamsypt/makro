import { useEffect, useState } from 'react'
import { Graph, CIRC, dirWordFor } from '../lib/Graph.jsx'
import { GB, GR2, axisOk, curveOk, labelTip } from '../data/graphs.js'
import { GRZ } from '../data/zapocet.js'
import { SymBar, ALLG, kindOf, buildCurves } from './Test.jsx'
import { EPS } from '../data/episodes.js'
import { LS, shuffle } from '../lib/util.js'

// Grafy dokola jen pro Kájiny modely: 1) popiš osy a křivky, 2) řekni, která křivka se pohne a kam.
// Šipky (co se stane s Y, r, k*…) jsou zvlášť v podotázkách.
const MODELS = [
  { m: 'SO', t: 'Solowův model', list: GR2.filter((g) => g.market === 'SO') },
  { m: 'KC', t: 'Keynesiánský kříž', list: [...GR2.filter((g) => g.market === 'KC'), ...GRZ.filter((g) => /^kc_/.test(g.id))] },
  { m: 'IL', t: 'IS-LM', list: GR2.filter((g) => g.market === 'IL') },
  { m: 'MF', t: 'Mundell-Fleming', list: [...GRZ.filter((g) => /^mf_/.test(g.id)), ...GR2.filter((g) => g.market === 'MF' && /daně|zahraničí/.test(g.q))] },
]
const KEY = 'm2v_gd'
const KNOWN = 2
export const gdStats = () => { const s = LS.get(KEY, {}); return { known: MODELS.filter((x) => (s[x.m] || 0) >= KNOWN).length, total: MODELS.length } }
const short = (l) => l.split(' (')[0]
const amt = (g, id) => (kindOf(g, id) === 'SQ' ? 1.2 : 1.8)
const sitText = (q) => q.replace(/\s*(Zakresli|Na zápočtu chtěli)[^.]*\./g, '').trim()

export function GraphDrill({ goVideo, onBack, onPodo }) {
  const [st, setSt] = useState(() => LS.get(KEY, {}))
  const [queue, setQueue] = useState(() => MODELS.map((x) => x.m))
  const [decks, setDecks] = useState(() => Object.fromEntries(MODELS.map((x) => [x.m, shuffle(x.list.map((g) => ALLG.indexOf(g)))])))
  const [phase, setPhase] = useState('lab') // lab → move → res
  const [v, setV] = useState({})
  const [lab, setLab] = useState(null) // {bad:[]}
  const [pick, setPick] = useState({ c: null, d: 0 })
  const [n, setN] = useState(0)
  const [sess, setSess] = useState({ n: 0, ok: 0 })
  const [fk, setFk] = useState('ax0')

  const mk = queue[0], info = MODELS.find((x) => x.m === mk), gi = decks[mk][0], g = ALLG[gi], M = GB[g.market]
  const items = [
    { k: 'ax0', t: 'Vodorovná osa (x)', show: short(M.ax[0]), ok: (x) => axisOk(M.ax[0], x) },
    { k: 'ax1', t: 'Svislá osa (y)', show: short(M.ax[1]), ok: (x) => axisOk(M.ax[1], x) },
    ...M.cur.map((c, i) => ({ k: 'c' + i, t: `Křivka ${CIRC[i]}`, show: short(c.l), ok: (x) => curveOk(c.id, c.l, x) })),
  ]
  const ins = (ch) => { setV((o) => ({ ...o, [fk]: (o[fk] || '') + ch })); const el = document.getElementById('gd-' + fk); if (el) el.focus() }
  const a = g.ans, okC = pick.c === a.curve, okD = okC && pick.d === a.dir
  const cv = buildCurves({ gi, gm: { id: pick.c, p: pick.c && pick.d ? pick.d * amt(g, pick.c) : 0 }, done: true }, phase === 'res')
  const dw = (id, d) => dirWordFor(kindOf(g, id), d)

  function checkLab() {
    const bad = items.filter((it) => !it.ok(v[it.k] || '')).map((it) => it.k)
    setLab({ bad })
    if (!bad.length) setPhase('move')
  }
  function checkMove() {
    if (!pick.c || !pick.d) return
    const ok = !lab.bad.length && okC && okD
    const ns = { ...st, [mk]: ok ? (st[mk] || 0) + 1 : 0 }
    setSt(ns); LS.set(KEY, ns); setSess((s) => ({ n: s.n + 1, ok: s.ok + (ok ? 1 : 0) })); setPhase('res')
  }
  function next() {
    const ok = !lab.bad.length && okC && okD, q = queue.slice(1)
    // nepovedený model se vrátí hned po jednom dalším, s jinou situací
    if (ok) q.push(mk); else q.splice(Math.min(1, q.length), 0, mk)
    setDecks((d) => { const r = d[mk].slice(1); return { ...d, [mk]: r.length ? r : shuffle(info.list.map((x) => ALLG.indexOf(x))) } })
    setQueue(q); setV({}); setLab(null); setPick({ c: null, d: 0 }); setPhase('lab'); setN((x) => x + 1); setFk('ax0')
  }
  useEffect(() => {
    const h = (e) => { if (phase === 'res' && (e.key === 'Enter' || e.key === ' ') && e.target.tagName !== 'INPUT') { e.preventDefault(); next() } }
    window.addEventListener('keydown', h); return () => window.removeEventListener('keydown', h)
  })
  const known = MODELS.filter((x) => (st[x.m] || 0) >= KNOWN).length
  const labOk = lab && !lab.bad.length
  const tips = lab ? [...new Set(lab.bad.map((k) => labelTip(items.find((it) => it.k === k).show)).filter(Boolean))] : []

  return (
    <section>
      <div className="card drill">
        <div className="dtop">
          <button className="btn ghost sm" onClick={onBack}>← Zpět</button>
          <h2>Grafy dokola: popis a posun</h2>
          <span className="muted">dnes {sess.n} grafů · {sess.ok} celé správně</span>
        </div>
        <div className="zbar big"><i style={{ width: (known / MODELS.length) * 100 + '%' }} /></div>
        <p className="muted small">Jen Kájiny modely: Solow, keynesiánský kříž, IS-LM, Mundell-Fleming, pořád dokola. Popiš osy a křivky, pak řekni, která křivka se pohne a kam. Co se stane s Y, r nebo k*, trénuješ zvlášť v podotázkách. Model, který nevyjde, se vrátí hned po jednom dalším. Hotový je, když ho dáš dvakrát po sobě celý správně.</p>
        <div className="sets models" role="group" aria-label="Modely">
          {MODELS.map((x) => <span key={x.m} className={'setchip' + ((st[x.m] || 0) >= KNOWN ? ' ok' : '')} aria-current={x.m === mk}><b>{x.t}</b><small>{(st[x.m] || 0) >= KNOWN ? '✓ umíš' : `${Math.min(st[x.m] || 0, KNOWN)}/${KNOWN}`}</small></span>)}
        </div>

        <div className="dq" key={n}>
          <div className="tags"><span className="tag">{info.t}</span><span className="tag s">{phase === 'lab' ? 'krok 1: popiš graf' : 'krok 2: co se pohne'}</span></div>
          {phase !== 'lab' && <p className="q big">{sitText(g.q)}</p>}
          <div className="graphbox"><Graph ax={cv.ax} curves={cv.cur} eq={cv.eq} pts={cv.pts} movable={[]} blind={phase === 'lab'} /></div>

          {phase === 'lab' && (
            <>
              <div className="labgrid">
                {items.map((it, i) => (
                  <label key={it.k} className={'labrow' + (lab && lab.bad.includes(it.k) ? ' no' : lab ? ' ok' : '')}>
                    <span className="labk">{it.t}</span>
                    <input id={'gd-' + it.k} onFocus={() => setFk(it.k)} value={v[it.k] || ''} autoComplete="off" spellCheck={false} aria-label={it.t} autoFocus={i === 0} disabled={!!lab}
                      onChange={(e) => setV({ ...v, [it.k]: e.target.value })} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); lab ? setPhase('move') : checkLab() } }} />
                    {lab && lab.bad.includes(it.k) && <small className="right">→ {it.show}</small>}
                  </label>
                ))}
              </div>
              {!lab && <SymBar onIns={ins} />}
              {lab && <div className="exp bad"><b>✗ {lab.bad.length} {lab.bad.length === 1 ? 'popisek je špatně' : lab.bad.length < 5 ? 'popisky jsou špatně' : 'popisků je špatně'}.</b> Správně je to vedle políček. Tenhle model se proto brzo vrátí.{tips.map((t, i) => <div className="tip" key={i}>💡 {t}</div>)}</div>}
              <div className="row">{!lab ? <button className="btn" onClick={checkLab}>Zkontrolovat popis</button> : <button className="btn" autoFocus onClick={() => setPhase('move')}>Teď posun ▶</button>}</div>
            </>
          )}

          {phase !== 'lab' && (
            <>
              {labOk && phase === 'move' && <div className="exp good"><b>✓ Popis sedí.</b> Teď vyber křivku a směr.</div>}
              <div className="pick"><span>Která křivka se pohne?</span>
                {M.movable.map((id) => (
                  <button key={id} className={'chip' + (phase === 'res' ? (id === a.curve ? ' ok' : pick.c === id ? ' no' : '') : '')} aria-pressed={pick.c === id} disabled={phase === 'res'} onClick={() => setPick({ c: id, d: 0 })}>{id}</button>
                ))}
              </div>
              {pick.c && (
                <div className="pick"><span>Kam?</span>
                  {[1, -1].map((d) => (
                    <button key={d} className={'chip' + (phase === 'res' && okC ? (d === a.dir ? ' ok' : pick.d === d ? ' no' : '') : '')} aria-pressed={pick.d === d} disabled={phase === 'res'} onClick={() => setPick({ ...pick, d })}>{dw(pick.c, d)}</button>
                  ))}
                </div>
              )}
              {phase === 'move' && <div className="row"><button className="btn" disabled={!pick.c || !pick.d} onClick={checkMove}>Zkontrolovat</button></div>}
              {phase === 'res' && (
                <div className={'exp ' + (okC && okD ? 'good' : 'bad')}>
                  <b>{okC && okD ? `✓ Správně: ${a.curve} jde ${dw(a.curve, a.dir)}.` : !okC ? `✗ Hýbe se ${a.curve} (ne ${pick.c}), jde ${dw(a.curve, a.dir)}.` : `✗ Správná křivka, ale opačně: ${a.curve} jde ${dw(a.curve, a.dir)}.`}</b>
                  <span>Zelená čárkovaná = správně, oranžová = tvoje.</span>
                  <div className="why">
                    <div>1. <b>Která křivka:</b> {g.d[0]}</div>
                    <div>2. <b>Kam:</b> {g.d[1]}{a.also && <> Zelená {a.also.curve} ukazuje, že se při pevném kurzu pohne i ta.</>}</div>
                  </div>
                  <div className="row">
                    <button className="btn" autoFocus onClick={next}>Další graf ▶</button>
                    {g.ep != null && EPS[g.ep] && <button className="btn ghost sm" onClick={() => goVideo(g.ep, g.sc || 0)}>▶ Video: {EPS[g.ep].t}</button>}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
        <div className="row">
          {onPodo && <button className="btn ghost sm" onClick={onPodo}>Podotázky po desítkách ▶</button>}
          <button className="btn ghost sm" onClick={() => { if (window.confirm('Smazat postup v grafech a začít od nuly?')) { setSt({}); LS.set(KEY, {}) } }}>Začít od nuly</button>
        </div>
      </div>
    </section>
  )
}
