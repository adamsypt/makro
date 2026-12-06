import { useEffect, useRef, useState } from 'react'
import { EPS, sceneDur } from '../data/episodes.js'
import { Graph } from '../lib/Graph.jsx'
import { LS, mmss, shuffle } from '../lib/util.js'

const BASE = import.meta.env.BASE_URL
const VOICES = [
  { k: 'vlasta', t: 'Vlasta', d: 'ženský hlas' },
  { k: 'antonin', t: 'Antonín', d: 'mužský hlas' },
  { k: 'browser', t: 'Prohlížeč', d: 'hlas prohlížeče' },
  { k: 'off', t: 'Bez hlasu', d: 'jen titulky' },
]
const REDUCE = () => matchMedia('(prefers-reduced-motion: reduce)').matches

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

const strip = (w) => w.replace(/[^\p{L}\p{N}/]/gu, '')
const KICK = [
  [/^doprava$/i, '→ doprava'], [/^doleva$/i, '← doleva'], [/^nahoru$/i, '↑ nahoru'], [/^dol[ůu]$/i, '↓ dolů'],
  [/^(roste|rostou|vzroste|vzrostou|vyleze|stoupnou|stoupne|přibude)$/i, '↑ roste'], [/^(klesá|klesne|klesnou|klesají)$/i, '↓ klesá'],
  [/^stagflace$/i, '⚠ stagflace'], [/^vytěsnění$/i, '⚠ vytěsnění'], [/^(rovnováha|rovnováhu)$/i, '● rovnováha'], [/^svislá$/i, '│ svislá'],
  [/^strmější$/i, '∠ strmější'], [/^(půjčuje|půjčku|půjčka|půjčí)$/i, '💸 půjčka'], [/^(spoří|spoření)$/i, '🏦 spoření'], [/^(schodek)$/i, '− schodek'],
  [/^(kontrola|kontrolu)$/i, '✓ kontrola'], [/^(investuj|investovat)$/i, '✓ investuj'], [/^(pozor)$/i, '⚠ pozor'], [/^(chyba|chyták)$/i, '✗ chyba'],
]
const TRIG = /^(doprava|doleva|posune|posouvá|otočí|vyleze|strmější|nahoru|dol[ůu])$/i

/** index právě mluveného slova */
const curWord = (words, t) => { if (!words || !words.length) return -1; const i = words.findIndex((w) => t < w[1]); return i < 0 ? words.length - 1 : i }

/** Křivka, o které se právě mluví: „A D“ = AD, „S R A S“ = SRAS, „S“ = S (jen velká písmena) */
function hotCurve(words, t, curves) {
  const i = curWord(words, t)
  if (i < 0) return null
  const ids = curves.map((c) => [c.id, strip((c.l || c.id).split(/[(₁₂]/)[0]).toUpperCase()])
  for (let n = 4; n >= 1; n--) {
    if (i - n + 1 < 0) continue
    const seg = words.slice(i - n + 1, i + 1).map((w) => strip(w[2]))
    if (seg.some((x) => !x)) continue
    const j = seg.join('')
    if (!/^[A-Z/]+$/.test(j)) continue
    const hit = ids.find(([, l]) => l === j)
    if (hit) return hit[0]
  }
  return null
}

/** Velký štítek, který vyskočí na klíčové slovo */
function Kicker({ words, t, playing }) {
  const i = curWord(words, t)
  if (!playing || i < 0) return null
  let last = null
  for (let j = Math.max(0, i - 12); j <= i; j++) {
    const w = strip(words[j][2]).toLowerCase()
    const k = KICK.find(([re]) => re.test(w))
    if (k && t - words[j][0] < 2.2) last = [j, k[1]]
  }
  if (!last) return null
  return <div className="kick" key={last[0]}>{last[1]}</div>
}

/** Číselná karta: řádky se odkrývají postupně, výsledek se napočítá */
function CalcView({ scene, sc, t, dur, playing }) {
  const lines = scene.card.big.split('\n'), n = lines.length
  const all = !playing || !dur
  const rAt = (i) => dur * (0.06 + (0.7 * i) / Math.max(1, n))
  const shown = all ? n : lines.filter((_, i) => t >= rAt(i)).length
  const fmtN = (v, d, sp) => v.toLocaleString('cs-CZ', { minimumFractionDigits: d, maximumFractionDigits: d }).replace(/ /g, sp ? ' ' : '')
  const render = (line, i) => {
    const eq = line.lastIndexOf('=')
    let head = line, res = null
    if (eq > 0) {
      const tail = line.slice(eq + 1).trim(), m = tail.match(/^(−|-)?(\d+(?: \d{3})*)(?:,(\d+))?\s*([%A-Za-zČ-ž]*)$/)
      if (m) {
        const v = parseFloat((m[2].replace(/ /g, '') + (m[3] ? '.' + m[3] : '')) * (m[1] ? -1 : 1)), d = m[3] ? m[3].length : 0
        const k = all ? 1 : Math.min(1, Math.max(0, (t - rAt(i)) / 0.9)), e = 1 - (1 - k) ** 3
        res = { txt: (m[1] && e > 0 ? '−' : '') + fmtN(Math.abs(v) * e, d, m[2].includes(' ')) + (m[4] ? ' ' + m[4] : ''), done: k >= 1 }
        head = line.slice(0, eq + 1)
      }
    }
    const parts = head.split(/(\d+(?: \d{3})*(?:,\d+)?)/)
    return (
      <>
        {parts.map((p, j) => (j % 2 ? <em className="num" key={j}>{p}</em> : <span key={j}>{p}</span>))}
        {res && <em className={'num res' + (res.done ? ' done' : '')}>{res.txt}</em>}
      </>
    )
  }
  return (
    <div className="bigcard calc" key={'c' + sc}>
      <div className={'big' + (scene.card.o ? ' o' : '')}>
        {lines.slice(0, shown).map((l, i) => (
          <div key={i} className={'line' + (i === shown - 1 ? ' cur' : ' old')}>{render(l, i)}</div>
        ))}
        {shown < n && <div className="line ghost">…</div>}
      </div>
      {(all || t >= dur * 0.82) && <div className="sub">{scene.card.sub}</div>}
    </div>
  )
}

/** Animovaný obrázek scény: křivky se posunou přesně na slovo, nové se nakreslí */
function FigView({ scene, sc, t, dur, words, playing }) {
  const prev = useRef({})
  const [st, setSt] = useState(null)
  useEffect(() => {
    if (scene.card) { prev.current = {}; setSt(null); return }
    const target = {}
    scene.fig.cur.forEach((x) => (target[x.id] = x))
    const from = {}, fresh = []
    for (const [id, tg] of Object.entries(target)) {
      const base = id.replace(/[₁₂12]$/, '')
      // odkud se křivka hýbe: z minulé scény, a když jsme do scény skočili, z její základní křivky (AD₁ vyjede z AD)
      const pr = prev.current[id] || prev.current[base] || (tg.k === 'BL' && prev.current.BL) || (tg.k === 'V' && id.startsWith('S') && prev.current.SI) || (base !== id && target[base]) || (tg.k === 'BL' && id !== 'BL' && target.BL) || null
      from[id] = pr ? { ...tg, p: pr.p, m: pr.m ?? tg.m } : tg
      if (!pr) fresh.push(id)
    }
    const moves = Object.keys(target).some((id) => from[id].p !== target[id].p || (target[id].m != null && from[id].m !== target[id].m))
    // kdy se má posun stát: na první „doprava / doleva / posune…“, jinak po 0,9 s
    let at = 0.9
    if (words && words.length) { const w = words.find((x) => x[0] > 0.4 && TRIG.test(strip(x[2]))); if (w) at = Math.min(w[0], (dur || 99) * 0.65) }
    setSt({ from, target, fresh, at, moves })
    prev.current = target
  }, [scene]) // eslint-disable-line react-hooks/exhaustive-deps
  if (scene.card) return <CalcView scene={scene} sc={sc} t={t} dur={dur} playing={playing} />
  if (!st) return null
  const reduce = REDUCE()
  const k = !playing || reduce ? 1 : Math.min(1, Math.max(0, (t - st.at) / 1.2)), e = k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2
  const curves = Object.keys(st.target).map((id) => {
    const a = st.from[id], b = st.target[id], mv = a.p !== b.p || (b.m != null && a.m !== b.m)
    // posunutá (oranžová) křivka se vynoří až s pohybem, do té doby leží schovaná pod původní
    return { ...b, p: a.p + (b.p - a.p) * e, m: b.m != null ? a.m + (b.m - a.m) * e : undefined, a: mv && b.c === 's' ? Math.min(1, 0.1 + e * 1.2) : b.a }
  })
  const hot = playing ? hotCurve(words, t, curves) : null
  return (
    <>
      <Graph ax={scene.fig.ax} curves={curves} eq={scene.fig.eq} pts={scene.fig.pts} dark fresh={st.fresh} animKey={sc} hot={hot} arrow={st.moves && k >= 1} />
      <Kicker words={words} t={t} playing={playing} />
    </>
  )
}

/** Segment časové osy, který se plní po dobu scény */
function Seg({ active, done, ms, playing, onClick, flex }) {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    if (!el || !active) return
    if (playing) {
      el.style.setProperty('--d', '0ms'); el.style.setProperty('--w', '0%')
      void el.offsetWidth
      el.style.setProperty('--d', ms + 'ms'); el.style.setProperty('--w', '100%')
    } else {
      const w = getComputedStyle(el, '::after').width
      el.style.setProperty('--d', '0ms'); el.style.setProperty('--w', w)
    }
  }, [active, playing, ms])
  return <i ref={ref} className={done ? 'done' : ''} style={{ flex }} onClick={onClick} />
}

/** Mluvený text se slovy, která se rozsvěcují podle hlasu */
function Spoken({ text, words, t, playing }) {
  if (!words || !words.length) return <div className="spoken"><span className={playing ? 'now' : ''}>{text}</span></div>
  // ukazuj jen větu, ve které jsme (plus zbytek řádku), ať to není zeď textu
  const cur = curWord(words, t)
  const isEnd = (w) => /[.?!]$/.test(w[2])
  let a = cur
  while (a > 0 && !isEnd(words[a - 1])) a--
  let b = cur
  while (b < words.length - 1 && !isEnd(words[b])) b++
  return (
    <div className="spoken" aria-live="off">
      {words.slice(a, b + 1).map((w, i) => (
        <span key={a + i} className={a + i < cur ? 'was' : a + i === cur && playing ? 'now' : ''}>{w[2]} </span>
      ))}
    </div>
  )
}

function Confetti() {
  if (REDUCE()) return null
  return <div className="confetti" aria-hidden="true">{Array.from({ length: 28 }, (_, i) => <i key={i} style={{ '--x': `${(i * 37) % 100}%`, '--h': (i * 53) % 360, '--d': `${(i % 7) * 0.08}s`, '--r': `${(i * 71) % 360}deg` }} />)}</div>
}

export function Videos({ pos, setPos, seen, setSeen, goTest, active, autoplay, clearPending }) {
  const { ep, sc } = pos
  const E = EPS[ep], scene = E.scenes[sc]
  const [playing, setPlaying] = useState(false)
  const [ended, setEnded] = useState(false)
  const [rate, setRate] = useState(1)
  const [voiceK, setVoiceK] = useState(() => { const v = LS.get('m2v_voice2', 'vlasta'); return VOICES.some((x) => x.k === v) ? v : 'vlasta' })
  const [sysVoice, setSysVoice] = useState(null)
  const [tim, setTim] = useState(null)
  const [t, setT] = useState(0)
  const [playId, setPlayId] = useState(0)
  const [checkOpts] = useState(() => ({}))
  const [chosen, setChosen] = useState(null)
  const [audioOk, setAudioOk] = useState(true)
  const playerRef = useRef(null), audioRef = useRef(null)
  const key = `${ep}-${sc}`
  const neural = voiceK === 'vlasta' || voiceK === 'antonin'
  const tk = neural && tim && tim[voiceK] ? tim[voiceK][key] : null
  const durOf = (e, s) => (neural && tim && tim[voiceK] && tim[voiceK][`${e}-${s}`] ? tim[voiceK][`${e}-${s}`].dur * 1000 : sceneDur(EPS[e].scenes[s]))
  const epDur = (e, i) => EPS[i].scenes.reduce((a, s, j) => a + durOf(i, j), 0)

  useEffect(() => { fetch(BASE + 'audio/timings.json').then((r) => (r.ok ? r.json() : null)).then((j) => j && setTim(j)).catch(() => {}) }, [])
  useEffect(() => {
    if (!('speechSynthesis' in window)) return
    const up = () => setSysVoice(pickVoice())
    up(); speechSynthesis.onvoiceschanged = up
    return () => { speechSynthesis.onvoiceschanged = null }
  }, [])
  useEffect(() => { if (!active) setPlaying(false) }, [active])
  useEffect(() => { if (autoplay) { setEnded(false); setChosen(null); setPlaying(true); setPlayId((x) => x + 1); clearPending() } }) // eslint-disable-line react-hooks/exhaustive-deps

  // přehrávání scény: mp3 (neuronový hlas) → nebo hlas prohlížeče + časovač → nebo jen časovač
  useEffect(() => {
    const au = audioRef.current
    if (!playing) {
      if ('speechSynthesis' in window) speechSynthesis.cancel()
      if (au) { au.pause() }
      return
    }
    let alive = true, tDone = false, sDone = false, raf
    const goNext = () => {
      if (!alive) return
      setTimeout(() => {
        if (!alive) return
        if (sc < E.scenes.length - 1) setPos({ ep, sc: sc + 1 })
        else { setPlaying(false); finish() }
      }, 450)
    }
    const advance = () => { if (tDone && sDone) goNext() }
    const fallback = () => {
      // bez mp3: časovač podle délky textu + případně hlas prohlížeče
      const dur = sceneDur(scene) / rate
      const useSys = voiceK !== 'off' && sysVoice
      sDone = !useSys
      const tm = setTimeout(() => { tDone = true; advance() }, dur)
      const t0 = performance.now()
      const tick2 = () => { if (!alive) return; setT(((performance.now() - t0) / 1000) * rate); raf = requestAnimationFrame(tick2) }
      setT(0); raf = requestAnimationFrame(tick2)
      if (useSys) {
        speechSynthesis.cancel()
        const u = new SpeechSynthesisUtterance(scene.say || scene.cap)
        u.lang = 'cs-CZ'; u.voice = sysVoice; u.rate = rate
        u.onend = u.onerror = () => { sDone = true; advance() }
        speechSynthesis.speak(u)
      }
      return () => clearTimeout(tm)
    }
    let cleanup = () => {}
    if (neural && au) {
      au.src = `${BASE}audio/${voiceK}/${key}.mp3`
      au.playbackRate = rate
      au.currentTime = 0
      setT(0)
      const onEnd = () => { tDone = sDone = true; advance() }
      const onErr = () => { if (!alive) return; setAudioOk(false); au.removeEventListener('ended', onEnd); cleanup = fallback() }
      au.addEventListener('ended', onEnd)
      au.addEventListener('error', onErr)
      au.play().then(() => setAudioOk(true)).catch(onErr)
      const tick = () => { if (!alive) return; setT(au.currentTime); raf = requestAnimationFrame(tick) }
      raf = requestAnimationFrame(tick)
      cleanup = () => { au.removeEventListener('ended', onEnd); au.removeEventListener('error', onErr); au.pause() }
    } else cleanup = fallback()
    return () => { alive = false; cancelAnimationFrame(raf); cleanup() }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing, ep, sc, rate, voiceK, sysVoice, playId])
  useEffect(() => { if (audioRef.current) audioRef.current.playbackRate = rate }, [rate])

  function finish() { setEnded(true); setChosen(null); setSeen({ ...seen, [ep]: true }) }
  function play() { if (ended) { setEnded(false); setPos({ ep, sc: 0 }) } setPlaying(true); setPlayId((x) => x + 1) }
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

  const before = E.scenes.slice(0, sc).reduce((a, s, i) => a + durOf(ep, i), 0) + (neural ? t * 1000 : 0)
  const total = E.scenes.reduce((a, s, i) => a + durOf(ep, i), 0)
  const ch = E.check
  if (!checkOpts[ep]) checkOpts[ep] = shuffle(ch.o.map((t, i) => ({ t, ok: i === ch.a })))
  const opts = checkOpts[ep]
  const note = neural
    ? audioOk ? 'Namluveno neuronovým hlasem. Mezerník = pauza, šipky = scéna zpět/vpřed, slova se rozsvěcují podle toho, co se právě říká.' : 'Zvuk se nepodařilo načíst, video běží s hlasem prohlížeče nebo jako titulky.'
    : voiceK === 'off' ? 'Bez hlasu: titulky se posouvají samy.'
    : sysVoice ? 'Mluví hlas tvého prohlížeče. Lepší jsou Vlasta a Antonín.' : 'Tvůj prohlížeč nemá český hlas, zvol Vlastu nebo Antonína.'

  return (
    <section>
      <div className="card">
        <h2>Nejdřív si pusť videa. Každé má 1 až 3 minuty a na konci jednu otázku.</h2>
        <p className="muted">Graf se hýbe přesně ve chvíli, kdy se o něm mluví. Modrá = původní křivka, oranžová = posun. Přesně tak to kresli na papír.</p>
        <div className="eplist">
          {EPS.map((e, i) => (
            <button key={i} className="ep" aria-current={i === ep} style={{ '--i': i }} onClick={() => { go(i, 0); playerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }) }}>
              <Thumb kind={e.thumb} />
              <b>{e.t}</b>
              <small>{e.s} · {mmss(epDur(e, i) / 1000)}</small>
              {seen[i] && <span className="seen">✓ zhlédnuto</span>}
            </button>
          ))}
        </div>
      </div>
      <div className={'player' + (playing ? ' live' : '')} ref={playerRef}>
        <audio ref={audioRef} preload="auto" />
        <div className="ph"><span>Díl {E.s.split(' ')[0]} · {E.t}</span><span className="dots">{E.scenes.map((_, i) => <i key={i} className={i < sc ? 'done' : i === sc ? 'now' : ''} />)}</span><span>scéna {sc + 1}/{E.scenes.length}</span></div>
        <div className="stage">
          <div className="fig" key={'f' + ep}><FigView scene={scene} sc={sc} t={t} dur={tk ? tk.dur : sceneDur(scene) / 1000} words={tk && tk.w} playing={playing} /></div>
          <div className="caps" key={'k' + key}>
            <div className="key">{E.s}</div>
            <div className="cap">{scene.cap}</div>
            <div className="sub" dangerouslySetInnerHTML={{ __html: scene.sub || '' }} />
            {neural && audioOk && <Spoken text={scene.say} words={tk && tk.w} t={t} playing={playing} />}
          </div>
        </div>
        <div className="ctl">
          <button className="b" onClick={prevS} aria-label="Předchozí scéna">◀</button>
          <button className="b main" onClick={() => (playing ? stop() : play())}>{playing ? '❚❚ Pauza' : ended ? '▶ Znovu' : '▶ Pustit'}</button>
          <button className="b" onClick={next} aria-label="Další scéna">▶▶</button>
          <select value={voiceK} onChange={(e) => { setVoiceK(e.target.value); LS.set('m2v_voice2', e.target.value); setPlayId((x) => x + 1) }} aria-label="Hlas">
            {VOICES.map((v) => <option key={v.k} value={v.k}>🔊 {v.t} · {v.d}</option>)}
          </select>
          <select value={rate} onChange={(e) => setRate(+e.target.value)} aria-label="Rychlost">
            <option value="0.85">pomaleji</option><option value="1">normálně</option><option value="1.25">rychleji</option>
          </select>
          <div className="tl" aria-label="Časová osa videa">
            {E.scenes.map((s, i) => (
              <Seg key={i + '-' + (i === sc ? playId : 0)} flex={durOf(ep, i)} active={i === sc} done={i < sc} ms={durOf(ep, i) / rate} playing={playing && i === sc} onClick={() => go(ep, i)} />
            ))}
          </div>
          <span className="time">{mmss(before / 1000)} / {mmss(total / 1000)}</span>
        </div>
      </div>
      <p className="vnote">{note}</p>
      {ended && (
        <div className="card check pop">
          {chosen != null && opts[chosen].ok && <Confetti />}
          <div className="tags"><span className="tag s">Rychlá kontrola po videu</span></div>
          <p className="q">{ch.q}</p>
          <div className="opts">
            {opts.map((o, i) => (
              <button key={i} className={'opt' + (chosen != null && o.ok ? ' ok' : '') + (chosen === i && !o.ok ? ' no' : '')} disabled={chosen != null} onClick={() => setChosen(i)}>{o.t}</button>
            ))}
          </div>
          {chosen != null && (
            <>
              <div className="exp">{opts[chosen].ok ? '✓ Přesně tak. ' : '✗ Ne. '}{ch.x}</div>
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
