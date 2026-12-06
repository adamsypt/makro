import { useEffect, useRef, useState } from 'react'
import { EPS, sceneDur, epDur } from '../data/episodes.js'
import { Graph } from '../lib/Graph.jsx'
import { LS, mmss, shuffle } from '../lib/util.js'

function pickVoice() {
  if (!('speechSynthesis' in window)) return null
  const vs = speechSynthesis.getVoices()
  return vs.find((v) => /^cs/i.test(v.lang) && /google|natural|online/i.test(v.name)) || vs.find((v) => /^cs/i.test(v.lang)) || null
}

/** Mini náhled grafu pro kartu dílu */
function Thumb({ kind }) {
  const p = {
    rules: <><path d="M8 40V8M8 40h32" /><path d="M14 14l22 22" strokeDasharray="3 3" /></>,
    asad: <><path d="M8 40V8M8 40h32" /><path d="M12 12l22 24" /><path d="M12 36l22-24" /><path d="M24 10v30" /></>,
    mz: <><path d="M8 40V8M8 40h32" /><path d="M10 34L34 10" /><circle cx="22" cy="22" r="2.5" fill="currentColor" /></>,
    lf: <><path d="M8 40V8M8 40h32" /><path d="M24 10v30" /><path d="M12 12l24 24" /></>,
    mm: <><path d="M8 40V8M8 40h32" /><path d="M22 10v30" /><path d="M32 10v30" strokeDasharray="3 3" /><path d="M12 14l24 22" /></>,
    ext: <><path d="M8 40V8M8 40h32" /><path d="M24 10v30" /><path d="M12 12l24 24" /><path d="M16 10v30" strokeDasharray="3 3" /></>,
  }[kind]
  return (
    <svg viewBox="0 0 48 48" className="thumb" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      {p}
    </svg>
  )
}

/** Animovaný obrázek scény: graf se mezi scénami plynule posouvá */
function FigView({ scene }) {
  const prev = useRef({})
  const [curves, setCurves] = useState([])
  useEffect(() => {
    if (scene.card) {
      prev.current = {}
      return
    }
    const target = {}
    scene.fig.cur.forEach((x) => (target[x.id] = x))
    const from = {}
    for (const [id, t] of Object.entries(target)) {
      const base = id.replace(/[₁₂]$/, '')
      const pr = prev.current[id] || prev.current[base] || (t.k === 'BL' && prev.current.BL) || (t.k === 'V' && id.startsWith('S') && prev.current.SI) || null
      from[id] = pr ? { ...t, p: pr.p, m: pr.m ?? t.m } : t
    }
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
    const t0 = performance.now(), dur = reduce ? 1 : 1400
    let raf
    const frame = (now) => {
      const k = Math.min(1, (now - t0) / dur), e = k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2
      const c2 = {}
      for (const id in target) {
        const a = from[id], b = target[id]
        c2[id] = { ...b, p: a.p + (b.p - a.p) * e, m: b.m != null ? a.m + (b.m - a.m) * e : undefined }
      }
      prev.current = c2
      setCurves(Object.values(c2))
      if (k < 1) raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)
    return () => cancelAnimationFrame(raf)
  }, [scene])
  if (scene.card)
    return (
      <div className="bigcard">
        <div className={'big' + (scene.card.o ? ' o' : '')}>
          {scene.card.big.split('\n').map((l, i) => (
            <span key={i}>{l}<br /></span>
          ))}
        </div>
        <div className="sub">{scene.card.sub}</div>
      </div>
    )
  return <Graph ax={scene.fig.ax} curves={curves} eq={scene.fig.eq} pts={scene.fig.pts} dark />
}

/** Segment časové osy, který se plní po dobu scény */
function Seg({ active, done, ms, playing, onClick, flex }) {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    if (!el || !active) return
    if (playing) {
      el.style.setProperty('--d', '0ms')
      el.style.setProperty('--w', '0%')
      void el.offsetWidth
      el.style.setProperty('--d', ms + 'ms')
      el.style.setProperty('--w', '100%')
    } else {
      const w = getComputedStyle(el, '::after').width
      el.style.setProperty('--d', '0ms')
      el.style.setProperty('--w', w)
    }
  }, [active, playing, ms])
  return <i ref={ref} className={done ? 'done' : ''} style={{ flex }} onClick={onClick} />
}

export function Videos({ pos, setPos, seen, setSeen, goTest, active, autoplay, clearPending }) {
  const { ep, sc } = pos
  const E = EPS[ep], scene = E.scenes[sc]
  const [playing, setPlaying] = useState(false)
  const [ended, setEnded] = useState(false)
  const [rate, setRate] = useState(1)
  const [useVoice, setUseVoice] = useState(() => LS.get('m2v_voice', true))
  const [voice, setVoice] = useState(null)
  const [playId, setPlayId] = useState(0)
  const [checkOpts] = useState(() => ({}))
  const [chosen, setChosen] = useState(null)
  const playerRef = useRef(null)

  useEffect(() => {
    if (!('speechSynthesis' in window)) return
    const up = () => setVoice(pickVoice())
    up()
    speechSynthesis.onvoiceschanged = up
    return () => { speechSynthesis.onvoiceschanged = null }
  }, [])
  useEffect(() => { if (!active) setPlaying(false) }, [active])
  useEffect(() => { if (autoplay) { setEnded(false); setChosen(null); setPlaying(true); setPlayId((x) => x + 1); clearPending() } }) // eslint-disable-line react-hooks/exhaustive-deps

  // přehrávání scény: časovač + hlas, scéna skončí, až doběhnou oba
  useEffect(() => {
    if (!playing) {
      if ('speechSynthesis' in window) speechSynthesis.cancel()
      return
    }
    let alive = true, tDone = false, sDone = !(useVoice && voice)
    const dur = sceneDur(scene) / rate
    const advance = () => {
      if (!alive || !tDone || !sDone) return
      setTimeout(() => {
        if (!alive) return
        if (sc < E.scenes.length - 1) setPos({ ep, sc: sc + 1 })
        else { setPlaying(false); finish() }
      }, 500)
    }
    const t = setTimeout(() => { tDone = true; advance() }, dur)
    if (useVoice && voice) {
      speechSynthesis.cancel()
      const u = new SpeechSynthesisUtterance(scene.say || scene.cap)
      u.lang = 'cs-CZ'; u.voice = voice; u.rate = rate
      u.onend = u.onerror = () => { sDone = true; advance() }
      speechSynthesis.speak(u)
    }
    return () => { alive = false; clearTimeout(t) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing, ep, sc, rate, useVoice, voice, playId])

  function finish() {
    setEnded(true)
    setChosen(null)
    const s = { ...seen, [ep]: true }
    setSeen(s)
  }
  function play() {
    if (ended) { setEnded(false); setPos({ ep, sc: 0 }) }
    setPlaying(true); setPlayId((x) => x + 1)
  }
  function stop() { setPlaying(false) }
  function go(e, s) { setEnded(false); setChosen(null); setPos({ ep: e, sc: s }); setPlaying(true); setPlayId((x) => x + 1) }
  function next() { if (sc < E.scenes.length - 1) go(ep, sc + 1); else { setPlaying(false); finish() } }
  function prevS() { go(ep, Math.max(0, sc - 1)) }

  useEffect(() => {
    const h = (e) => {
      if (!active || /input|select|textarea|button/i.test(e.target.tagName)) return
      if (e.key === ' ') { e.preventDefault(); playing ? stop() : play() }
      else if (e.key === 'ArrowRight') next()
      else if (e.key === 'ArrowLeft') prevS()
    }
    document.addEventListener('keydown', h)
    return () => document.removeEventListener('keydown', h)
  })

  const before = E.scenes.slice(0, sc).reduce((a, s) => a + sceneDur(s), 0)
  const ch = E.check
  if (!checkOpts[ep]) checkOpts[ep] = shuffle(ch.o.map((t, i) => ({ t, ok: i === ch.a })))
  const opts = checkOpts[ep]
  const noVoiceNote = !('speechSynthesis' in window)
    ? 'Prohlížeč neumí mluvit, video běží jako titulky.'
    : voice ? 'Mluví hlas tvého prohlížeče. Mezerník = pauza, šipky = scéna zpět/vpřed.'
    : 'Tvůj prohlížeč nemá český hlas, video běží jako titulky, které se samy posouvají. Hlas mají Chrome a Edge.'

  return (
    <section>
      <div className="card">
        <h2>Nejdřív si pusť videa. Každé má 1 až 3 minuty a na konci jednu otázku.</h2>
        <p className="muted">Graf se hýbe přesně ve chvíli, kdy se o něm mluví. Modrá = původní křivka, oranžová = posun. Přesně tak to kresli na papír.</p>
        <div className="eplist">
          {EPS.map((e, i) => (
            <button key={i} className="ep" aria-current={i === ep} onClick={() => { go(i, 0); playerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }) }}>
              <Thumb kind={e.thumb} />
              <b>{e.t}</b>
              <small>{e.s} · {mmss(epDur(e) / 1000)}</small>
              {seen[i] && <span className="seen">✓ zhlédnuto</span>}
            </button>
          ))}
        </div>
      </div>
      <div className="player" ref={playerRef}>
        <div className="ph"><span>Díl {E.s.split(' ')[0]} · {E.t}</span><span>scéna {sc + 1}/{E.scenes.length}</span></div>
        <div className="stage">
          <div className="fig"><FigView scene={scene} /></div>
          <div className="caps">
            <div className="key">{E.s}</div>
            <div className="cap">{scene.cap}</div>
            <div className="sub" dangerouslySetInnerHTML={{ __html: scene.sub || '' }} />
          </div>
        </div>
        <div className="ctl">
          <button className="b" onClick={prevS} aria-label="Předchozí scéna">◀</button>
          <button className="b main" onClick={() => (playing ? stop() : play())}>{playing ? '❚❚ Pauza' : ended ? '▶ Znovu' : '▶ Pustit'}</button>
          <button className="b" onClick={next} aria-label="Další scéna">▶▶</button>
          <button className="b" aria-pressed={useVoice} onClick={() => { setUseVoice(!useVoice); LS.set('m2v_voice', !useVoice) }} title="Hlas prohlížeče">🔊 Hlas</button>
          <select value={rate} onChange={(e) => setRate(+e.target.value)} aria-label="Rychlost">
            <option value="0.85">pomaleji</option><option value="1">normálně</option><option value="1.25">rychleji</option>
          </select>
          <div className="tl" aria-label="Časová osa videa">
            {E.scenes.map((s, i) => (
              <Seg key={i + '-' + (i === sc ? playId : 0)} flex={sceneDur(s)} active={i === sc} done={i < sc} ms={sceneDur(s) / rate} playing={playing && i === sc} onClick={() => go(ep, i)} />
            ))}
          </div>
          <span className="time">{mmss(before / 1000)} / {mmss(epDur(E) / 1000)}</span>
        </div>
      </div>
      <p className="vnote">{noVoiceNote}</p>
      {ended && (
        <div className="card check">
          <div className="tags"><span className="tag s">Rychlá kontrola po videu</span></div>
          <p className="q">{ch.q}</p>
          <div className="opts">
            {opts.map((o, i) => (
              <button key={i} className={'opt' + (chosen != null && o.ok ? ' ok' : '') + (chosen === i && !o.ok ? ' no' : '')} disabled={chosen != null} onClick={() => setChosen(i)}>{o.t}</button>
            ))}
          </div>
          {chosen != null && (
            <>
              <div className="exp">{ch.x}</div>
              <div className="row">
                {ep < EPS.length - 1 && <button className="btn" onClick={() => go(ep + 1, 0)}>▶ Další video: {EPS[ep + 1].t}</button>}
                <button className="btn ghost" onClick={() => goTest(E.test)}>Vyzkoušet v testu</button>
              </div>
            </>
          )}
        </div>
      )}
    </section>
  )
}
