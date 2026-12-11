import { useEffect, useState } from 'react'
import { Graph, dirWordFor, CIRC } from '../lib/Graph.jsx'
import { GB, GR, GR2, BL, BLBASE, BLTR, REAL2, graphsFor, curveOk, axisOk, labelTip } from '../data/graphs.js'
import { GENS, TOPICS, TAHAK2 } from '../data/examples.js'
import { QPOOL, QPOOL2 } from '../data/quiz.js'
import { EPS } from '../data/episodes.js'
import { AUTO, GRZ, grz, ZGENS, TASKS, ZVARS, ZDESC } from '../data/zapocet.js'
import { Drill, autoStats, poolStats, PODO_POOL, KAJA_POOL } from './Drill.jsx'
import { GraphDrill, gdStats } from './GraphDrill.jsx'
import { Rychlo, rychStats } from './Rychlo.jsx'
import { AxisDrill, osyStats } from './Osy.jsx'
import { fmt, pick, shuffle, num, close, LS, mmss, clone, withSeed } from '../lib/util.js'

export const VARS = ['A', 'B', 'C', 'D', 'E']
// kolo variant: po obnově testů se zvedne a varianty A–E mají nové zadání
export const ROUND = 2
const varKey = (mode, v) => `${mode}:${v}:k${ROUND}`

GENS.zap = ZGENS
export const ALLG = [...GR, ...GR2, ...BL, ...GRZ]
const gi = (g) => ALLG.indexOf(g)
const T2 = TOPICS.filter((t) => t.test === 2).map((t) => t.k)
export const testOf = (mode) => (/^(zap|k[5-8SK]$|auto|osy|graf$|podo$|rych$|kauto$)/.test(mode) || mode === 'full2' || mode === 'grafy2' || mode === 'real2' || REAL2_KEYS.includes(mode) || T2.includes(mode) ? 2 : 1)
const REAL2_KEYS = ['quiz2', 'rSolow', 'rTax', 'rISLM', 'rMF']
const isExam = (mode) => mode === 'full' || mode === 'full2' || mode === 'real2' || mode === 'zap'
export const kindOf = (g, id) => (g.kind === 'bl' ? 'BL' : (GB[g.market].cur.find((x) => x.id === id) || {}).k)

// ---------- stavba částí ----------
function graphPart(list, max, title) {
  const g = pick(list)
  return { kind: 'graph', t: title || g.q, max, gi: gi(g), gm: { id: null, p: 0 }, tr: null, eff: {}, pts: 0, done: false, fb: null, pickd: false, lab: { v: {}, tries: 0, ok: false, got: 0, bad: [] } }
}
function exPart(k, rnd, max, fixed = null) {
  const list = GENS[k], i = fixed ?? Math.floor(Math.random() * list.length), pc = list[i].gen(rnd)
  // u výběrových kroků zamíchat možnosti, ať správná není pořád první
  pc.steps = pc.steps.map((s) => { if (!s.opts) return s; const o = shuffle(s.opts.map((t, j) => ({ t, ok: j === s.a }))); return { ...s, opts: o.map((x) => x.t), a: o.findIndex((x) => x.ok) } })
  return { kind: 'ex', k, gi: i, max, pc, st: pc.steps.map(() => ({ tries: 0, done: false, val: '', msg: '', exp: false, got: 0, hint: false, pickd: null })), ps: 0, pts: 0, done: false }
}
// zápočet: otázky 1–4 (ANO/NE 2 b, a–e 3 b, pořadí a–e jako na papíře)
function zquiz(v) {
  const qs = v === 'X' ? [...shuffle(AUTO.filter((q) => q.k === 'yn')).slice(0, 2), ...shuffle(AUTO.filter((q) => q.k === 'abc')).slice(0, 2)] : [1, 2, 3, 4].map((i) => AUTO.find((q) => q.id === v + i))
  return { k: 'auto', t: 'Otázky 1–4 (ANO/NE, a–e)', max: 10, kind: 'quiz', letters: true, qs: qs.map((q) => ({ ...q, w: q.k === 'yn' ? 2 : 3, opts: q.o.map((t, j) => ({ t, ok: j === q.a })), pickd: null })), pts: 0, done: false }
}
// zápočet: úloha 5–8 složená z oddílů (graf / výběr); vk = varianta (A, B, … nebo X1 …), R = náhodná
function taskPart(n, vk, not = null) {
  const T = TASKS[n], keys = Object.keys(T.v), other = keys.filter((x) => x !== not)
  // první úloha z „minima podle Káji“ je přesně ta ze zápočtu, další kola náhodně (a s jinými čísly)
  if (vk === 'R') vk = not == null && T.first ? T.first : pick(other.length ? other : keys)
  const rndNums = !!T.rnd && not != null
  const secs = T.v[vk].map(([t, id, max]) => (t === 'g' ? graphPart([grz(id)], max) : exPart('zap', rndNums, max, ZGENS.findIndex((g) => g.id === id))))
  return { k: 'k' + n, n, vk, again: not != null, kind: 'task', t: T.t, ep: T.ep, sc: T.sc, max: secs.reduce((a, x) => a + x.max, 0), secs, pts: 0, done: false }
}
export function makePart(k, rnd, not) {
  if (k.startsWith('zq:')) return zquiz(k.slice(3))
  if (/^t[5-8]:/.test(k)) return taskPart(k[1], k.slice(3))
  if (/^k[5-8SK]$/.test(k)) return taskPart(k[1], 'R', not)
  const tp = TOPICS.find((x) => x.k === k)
  if (k === 'quiz' || k === 'quiz2') return { k, t: tp.t, max: tp.max, kind: 'quiz', qs: shuffle(k === 'quiz' ? QPOOL : QPOOL2).slice(0, 5).map((q) => ({ ...q, opts: shuffle(q.o.map((t, i) => ({ t, ok: i === 0 }))), pickd: null })), pts: 0, done: false }
  if (k === 'asad') return { ...graphPart(graphsFor('asad'), 2.5, tp.t), k }
  if (k === 'grafy' || k === 'grafy2') {
    const market = pick(k === 'grafy' ? ['invest', 'penize', 'open', 'uspory'] : ['solow', 'trhzbozi', 'islm', 'mf'])
    return { ...graphPart(graphsFor(market), 2.5, 'Graf: ' + TOPICS.find((x) => x.k === market).t), k }
  }
  if (k === 'rSolow') return { ...graphPart([REAL2.solow], 5, 'Úloha 1 · Solow: stálý stav a nárůst populace'), k }
  if (k === 'rTax') return { k, t: 'Úloha 2 · Snížení daní: multiplikátor a keynesiánský kříž', max: 5, kind: 'topic', graph: graphPart([REAL2.kc], 2), ex: exPart('trhzbozi', rnd, 3, GENS.trhzbozi.findIndex((x) => x.real)), pts: 0, done: false }
  if (k === 'rISLM') return { ...graphPart([REAL2.islm], 5, 'Úloha 2 · pokračování: totéž v IS-LM'), k }
  if (k === 'rMF') return { ...graphPart(graphsFor('mf'), 5, 'Úloha 3 · Mundell-Fleming'), k }
  return { k, t: tp.t, max: 5, kind: 'topic', graph: graphPart(graphsFor(k), 2), ex: exPart(k, rnd, 3), pts: 0, done: false }
}
const partPts = (p) => (p.kind === 'topic' ? p.graph.pts + p.ex.pts : p.kind === 'task' ? p.secs.reduce((a, x) => a + partPts(x), 0) : p.pts)

// ---------- odkaz na video ----------
function VidBtn({ ep, sc = 0, label = 'Pustit kousek videa', goVideo }) {
  if (ep == null) return null
  return <button className="btn ghost sm" onClick={() => goVideo(ep, sc)}>▶ {label}</button>
}

// ---------- testovky ----------
function QuizPart({ p, update, goVideo }) {
  const wOf = (q) => q.w ?? p.max / p.qs.length
  return (
    <>
      <p className="muted">{p.letters ? 'ANO/NE za 2 b, a–e za 3 b. Jen jedna odpověď je správná.' : `Každá otázka ${fmt(p.max / p.qs.length, 1)} b.`} Klikni na odpověď, hned uvidíš, jak to je.</p>
      {p.qs.map((q, i) => (
        <div className="qitem" key={i}>
          <p className="q">{i + 1}) {q.q}{p.letters && <small className="muted"> · {fmt(wOf(q), 0)} b</small>}</p>
          <div className={'opts' + (q.k === 'yn' ? ' yn' : '')}>
            {q.opts.map((o, j) => (
              <button key={j} className={'opt' + (q.pickd != null && o.ok ? ' ok' : '') + (q.pickd === j && !o.ok ? ' no' : '')} disabled={q.pickd != null}
                onClick={() => update((pp) => { const qq = pp.qs[i]; qq.pickd = j; if (qq.opts[j].ok) pp.pts += wOf(qq); if (pp.qs.every((x) => x.pickd != null)) pp.done = true })}>
                {p.letters && q.k !== 'yn' && <span className="let">{'abcde'[j]})</span>}{o.t}
              </button>
            ))}
          </div>
          {q.pickd != null && (
            <div className="exp">
              <span>{q.opts[q.pickd].ok ? '✓ Správně. ' : '✗ Správně je: ' + q.opts.find((o) => o.ok).t + '. '}{q.x}</span>
              {q.ep != null && <div className="row"><VidBtn ep={q.ep} label={'Video k tomu: ' + EPS[q.ep].t} goVideo={goVideo} /></div>}
            </div>
          )}
        </div>
      ))}
    </>
  )
}

// ---------- graf: posuň křivku / otoč přímku ----------
export function buildCurves(p, showCorrect) {
  const g = ALLG[p.gi]
  if (g.kind === 'bl') {
    const b = BLBASE.base, cur = [{ id: 'BL', k: 'BL', p: 0, l: 'rozpočet', c: 'a', ...b }]
    const pts = [{ x: b.px, y: b.py, l: '(Y₁, Y₂)' }]
    if (p.tr) { const t = BLTR[p.tr]; cur.push({ id: 'BL1', k: 'BL', p: t.p, m: t.m, px: b.px, py: b.py, l: 'rozpočet₁', c: 's' }) }
    if (showCorrect) { const t = BLTR[g.ans.tr]; cur.push({ id: 'BLok', k: 'BL', p: t.p, m: t.m, px: b.px, py: b.py, l: 'správně', c: 'g' }) }
    return { ax: BLBASE.ax, cur, eq: [], pts, movable: [] }
  }
  const m = GB[g.market], cur = m.cur.slice()
  // páry křivek, jejichž průsečík se kreslí; u fondů v otevřené ekonomice dva (S s r*, I s r*) s popiskem na ose x
  const pairs = m.eqs ? m.eqs.map(([a, b, lab, xl]) => ({ a, b, lab, xl })) : [{ a: m.eq[0], b: m.eq[1], lab: 'E', xl: null }]
  const eq = pairs.map((q) => [q.a, q.b, q.lab ? q.lab + '₀' : '', 'a', '₀', m.up, q.xl])
  const shift = (moves, col, suffix) => {
    const ren = {}
    moves.forEach(({ id, dp }) => { const b = m.cur.find((x) => x.id === id); cur.push({ ...b, id: id + suffix, l: b.l.split(' (')[0] + '₁', p: b.p + dp, c: col }); ren[id] = id + suffix })
    pairs.forEach((q) => { if (ren[q.a] || ren[q.b]) eq.push([ren[q.a] || q.a, ren[q.b] || q.b, q.lab ? q.lab + '₁' : '', col, '₁', m.up, q.xl]) })
  }
  const amt = (id) => (kindOf(g, id) === 'SQ' ? 1.2 : 1.8)
  if (p.gm.id && Math.abs(p.gm.p) >= 0.05) shift([{ id: p.gm.id, dp: p.gm.p }], 's', '₁')
  if (showCorrect) shift([{ id: g.ans.curve, dp: g.ans.dir * amt(g.ans.curve) }, ...(g.ans.also ? [{ id: g.ans.also.curve, dp: g.ans.also.dir * amt(g.ans.also.curve) }] : [])], 'g', '✓')
  return { ax: m.ax, cur, eq, pts: [], movable: p.done ? [] : m.movable }
}

/** Krok 0: popiš osy a křivky. Teprve pak se dá s grafem hýbat. */
// tlačítka na znaky, které na klávesnici nejsou (δ, ε) nebo se špatně hledají (*)
export function SymBar({ onIns }) {
  return (
    <div className="symbar"><span className="muted">Vložit znak:</span>
      {['δ', 'ε', '*', '+', '(', ')'].map((ch) => <button key={ch} type="button" className="chip sym" onMouseDown={(e) => e.preventDefault()} onClick={() => onIns(ch)}>{ch}</button>)}
      <span className="muted">· δ můžeš napsat i jako d, ε jako e</span>
    </div>
  )
}
function LabelStep({ p, update, items, scale }) {
  const lab = p.lab
  const [fk, setFk] = useState(items[0].k)
  const ins = (ch) => { update((pp) => { pp.lab.v[fk] = (pp.lab.v[fk] || '') + ch; pp.lab.bad = [] }); const el = document.getElementById('lab-' + fk); if (el) el.focus() }
  const tips = [...new Set(lab.bad.map((k) => labelTip(items.find((it) => it.k === k).show || '')).filter(Boolean))]
  const set = (k, v) => update((pp) => { pp.lab.v[k] = v; pp.lab.bad = [] })
  const check = (reveal) => update((pp) => {
    const L = pp.lab
    if (reveal) { items.forEach((it) => { L.v[it.k] = it.show }); L.ok = true; L.got = 0; L.bad = []; L.tries++; return }
    L.tries++
    L.bad = items.filter((it) => !it.ok(L.v[it.k] || '')).map((it) => it.k)
    if (!L.bad.length) { L.ok = true; L.got = L.tries === 1 ? 0.5 : L.tries === 2 ? 0.25 : 0 }
  })
  return (
    <div className="labstep">
      <p className="q small">Nejdřív popiš graf: co je na osách a jak se jmenují křivky. Zkratky stačí (třeba „r“ místo „úroková míra“). Za popis je {fmt(0.5 * scale, 2)} b, na druhý pokus polovina.</p>
      <div className="labgrid">
        {items.map((it) => (
          <label key={it.k} className={'labrow' + (lab.bad.includes(it.k) ? ' no' : '')}>
            <span className={'labk ' + (it.col || '')}>{it.t}</span>
            <input id={'lab-' + it.k} value={lab.v[it.k] || ''} autoComplete="off" spellCheck={false} aria-label={it.t} onFocus={() => setFk(it.k)} onChange={(e) => set(it.k, e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') check(false) }} />
          </label>
        ))}
      </div>
      <SymBar onIns={ins} />
      {lab.bad.length > 0 && <div className="fb"><div className="no">✗ Špatně nebo chybí: {lab.bad.map((k) => items.find((it) => it.k === k).t).join(', ')}. {lab.tries === 1 ? 'Druhý pokus je za polovinu.' : 'Můžeš si nechat popisky ukázat (0 b).'}</div>{tips.map((t, i) => <div className="tip" key={i}>💡 {t}</div>)}</div>}
      <div className="row">
        <button className="btn" onClick={() => check(false)}>Zkontrolovat popisky</button>
        {lab.tries >= 2 && <button className="btn ghost" onClick={() => check(true)}>Ukázat popisky (0 b)</button>}
      </div>
    </div>
  )
}

function GraphPart({ p, update, goVideo, training, onNew }) {
  const g = ALLG[p.gi], isBL = g.kind === 'bl', ef = isBL ? BLBASE.ef : GB[g.market].ef
  const scale = p.max / 2.5
  const cv = buildCurves(p, p.done)
  const labeled = p.lab ? p.lab.ok : true
  const baseCur = isBL ? [{ id: 'BL', l: 'rozpočet', c: 'a' }] : GB[g.market].cur
  const labItems = [
    { k: 'ax0', t: 'Vodorovná osa (x)', show: cv.ax[0].split(' (')[0], ok: (v) => axisOk(cv.ax[0], v) },
    { k: 'ax1', t: 'Svislá osa (y)', show: cv.ax[1].split(' (')[0], ok: (v) => axisOk(cv.ax[1], v) },
    ...baseCur.map((c, i) => ({ k: 'c:' + c.id, t: `Křivka ${CIRC[i]}`, col: c.c === 's' ? 's' : 'a', show: c.l, ok: (v) => curveOk(c.id, c.l, v) })),
  ]
  const dirWord = (d, id = g.ans.curve) => dirWordFor(kindOf(g, id), d)
  const vert = (id) => ['SQ', 'RAY', 'PE', 'H'].includes(kindOf(g, id))
  const lim = p.gm.id && kindOf(g, p.gm.id) === 'SQ' ? 2 : 3
  const setP = (v) => update((pp) => { pp.gm.p = Math.max(-lim, Math.min(lim, Math.round(v * 10) / 10)) })
  const onGrab = (id, e) => {
    const svg = e.currentTarget.ownerSVGElement, r = svg.getBoundingClientRect(), k = 320 / r.width / 25.5, ky = 262 / r.height / 20.5
    const start = { x: e.clientX, y: e.clientY, p: p.gm.id === id ? p.gm.p : 0 }
    update((pp) => { pp.gm = { id, p: start.p } })
    const mv = (ev) => setP(start.p + (vert(id) ? -(ev.clientY - start.y) * ky * 1.6 : (ev.clientX - start.x) * k))
    const up = () => { window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up) }
    window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up)
  }
  function check(giveUp) {
    update((pp) => {
      const a = g.ans
      const incomplete = isBL ? !pp.tr : (!pp.gm.id || Math.abs(pp.gm.p) < 0.3)
      if (!giveUp && (incomplete || ef.some((x, i) => !pp.eff[i]))) {
        pp.fb = { kind: 'no', lines: [isBL ? 'Ještě to není hotové: vyber, co přímka udělá, a u každé veličiny klikni na ↑, ↓ nebo =.' : 'Ještě to není hotové: vyber křivku, posuň ji a u každé veličiny klikni na ↑, ↓ nebo =.'] }
        return
      }
      const per = 1 / ef.length
      const okE = ef.map((x, i) => !giveUp && pp.eff[i] === a.eff[i])
      let raw = 0, lines = []
      if (pp.lab) { raw += pp.lab.got; lines.push(pp.lab.got > 0 ? { ok: true, t: `✓ Popis os a křivek (${fmt(pp.lab.got * scale, 2)} b)` } : { ok: false, t: '✗ Popis os a křivek: 0 b (na písemce je graf bez popisu za nulu).' }) }
      if (giveUp) {
        lines.push({ ok: false, t: isBL ? `Řešení: přímka se ${BLTR[a.tr].l}. ` : `Řešení: ${a.curve} jde ${dirWord(a.dir)}. `, tail: ef.map((x, i) => `${x} ${a.eff[i]}`).join(', ') + '. Za tuhle část 0 b.' })
      } else if (isBL) {
        const okT = pp.tr === a.tr
        raw += okT ? 1 : 0
        lines.push(okT ? { ok: true, t: `✓ Přímka se ${BLTR[a.tr].l} (${fmt(1 * scale, 2)} b)` } : { ok: false, t: `✗ Přímka se ${BLTR[a.tr].l}, ne „${BLTR[pp.tr].l}“.` })
      } else {
        const okC = pp.gm.id === a.curve, okD = okC && Math.sign(pp.gm.p) === a.dir
        raw += (okC ? 0.75 : 0) + (okD ? 0.25 : 0)
        lines.push(okC ? { ok: true, t: `✓ Správná křivka: ${a.curve} (${fmt(0.75 * scale, 2)} b)` } : { ok: false, t: `✗ Hýbe se ${a.curve}, ne ${pp.gm.id}.` })
        if (okC) lines.push(okD ? { ok: true, t: `✓ Správný směr: ${dirWord(a.dir)} (${fmt(0.25 * scale, 2)} b)` } : { ok: false, t: `✗ Směr je opačně: ${a.curve} jde ${dirWord(a.dir)}.` })
      }
      if (!giveUp) ef.forEach((x, i) => { if (okE[i]) raw += per; lines.push(okE[i] ? { ok: true, t: `✓ ${x} ${a.eff[i]} (${fmt(per * scale, 2)} b)` } : { ok: false, t: `✗ ${x}: správně ${a.eff[i]} (ty: ${pp.eff[i]})` }) })
      pp.pts = Math.round(raw * scale * 100) / 100
      pp.done = true
      pp.fb = { kind: 'done', lines }
    })
  }
  return (
    <>
      <div className="warnbox"><b>Jak na to:</b> 0) popiš osy a křivky ({fmt(0.5 * scale, 2)} b), {isBL ? '1) vyber, co se s rozpočtovou přímkou stane (' + fmt(1 * scale, 2) + ' b), 2) urči, co se stane s maximy (každá ' + fmt(0.5 * scale, 2) + ' b).' : `1) vyber křivku, která se hýbe (${fmt(0.75 * scale, 2)} b), 2) chyť ji v grafu${vert(GB[g.market].movable[0]) ? ' (táhni nahoru nebo dolů)' : ''} nebo použij posuvník (${fmt(0.25 * scale, 2)} b), 3) urči, co se stane (dohromady ${fmt(scale, 2)} b).`}</div>
      <p className="q">{g.q}</p>
      {!labeled ? null : isBL ? (
        <div className="pick"><span>Co udělá rozpočtová přímka?</span>
          {Object.entries(BLTR).map(([k, t]) => (
            <button key={k} className={'chip' + (p.done ? (k === g.ans.tr ? ' ok' : p.tr === k ? ' no' : '') : '')} aria-pressed={p.tr === k} disabled={p.done} onClick={() => update((pp) => { pp.tr = k })}>{t.l}</button>
          ))}
        </div>
      ) : (
        <div className="pick"><span>Která křivka se posune?</span>
          {GB[g.market].movable.map((id) => (
            <button key={id} className={'chip' + (p.done ? (id === g.ans.curve ? ' ok' : p.gm.id === id ? ' no' : '') : '')} aria-pressed={p.gm.id === id} disabled={p.done} onClick={() => update((pp) => { pp.gm = { id, p: 0 } })}>{id}</button>
          ))}
        </div>
      )}
      <div className="graphbox"><Graph ax={cv.ax} curves={cv.cur} eq={cv.eq} pts={cv.pts} movable={labeled ? cv.movable : []} onGrab={onGrab} blind={!labeled} /></div>
      {!labeled && <LabelStep p={p} update={update} items={labItems} scale={scale} />}
      {labeled && !isBL && (
        <div className="mover">
          <button className="btn ghost sm" disabled={!p.gm.id || p.done} onClick={() => setP(p.gm.p - 0.6)}>◀</button>
          <input type="range" min={-lim} max={lim} step="0.1" value={p.gm.p} disabled={!p.gm.id || p.done} aria-label="Posun křivky" onChange={(e) => setP(+e.target.value)} />
          <button className="btn ghost sm" disabled={!p.gm.id || p.done} onClick={() => setP(p.gm.p + 0.6)}>▶</button>
          <span className="muted">{p.gm.id ? (Math.abs(p.gm.p) < 0.05 ? 'Posuň ji.' : `${p.gm.id} ${dirWord(p.gm.p, p.gm.id)}`) : 'Nejdřív vyber křivku.'}</span>
        </div>
      )}
      {labeled && <div className="eff"><span className="q small">Co se stane?</span>
        {ef.map((nm, i) => (
          <div className="effrow" key={i}><b>{nm}</b>
            {['↑', '↓', '='].map((v) => (
              <button key={v} className={'chip' + (p.done ? (v === g.ans.eff[i] ? ' ok' : p.eff[i] === v ? ' no' : '') : '')} aria-pressed={p.eff[i] === v} disabled={p.done} onClick={() => update((pp) => { pp.eff[i] = v })}>
                {v === '↑' ? '↑ roste' : v === '↓' ? '↓ klesá' : '= stejné'}
              </button>
            ))}
          </div>
        ))}
      </div>}
      {p.fb && (
        <div className="fb">
          {p.fb.lines.map((l, i) => typeof l === 'string' ? <div className="no" key={i}>{l}</div> : <div className={l.ok ? 'ok' : 'no'} key={i}>{l.t}{l.tail || ''}</div>)}
        </div>
      )}
      {p.done ? (
        <>
          <p className="muted">Zelená čárkovaná = správný posun. Za tenhle graf máš <b>{fmt(p.pts, 2)} z {fmt(p.max, 1)} b</b>.</p>
          <div className="why"><b>Vysvětlení po krocích</b>
            <div>1. <b>{isBL ? 'Co se hýbe' : 'Která křivka'}:</b> {g.d[0]}</div>
            <div>2. <b>Kam:</b> {g.d[1]}{g.ans.also && <> Zelená {g.ans.also.curve} ukazuje, jak se pohne i druhá křivka.</>}</div>
            <div>3. <b>Co se stane:</b> {g.d[2]}</div>
            {g.f && <div><b>Vzorec:</b> <span className="fx">{g.f}</span></div>}
            <div className="row"><VidBtn ep={g.ep} sc={g.sc} label="Pustit přesně tuhle scénu ve videu" goVideo={goVideo} />{training && onNew && <button className="btn ghost sm" onClick={onNew}>Jiná situace</button>}</div>
          </div>
        </>
      ) : (
        labeled && <div className="row"><button className="btn" onClick={() => check(false)}>Zkontrolovat</button><button className="btn ghost" onClick={() => check(true)}>Nevím, ukaž řešení</button></div>
      )}
    </>
  )
}

// ---------- příklad po krocích ----------
function ExamplePart({ p, update, goVideo, training, onNew }) {
  const gen = GENS[p.k][p.gi], pc = p.pc, w = p.max / pc.steps.length
  const [touched, setTouched] = useState(false)
  function checkStep(i, raw) {
    const s = pc.steps[i], v = num(raw)
    setTouched(true)
    update((pp) => {
      const st = pp.st[i]
      st.val = raw
      if (isNaN(v)) { st.msg = 'Napiš číslo (desetinná čárka i tečka jsou v pořádku).'; return }
      st.tries++
      if (close(v, s.a)) {
        st.done = true; st.got = st.tries === 1 ? w : st.tries === 2 ? w / 2 : 0; pp.pts += st.got
        st.msg = `✓ Správně${st.tries === 1 ? '' : st.tries === 2 ? ' na druhý pokus (polovina bodů)' : ' (bez bodů, ale umíš to)'}.`; st.fx = s.w
        pp.ps = i + 1; if (pp.ps >= pc.steps.length) pp.done = true
      } else {
        const m = (s.m || []).find(([x]) => close(v, x))
        st.msg = '✗ ' + (m ? m[1] : 'To nesedí. Zkus to znovu, nebo si otevři nápovědu se vzorcem.') + (st.tries === 1 ? ' Druhý pokus je za polovinu bodů.' : '')
        st.fx = null
      }
    })
  }
  return (
    <>
      <div className="tags"><span className="tag">{gen.topic}</span><span className="tag">{gen.src}</span><span className="muted">každý krok {fmt(w, 2)} b</span></div>
      <div className="given">{pc.text}</div>
      <div className="steps">
        {pc.steps.map((s, i) => {
          const st = p.st[i], lock = i > p.ps
          return (
            <div className={'step' + (lock ? ' lock' : '') + (st.done ? ' done' : '')} key={i}>
              <div className="sq"><span className="num">{i + 1}</span>{s.q}{st.done && <small>{fmt(st.got || 0, 2)} b</small>}</div>
              {!lock && (s.opts ? (
                <div className="in">
                  {s.opts.map((o, j) => (
                    <button key={j} className={'opt' + (st.done && j === s.a ? ' ok' : '') + (st.pickd === j && j !== s.a ? ' no' : '')} disabled={st.done}
                      onClick={() => update((pp) => { const t = pp.st[i]; t.pickd = j; t.done = true; if (j === s.a) { t.got = w; pp.pts += w; t.msg = '✓ ' + s.w } else { t.got = 0; t.msg = '✗ Správně: ' + s.opts[s.a] + '. ' + s.w; t.exp = true } pp.ps = i + 1; if (pp.ps >= pc.steps.length) pp.done = true })}>
                      {o}
                    </button>
                  ))}
                </div>
              ) : (
                <StepInput i={i} st={st} autoFocus={touched && i === p.ps} onCheck={(raw) => checkStep(i, raw)}
                  onHint={() => update((pp) => { pp.st[i].hint = true })}
                  onReveal={() => update((pp) => { const t = pp.st[i]; t.done = true; t.got = 0; t.val = fmt(s.a, 4); t.msg = `Správně je ${fmt(s.a, 4)}.`; t.fx = s.h + '   ' + s.w; t.exp = true; pp.ps = i + 1; if (pp.ps >= pc.steps.length) pp.done = true })} />
              ))}
              {!lock && st.hint && !st.done && s.h && <div className="hint">{s.h}</div>}
              {st.msg && <div className={'msg ' + (st.done ? 'ok' : 'no')}>{st.msg}{st.fx && <span className="fx">{st.fx}</span>}</div>}
              {st.done && <div className="row"><button className="btn ghost sm" onClick={() => update((pp) => { pp.st[i].exp = !pp.st[i].exp })}>{st.exp ? 'Skrýt vysvětlení' : 'Vysvětli mi to'}</button></div>}
              {st.done && st.exp && (
                <div className="why">
                  <b>Lidsky:</b><div>{s.l || s.w}</div>
                  {s.h && <><b>Vzorec:</b><span className="fx">{s.h}</span></>}
                  <b>Dosazení:</b><span className="fx">{s.w}</span>
                  <div className="row"><VidBtn ep={gen.ep} sc={gen.sc} label="Video k tomuhle příkladu" goVideo={goVideo} /></div>
                </div>
              )}
            </div>
          )
        })}
      </div>
      {p.done && (
        <div className="exp"><b>Hotovo: {fmt(p.pts, 2)} z {fmt(p.max, 1)} b.</b> {pc.steps.every((s) => s.opts) ? 'Na papír to napiš stručně vlastními slovy, celé věty nejsou potřeba.' : 'Na písemce piš vzorec, dosazení a výsledek, ať dostaneš body i za postup.'}
          {training && onNew && <div className="row"><button className="btn ghost sm" onClick={onNew}>Stejný typ, jiná čísla</button></div>}
        </div>
      )}
    </>
  )
}
function StepInput({ i, st, onCheck, onHint, onReveal, autoFocus }) {
  const [v, setV] = useState(st.val)
  useEffect(() => { setV(st.val) }, [st.val])
  return (
    <div className="in">
      <input id={'v' + i} inputMode="decimal" autoComplete="off" value={v} className={st.done ? 'ok' : st.msg ? 'no' : ''} disabled={st.done} aria-label={'Odpověď ' + (i + 1)} autoFocus={autoFocus}
        onChange={(e) => setV(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') onCheck(v) }} />
      {!st.done && <button className="btn sm" onClick={() => onCheck(v)}>Zkontrolovat</button>}
      {!st.done && !st.hint && <button className="btn ghost sm" onClick={onHint}>Nápověda (vzorec)</button>}
      {!st.done && st.tries >= 1 && <button className="btn ghost sm" onClick={onReveal}>Ukázat řešení (0 b)</button>}
    </div>
  )
}

// ---------- složená část: graf + výpočet ----------
function TopicPart({ p, update, goVideo, training, rnd }) {
  const upG = (fn) => update((pp) => { fn(pp.graph); pp.done = pp.graph.done && pp.ex.done })
  const upE = (fn) => update((pp) => { fn(pp.ex); pp.done = pp.graph.done && pp.ex.done })
  return (
    <>
      <h3 className="partH"><span className="badge">A</span> Graf <span className="muted">· {fmt(p.graph.max, 1)} b</span></h3>
      <GraphPart p={p.graph} update={upG} goVideo={goVideo} training={training} onNew={() => update((pp) => { pp.graph = graphPart(graphsFor(ALLG[pp.graph.gi].topic), pp.graph.max); pp.done = false })} />
      {p.graph.done ? (
        <>
          <h3 className="partH"><span className="badge">B</span> Výpočet <span className="muted">· {fmt(p.ex.max, 1)} b</span></h3>
          <ExamplePart p={p.ex} update={upE} goVideo={goVideo} training={training} onNew={() => update((pp) => { pp.ex = exPart(pp.ex.k, true, pp.ex.max); pp.done = false })} />
        </>
      ) : (
        <p className="muted">Výpočet (část B) se odemkne po zkontrolování grafu.</p>
      )}
    </>
  )
}

// ---------- zápočet: úloha 5–8 po oddílech a), b), c) ----------
function TaskPart({ p, update, goVideo, training, onNew }) {
  const up = (i) => (fn) => update((pp) => { fn(pp.secs[i]); pp.done = pp.secs.every((x) => x.done) })
  const open = p.secs.findIndex((x) => !x.done), last = open < 0 ? p.secs.length - 1 : open
  return (
    <>
      <div className="tags">{/^[SK]$/.test(p.n) ? (p.vk === TASKS[p.n].first && !p.again ? <span className="tag s">přesně jako u Káji</span> : <span className="tag">stejný typ, jiná situace</span>) : /^[A-Z]$/.test(p.vk) ? <span className="tag">jako ve variantě {p.vk}</span> : <span className="tag s">varianta navíc</span>}<span className="muted">{p.secs.map((x) => fmt(x.max, 0)).join(' + ')} = {fmt(p.max, 0)} b</span></div>
      {p.secs.map((x, i) => i > last ? null : (
        <div className="tsec" key={i}>
          <h3 className="partH"><span className="badge">{'abcd'[i]}</span> {x.kind === 'graph' ? 'Graf: popiš, posuň, urči dopady' : 'Napiš na papír'} <span className="muted">· {fmt(x.max, 1)} b</span></h3>
          {x.kind === 'graph' ? <GraphPart p={x} update={up(i)} goVideo={goVideo} training={training} /> : <ExamplePart p={x} update={up(i)} goVideo={goVideo} training={false} />}
        </div>
      ))}
      {open >= 0 && open < p.secs.length - 1 && <p className="muted">Další oddíl se odemkne, až tenhle zkontroluješ.</p>}
      {p.done && training && (
        <div className="row"><VidBtn ep={p.ep} sc={p.sc} label="Video k téhle úloze" goVideo={goVideo} /><button className="btn" onClick={onNew}>{/^[SK]$/.test(p.n) ? 'Znovu, jiná čísla a situace ▶' : `Jiná úloha ${p.n} ▶`}</button></div>
      )}
    </>
  )
}

// ---------- hlavní komponenta testu ----------
export function Test({ goVideo, pending, clearPending, onResult }) {
  const [T, setT] = useState(null)
  const [tick, setTick] = useState(0)
  const [rnd, setRnd] = useState(() => LS.get('m2v_rnd', true))
  const [result, setResult] = useState(null)
  const [test, setTestState] = useState(() => LS.get('m2v_test', 1))
  const [drill, setDrill] = useState(false)
  const [osy, setOsy] = useState(false)
  const [gd, setGd] = useState(null) // 'graf' | 'podo'
  const setTest = (v) => { setTestState(v); LS.set('m2v_test', v) }

  useEffect(() => { if (pending) { start(pending); clearPending() } }) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (!T || !T.limit) return; const id = setInterval(() => setTick((x) => x + 1), 1000); return () => clearInterval(id) }, [T && T.t0, T && T.limit]) // eslint-disable-line react-hooks/exhaustive-deps

  function start(mode, variant = null) {
    if (['auto', 'osy', 'graf', 'podo', 'rych', 'kauto'].includes(mode)) { setResult(null); setT(null); setTest(2); setDrill(mode === 'auto'); setOsy(mode === 'osy'); setGd(['graf', 'podo', 'rych', 'kauto'].includes(mode) ? mode : null); window.scrollTo({ top: 0, behavior: 'smooth' }); return }
    setDrill(false); setOsy(false); setGd(null)
    const tn = testOf(mode)
    const keys = mode === 'zap' ? ['zq:' + variant, ...[5, 6, 7, 8].map((n) => `t${n}:${variant === 'X' ? 'R' : variant}`)] : mode === 'real2' ? REAL2_KEYS : mode === 'full' || mode === 'full2' ? TOPICS.filter((t) => t.test === tn).map((t) => t.k) : mode === 'grafy' || mode === 'grafy2' ? [mode, mode, mode, mode] : [mode]
    setResult(null)
    setTest(tn)
    // pevná varianta = stejné zadání pokaždé (seed), bez varianty = náhodně
    const parts = mode === 'zap' ? keys.map((k) => makePart(k, false)) : withSeed(variant ? varKey(mode, variant) + (rnd ? ':r' : '') : null, () => keys.map((k) => makePart(k, mode === 'real2' ? false : rnd)))
    setT({ mode, variant, test: tn, rnd, i: 0, t0: Date.now(), limit: mode === 'zap' ? 60 * 60 : isExam(mode) ? 45 * 60 : 0, parts })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
  const update = (fn) => setT((t) => { const c = clone(t); fn(c.parts[c.i]); return c })
  function finish() {
    const total = T.parts.reduce((a, p) => a + partPts(p), 0), max = T.parts.reduce((a, p) => a + p.max, 0)
    const hist = LS.get('m2v_hist', [])
    hist.push({ d: new Date().toLocaleDateString('cs-CZ', { day: 'numeric', month: 'numeric' }), p: total, m: max, mode: T.mode, v: T.variant })
    LS.set('m2v_hist', hist.slice(-20))
    if (T.mode === 'full') LS.set('m2v_best', Math.max(LS.get('m2v_best', 0), total))
    if (T.mode === 'full2') LS.set('m2v_best2', Math.max(LS.get('m2v_best2', 0), total))
    if (T.mode === 'zap') { const zb = LS.get('m2v_zap', {}); const o = zb[T.variant] || { best: 0, n: 0 }; zb[T.variant] = { best: Math.max(o.best, total), n: o.n + 1 }; LS.set('m2v_zap', zb); LS.set('m2v_bestZ', Math.max(LS.get('m2v_bestZ', 0), total)) }
    else if (T.variant) { const vb = LS.get('m2v_var', {}); const k = varKey(T.mode, T.variant); vb[k] = { best: Math.max(vb[k] ? vb[k].best : 0, total), n: (vb[k] ? vb[k].n : 0) + 1 }; LS.set('m2v_var', vb) }
    setResult({ total, max, secs: Math.floor((Date.now() - T.t0) / 1000), parts: T.parts, mode: T.mode, variant: T.variant })
    if (onResult) onResult()
    setT(null)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  if (osy) return <AxisDrill goVideo={goVideo} onBack={() => setOsy(false)} />
  if (gd === 'kauto') return <Drill key="kauto" pool={KAJA_POOL} goVideo={goVideo} onBack={() => setGd(null)} onDraw={() => start('rych')} doneLabel="Rychlovka ▶" />
  if (gd === 'rych') return <Rychlo onBack={() => setGd(null)} />
  if (gd === 'graf') return <GraphDrill goVideo={goVideo} onBack={() => setGd(null)} onPodo={() => start('podo')} />
  if (gd === 'podo') return <Drill key="podo" pool={PODO_POOL} goVideo={goVideo} onBack={() => setGd(null)} onDraw={() => start('kK')} doneLabel="Celé úlohy: kříž + IS-LM ▶" />
  if (drill) return <Drill key="auto" goVideo={goVideo} onBack={() => setDrill(false)} onDraw={() => start('kS')} />
  if (result) return <Results r={result} goVideo={goVideo} onAgain={(m, v) => start(m, v)} onBack={() => setResult(null)} />
  if (!T) {
    const hist = LS.get('m2v_hist', []), vb = LS.get('m2v_var', {}), fullMode = test === 1 ? 'full' : 'full2'
    const variants = (
      <div className="variants">
        <span>Varianty na trénink dokola · <b>kolo {ROUND}</b> (nové zadání, každá varianta pak pokaždé stejná):</span>
        {VARS.map((v) => { const r = vb[varKey(fullMode, v)]; return (
          <button key={v} className={'vchip' + (r ? (r.best >= 12.5 ? ' ok' : ' no') : '')} onClick={() => start(fullMode, v)} title={r ? `${r.n}× odehráno` : 'ještě neodehráno'}>
            <b>{v}</b>{r ? <small>{fmt(r.best, 1)} b · {r.n}×</small> : <small>nová</small>}
          </button>
        ) })}
      </div>
    )
    return (
      <section>
        <div className="card">
          <div className="seg" role="tablist" aria-label="Která písemka">
            <button role="tab" aria-selected={test === 1} onClick={() => setTest(1)}>1. písemka<small>cv. 2–6 · AS-AD, úspory, fondy, peníze, kurz</small></button>
            <button role="tab" aria-selected={test === 2} onClick={() => setTest(2)}>2. písemka<small>cv. 8–11 · Solow, multiplikátory, IS-LM, Mundell-Fleming</small></button>
          </div>
          {test === 2 && <ZapStart start={start} />}
          {test === 1 ? (
            <>
              <h2>1. písemka nanečisto: stejná struktura jako v pátek.</h2>
              <p className="muted">5 testovek (2,5 b), graf AS-AD (2,5 b) a čtyři početně-grafické příklady po 5 bodech: u každého nejdřív graf toho trhu (2 b), pak výpočet (3 b). Každý krok se hned zkontroluje a u každého si můžeš nechat vysvětlit, proč to tak je. První pokus = plné body, druhý = polovina.</p>
            </>
          ) : (
            <>
              <h2 className="h-older">Další trénink: příklady s výpočty (cvičení 8 až 11)</h2>
              <p className="muted">5 testovek po 1 bodu (5 b) a čtyři příklady po 5 bodech: Solowův model, trh zboží s multiplikátory, IS-LM a Mundell-Fleming. U každého nejdřív popíšeš a posuneš graf (2 b), pak počítáš (3 b). Ke každému tématu je video (díly 6 až 11) a tahák se vzorci. <b>Nejdřív zkus „Opravdové zadání“</b>: to padlo na písemce, rozbor je ve videu 11.</p>
            </>
          )}
          <div className="modes">
            <div className="mode main">
              <button className="modebtn" onClick={() => start(fullMode)}><b>Celá {test}. písemka · náhodná varianta</b><small>45 minut · 25 bodů · s časomírou · pokaždé jiné zadání</small></button>
              {variants}
            </div>
            {test === 2 && (
              <button className="mode real" onClick={() => start('real2')}><b>⚡ Opravdové zadání 2. písemky (varianta D)</b><small>Solow: stálý stav a n↑ · daně −40 mld., c = 60 %: multiplikátor, kříž, IS-LM · Mundell-Fleming · 45 min · 25 b</small></button>
            )}
            {TOPICS.filter((t) => t.test === test).map((t) => (
              <button key={t.k} className="mode" onClick={() => start(t.k)}><b>{t.t}</b><small>{t.hint} · {fmt(t.max, 1)} b</small></button>
            ))}
            {test === 1 ? (
              <button className="mode" onClick={() => start('grafy')}><b>Jen grafy všech trhů</b><small>fondy, peníze, kurz, rozpočtová přímka · 4 × 2,5 b</small></button>
            ) : (
              <button className="mode" onClick={() => start('grafy2')}><b>Jen grafy 2. písemky</b><small>Solow, IS, IS-LM, IS*-LM* · 4 × 2,5 b</small></button>
            )}
          </div>
          <label className="row chk"><input type="checkbox" checked={rnd} onChange={(e) => { setRnd(e.target.checked); LS.set('m2v_rnd', e.target.checked) }} /> Nová čísla místo čísel ze cvičení</label>
          {hist.length > 0 && <div className="hist"><b>Poslední pokusy:</b> {hist.slice(-8).map((h, i) => <span key={i}>{h.d}{h.v ? ' ' + h.v : ''} {fmt(h.p, 1)}/{fmt(h.m, 1)}{i < Math.min(hist.length, 8) - 1 ? ' · ' : ''}</span>)}</div>}
        </div>
      </section>
    )
  }
  const p = T.parts[T.i], got = T.parts.reduce((a, x) => a + partPts(x), 0), training = !isExam(T.mode)
  const left = T.limit ? T.limit - Math.floor((Date.now() - T.t0) / 1000) : null
  const common = { update, goVideo, training }
  return (
    <section>
      <div className="card">
        <div className="tbar">
          <span>{T.variant ? <span className="tag">{T.mode === 'zap' ? (T.variant === 'X' ? 'zápočet · mix' : 'zápočet ' + T.variant) : 'varianta ' + T.variant}</span> : null} Část <b>{T.i + 1}/{T.parts.length}</b> · {p.t} · max {fmt(p.max, 1)} b</span>
          <span className="pts">získáno <b>{fmt(got, 2)}</b> b</span>
          {left != null && <span className={'timer' + (left < 300 ? ' warn' : '')} data-tick={tick}>{left >= 0 ? '⏱ ' + mmss(left) : '⏱ čas vypršel'}</span>}
        </div>
        {T.test === 2 && (
          <details className="tahak">
            <summary>Tahák ke 2. písemce (vzorce)</summary>
            <dl>{TAHAK2.map(([f, t], i) => <div key={i}><dt className="fx">{f}</dt><dd>{t}</dd></div>)}</dl>
          </details>
        )}
        {p.kind === 'quiz' && <QuizPart p={p} {...common} />}
        {p.kind === 'graph' && <GraphPart p={p} {...common} onNew={() => setT((t) => { const c = clone(t); c.parts[c.i] = makePart(p.k, rnd); return c })} />}
        {p.kind === 'topic' && <TopicPart p={p} {...common} rnd={rnd} />}
        {p.kind === 'task' && <TaskPart p={p} {...common} key={T.i + ':' + p.vk} onNew={() => setT((t) => { const c = clone(t); c.parts[c.i] = makePart(p.k, rnd, p.vk); return c })} />}
        <div className="row">
          {p.done && (T.i < T.parts.length - 1
            ? <button className="btn" onClick={() => { setT((t) => ({ ...t, i: t.i + 1 })); window.scrollTo({ top: 0, behavior: 'smooth' }) }}>Pokračovat na další část ▶</button>
            : <button className="btn" onClick={finish}>Vyhodnotit</button>)}
          <button className="btn ghost sm" onClick={() => setT(null)}>Zpět na výběr</button>
        </div>
      </div>
    </section>
  )
}

function Results({ r, goVideo, onAgain, onBack }) {
  const pass = r.total >= r.max / 2
  const weak = r.parts.filter((p) => partPts(p) < p.max * 0.6)
  const pct = Math.min(100, (r.total / r.max) * 100)
  const zap = r.mode === 'zap', full = r.mode === 'full' || r.mode === 'full2' || zap, again = zap ? 'zap' : testOf(r.mode) === 2 ? 'full2' : 'full'
  const VL = zap ? [...ZVARS, 'X'] : VARS
  const nextV = r.variant ? VL[(VL.indexOf(r.variant) + 1) % VL.length] : null
  const vids = [...new Set(weak.map((p) => { const tp = TOPICS.find((t) => t.k === p.k); return p.ep ?? (tp ? tp.ep : ALLG[p.gi] ? ALLG[p.gi].ep : null) }).filter((ep) => ep != null))]
  return (
    <section>
      <div className="card res">
        <div className="ring" style={{ '--pct': pct }}><div><b>{fmt(r.total, 1)}</b><small>z {fmt(r.max, 1)} b</small></div></div>
        <div className={'verdict ' + (pass ? 'ok' : 'no')}>{pass ? 'To by na pátek stačilo.' : 'Ještě to chce trénink.'}</div>
        <p className="muted">{r.variant ? (zap ? (r.variant === 'X' ? 'Zápočet, mix. ' : `Zápočet, varianta ${r.variant}. `) : `Varianta ${r.variant}. `) : ''}{full ? `Hranice je ${fmt(r.max / 2, 1)} b. ` : ''}Čas: {mmss(r.secs)}.</p>
        <table>
          <thead><tr><th>Část</th><th className="n">Body</th><th className="n">Max</th><th></th></tr></thead>
          <tbody>
            {r.parts.map((p, i) => (
              <tr key={i}><td>{p.t}{p.kind === 'topic' && <small className="muted"> (graf {fmt(p.graph.pts, 1)} + výpočet {fmt(p.ex.pts, 1)})</small>}{p.kind === 'task' && <small className="muted"> ({p.secs.map((x) => fmt(partPts(x), 1)).join(' + ')})</small>}</td><td className="n">{fmt(partPts(p), 2)}</td><td className="n">{fmt(p.max, 1)}</td><td>{partPts(p) < p.max * 0.6 ? <span className="tag s">zopakovat</span> : <span className="tag">ok</span>}</td></tr>
            ))}
          </tbody>
        </table>
        {weak.length ? (
          <>
            <h3>{vids.length ? 'Co si pustit znovu' : 'Co zopakovat'}</h3>
            {vids.length > 0 && <div className="row">{vids.map((ep, i) => <VidBtn key={i} ep={ep} label={EPS[ep].t} goVideo={goVideo} />)}</div>}
            <div className="row">{weak.map((p, i) => <button key={i} className="btn sm" onClick={() => onAgain(p.k)}>{p.k === 'auto' ? 'Autoškola: otázky' : p.kind === 'task' ? 'Kreslení: ' + p.t.split(' · ')[0] : 'Znovu: ' + p.t}</button>)}</div>
          </>
        ) : <p>Všechny části nad 60 %. Zkus to ještě jednou s novými čísly, ať to v pátek jde samo.</p>}
        <div className="row">
          {nextV && <button className="btn" onClick={() => onAgain(again, nextV)}>{nextV === 'X' ? 'Zápočet mix ▶' : `Další varianta ${nextV} ▶`}</button>}
          {r.variant && <button className="btn ghost" onClick={() => onAgain(again, r.variant)}>{r.variant === 'X' ? 'Nový mix' : `Varianta ${r.variant} znovu`}</button>}
          {!zap && <button className={'btn' + (nextV ? ' ghost' : '')} onClick={() => onAgain(again)}>Celá {testOf(r.mode)}. písemka · náhodná</button>}
          <button className="btn ghost" onClick={onBack}>Zpět na výběr</button>
        </div>
      </div>
    </section>
  )
}

// ---------- 2. písemka: zápočet ve třech krocích ----------
const KR = { 5: 'Fondy, otevřená ekon.', 6: 'Solow', 7: 'Kříž, peníze, IS-LM', 8: 'Mundell-Fleming' }
function ZapStart({ start }) {
  const st = autoStats(), zb = LS.get('m2v_zap', {}), os = osyStats(), gs = gdStats(), ps = poolStats(PODO_POOL), rs = rychStats(), ks = poolStats(KAJA_POOL)
  return (
    <div className="zap">
      <div className="kaja">
        <h2>⚡ Minimum podle Káji</h2>
        <p className="muted">Kája: <i>„naklikáš abcd jako autoškolu, hlavně popsat ten graf IS-LM a ten Solow. Na počítání jen multiplikátor, pak to graficky zakreslíš. Mundell-Fleming jsem jen namalovala.“</i> Tohle je přesně to minimum, jeď shora dolů:</p>
        <div className="kgrid">
          <button className="kbtn" onClick={() => start('kauto')}><span className="znum">1</span><b>Autoškola: Kájiny okruhy</b><small>sady {ks.setsDone}/{ks.sets} · {ks.total} otázek a–d jen na Solow, multiplikátor, IS-LM, M-F · (autoškola ze starých zápočtů je níž)</small></button>
          <button className="kbtn hot" onClick={() => start('rych')}><span className="znum">2</span><b>⚡ Rychlovka: slovo → křivka → kam</b><small>{rs.known}/{rs.total} situací · jedno kliknutí, hned další · s tahákem pravidel</small></button>
          <button className="kbtn" onClick={() => start('graf')}><span className="znum">3</span><b>Grafy dokola: popis a posun</b><small>{gs.known}/{gs.total} modelů · Solow, kříž, IS-LM, Mundell-Fleming · osy, křivky a která se pohne kam</small></button>
          <button className="kbtn" onClick={() => start('podo')}><span className="znum">4</span><b>Podotázky po desítkách</b><small>sady {ps.setsDone}/{ps.sets} hotové · k*, y*, Y, r, ε, NX, tabulka Solowa, multiplikátor, účinnost</small></button>
          <div className="kbtn box"><span className="znum">5</span><b>Celé úlohy dohromady</b><small>graf + podotázky v jedné úloze, jako na papíře</small>
            <span className="zk"><button className="btn ghost sm" onClick={() => start('kS')}>Solow n↑</button><button className="btn ghost sm" onClick={() => start('kK')}>Daně −40: kříž + IS-LM</button><button className="btn ghost sm" onClick={() => start('k8')}>Mundell-Fleming</button></span>
          </div>
          <button className="kbtn hot" onClick={() => start('real2')}><span className="znum">6</span><b>Kájino zadání na ostro</b><small>varianta D celá, 45 minut · rozbor ve videu 11</small></button>
        </div>
      </div>
      <h2 className="h-older">Celý formát zápočtu (varianty A, B, D, F, G)</h2>
      <p className="muted">Otázky 1–4 (ANO/NE za 2 b, a–e za 3 b) a úlohy 5–8 za 8 + 10 + 12 + 10 b. Celkem <b>50 b, projdeš s 25</b>. Natrénuj to ve třech krocích: nejdřív otázky jako v autoškole, pak kreslení, nakonec celé zadání na ostro. Rozbor úloh je ve videu 12.</p>
      <div className="zsteps">
        <button className="mode zstep" onClick={() => start('auto')}>
          <span className="znum">1</span><b>Autoškola: otázky 1–4</b>
          <small>{st.total} otázek ANO/NE a a–e pořád dokola. Co nevíš, vrací se častěji, dokud to dvakrát po sobě nedáš.</small>
          <span className="zbar" aria-label={`umíš ${st.known} z ${st.total}`}><i style={{ width: (st.known / st.total) * 100 + '%' }} /></span>
          <small><b>{st.known}</b> z {st.total} umíš · {st.seen} viděno</small>
        </button>
        <div className="mode zstep">
          <span className="znum">2</span><b>Kreslení: úlohy 5–8</b>
          <small>Jedna úloha po druhé, bez času. Popiš osy a křivky, posuň, vyplň tabulku. Pak „Jiná úloha“.</small>
          <div className="zk">{[5, 6, 7, 8].map((n) => <button key={n} className="btn ghost sm" onClick={() => start('k' + n)}><b>{n}</b> {KR[n]}</button>)}</div>
          <div className="zk"><button className="btn ghost sm" onClick={() => start('osy')}>Osy všech 8 grafů ({os.known}/{os.total})</button></div>
        </div>
        <div className="mode zstep">
          <span className="znum">3</span><b>Na ostro: celé zadání</b>
          <small>60 minut, 50 bodů, bez nápověd. Varianty jsou podle zadání, která kolují (A, B, D, F, G).</small>
          <div className="variants">
            {[...ZVARS, 'X'].map((v) => { const r = zb[v]; return (
              <button key={v} className={'vchip' + (r ? (r.best >= 25 ? ' ok' : ' no') : '')} onClick={() => start('zap', v)} title={v === 'X' ? 'náhodný mix úloh' : ZDESC[v]}>
                <b>{v === 'X' ? 'mix' : v}</b>{r ? <small>{fmt(r.best, 1)}/50 · {r.n}×</small> : <small>{v === 'X' ? 'náhodně' : 'nová'}</small>}
              </button>
            ) })}
          </div>
        </div>
      </div>
    </div>
  )
}
