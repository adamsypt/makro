// Společný grafový motor: křivky v souřadnicích 0–10, SVG 320×262.
// k: D klesající, U rostoucí, V svislá (p = x), H vodorovná (p = y), BL rozpočtová přímka (px, py, m; p = rovnoběžný posun),
// SQ odmocninová křivka sf(k) (p = výška), RAY přímka z počátku (δ+n)k (p = sklon), PE plánované výdaje v keynesiánském kříži (p = posun nahoru)
// eq: [a, b, popisek, barva, index, up] – up = id křivky, na kterou se rovnováha promítne nahoru (Solow: y* na f(k))
const KF = {
  D: (c) => (x) => 9 - 0.8 * (x - c.p),
  U: (c) => (x) => 1 + 0.8 * (x - c.p),
  H: (c) => () => c.p,
  BL: (c) => (x) => c.py - c.m * (x - c.px - c.p),
  SQ: (c) => (x) => (2.2 + 0.3 * c.p) * Math.sqrt(Math.max(x, 0)),
  RAY: (c) => (x) => (0.9 + 0.12 * c.p) * x,
  PE: (c) => (x) => 2 + 0.6 * x + 0.6 * c.p,
}
const fn = (c) => (c.k === 'V' ? null : KF[c.k](c))
export const X = (x) => 52 + x * 25.5
export const Y = (y) => 226 - y * 20.5

export function inter(a, b) {
  if (!a || !b) return null
  if (a.k === 'V' && b.k === 'V') return null
  if (a.k === 'V') return [a.p, fn(b)(a.p)]
  if (b.k === 'V') return [b.p, fn(a)(b.p)]
  const fa = fn(a), fb = fn(b), g = (x) => fa(x) - fb(x)
  let px = 0.2, pg = g(px)
  for (let x = 0.25; x <= 10.01; x += 0.05) {
    const gx = g(x)
    if (pg * gx <= 0) {
      let lo = px, hi = x
      for (let i = 0; i < 36; i++) {
        const m = (lo + hi) / 2
        if (g(lo) * g(m) <= 0) hi = m
        else lo = m
      }
      return [lo, fa(lo)]
    }
    px = x
    pg = gx
  }
  return null
}

export function pathOf(c) {
  if (c.k === 'V') return { d: `M${X(c.p)},${Y(0)}L${X(c.p)},${Y(9.6)}`, e: [c.p, 9.6] }
  const f = fn(c)
  let d = '', pen = false, e = null, st = null
  for (let x = 0.05; x <= 9.7; x += 0.05) {
    const y = f(x)
    if (y >= 0 && y <= 9.6) {
      d += (pen ? 'L' : 'M') + X(x).toFixed(1) + ',' + Y(y).toFixed(1)
      pen = true
      e = [x, y]
      if (!st) st = [x, y]
    } else pen = false
  }
  return { d, e: c.k === 'BL' ? st : e }
}

const COL = { a: 'var(--gA)', s: 'var(--gS)', g: 'var(--gG)', k: 'var(--gK)' }
let mkSeq = 0

/** ax: [xl, yl, xs, ys]; curves: [{id,k,p,l,c}]; eq: [[a,b,label,col,idx]]; pts: [{x,y,l,c}] */
export function Graph({ ax, curves, eq = [], pts = [], movable = [], dark = false, onGrab, fresh = [], animKey = 0, hot = null, arrow = false, blind = false }) {
  // blind: popisky schované, křivky jen očíslované (úloha „popiš osy a křivky“)
  const [xl, yl, xs, ys] = blind ? ['? (vodorovná osa)', '? (svislá osa)', '', ''] : [ax[0], ax[1], ax[2] || '', ax[3] || '']
  const mk = 'mk' + (dark ? 'd' : 'l')
  const style = dark
    ? { '--gA': '#8fb4ff', '--gS': '#ffa06a', '--gG': '#6fe09a', '--gK': '#f2f5fb', '--gGrid': 'rgba(255,255,255,.12)' }
    : { '--gA': 'var(--accent)', '--gS': 'var(--shift)', '--gG': 'var(--good)', '--gK': 'var(--ink)', '--gGrid': 'var(--grid)' }
  const byId = {}
  curves.forEach((c) => (byId[c.id] = c))
  // popisky na ose x u rovnováh s vlastním jménem (S, I): když padnou na stejné místo, sloučí se do „S = I“
  const xlab = eq.map(() => null), xpos = eq.map(([a, b, , , idx = '', , xl]) => { if (!xl || blind) return null; const q = inter(byId[a], byId[b]); return q ? { x: q[0], t: xl + idx } : null })
  xpos.forEach((p, i) => { if (!p) return; const j = xpos.findIndex((o, k) => k < i && o && Math.abs(o.x - p.x) < 0.35); if (j >= 0) xlab[j] = xlab[j] + ' = ' + p.t; else xlab[i] = p.t })
  const grid = []
  for (let i = 1; i <= 9; i++) {
    grid.push(<line key={'v' + i} x1={X(i)} y1={Y(0)} x2={X(i)} y2={Y(9.8)} stroke="var(--gGrid)" />)
    grid.push(<line key={'h' + i} x1={X(0)} y1={Y(i)} x2={X(9.9)} y2={Y(i)} stroke="var(--gGrid)" />)
  }
  return (
    <svg viewBox="0 0 320 262" role="img" aria-label={`Graf ${yl} na ${xl}`} style={style}>
      {grid}
      <defs>
        <marker id={mk} viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M0,0L8,4L0,8z" fill="var(--gK)" />
        </marker>
        <marker id={mk + 's'} viewBox="0 0 8 8" refX="6" refY="4" markerWidth="5" markerHeight="5" orient="auto">
          <path d="M0,0L8,4L0,8z" fill="var(--gS)" />
        </marker>
      </defs>
      <line x1={X(0)} y1={Y(0)} x2={X(10.4)} y2={Y(0)} stroke="var(--gK)" strokeWidth="1.4" markerEnd={`url(#${mk})`} />
      <line x1={X(0)} y1={Y(0)} x2={X(0)} y2={Y(10.3)} stroke="var(--gK)" strokeWidth="1.4" markerEnd={`url(#${mk})`} />
      {xl && (
        <text className={dark ? 'writein' : undefined} x={X(10.4)} y={Y(0) + 20} textAnchor="end" fontSize="10.5" fontWeight="700" fill="var(--gK)" fontFamily="Source Sans 3,sans-serif">
          {xl}
        </text>
      )}
      {yl && (
        <text className={dark ? 'writein d2' : undefined} x={X(0) + 7} y={Y(10.3) + 5} fontSize="10.5" fontWeight="700" fill="var(--gK)" fontFamily="Source Sans 3,sans-serif">
          {yl}
        </text>
      )}
      {curves.map((c) => {
        const col = COL[c.c || 'a'], p = pathOf(c)
        const lx = p.e ? Math.min(X(p.e[0]) + 4, 306) : 0
        return (
          <g key={c.id}>
            {hot === c.id && <path d={p.d} fill="none" stroke={col} strokeWidth="12" opacity=".28" className="halo" />}
            <path key={fresh.includes(c.id) ? 'n' + animKey : 'p'} className={(fresh.includes(c.id) ? (c.c === 's' || c.c === 'g' ? 'fadein' : 'draw') : '') + (hot === c.id ? ' hot' : '')} d={p.d} fill="none" stroke={col} strokeWidth={hot === c.id ? 3.6 : 2.4} strokeDasharray={c.c === 's' || c.c === 'g' ? '7 4' : undefined} opacity={c.a ?? 1} pathLength={fresh.includes(c.id) && c.c !== 's' && c.c !== 'g' ? 1 : undefined} />
            {movable.includes(c.id) && (
              <path className="grab" d={p.d} fill="none" stroke="transparent" strokeWidth="18" onPointerDown={(e) => onGrab && onGrab(c.id, e)} />
            )}
            {p.e && c.l && (
              <text x={lx} y={Y(p.e[1]) - 5} textAnchor={lx > 290 ? 'end' : 'start'} fontSize={hot === c.id ? 13 : 10.5} key={dark && fresh.includes(c.id) ? 'w' + animKey : 'l'} className={(hot === c.id ? 'hotl' : '') + (dark && fresh.includes(c.id) ? ' writein d3' : '')} fontWeight="700" fill={col} fontFamily="JetBrains Mono,monospace" opacity={c.a ?? 1}>
                {blind ? CIRC[curves.indexOf(c)] || '?' : c.l}
              </text>
            )}
          </g>
        )
      })}
      {(() => {
        if (!arrow || eq.length < 2) return null
        const a = inter(byId[eq[0][0]], byId[eq[0][1]]), b = inter(byId[eq[eq.length - 1][0]], byId[eq[eq.length - 1][1]])
        if (!a || !b) return null
        const mx = (X(a[0]) + X(b[0])) / 2 + (Y(a[1]) - Y(b[1])) * 0.35, my = (Y(a[1]) + Y(b[1])) / 2 + (X(b[0]) - X(a[0])) * 0.35
        return <path key={'ar' + animKey} className="shiftarrow" d={`M${X(a[0])},${Y(a[1])}Q${mx},${my} ${X(b[0])},${Y(b[1])}`} fill="none" stroke="var(--gS)" strokeWidth="2.2" markerEnd={`url(#${mk}s)`} pathLength="1" />
      })()}
      {eq.map(([a, b, lab, col = 'a', idx = '', up = null, xl = null], i) => {
        const q = inter(byId[a], byId[b])
        if (!q) return null
        const [x, y] = q, cc = COL[col], upc = up && byId[up], yu = upc ? fn(upc)(x) : null
        return (
          <g key={'e' + i}>
            {upc && yu <= 9.6 && (
              <>
                <line x1={X(x)} y1={Y(y)} x2={X(x)} y2={Y(yu)} stroke={cc} strokeDasharray="2 3" className="proj" />
                <line x1={X(x)} y1={Y(yu)} x2={X(0)} y2={Y(yu)} stroke={cc} strokeDasharray="2 3" className="proj" />
                <circle cx={X(x)} cy={Y(yu)} r="4" fill={cc} className="eqdot" />
                {!blind && <text x={X(0) - 4} y={Y(yu) + 3} textAnchor="end" fontSize="9.5" fontWeight="700" fill={cc} fontFamily="JetBrains Mono,monospace">{'y*' + idx}</text>}
              </>
            )}
            <line x1={X(x)} y1={Y(y)} x2={X(x)} y2={Y(0)} stroke={cc} strokeDasharray="2 3" className="proj" />
            {!upc && <line x1={X(x)} y1={Y(y)} x2={X(0)} y2={Y(y)} stroke={cc} strokeDasharray="2 3" className="proj" />}
            <circle cx={X(x)} cy={Y(y)} r="4.5" fill={cc} className="eqdot" key={'d' + animKey + i} />
            {dark && <circle cx={X(x)} cy={Y(y)} r="4.5" fill="none" stroke={cc} className="eqring" key={'r' + animKey + i} />}
            {lab && !blind && (
              <text x={X(x) + 7} y={Y(y) + 15} fontSize="10.5" fontWeight="700" fill={cc} fontFamily="JetBrains Mono,monospace">
                {lab}
              </text>
            )}
            {(xl ? xlab[i] : xs) && (
              <text x={X(x)} y={Y(0) + 12} textAnchor="middle" fontSize="9.5" fill={cc} fontFamily="JetBrains Mono,monospace">
                {xl ? xlab[i] : xs + idx}
              </text>
            )}
            {ys && !upc && (
              <text x={X(0) - 4} y={Y(y) + 3} textAnchor="end" fontSize="9.5" fill={cc} fontFamily="JetBrains Mono,monospace">
                {ys + idx}
              </text>
            )}
          </g>
        )
      })}
      {pts.map((p, i) => {
        const cc = COL[p.c || 'k']
        return (
          <g key={'p' + i}>
            <circle cx={X(p.x)} cy={Y(p.y)} r="4.5" fill={cc} />
            <text x={X(p.x) + 7} y={Y(p.y) - 7} fontSize="10" fontWeight="700" fill={cc} fontFamily="JetBrains Mono,monospace">
              {p.l}
            </text>
          </g>
        )
      })}
    </svg>
  )
}

export const CIRC = ['①', '②', '③', '④', '⑤']
export const AX = {
  asad: ['Y (produkt)', 'P (cenová hladina)', 'Y', 'P'],
  lf: ['S, I (zapůjčitelné fondy)', 'r (reálný úrok)', 'S=I', 'r'],
  mm: ['M/P (reálné peníze)', 'r (úrok)', 'M/P', 'r'],
  ext: ['NX (čistý export)', 'ε (reálný kurz, ↑ = silnější měna)', 'NX', 'ε'],
  mz: ['C₁ (spotřeba dnes)', 'C₂ (spotřeba zítra)', 'C₁', 'C₂'],
  so: ['k (kapitál na pracovníka)', 'y, i (na pracovníka)', 'k*', 'i'],
  il: ['Y (produkt)', 'r (úroková míra)', 'Y', 'r'],
  mf: ['Y (produkt)', 'ε (kurz, ↑ = silnější měna)', 'Y', 'ε'],
  kc: ['Y (produkt = důchod)', 'PE (plánované výdaje)', 'Y', 'PE'],
  lfo: ['S, I (zapůjčitelné fondy)', 'r (reálná úroková míra)', '', ''],
}
export const dirWordFor = (k, d) => (k === 'SQ' || k === 'PE' || k === 'H' ? (d > 0 ? 'nahoru' : 'dolů') : k === 'RAY' ? (d > 0 ? 'strměji (nahoru)' : 'plošeji (dolů)') : d > 0 ? 'doprava' : 'doleva')
export const c = (id, k, p, l, col = 'a', extra = {}) => ({ id, k, p, l, c: col, ...extra })
