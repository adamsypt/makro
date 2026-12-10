import { useEffect, useState } from 'react'
import { Videos } from './components/Videos.jsx'
import { Test } from './components/Test.jsx'
import { EPS } from './data/episodes.js'
import { LS, fmt } from './lib/util.js'

const tabFromHash = () => (location.hash.slice(1) === 'test' ? 'test' : 'videa')

export default function App() {
  const [tab, setTabState] = useState(tabFromHash)
  const [pos, setPosState] = useState(() => {
    const p = LS.get('m2v_pos', { ep: 0, sc: 0 })
    return EPS[p.ep] ? { ep: p.ep, sc: Math.min(p.sc || 0, EPS[p.ep].scenes.length - 1) } : { ep: 0, sc: 0 }
  })
  const [seen, setSeenState] = useState(() => LS.get('m2v_seen', {}))
  const [pending, setPending] = useState(null)
  const [, bump] = useState(0)
  const setPos = (p) => { setPosState(p); LS.set('m2v_pos', p) }
  const setSeen = (s) => { setSeenState(s); LS.set('m2v_seen', s) }
  const setTab = (t) => { setTabState(t); if (location.hash !== '#' + t) history.replaceState(null, '', '#' + t) }
  useEffect(() => { const h = () => setTabState(tabFromHash()); window.addEventListener('hashchange', h); return () => window.removeEventListener('hashchange', h) }, [])

  const goVideo = (ep, sc = 0) => { setTab('videa'); setPos({ ep, sc }); setPending({ play: true }); window.scrollTo({ top: 0, behavior: 'smooth' }) }
  const goTest = (mode) => { setTab('test'); setPending({ test: mode }) }
  const seenCount = Object.keys(seen).length, best = LS.get('m2v_best', 0), best2 = LS.get('m2v_best2', 0), bestZ = LS.get('m2v_bestZ', 0)

  return (
    <>
      <header>
        <div className="head">
          <div className="toprow">
            <h1>Makro 2 videa a test<small>1. a 2. písemka</small></h1>
            <span className="deadline">pá 11. 12. · P 384 · 1. písemka 11:00, 2. písemka 12:00</span>
          </div>
          <div className="navrow">
            <nav role="tablist">
              <button role="tab" aria-selected={tab === 'videa'} onClick={() => setTab('videa')}>1. Videa</button>
              <button role="tab" aria-selected={tab === 'test'} onClick={() => setTab('test')}>2. Test</button>
            </nav>
            <div className="stats">
              <span><b>{seenCount}</b>/{EPS.length} videí</span>
              <span>1. písemka <b>{best ? fmt(best, 1) : '–'}</b>/25</span>
              <span>2. písemka <b>{best2 ? fmt(best2, 1) : '–'}</b>/25</span>
              <span>zápočet <b>{bestZ ? fmt(bestZ, 1) : '–'}</b>/50</span>
            </div>
          </div>
        </div>
      </header>
      <main className="wrap">
        <div hidden={tab !== 'videa'}>
          <Videos pos={pos} setPos={setPos} seen={seen} setSeen={setSeen} goTest={goTest} active={tab === 'videa'} autoplay={pending && pending.play} clearPending={() => setPending(null)} />
        </div>
        <div hidden={tab !== 'test'}>
          <Test goVideo={goVideo} pending={pending && pending.test} clearPending={() => setPending(null)} onResult={() => bump((x) => x + 1)} />
        </div>
      </main>
      <footer className="foot">Podle podkladů z cvičení 2 až 6 (1. písemka) a 8 až 11 (2. písemka), makP, VUT FP. Výsledky a rozkoukaná videa se ukládají jen v tomhle prohlížeči.</footer>
    </>
  )
}
