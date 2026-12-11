import { useEffect, useState } from 'react'
import { AUTO, PODO } from '../data/zapocet.js'
import { QPOOL2 } from '../data/quiz.js'
import { EPS } from '../data/episodes.js'
import { LS, shuffle } from '../lib/util.js'

// Dril po sadách: 10 otázek pořád dokola, dokud každou nedáš dvakrát po sobě. Pak další desítka.
// Krabičky: správně = o krabičku výš, špatně = zpátky na nulu. Od krabičky 2 to „umíš“.
const KNOWN = 2
function mkPool(list, key, setKey, ord) {
  const sets = []
  for (let i = 0; i < ord.length; i += 10) sets.push(ord.slice(i, i + 10).map((q) => q.id))
  // zbytek pod 5 otázek nepatří do vlastní sady, přidá se k poslední
  if (sets.length > 1 && sets[sets.length - 1].length < 5) sets[sets.length - 2].push(...sets.pop())
  return { list, key, setKey, sets }
}
// autoškola: nejdřív otázky ze zápočtů, pak střídavě ANO/NE a a–e
const SRC = AUTO.filter((q) => q.src), RY = AUTO.filter((q) => !q.src && q.k === 'yn'), RA = AUTO.filter((q) => !q.src && q.k === 'abc')
const ORDER = [...SRC]
for (let i = 0; i < Math.max(RY.length, RA.length); i++) { if (RY[i]) ORDER.push(RY[i]); if (RA[i]) ORDER.push(RA[i]) }
// autoškola jen na Kájiny okruhy (Solow, multiplikátor, IS-LM, Mundell-Fleming): otázky z „Kájina zadání“
const KQ = QPOOL2.map((q, i) => ({ id: 'kq' + i, k: 'abc', q: q.q, o: q.o, a: 0, x: q.x, ep: q.ep ?? null, sc: q.sc || 0 }))
export const KAJA_POOL = { ...mkPool(KQ, 'm2v_kq', 'm2v_kqSet', KQ), title: 'Autoškola: Kájiny okruhy', setNote: () => ' · Solow, multiplikátor, IS-LM, M-F', intro: 'Jen okruhy, které padly u Káji. Stejná desítka dokola, dokud ji neumíš.' }
// hlavní autoškola: nejdřív Kájino zadání (3 sady), pak otázky ze starých zápočtů
const KSETS = mkPool(KQ, '', '', KQ).sets, OSETS = mkPool(AUTO, '', '', ORDER).sets
export const AUTO_POOL = { list: [...KQ, ...AUTO], key: 'm2v_auto', setKey: 'm2v_autoSet2', sets: [...KSETS, ...OSETS], title: 'Autoškola po desítkách', setNote: (si) => (si < KSETS.length ? ' · Kájino zadání' : si < KSETS.length + 2 ? ' · ze starých zápočtů' : ''), intro: 'Sady 1–3 jsou otázky z Kájina zadání, pak otázky ze starých zápočtů. Stejných 10 otázek dokola, dokud každou nedáš dvakrát po sobě. Pak další desítka.' }
// podotázky ke Kájiným grafům: pořadí Solow, kříž a multiplikátor, IS-LM, Mundell-Fleming
export const PODO_POOL = { ...mkPool(PODO, 'm2v_podo', 'm2v_podoSet', PODO), title: 'Podotázky po desítkách', setNote: (si) => { const g = PODO.find((q) => q.id === PODO_POOL.sets[si][0]); return g ? ' · ' + g.grp : '' }, intro: 'Co se stane s k*, y*, Y, r, ε a NX, tabulka u Solowa, multiplikátor a účinnost politiky. Stejná desítka dokola, dokud ji neumíš.' }
const known = (b, id) => (b[id] || 0) >= KNOWN
const setDone = (P, b, si) => P.sets[si].every((id) => known(b, id))

export const poolStats = (P) => {
  const b = LS.get(P.key, {})
  return { known: P.list.filter((q) => known(b, q.id)).length, seen: P.list.filter((q) => b[q.id] != null).length, total: P.list.length, sets: P.sets.length, setsDone: P.sets.filter((_, i) => setDone(P, b, i)).length }
}
export const autoStats = () => poolStats(AUTO_POOL)
// a–e zamíchat, ať se učíš obsah a ne písmeno; „nic z výše uvedeného“ zůstane poslední
const order = (q) => {
  const o = q.o.map((t, j) => ({ t, ok: j === q.a }))
  if (q.k === 'yn') return o
  const keep = o.filter((x) => /výše|uveden/.test(x.t))
  return [...shuffle(o.filter((x) => !keep.includes(x))), ...keep]
}
const mkCur = (P, id) => { const q = P.list.find((x) => x.id === id); return { q, opts: order(q), pick: null } }
// si = -1: „moje chyby“ (nejvýš 10 otázek, které naposledy nevyšly)
const idsOf = (P, si, b) => (si < 0 ? P.list.filter((q) => b[q.id] === 0).map((q) => q.id).slice(0, 10) : P.sets[si])
function round(P, si, b, no, all = false) {
  const ids = shuffle(idsOf(P, si, b).filter((id) => all || !known(b, id)))
  if (!ids.length) return { si, no, phase: 'done', queue: [], ok: 0, total: 0, cur: null }
  return { si, no, phase: 'q', queue: ids.slice(1), ok: 0, total: ids.length, cur: mkCur(P, ids[0]) }
}
const firstOpen = (P, b) => { const i = P.sets.findIndex((_, k) => !setDone(P, b, k)); return i < 0 ? 0 : i }

export function Drill({ pool = AUTO_POOL, goVideo, onBack, onDraw, doneLabel = 'Kreslení: Solow ▶' }) {
  const P = pool, SETS = P.sets, ALL = P.list, KEY = P.key
  const [b, setB] = useState(() => LS.get(KEY, {}))
  const [S, setS] = useState(() => { const bb = LS.get(KEY, {}); const si = LS.get(P.setKey, null); return round(P, si != null && si < SETS.length && !setDone(P, bb, si) ? si : firstOpen(P, bb), bb, 1) })
  const [sess, setSess] = useState({ n: 0, ok: 0 })

  const go = (si, all = false) => { if (si >= 0) LS.set(P.setKey, si); setS(round(P, si, b, si === S.si ? S.no + 1 : 1, all)) }
  function answer(j) {
    if (S.phase !== 'q' || S.cur.pick != null) return
    const ok = S.cur.opts[j].ok, id = S.cur.q.id
    const nb = { ...b, [id]: ok ? Math.min((b[id] ?? 0) + 1, 5) : 0 }
    setB(nb); LS.set(KEY, nb)
    setS({ ...S, ok: S.ok + (ok ? 1 : 0), cur: { ...S.cur, pick: j } })
    setSess((s) => ({ n: s.n + 1, ok: s.ok + (ok ? 1 : 0) }))
  }
  function next() {
    if (S.queue.length) setS({ ...S, cur: mkCur(P, S.queue[0]), queue: S.queue.slice(1) })
    else setS({ ...S, phase: 'end', cur: null })
  }
  const left = S.si >= 0 ? SETS[S.si].filter((id) => !known(b, id)).length : ALL.filter((q) => b[q.id] === 0).length
  const nextSet = SETS.findIndex((_, k) => k > S.si && !setDone(P, b, k)), nextSi = nextSet >= 0 ? nextSet : firstOpen(P, b)
  const primary = () => { if (S.phase === 'q') { if (S.cur.pick != null) next() } else if (left === 0 || S.phase === 'done') go(S.si < 0 ? firstOpen(P, b) : nextSi); else go(S.si) }

  // klávesnice: 1–5 nebo a–e vybere, A/N u ANO/NE, Enter = dál
  useEffect(() => {
    const h = (e) => {
      if (e.target.tagName === 'INPUT' || e.metaKey || e.ctrlKey || e.altKey) return
      const k = e.key.toLowerCase()
      if (S.phase === 'q' && S.cur.pick == null) {
        let j = '12345'.indexOf(k)
        if (j < 0 && S.cur.q.k === 'abc') j = 'abcde'.indexOf(k)
        if (j < 0 && S.cur.q.k === 'yn') j = k === 'a' ? 0 : k === 'n' ? 1 : -1
        if (j >= 0 && j < S.cur.opts.length) { e.preventDefault(); answer(j) }
      } else if (k === 'enter' || k === ' ') { e.preventDefault(); primary() }
    }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  })

  const total = ALL.filter((q) => known(b, q.id)).length
  const q = S.cur && S.cur.q, box = q ? b[q.id] : null
  const setLabel = S.si < 0 ? 'Moje chyby' : `Sada ${S.si + 1} z ${SETS.length}${P.setNote(S.si)}`
  const inSet = idsOf(P, S.si, b)

  return (
    <section>
      <div className="card drill">
        <div className="dtop">
          <button className="btn ghost sm" onClick={onBack}>← Zpět</button>
          <h2>{P.title}</h2>
          <span className="muted">dnes {sess.n} odpovědí · {sess.ok} správně</span>
        </div>
        <div className="zbar big" aria-label={`umíš ${total} z ${ALL.length}`}><i style={{ width: (total / ALL.length) * 100 + '%' }} /></div>
        <p className="muted small">Celkem umíš <b>{total}</b> z {ALL.length}. {P.intro} Klávesy: 1–5 nebo a–e, A/N, Enter = dál.</p>
        <div className="sets" role="group" aria-label="Sady">
          {SETS.map((ids, i) => { const k = ids.filter((id) => known(b, id)).length; return (
            <button key={i} className={'setchip' + (k === ids.length ? ' ok' : '')} aria-pressed={S.si === i} onClick={() => go(i)} title={P.setNote(i).replace(' · ', '')}>
              <b>{i + 1}</b><small>{k === ids.length ? '✓' : `${k}/${ids.length}`}</small>
            </button>
          ) })}
          <button className="setchip bad" aria-pressed={S.si < 0} onClick={() => go(-1)}><b>✗</b><small>chyby</small></button>
        </div>
        <div className="setline">
          <span className="tag">{setLabel}</span>
          {S.phase === 'q' && <span className="muted">kolo {S.no} · otázka {S.total - S.queue.length} z {S.total}</span>}
          <span className="sdots" aria-hidden="true">{inSet.map((id) => <i key={id} className={(known(b, id) ? 'k' : b[id] === 0 ? 'x' : (b[id] || 0) >= 1 ? 'h' : '') + (q && q.id === id ? ' cur' : '')} />)}</span>
        </div>

        {S.phase === 'q' && (
          <div className="dq" key={q.id + ':' + sess.n}>
            <div className="tags">
              <span className="tag">{(q.k === 'yn' ? 'ANO / NE' : 'a–e') + (P === AUTO_POOL && !q.id.startsWith('kq') ? (q.k === 'yn' ? ' · 2 b' : ' · 3 b') : '')}</span>
              {q.src && <span className="tag s">padlo ve variantě {q.src}</span>}
              <span className="dots" title="kolikrát po sobě správně">{[0, 1].map((i) => <i key={i} className={(box || 0) > i ? 'on' : ''} />)}{box == null ? <small>nová</small> : null}</span>
            </div>
            <p className="q big">{q.q}</p>
            <div className={'opts' + (q.k === 'yn' ? ' yn' : '')}>
              {S.cur.opts.map((o, j) => (
                <button key={j} className={'opt' + (S.cur.pick != null && o.ok ? ' ok' : '') + (S.cur.pick === j && !o.ok ? ' no' : '')} disabled={S.cur.pick != null} onClick={() => answer(j)}>
                  {q.k === 'abc' && <span className="let">{'abcde'[j]})</span>}{o.t}
                </button>
              ))}
            </div>
            {S.cur.pick != null && (
              <div className={'exp ' + (S.cur.opts[S.cur.pick].ok ? 'good' : 'bad')}>
                <b>{S.cur.opts[S.cur.pick].ok ? '✓ Správně.' : '✗ Špatně. Správně je: ' + S.cur.opts.find((o) => o.ok).t + '.'}</b>
                <span>{q.x}</span>
                <div className="row">
                  <button className="btn" autoFocus onClick={next}>{S.queue.length ? 'Další otázka ▶' : 'Konec kola ▶'}</button>
                  {q.ep != null && EPS[q.ep] && <button className="btn ghost sm" onClick={() => goVideo(q.ep, q.sc || 0)}>▶ Video: {EPS[q.ep].t}</button>}
                </div>
              </div>
            )}
          </div>
        )}

        {S.phase !== 'q' && (
          <div className={'roundend' + (left === 0 || S.phase === 'done' ? ' ok' : '')}>
            {S.phase === 'end' && <p className="q big">Kolo {S.no}: {S.ok} z {S.total} správně.</p>}
            {left === 0 || S.phase === 'done' ? (
              <>
                <p><b>{S.si < 0 ? 'Chyby jsou vychytané.' : `Sada ${S.si + 1} je hotová ✓`}</b> {total === ALL.length ? 'Umíš úplně všechno.' : 'Jdi na další desítku. Až projedeš všechny, vrať se k sadám s nejmenším počtem.'}</p>
                <div className="row">
                  <button className="btn" autoFocus onClick={() => go(S.si < 0 ? firstOpen(P, b) : nextSi)}>{`Sada ${(S.si < 0 ? firstOpen(P, b) : nextSi) + 1} ▶`}</button>
                  {S.si >= 0 && <button className="btn ghost" onClick={() => go(S.si, true)}>Projet celou sadu {S.si + 1} ještě jednou</button>}
                  {total === ALL.length && onDraw && <button className="btn ghost" onClick={onDraw}>{doneLabel}</button>}
                </div>
              </>
            ) : (
              <>
                <p>Ještě <b>{left}</b> {left === 1 ? 'otázka' : left < 5 ? 'otázky' : 'otázek'} z téhle desítky nemáš dvakrát po sobě. Další kolo je jen z nich.</p>
                <div className="row"><button className="btn" autoFocus onClick={() => go(S.si)}>Další kolo ▶</button></div>
              </>
            )}
          </div>
        )}

        <div className="row">
          <button className="btn ghost sm" onClick={() => { if (window.confirm('Smazat postup v tomhle cvičení a začít od nuly?')) { setB({}); LS.set(KEY, {}); LS.set(P.setKey, 0); setSess({ n: 0, ok: 0 }); setS(round(P, 0, {}, 1)) } }}>Začít od nuly</button>
        </div>
      </div>
    </section>
  )
}
