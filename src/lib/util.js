export const fmt = (x, d = 2) =>
  (Math.round(x * 10 ** d) / 10 ** d).toLocaleString('cs-CZ', { maximumFractionDigits: d })
export const pick = (a) => a[Math.floor(Math.random() * a.length)]
export const R = (a, b, s = 1) => {
  const r = []
  for (let x = a; x <= b + 1e-9; x += s) r.push(Math.round(x * 1000) / 1000)
  return r
}
export const shuffle = (a) => {
  a = a.slice()
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}
export const num = (v) => parseFloat(String(v).replace(/\s/g, '').replace(',', '.').replace('−', '-'))
export const close = (v, a) => Math.abs(v - a) <= Math.max(Math.abs(a) * 0.01, 0.051)
export const LS = {
  get(k, d) {
    try {
      const v = JSON.parse(localStorage.getItem(k))
      return v == null ? d : v
    } catch {
      return d
    }
  },
  set(k, v) {
    try {
      localStorage.setItem(k, JSON.stringify(v))
    } catch {
      /* úložiště nemusí být k dispozici */
    }
  },
}
export const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`
export const clone = (o) => JSON.parse(JSON.stringify(o))

// Seedovaný generátor (mulberry32): stejná varianta písemky = stejné zadání.
export const hashStr = (s) => { let h = 1779033703 ^ s.length; for (let i = 0; i < s.length; i++) { h = Math.imul(h ^ s.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19) } return (h >>> 0) }
export const withSeed = (seed, fn) => {
  if (seed == null) return fn()
  let a = hashStr(String(seed)) || 1
  const rnd = () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
  const orig = Math.random
  Math.random = rnd
  try { return fn() } finally { Math.random = orig }
}
