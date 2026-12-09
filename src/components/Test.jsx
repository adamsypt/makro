import { useEffect, useState } from 'react'
import { Graph, dirWordFor, CIRC } from '../lib/Graph.jsx'
import { GB, GR, GR2, BL, BLBASE, BLTR, REAL2, graphsFor, curveOk, axisOk } from '../data/graphs.js'
import { GENS, TOPICS, TAHAK2 } from '../data/examples.js'
import { QPOOL, QPOOL2 } from '../data/quiz.js'
import { EPS } from '../data/episodes.js'
import { fmt, pick, shuffle, num, close, LS, mmss, clone, withSeed } from '../lib/util.js'

export const VARS = ['A', 'B', 'C', 'D', 'E']
// kolo variant: po obnově testů se zvedne a varianty A–E mají nové zadání
export const ROUND = 2
const varKey = (mode, v) => `${mode}:${v}:k${ROUND}`

const ALLG = [...GR, ...GR2, ...BL]
const gi = (g) => ALLG.indexOf(g)
const T2 = TOPICS.filter((t) => t.test === 2).map((t) => t.k)
export const testOf = (mode) => (mode === 'full2' || mode === 'grafy2' || mode === 'real2' || REAL2_KEYS.includes(mode) || T2.includes(mode) ? 2 : 1)
const REAL2_KEYS = ['quiz2', 'rSolow', 'rTax', 'rISLM', 'rMF']
const isExam = (mode) => mode === 'full' || mode === 'full2' || mode === 'real2'
const kindOf = (g, id) => (g.kind === 'bl' ? 'BL' : (GB[g.market].cur.find((x) => x.id === id) || {}).k)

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
export function makePart(k, rnd) {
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
const partPts = (p) => (p.kind === 'topic' ? p.graph.pts + p.ex.pts : p.pts)

// ---------- odkaz na video ----------
function VidBtn({ ep, sc = 0, label = 'Pustit kousek videa', goVideo }) {
  if (ep == null) return null
  return <button className="btn ghost sm" onClick={() => goVideo(ep, sc)}>▶ {label}</button>
}

// ---------- testovky ----------
function QuizPart({ p, update, goVideo }) {
  const w = p.max / p.qs.length
  return (
    <>
      <p className="muted">Každá otázka {fmt(w, 1)} b. Klikni na odpověď, hned uvidíš, jak to je.</p>
      {p.qs.map((q, i) => (
        <div className="qitem" key={i}>
          <p className="q">{i + 1}. {q.q}</p>
          <div className="opts">
            {q.opts.map((o, j) => (
              <button key={j} className={'opt' + (q.pickd != null && o.ok ? ' ok' : '') + (q.pickd === j && !o.ok ? ' no' : '')} disabled={q.pickd != null}
                onClick={() => update((pp) => { const qq = pp.qs[i]; qq.pickd = j; if (qq.opts[j].ok) pp.pts += w; if (pp.qs.every((x) => x.pickd != null)) pp.done = true })}>
                {o.t}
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
function buildCurves(p, showCorrect) {
  const g = ALLG[p.gi]
  if (g.kind === 'bl') {
    const b = BLBASE.base, cur = [{ id: 'BL', k: 'BL', p: 0, l: 'rozpočet', c: 'a', ...b }]
    const pts = [{ x: b.px, y: b.py, l: '(Y₁, Y₂)' }]
    if (p.tr) { const t = BLTR[p.tr]; cur.push({ id: 'BL1', k: 'BL', p: t.p, m: t.m, px: b.px, py: b.py, l: 'rozpočet₁', c: 's' }) }
    if (showCorrect) { const t = BLTR[g.ans.tr]; cur.push({ id: 'BLok', k: 'BL', p: t.p, m: t.m, px: b.px, py: b.py, l: 'správně', c: 'g' }) }
    return { ax: BLBASE.ax, cur, eq: [], pts, movable: [] }
  }
  const m = GB[g.market], cur = m.cur.slice(), eq = [[m.eq[0], m.eq[1], 'E₀', 'a', '₀', m.up]]
  const addShift = (id, dp, col, suffix) => {
    const b = m.cur.find((x) => x.id === id)
    cur.push({ ...b, id: b.id + suffix, l: b.l + '₁', p: b.p + dp, c: col })
    eq.push([m.eq[0] === id ? id + suffix : m.eq[0], m.eq[1] === id ? id + suffix : m.eq[1], 'E₁', col, '₁', m.up])
  }
  if (p.gm.id && Math.abs(p.gm.p) >= 0.05) addShift(p.gm.id, p.gm.p, 's', '₁')
  if (showCorrect) addShift(g.ans.curve, g.ans.dir * (kindOf(g, g.ans.curve) === 'SQ' ? 1.2 : 1.8), 'g', '✓')
  return { ax: m.ax, cur, eq, pts: [], movable: p.done ? [] : m.movable }
}

/** Krok 0: popiš osy a křivky. Teprve pak se dá s grafem hýbat. */
function LabelStep({ p, update, items, scale }) {
  const lab = p.lab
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
            <input value={lab.v[it.k] || ''} autoComplete="off" spellCheck={false} aria-label={it.t} onChange={(e) => set(it.k, e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') check(false) }} />
          </label>
        ))}
      </div>
      {lab.bad.length > 0 && <div className="fb"><div className="no">✗ Špatně nebo chybí: {lab.bad.map((k) => items.find((it) => it.k === k).t).join(', ')}. {lab.tries === 1 ? 'Druhý pokus je za polovinu.' : 'Můžeš si nechat popisky ukázat (0 b).'}</div></div>}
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
  const vert = (id) => ['SQ', 'RAY', 'PE'].includes(kindOf(g, id))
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
      const per = ef.length === 2 ? 0.5 : 1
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
            <div>2. <b>Kam:</b> {g.d[1]}</div>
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
        <div className="exp"><b>Hotovo: {fmt(p.pts, 2)} z {fmt(p.max, 1)} b.</b> Na písemce piš vzorec, dosazení a výsledek, ať dostaneš body i za postup.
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

// ---------- hlavní komponenta testu ----------
export function Test({ goVideo, pending, clearPending, onResult }) {
  const [T, setT] = useState(null)
  const [tick, setTick] = useState(0)
  const [rnd, setRnd] = useState(() => LS.get('m2v_rnd', true))
  const [result, setResult] = useState(null)
  const [test, setTestState] = useState(() => LS.get('m2v_test', 1))
  const setTest = (v) => { setTestState(v); LS.set('m2v_test', v) }

  useEffect(() => { if (pending) { start(pending); clearPending() } }) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (!T || !T.limit) return; const id = setInterval(() => setTick((x) => x + 1), 1000); return () => clearInterval(id) }, [T && T.t0, T && T.limit]) // eslint-disable-line react-hooks/exhaustive-deps

  function start(mode, variant = null) {
    const tn = testOf(mode)
    const keys = mode === 'real2' ? REAL2_KEYS : mode === 'full' || mode === 'full2' ? TOPICS.filter((t) => t.test === tn).map((t) => t.k) : mode === 'grafy' || mode === 'grafy2' ? [mode, mode, mode, mode] : [mode]
    setResult(null)
    setTest(tn)
    // pevná varianta = stejné zadání pokaždé (seed), bez varianty = náhodně
    const parts = withSeed(variant ? varKey(mode, variant) + (rnd ? ':r' : '') : null, () => keys.map((k) => makePart(k, mode === 'real2' ? false : rnd)))
    setT({ mode, variant, test: tn, rnd, i: 0, t0: Date.now(), limit: isExam(mode) ? 45 * 60 : 0, parts })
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
    if (T.variant) { const vb = LS.get('m2v_var', {}); const k = varKey(T.mode, T.variant); vb[k] = { best: Math.max(vb[k] ? vb[k].best : 0, total), n: (vb[k] ? vb[k].n : 0) + 1 }; LS.set('m2v_var', vb) }
    setResult({ total, max, secs: Math.floor((Date.now() - T.t0) / 1000), parts: T.parts, mode: T.mode, variant: T.variant })
    if (onResult) onResult()
    setT(null)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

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
          {test === 1 ? (
            <>
              <h2>1. písemka nanečisto: stejná struktura jako v pátek.</h2>
              <p className="muted">5 testovek (2,5 b), graf AS-AD (2,5 b) a čtyři početně-grafické příklady po 5 bodech: u každého nejdřív graf toho trhu (2 b), pak výpočet (3 b). Každý krok se hned zkontroluje a u každého si můžeš nechat vysvětlit, proč to tak je. První pokus = plné body, druhý = polovina.</p>
            </>
          ) : (
            <>
              <h2>2. písemka nanečisto: cvičení 8 až 11.</h2>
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
          <span>{T.variant ? <span className="tag">varianta {T.variant}</span> : null} Část <b>{T.i + 1}/{T.parts.length}</b> · {p.t} · max {fmt(p.max, 1)} b</span>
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
  const full = r.mode === 'full' || r.mode === 'full2', again = testOf(r.mode) === 2 ? 'full2' : 'full'
  const nextV = r.variant ? VARS[(VARS.indexOf(r.variant) + 1) % VARS.length] : null
  const vids = weak.map((p) => { const tp = TOPICS.find((t) => t.k === p.k); return tp ? tp.ep : ALLG[p.gi] ? ALLG[p.gi].ep : null }).filter((ep) => ep != null)
  return (
    <section>
      <div className="card res">
        <div className="ring" style={{ '--pct': pct }}><div><b>{fmt(r.total, 1)}</b><small>z {fmt(r.max, 1)} b</small></div></div>
        <div className={'verdict ' + (pass ? 'ok' : 'no')}>{pass ? 'To by na pátek stačilo.' : 'Ještě to chce trénink.'}</div>
        <p className="muted">{r.variant ? `Varianta ${r.variant}. ` : ''}{full ? 'Hranice je 12,5 b. ' : ''}Čas: {mmss(r.secs)}.</p>
        <table>
          <thead><tr><th>Část</th><th className="n">Body</th><th className="n">Max</th><th></th></tr></thead>
          <tbody>
            {r.parts.map((p, i) => (
              <tr key={i}><td>{p.t}{p.kind === 'topic' && <small className="muted"> (graf {fmt(p.graph.pts, 1)} + výpočet {fmt(p.ex.pts, 1)})</small>}</td><td className="n">{fmt(partPts(p), 2)}</td><td className="n">{fmt(p.max, 1)}</td><td>{partPts(p) < p.max * 0.6 ? <span className="tag s">zopakovat</span> : <span className="tag">ok</span>}</td></tr>
            ))}
          </tbody>
        </table>
        {weak.length ? (
          <>
            <h3>{vids.length ? 'Co si pustit znovu' : 'Co zopakovat'}</h3>
            {vids.length > 0 && <div className="row">{vids.map((ep, i) => <VidBtn key={i} ep={ep} label={EPS[ep].t} goVideo={goVideo} />)}</div>}
            <div className="row">{weak.map((p, i) => <button key={i} className="btn sm" onClick={() => onAgain(p.k)}>Znovu: {p.t}</button>)}</div>
          </>
        ) : <p>Všechny části nad 60 %. Zkus to ještě jednou s novými čísly, ať to v pátek jde samo.</p>}
        <div className="row">
          {nextV && <button className="btn" onClick={() => onAgain(again, nextV)}>Další varianta {nextV} ▶</button>}
          {r.variant && <button className="btn ghost" onClick={() => onAgain(again, r.variant)}>Varianta {r.variant} znovu</button>}
          <button className={'btn' + (nextV ? ' ghost' : '')} onClick={() => onAgain(again)}>Celá {testOf(r.mode)}. písemka · náhodná</button>
          <button className="btn ghost" onClick={onBack}>Zpět na výběr</button>
        </div>
      </div>
    </section>
  )
}
