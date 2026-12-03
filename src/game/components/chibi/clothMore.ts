import type { BufferGeometry } from 'three'
import type { Outfit } from '../../../data/npcs'
import type { ShapeItem } from '../../scenes/shared/Shapes'
import { lightness as shade } from './face'
import { clamp01, lerp, smooth } from './geom'
import { SHIN } from './rig'

/**
 * 1.52 (user: "thêm càng nhiều quần áo càng tốt") more cuts for cloth.ts: traditional dress (yếm, áo tứ thân, áo Nhật Bình,
 * kimono, hanbok, sườn xám), everyday (crop top, blouse, turtleneck, vest, denim and varsity jackets, trench coat, raincoat,
 * tracksuit, football shirt, sailor blouse) and party wear (ball gown, Santa coat, onesie); more trousers, skirts, shoes and
 * bags. cloth.ts passes its tools in a `Kit`, so the shapes here follow the same body surface and the same caches.
 */
export interface Patch {
  top: number
  bottom: number
  left: (y: number) => number
  right: (y: number) => number
  centre?: number
  surf?: (y: number) => number
  lift?: number
  puff?: number
  thick?: number
  nu?: number
  nv?: number
}
export interface Kit {
  o: Outfit
  s: ShapeItem[]
  top: string
  bottom: string
  kk: number
  /** Skip tiny details in the outline mesh. */
  fine: boolean
  hem: number
  shirtR: (y: number) => number
  bodyR: (y: number, bulk?: number) => number
  P: (key: string, spec: Patch, color: string) => void
  geo: (key: string, make: () => BufferGeometry) => BufferGeometry
  lathe: (profile: [number, number][], pleats?: { n: number; depth: (y: number) => number }, inside?: boolean) => BufferGeometry
  ring: (r: number, y: number, tube: number, tall?: number) => BufferGeometry
  skirt: (waist: number, hem: number, rWaist: number, rHem: number, pleats: number, depth: number, inside: boolean) => BufferGeometry
  panel: (side: number) => BufferGeometry
  dot: (a: number, y: number, size: [number, number, number], color: string, lift?: number) => ShapeItem
  neckRib: (color: string, r?: number, tube?: number) => void
}

interface Cut {
  hem: number
  ease: number
  flare: number
  quilt?: number
}
export const MORE_CUTS: Record<string, Cut> = {
  crop: { hem: -0.015, ease: 0.006, flare: 0.006 },
  offShoulder: { hem: -0.13, ease: 0.005, flare: 0.012 },
  turtleneck: { hem: -0.14, ease: 0.008, flare: 0.006 },
  blouse: { hem: -0.12, ease: 0.008, flare: 0.016 },
  vest: { hem: -0.13, ease: 0.01, flare: 0.006 },
  trench: { hem: -0.12, ease: 0.016, flare: 0.004 },
  denim: { hem: -0.12, ease: 0.014, flare: 0.004 },
  varsity: { hem: -0.14, ease: 0.018, flare: 0.002 },
  raincoat: { hem: -0.14, ease: 0.022, flare: 0.03 },
  kimono: { hem: -0.1, ease: 0.01, flare: 0.004 },
  hanbok: { hem: 0.02, ease: 0.012, flare: 0.01 },
  qipao: { hem: -0.1, ease: 0.003, flare: 0 },
  sailor: { hem: -0.12, ease: 0.008, flare: 0.012 },
  jersey: { hem: -0.15, ease: 0.01, flare: 0.016 },
  track: { hem: -0.15, ease: 0.014, flare: 0.002 },
  gown: { hem: -0.08, ease: 0.003, flare: 0 },
  tuThan: { hem: -0.1, ease: 0.006, flare: 0.004 },
  yem: { hem: -0.1, ease: 0.002, flare: 0 },
  nhatBinh: { hem: -0.12, ease: 0.012, flare: 0.02 },
  santa: { hem: -0.14, ease: 0.02, flare: 0.02 },
  onesie: { hem: -0.16, ease: 0.02, flare: 0.004 },
}
/** Slightly fuller bodies. */
export const MORE_BULK: Record<string, number> = { varsity: 1.03, raincoat: 1.04, santa: 1.05, onesie: 1.05, track: 1.02 }

/** One-piece clothes bring their own lower half: the bottom they force, and whether it takes the colour of the top. */
export function forcedBottom(top: string): { bottom: string; same: boolean } | null {
  if (top === 'onesie') return { bottom: 'pants', same: true }
  if (top === 'nhatBinh') return { bottom: 'widePants', same: false }
  if (top === 'kimono' || top === 'qipao' || top === 'gown') return { bottom: 'bare', same: true }
  if (top === 'hanbok' || top === 'tuThan') return { bottom: 'bare', same: false }
  return null
}

interface Cover {
  to: number
  color: string
  ease: (y: number) => number
  lip?: number
  cuff?: { h: number; color: string; extra: number }
  patches?: { from: number; to: number; color: string; extra: number }[]
}

/** Sleeves of the new cuts (undefined = not one of mine). */
export function moreSleeve(top: string, o: Outfit): Cover | null | undefined {
  const c = o.shirt
  const alt = o.patternColor ?? '#ffffff'
  const long = (extra = 0.01, color = c, cuff = shade(color, -0.07)): Cover => ({ to: 0.37, color, ease: (y) => extra + 0.005 * smooth(0.5, 0.4, y), cuff: { h: 0.028, color: cuff, extra: 0.002 } })
  switch (top) {
    case 'offShoulder':
    case 'yem':
    case 'gown':
      return null
    case 'crop':
    case 'jersey':
      return { to: 0.56, color: c, ease: (y) => 0.015 + 0.012 * smooth(0.64, 0.56, y), cuff: { h: 0.014, color: top === 'jersey' ? alt : shade(c, -0.08), extra: 0.002 } }
    case 'sailor':
      return { to: 0.56, color: c, ease: (y) => 0.015 + 0.014 * smooth(0.64, 0.56, y), cuff: { h: 0.022, color: alt, extra: 0.002 } }
    case 'qipao':
      return { to: 0.605, color: c, ease: () => 0.01, lip: 0.002 }
    case 'blouse':
      return { to: 0.56, color: c, ease: (y) => 0.012 + 0.04 * Math.sin(clamp01((0.67 - y) / 0.11) * Math.PI), cuff: { h: 0.016, color: shade(c, -0.08), extra: -0.004 } }
    case 'turtleneck':
      return long(0.009)
    case 'vest':
      return long(0.009, alt, shade(alt, -0.06))
    case 'trench':
    case 'denim':
      return long(0.013)
    case 'varsity':
      return long(0.016, alt, c)
    case 'track':
      return { ...long(0.014), patches: [{ from: 0.6, to: 0.585, color: alt, extra: 0.001 }, { from: 0.565, to: 0.55, color: alt, extra: 0.001 }] }
    case 'raincoat':
      return { to: 0.375, color: c, ease: (y) => 0.02 + 0.012 * smooth(0.55, 0.38, y), lip: 0.003 }
    case 'santa':
      return { to: 0.37, color: c, ease: () => 0.018, cuff: { h: 0.045, color: '#ffffff', extra: 0.012 } }
    case 'onesie':
      return { to: 0.37, color: c, ease: () => 0.02, cuff: { h: 0.028, color: shade(c, -0.08), extra: -0.004 } }
    case 'kimono':
      return { to: 0.41, color: c, ease: (y) => 0.012 + 0.05 * smooth(0.62, 0.43, y), lip: 0.004 }
    case 'nhatBinh':
      return { to: 0.39, color: c, ease: (y) => 0.014 + 0.055 * smooth(0.62, 0.42, y), lip: 0.004, patches: [{ from: 0.48, to: 0.465, color: '#f2c14e', extra: 0.002 }, { from: 0.455, to: 0.44, color: '#3fae9a', extra: 0.002 }, { from: 0.43, to: 0.415, color: '#e8574d', extra: 0.002 }] }
    case 'hanbok':
      return { to: 0.38, color: c, ease: (y) => 0.012 + 0.03 * Math.sin(clamp01((0.6 - y) / 0.2) * Math.PI), cuff: { h: 0.02, color: '#ffffff', extra: -0.002 } }
    case 'tuThan':
      return { to: 0.37, color: c, ease: (y) => 0.01 + 0.012 * smooth(0.55, 0.37, y), lip: 0.003 }
  }
  return undefined
}

/** Legs of the new bottoms (undefined = not one of mine). */
export function moreLeg(bottom: string, o: Outfit): Cover | null | undefined {
  const c = o.shorts
  switch (bottom) {
    case 'bare':
    case 'miniSkirt':
    case 'tutu':
    case 'tiered':
    case 'pinafore':
    case 'sarong':
      return null
    case 'leggings':
      return { to: 0.072, color: c, ease: () => 0.004, lip: 0.001 }
    case 'jogger':
      return { to: 0.085, color: c, ease: (y) => 0.02 + 0.008 * Math.sin(clamp01((0.28 - y) / 0.2) * Math.PI), cuff: { h: 0.022, color: shade(c, -0.12), extra: -0.012 } }
    case 'cargo':
      return { to: 0.072, color: c, ease: () => 0.022, cuff: { h: 0.018, color: shade(c, -0.1), extra: 0.002 }, patches: [{ from: 0.2, to: 0.145, color: shade(c, -0.06), extra: 0.008 }] }
    case 'bell':
      return { to: 0.072, color: c, ease: (y) => 0.008 + 0.055 * smooth(0.17, 0.075, y), lip: 0.003 }
    case 'ripped':
      return { to: 0.072, color: c, ease: () => 0.013, cuff: { h: 0.016, color: shade(c, 0.12), extra: 0.003 }, patches: [{ from: 0.215, to: 0.195, color: o.skin, extra: -0.004 }, { from: 0.165, to: 0.15, color: o.skin, extra: -0.004 }] }
    case 'capri':
      return { to: 0.13, color: c, ease: () => 0.013, cuff: { h: 0.02, color: shade(c, 0.08), extra: 0.003 } }
    case 'culottes':
      return { to: 0.14, color: c, ease: (y) => 0.02 + 0.03 * smooth(0.27, 0.15, y), lip: 0.003 }
  }
  return undefined
}
/** Bottoms that hang as a skirt (no fly, no pockets on the seat). */
export const MORE_SKIRTS = ['bare', 'miniSkirt', 'tutu', 'tiered', 'pinafore', 'sarong']

/** Where the trousers' waistband sits (a crop top shows the belly). */
export const waistOf = (top: string, hem: number) => (top === 'crop' ? -0.11 : hem)

/** Collars, fronts, coat skirts … of the new tops. Returns false when `top` is not one of them. */
export function moreTop(t: Kit): boolean {
  const { o, s, top, P, geo, shirtR, hem, fine } = t
  const c = o.shirt
  const alt = o.patternColor ?? '#ffffff'
  const dark = shade(c, -0.08)
  const hemRing = (color: string, tube = 0.011) => s.push({ geometry: geo(`mHem${tube}`, () => t.ring(shirtR(hem) - 0.003, hem + 0.012, tube, 1.3)), color })
  const placket = (color: string, dots: string | null, n = 4) => {
    P('mPlacket', { top: 0.19, bottom: hem + 0.006, left: () => -0.011, right: () => 0.011, nu: 1, nv: 8, surf: shirtR, lift: 0.002, thick: 0.004 }, color)
    if (fine && dots) for (let i = 0; i < n; i++) s.push(t.dot(0, 0.15 - i * ((0.15 - hem - 0.03) / Math.max(1, n - 1)), [0.011, 0.011, 0.006], dots, 0.007))
  }
  const standCollar = (color: string, up = 0.262) => s.push({ geometry: geo(`mStand${up}`, () => t.lathe([[0.066, up], [0.07, up - 0.004], [0.08, 0.215], [0.07, 0.21]])), color })
  /** The coat's lower half. */
  const coat = (to: number, r: number, color: string) => {
    s.push({ geometry: geo(`mCoat${to}${r}`, () => t.skirt(hem + 0.02, to, shirtR(hem) - 0.002, r, 10, 0.04, false)), color })
    s.push({ geometry: geo(`mCoatIn${to}${r}`, () => t.skirt(hem + 0.02, to, shirtR(hem) - 0.002, r, 10, 0.04, true)), color: shade(color, -0.18) })
  }
  /** A left-over-right wrapped neckline. */
  const wrap = (color: string, deep: number, w = 0.022) => {
    for (const side of [-1, 1]) P(`mWrap${side}`, { top: 0.214, bottom: deep, left: (y) => side * 0.075 * smooth(deep - 0.02, 0.214, y) - w / 2 + (side > 0 ? -0.02 : 0.02) * (1 - smooth(deep, 0.214, y)), right: (y) => side * 0.075 * smooth(deep - 0.02, 0.214, y) + w / 2 + (side > 0 ? -0.02 : 0.02) * (1 - smooth(deep, 0.214, y)), surf: shirtR, lift: side > 0 ? 0.006 : 0.004, thick: 0.004, nu: 2, nv: 6 }, color)
    P('mWrapSkin', { top: 0.213, bottom: deep + 0.03, left: (y) => -0.062 * smooth(deep + 0.02, 0.214, y), right: (y) => 0.062 * smooth(deep + 0.02, 0.214, y), surf: shirtR, lift: 0.0012, thick: 0.002, nu: 3, nv: 4 }, o.skin)
  }
  switch (top) {
    case 'crop': {
      t.neckRib(dark)
      s.push({ geometry: geo('mBelly', () => t.lathe([[0.2, 0.0], [t.bodyR(-0.03) - 0.004, -0.03], [t.bodyR(-0.08) - 0.004, -0.08], [0.222, -0.125]])), color: o.skin })
      hemRing(dark, 0.007)
      return true
    }
    case 'offShoulder': {
      const ro = (y: number) => shirtR(y) + 0.004
      s.push({ geometry: geo('mBareTop', () => t.lathe([[0.07, 0.216], [0.092, 0.212], [ro(0.18), 0.18], [ro(0.15), 0.15], [ro(0.13) - 0.01, 0.128]])), color: o.skin })
      s.push({ geometry: geo('mRuffle', () => t.lathe([[ro(0.15) - 0.004, 0.152], [ro(0.14) + 0.012, 0.142], [ro(0.11) + 0.03, 0.1], [ro(0.09) + 0.032, 0.075], [ro(0.09) + 0.02, 0.078]], { n: 18, depth: (y) => 0.09 * smooth(0.15, 0.08, y) })), color: shade(c, 0.04) })
      return true
    }
    case 'turtleneck':
      s.push({ geometry: geo('mTurtle', () => t.lathe([[0.066, 0.283], [0.078, 0.284], [0.084, 0.272], [0.082, 0.24], [0.092, 0.212], [0.08, 0.205]])), color: shade(c, 0.03) })
      hemRing(dark)
      return true
    case 'blouse':
      for (const side of [-1, 1]) P(`mPeter${side}`, { top: 0.22, bottom: 0.155, nu: 5, nv: 4, lift: 0.01, thick: 0.006, surf: (y) => Math.max(0.084, shirtR(y)), left: (y) => (side < 0 ? -0.1 * Math.sqrt(smooth(0.15, 0.2, y)) : 0.006), right: (y) => (side < 0 ? -0.006 : 0.1 * Math.sqrt(smooth(0.15, 0.2, y))) }, alt)
      placket(shade(c, -0.03), shade(c, -0.2), 3)
      for (const side of [-1, 1]) s.push({ sphere: [0.03, 10, 8], at: [side * 0.032, 0.165, shirtR(0.165) * 0.9 + 0.016], scale: [1.2, 0.75, 0.5], rot: [0, 0, side * 0.35], color: alt })
      return true
    case 'vest': {
      const v = (y: number) => 0.075 * smooth(0.0, 0.21, y)
      P('mVestShirt', { top: 0.212, bottom: 0.0, left: (y) => -v(y), right: (y) => v(y), surf: shirtR, lift: 0.0012, thick: 0.002, nu: 3, nv: 6 }, alt)
      standCollar(alt)
      P('mVestLine', { top: 0.0, bottom: hem + 0.004, left: () => -0.004, right: () => 0.004, surf: shirtR, lift: 0.002, thick: 0.003, nu: 1, nv: 4 }, dark)
      if (fine) for (const y of [-0.02, -0.06, -0.1]) s.push(t.dot(0.06, y, [0.01, 0.01, 0.005], '#e8c35a', 0.006))
      for (const side of [-1, 1]) P(`mVestPocket${side}`, { top: -0.05, bottom: -0.06, left: () => side * 0.12 - 0.035, right: () => side * 0.12 + 0.035, surf: shirtR, nu: 2, nv: 1, thick: 0.004 }, dark)
      return true
    }
    case 'trench': {
      coat(-0.39, 0.29, c)
      const v = (y: number) => 0.06 * smooth(0.06, 0.21, y)
      P('mTrenchV', { top: 0.212, bottom: 0.06, left: (y) => -v(y), right: (y) => v(y), surf: shirtR, lift: 0.0012, thick: 0.002, nu: 3, nv: 4 }, alt)
      for (const side of [-1, 1]) P(`mTrenchLapel${side}`, { top: 0.215, bottom: 0.05, lift: 0.007, thick: 0.006, surf: shirtR, nu: 3, nv: 5, left: (y) => (side < 0 ? -v(y) - 0.06 * smooth(0.04, 0.12, y) : v(y)), right: (y) => (side < 0 ? -v(y) : v(y) + 0.06 * smooth(0.04, 0.12, y)) }, dark)
      if (fine) for (const y of [0.03, -0.03]) for (const side of [-1, 1]) s.push(t.dot(side * 0.28, y, [0.013, 0.013, 0.006], shade(c, -0.35), 0.006))
      s.push({ geometry: geo('mBelt', () => t.ring(shirtR(-0.09) + 0.004, -0.09, 0.016, 1.2)), color: shade(c, -0.16) })
      s.push({ box: [0.05, 0.04, 0.012], at: [0, -0.09, (shirtR(-0.09) + 0.018) * 0.9], color: '#c9a24a' })
      return true
    }
    case 'denim':
    case 'varsity': {
      const v = (y: number) => 0.035 + 0.02 * smooth(0.0, 0.21, y)
      if (top === 'denim') {
        P('mJacketTee', { top: 0.212, bottom: hem + 0.008, left: (y) => -v(y), right: (y) => v(y), surf: shirtR, lift: 0.0012, thick: 0.002, nu: 3, nv: 8 }, alt)
        for (const side of [-1, 1]) {
          P(`mDenimCollar${side}`, { top: 0.225, bottom: 0.15, lift: 0.012, thick: 0.007, nu: 4, nv: 3, surf: (y) => Math.max(0.084, shirtR(y)), left: (y) => (side < 0 ? -0.1 : v(y)), right: (y) => (side < 0 ? -v(y) : 0.1) }, shade(c, 0.05))
          P(`mDenimPocket${side}`, { top: 0.09, bottom: 0.02, left: () => side * 0.12 - 0.035, right: () => side * 0.12 + 0.035, surf: shirtR, thick: 0.005, nu: 3, nv: 2 }, shade(c, -0.06))
          if (fine) s.push(t.dot((side * 0.12) / shirtR(0.07), 0.07, [0.008, 0.008, 0.005], '#e8c35a', 0.01))
          P(`mDenimSeam${side}`, { top: 0.15, bottom: hem + 0.01, left: () => side * (v(0) + 0.012) - 0.003, right: () => side * (v(0) + 0.012) + 0.003, surf: shirtR, lift: 0.002, thick: 0.003, nu: 1, nv: 5 }, '#e8c88a')
        }
      } else {
        t.neckRib(alt, 0.092, 0.016)
        placket(shade(c, -0.05), '#ffffff', 5)
        s.push({ box: [0.045, 0.06, 0.008], at: [0.085, 0.09, shirtR(0.09) * 0.84 + 0.006], rot: [0, 0.35, 0], color: alt })
        s.push({ box: [0.022, 0.03, 0.012], at: [0.085, 0.09, shirtR(0.09) * 0.84 + 0.006], rot: [0, 0.35, 0], color: c })
      }
      hemRing(top === 'denim' ? dark : alt, 0.014)
      return true
    }
    case 'raincoat':
      coat(-0.34, 0.31, c)
      standCollar(shade(c, 0.05), 0.275)
      placket(shade(c, -0.04), '#ffffff', 4)
      for (const side of [-1, 1]) P(`mRainPocket${side}`, { top: -0.05, bottom: -0.12, left: () => side * 0.13 - 0.045, right: () => side * 0.13 + 0.045, surf: shirtR, lift: 0.004, thick: 0.005, nu: 3, nv: 2 }, shade(c, -0.07))
      return true
    case 'kimono':
      coat(-0.46, 0.26, c)
      wrap(shade(c, 0.22), 0.02, 0.026)
      s.push({ geometry: geo('mObi', () => t.lathe([[shirtR(0.02) + 0.002, 0.03], [shirtR(0.02) + 0.016, 0.022], [shirtR(-0.05) + 0.018, -0.05], [shirtR(-0.09) + 0.016, -0.092], [shirtR(-0.09), -0.1]])), color: alt })
      s.push({ geometry: geo('mObiCord', () => t.ring(shirtR(-0.03) + 0.016, -0.035, 0.007, 1)), color: shade(alt, -0.25) })
      s.push({ box: [0.17, 0.13, 0.06], at: [0, -0.03, -(shirtR(-0.03) * 0.9 + 0.035)], color: alt })
      for (const side of [-1, 1]) s.push({ sphere: [0.06, 10, 8], at: [side * 0.1, 0.02, -(shirtR(0) * 0.9 + 0.04)], scale: [1.1, 0.8, 0.4], rot: [0, 0, side * 0.4], color: shade(alt, 0.06) })
      return true
    case 'hanbok': {
      s.push({ geometry: geo('mChima', () => t.skirt(0.05, -0.46, shirtR(0.03) - 0.004, 0.37, 20, 0.07, false)), color: o.shorts })
      s.push({ geometry: geo('mChimaIn', () => t.skirt(0.05, -0.46, shirtR(0.03) - 0.004, 0.37, 20, 0.07, true)), color: shade(o.shorts, -0.18) })
      wrap('#ffffff', 0.08, 0.02)
      s.push({ sphere: [0.028, 10, 8], at: [0.03, 0.08, shirtR(0.08) * 0.9 + 0.018], scale: [1.5, 0.7, 0.5], rot: [0, 0, 0.5], color: alt })
      for (const [x, l] of [[0.03, 0.17], [0.055, 0.14]] as const) s.push({ box: [0.022, l, 0.008], at: [x, 0.06 - l / 2, shirtR(0.0) * 0.9 + 0.05], rot: [-0.2, 0, x], color: alt })
      return true
    }
    case 'qipao':
      s.push({ geometry: geo('mQipao', () => t.skirt(-0.06, -0.38, 0.222, 0.225, 2, 0, false)), color: c })
      s.push({ geometry: geo('mQipaoIn', () => t.skirt(-0.06, -0.38, 0.222, 0.225, 2, 0, true)), color: shade(c, -0.18) })
      standCollar(c, 0.27)
      P('mQipaoLine', { top: 0.2, bottom: 0.09, left: (y) => lerp(0.15, 0.0, smooth(0.09, 0.2, y)) - 0.006, right: (y) => lerp(0.15, 0.0, smooth(0.09, 0.2, y)) + 0.006, surf: shirtR, lift: 0.002, thick: 0.004, nu: 1, nv: 6 }, alt)
      if (fine) for (const [a, y] of [[0.15, 0.16], [0.4, 0.12]] as const) s.push(t.dot(a, y, [0.02, 0.008, 0.007], alt, 0.008))
      s.push({ geometry: geo('mQipaoHem', () => t.ring(0.222, -0.372, 0.007, 1.2)), color: alt })
      s.push({ geometry: geo('mQipaoTop', () => t.ring(0.071, 0.268, 0.006, 1)), color: alt })
      return true
    case 'sailor': {
      const v = (y: number) => 0.07 * smooth(0.09, 0.21, y)
      P('mSailV', { top: 0.212, bottom: 0.09, left: (y) => -v(y), right: (y) => v(y), surf: shirtR, lift: 0.0012, thick: 0.002, nu: 3, nv: 4 }, o.skin)
      for (const side of [-1, 1]) P(`mSailF${side}`, { top: 0.215, bottom: 0.085, left: (y) => (side < 0 ? -v(y) - 0.075 * smooth(0.06, 0.14, y) : v(y)), right: (y) => (side < 0 ? -v(y) : v(y) + 0.075 * smooth(0.06, 0.14, y)), surf: shirtR, lift: 0.005, thick: 0.005, nu: 4, nv: 5 }, alt)
      P('mSailBack', { top: 0.2, bottom: 0.06, centre: Math.PI, left: () => -0.15, right: () => 0.15, surf: shirtR, lift: 0.005, thick: 0.005, nu: 6, nv: 4 }, alt)
      P('mSailLine', { top: 0.085, bottom: 0.075, centre: Math.PI, left: () => -0.135, right: () => 0.135, surf: shirtR, lift: 0.008, thick: 0.003, nu: 6, nv: 1 }, '#ffffff')
      for (const side of [-1, 1]) {
        s.push({ sphere: [0.034, 10, 8], at: [side * 0.036, 0.085, shirtR(0.085) * 0.9 + 0.016], scale: [1.2, 0.7, 0.45], rot: [0, 0, side * 0.3], color: '#e8374a' })
        s.push({ box: [0.022, 0.07, 0.008], at: [side * 0.022, 0.04, shirtR(0.04) * 0.9 + 0.014], rot: [0, 0, side * 0.25], color: '#e8374a' })
      }
      return true
    }
    case 'jersey':
      t.neckRib(alt, 0.09, 0.012)
      for (const [z, rot] of [[1, 0], [-1, Math.PI]] as const) {
        const at = (x: number, y: number): [number, number, number] => [x * z, y, z * (shirtR(y) * 0.9 + 0.004)]
        s.push({ box: [0.018, 0.085, 0.006], at: at(-0.045, 0.03), rot: [0, rot, 0], color: alt }, { torus: [0.032, 0.009, 4, 14], at: at(0.025, 0.03), rot: [0, rot, 0], scale: [0.85, 1.2, 0.6], color: alt })
      }
      hemRing(alt, 0.006)
      return true
    case 'track':
      standCollar(shade(c, -0.04), 0.268)
      P('mZip', { top: 0.26, bottom: hem + 0.004, left: () => -0.006, right: () => 0.006, surf: (y) => (y > 0.205 ? 0.084 : shirtR(y)), lift: 0.003, nu: 1, nv: 10, thick: 0.004 }, shade(c, -0.3))
      for (const side of [-1, 1]) for (const d of [-0.016, 0.016]) P(`mSide${side}${d}`, { top: 0.12, bottom: hem + 0.02, centre: (side * Math.PI) / 2, left: () => d - 0.006, right: () => d + 0.006, surf: shirtR, lift: 0.003, thick: 0.003, nu: 1, nv: 5 }, alt)
      hemRing(dark, 0.012)
      return true
    case 'gown':
      for (const [from, to, r0, r1, n] of [[-0.06, -0.47, 0.206, 0.44, 22], [-0.06, -0.33, 0.212, 0.37, 18], [-0.06, -0.2, 0.216, 0.3, 14]] as const) {
        s.push({ geometry: geo(`mGown${to}`, () => t.skirt(from, to, r0, r1, n, 0.07, false)), color: to === -0.33 ? shade(c, 0.06) : c })
        if (to === -0.47) s.push({ geometry: geo('mGownIn', () => t.skirt(from, to, r0, r1, n, 0.07, true)), color: shade(c, -0.18) })
      }
      s.push({ geometry: geo('mBareTop', () => t.lathe([[0.07, 0.216], [0.092, 0.212], [shirtR(0.18) + 0.003, 0.18], [shirtR(0.14) + 0.003, 0.14], [shirtR(0.12) - 0.01, 0.12]])), color: o.skin })
      s.push({ geometry: geo('mGownEdge', () => t.ring(shirtR(0.14) + 0.002, 0.138, 0.012, 1)), color: alt })
      s.push({ geometry: geo('mGownBelt', () => t.ring(0.222, -0.065, 0.014, 1.2)), color: alt })
      for (const side of [-1, 1]) s.push({ sphere: [0.055, 10, 8], at: [side * 0.06, -0.07, -0.235], scale: [1.2, 0.8, 0.5], rot: [0, 0, side * 0.5], color: alt })
      return true
    case 'tuThan': {
      // áo tứ thân: the yếm shows in front, two panels tied at the waist, a long dark skirt
      s.push({ geometry: geo('mTuThanSkirt', () => t.skirt(-0.07, -0.46, 0.208, 0.3, 12, 0.08, false)), color: o.shorts })
      s.push({ geometry: geo('mTuThanSkirtIn', () => t.skirt(-0.07, -0.46, 0.208, 0.3, 12, 0.08, true)), color: shade(o.shorts, -0.18) })
      P('mTuThanYem', { top: 0.2, bottom: -0.1, left: (y) => -0.03 - 0.06 * smooth(0.2, 0.06, y), right: (y) => 0.03 + 0.06 * smooth(0.2, 0.06, y), surf: shirtR, lift: 0.0015, thick: 0.003, nu: 4, nv: 8 }, alt)
      for (const side of [-1, 1]) P(`mTuThanEdge${side}`, { top: 0.212, bottom: -0.1, left: (y) => side * (0.03 + 0.06 * smooth(0.2, 0.06, y)) - 0.01, right: (y) => side * (0.03 + 0.06 * smooth(0.2, 0.06, y)) + 0.01, surf: shirtR, lift: 0.004, thick: 0.004, nu: 1, nv: 8 }, shade(c, -0.1))
      s.push({ geometry: geo('mPanelB', () => t.panel(-1)), color: c })
      s.push({ geometry: geo('mSash', () => t.ring(shirtR(-0.08) + 0.004, -0.085, 0.018, 1.2)), color: o.apron ?? '#8fd18a' })
      for (const [x, l, col] of [[-0.035, 0.22, o.apron ?? '#8fd18a'], [0.035, 0.26, alt]] as const) s.push({ box: [0.05, l, 0.008], at: [x, -0.09 - l / 2, 0.235], rot: [-0.22, 0, x * 1.5], color: col })
      return true
    }
    case 'yem':
      P('mYemSkin', { top: 0.214, bottom: 0.08, left: () => -0.3, right: () => 0.3, surf: shirtR, lift: 0.002, thick: 0.002, nu: 10, nv: 4 }, o.skin)
      P('mYemBack', { top: 0.214, bottom: -0.06, centre: Math.PI, left: () => -0.36, right: () => 0.36, surf: shirtR, lift: 0.002, thick: 0.002, nu: 10, nv: 5 }, o.skin)
      P('mYem', { top: 0.19, bottom: -0.1, left: (y) => -0.03 - 0.16 * smooth(0.19, 0.05, y), right: (y) => 0.03 + 0.16 * smooth(0.19, 0.05, y), surf: shirtR, lift: 0.004, thick: 0.004, nu: 6, nv: 8 }, c)
      for (const side of [-1, 1]) P(`mYemString${side}`, { top: 0.212, bottom: 0.18, left: (y) => side * lerp(0.03, 0.07, smooth(0.18, 0.212, y)) - 0.006, right: (y) => side * lerp(0.03, 0.07, smooth(0.18, 0.212, y)) + 0.006, surf: shirtR, lift: 0.005, thick: 0.004, nu: 1, nv: 3 }, shade(c, -0.1))
      s.push({ geometry: geo('mYemTie', () => t.ring(shirtR(-0.02) + 0.003, -0.02, 0.006, 1)), color: shade(c, -0.1) })
      return true
    case 'nhatBinh': {
      // áo Nhật Bình: a long court robe with a big rectangular collar and a round medallion
      coat(-0.45, 0.3, c)
      P('mNbCollar', { top: 0.212, bottom: 0.0, left: () => -0.1, right: () => 0.1, surf: shirtR, lift: 0.005, thick: 0.005, nu: 6, nv: 6 }, alt)
      P('mNbInner', { top: 0.213, bottom: 0.02, left: () => -0.022, right: () => 0.022, surf: shirtR, lift: 0.009, thick: 0.003, nu: 2, nv: 5 }, '#ffffff')
      for (const side of [-1, 1]) P(`mNbEdge${side}`, { top: 0.212, bottom: 0.0, left: () => side * 0.1 - 0.008, right: () => side * 0.1 + 0.008, surf: shirtR, lift: 0.01, thick: 0.004, nu: 1, nv: 5 }, '#f2c14e')
      s.push({ geometry: geo('mNbMedal', () => t.ring(0.04, 0, 0.01, 1)), at: [0, -0.2, 0.25], rot: [Math.PI / 2 - 0.15, 0, 0], color: '#f2c14e' })
      s.push({ geometry: geo('mNbHem', () => t.ring(0.295, -0.43, 0.012, 1.4)), color: '#f2c14e' })
      return true
    }
    case 'santa':
      coat(-0.3, 0.31, c)
      P('mSantaFront', { top: 0.21, bottom: hem, left: () => -0.026, right: () => 0.026, surf: shirtR, lift: 0.006, puff: 0.008, thick: 0.006, nu: 3, nv: 8 }, '#ffffff')
      s.push({ geometry: geo('mSantaHem', () => t.ring(0.3, -0.292, 0.026, 1)), color: '#ffffff' })
      s.push({ geometry: geo('mSantaCollar', () => t.ring(0.1, 0.212, 0.03, 0.8)), color: '#ffffff' })
      s.push({ geometry: geo('mSantaBelt', () => t.ring(shirtR(-0.07) + 0.006, -0.07, 0.022, 1.3)), color: '#2a2224' })
      s.push({ box: [0.07, 0.055, 0.014], at: [0, -0.07, (shirtR(-0.07) + 0.028) * 0.9], color: '#f2c14e' })
      return true
    case 'onesie':
      P('mTummy', { top: 0.12, bottom: -0.16, left: (y) => -0.11 * Math.sqrt(clamp01(1 - ((y + 0.02) / 0.14) ** 2)), right: (y) => 0.11 * Math.sqrt(clamp01(1 - ((y + 0.02) / 0.14) ** 2)), surf: shirtR, lift: 0.004, thick: 0.004, nu: 6, nv: 8 }, alt)
      t.neckRib(dark, 0.095, 0.02)
      s.push({ sphere: [0.06, 12, 8], at: [0, -0.19, -0.25], color: alt })
      return true
  }
  return false
}

/** Skirts of the new bottoms. */
export function moreBottom(t: Kit) {
  const { o, s, bottom, geo, P, shirtR, hem } = t
  const c = o.shorts
  const two = (key: string, waist: number, to: number, r0: number, r1: number, n: number, depth: number, color = c, inner = true) => {
    s.push({ geometry: geo(key, () => t.skirt(waist, to, r0, r1, n, depth, false)), color })
    if (inner) s.push({ geometry: geo(`${key}In`, () => t.skirt(waist, to, r0, r1, n, depth, true)), color: shade(color, -0.18) })
  }
  const band = (color = shade(c, -0.06)) => s.push({ geometry: geo('mWaist', () => t.ring(0.212, -0.085, 0.012, 1.2)), color })
  switch (bottom) {
    case 'miniSkirt':
      two('mMini', -0.07, -0.27, 0.208, 0.275, 12, 0.14)
      band()
      break
    case 'tutu':
      two('mTutu1', -0.08, -0.24, 0.208, 0.39, 26, 0.12)
      two('mTutu2', -0.08, -0.2, 0.21, 0.37, 24, 0.14, shade(c, 0.07), false)
      two('mTutu3', -0.08, -0.16, 0.212, 0.34, 22, 0.16, shade(c, 0.12), false)
      band()
      break
    case 'tiered':
      two('mTier1', -0.07, -0.46, 0.2, 0.34, 18, 0.1, shade(c, -0.06))
      two('mTier2', -0.07, -0.33, 0.205, 0.315, 16, 0.1, c, false)
      two('mTier3', -0.07, -0.2, 0.21, 0.28, 14, 0.1, shade(c, 0.06), false)
      band()
      break
    case 'sarong':
      two('mSarong', -0.07, -0.43, 0.21, 0.24, 6, 0.03)
      P('mSarongFold', { top: -0.09, bottom: -0.42, left: (y) => 0.03 + 0.04 * smooth(-0.09, -0.4, y), right: (y) => 0.06 + 0.05 * smooth(-0.09, -0.4, y), surf: (y) => lerp(0.215, 0.245, smooth(-0.09, -0.42, y)), lift: 0.006, thick: 0.004, nu: 2, nv: 8 }, shade(c, -0.1))
      band(shade(c, -0.14))
      break
    case 'pinafore':
      two('mPina', -0.07, -0.33, 0.208, 0.3, 14, 0.11)
      band()
      P('mPinaBib', { top: 0.11, bottom: hem - 0.004, left: (y) => -0.1 - 0.02 * smooth(0.11, hem, y), right: (y) => 0.1 + 0.02 * smooth(0.11, hem, y), surf: shirtR, lift: 0.004, thick: 0.006, nu: 4, nv: 6 }, c)
      for (const side of [-1, 1]) {
        P(`mPinaF${side}`, { top: 0.21, bottom: 0.1, left: () => side * 0.085 - 0.018, right: () => side * 0.085 + 0.018, surf: shirtR, lift: 0.005, thick: 0.005, nu: 1, nv: 4 }, c)
        P(`mPinaB${side}`, { top: 0.21, bottom: hem, centre: Math.PI, left: () => side * 0.06 - 0.018, right: () => side * 0.06 + 0.018, surf: shirtR, lift: 0.004, thick: 0.005, nu: 1, nv: 8 }, c)
        s.push(t.dot((side * 0.085) / shirtR(0.1), 0.1, [0.014, 0.014, 0.007], '#ffffff', 0.012))
      }
      break
  }
}

/** Things round the neck (returns false when it is not one of the new ones). */
export function moreNeck(t: Kit) {
  const { o, s, P, geo, shirtR } = t
  const c = o.neckColor ?? '#c8322b'
  const front = (y: number, lift = 0.016) => shirtR(y) * 0.9 + lift
  switch (o.neck as string) {
    case 'bowtie':
      for (const side of [-1, 1]) s.push({ cyl: [0.006, 0.03, 0.055, 4], at: [side * 0.034, 0.195, front(0.195, 0.02)], rot: [0, Math.PI / 4, side * (Math.PI / 2)], scale: [1, 1, 1], color: c })
      s.push({ sphere: [0.014, 8, 6], at: [0, 0.195, front(0.195, 0.024)], color: shade(c, -0.12) })
      break
    case 'pearls':
      for (let i = 0; i < 15; i++) {
        const a = ((i - 7) / 7) * 1.5
        const y = 0.2 - 0.05 * Math.cos(a)
        s.push({ sphere: [0.013, 7, 6], at: [Math.sin(a) * (shirtR(y) + 0.012), y, Math.cos(a) * (shirtR(y) + 0.012) * 0.9], color: c })
      }
      break
    case 'pendant':
      P('mChain1', { top: 0.208, bottom: 0.105, left: (y) => -0.075 * smooth(0.1, 0.208, y) - 0.004, right: (y) => -0.075 * smooth(0.1, 0.208, y) + 0.004, surf: shirtR, lift: 0.008, thick: 0.003, nu: 1, nv: 5 }, '#e8c35a')
      P('mChain2', { top: 0.208, bottom: 0.105, left: (y) => 0.075 * smooth(0.1, 0.208, y) - 0.004, right: (y) => 0.075 * smooth(0.1, 0.208, y) + 0.004, surf: shirtR, lift: 0.008, thick: 0.003, nu: 1, nv: 5 }, '#e8c35a')
      s.push({ ico: [0.024, 0], at: [0, 0.095, front(0.095)], scale: [0.9, 1.2, 0.6], color: c })
      break
    case 'bandana':
      s.push({ geometry: geo('mBandana', () => t.ring(0.098, 0.212, 0.016, 0.9)), color: c })
      P('mBandanaTip', { top: 0.2, bottom: 0.1, left: (y) => -0.075 * smooth(0.1, 0.2, y), right: (y) => 0.075 * smooth(0.1, 0.2, y), surf: shirtR, lift: 0.008, thick: 0.005, nu: 4, nv: 4 }, c)
      break
    case 'lei':
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2
        const y = 0.17 - 0.05 * Math.cos(a)
        const r = shirtR(Math.min(y, 0.2)) + 0.02
        s.push({ ico: [0.03, 0], at: [Math.sin(a) * r, y, Math.cos(a) * r * 0.9], color: [c, '#ffd23f', '#ff9fb2', '#ffffff'][i % 4] })
      }
      break
    case 'medal':
      for (const side of [-1, 1]) P(`mRibbon${side}`, { top: 0.208, bottom: 0.08, left: (y) => side * 0.07 * smooth(0.07, 0.208, y) - 0.012, right: (y) => side * 0.07 * smooth(0.07, 0.208, y) + 0.012, surf: shirtR, lift: 0.007, thick: 0.003, nu: 1, nv: 5 }, c)
      s.push({ cyl: [0.036, 0.036, 0.012, 16], at: [0, 0.055, front(0.055)], rot: [Math.PI / 2, 0, 0], color: '#f2c14e' }, { cyl: [0.022, 0.022, 0.016, 14], at: [0, 0.055, front(0.055)], rot: [Math.PI / 2, 0, 0], color: '#d9a43a' })
      break
    case 'camera':
      for (const side of [-1, 1]) P(`mStrap${side}`, { top: 0.21, bottom: 0.03, left: (y) => side * (0.07 + 0.01 * smooth(0.03, 0.2, y)) - 0.009, right: (y) => side * (0.07 + 0.01 * smooth(0.03, 0.2, y)) + 0.009, surf: shirtR, lift: 0.006, thick: 0.004, nu: 1, nv: 5 }, c)
      s.push({ box: [0.15, 0.095, 0.06], at: [0, 0.0, front(0, 0.032)], color: '#2a2a30' }, { cyl: [0.034, 0.036, 0.05, 14], at: [0, -0.002, front(0, 0.08)], rot: [Math.PI / 2, 0, 0], color: '#4a4a55' }, { cyl: [0.024, 0.024, 0.052, 14], at: [0, -0.002, front(0, 0.081)], rot: [Math.PI / 2, 0, 0], color: '#8fc4e8' }, { box: [0.05, 0.02, 0.04], at: [0.03, 0.055, front(0, 0.03)], color: '#3a3a44' })
      break
    case 'stethoscope':
      s.push({ geometry: geo('mSteth', () => t.ring(0.1, 0.214, 0.009, 1)), color: c })
      for (const side of [-1, 1]) P(`mStethTube${side}`, { top: 0.2, bottom: 0.06, left: (y) => side * (0.02 + 0.06 * smooth(0.06, 0.2, y)) - 0.007, right: (y) => side * (0.02 + 0.06 * smooth(0.06, 0.2, y)) + 0.007, surf: shirtR, lift: 0.008, thick: 0.005, nu: 1, nv: 5 }, c)
      s.push({ cyl: [0.026, 0.026, 0.014, 14], at: [0, 0.045, front(0.045)], rot: [Math.PI / 2, 0, 0], color: '#d9dde3' })
      break
    case 'bell':
      s.push({ geometry: geo('mBellBand', () => t.ring(0.095, 0.212, 0.013, 1)), color: c }, { sphere: [0.03, 12, 8], at: [0, 0.185, front(0.185, 0.03)], color: '#f2c14e' }, { box: [0.04, 0.006, 0.012], at: [0, 0.18, front(0.185, 0.058)], color: '#8a6a2a' })
      break
    default:
      return false
  }
  return true
}

/** Bags and things on the back (returns false for the plain backpack). */
export function moreBag(t: Kit, strap: (side: number) => void): boolean {
  const { o, s } = t
  const c = o.bag
  if (!c) return false
  const d = shade(c, -0.12)
  switch (o.bagType as string) {
    case 'tote':
      s.push({ box: [0.05, 0.22, 0.2], at: [0.3, -0.2, 0.0], color: c }, { box: [0.052, 0.05, 0.1], at: [0.302, -0.2, 0.0], color: d })
      for (const z of [-0.06, 0.06]) s.push({ torus: [0.09, 0.008, 4, 14, Math.PI], at: [0.295, -0.1, z], rot: [0, Math.PI / 2, 0], scale: [0.7, 2.6, 1], color: d })
      return true
    case 'crossbody':
      s.push({ box: [0.09, 0.13, 0.17], at: [0.285, -0.16, 0.04], color: c }, { box: [0.095, 0.06, 0.175], at: [0.287, -0.12, 0.04], color: d }, { sphere: [0.014, 8, 6], at: [0.335, -0.14, 0.04], color: '#e8c35a' })
      strap(-1)
      return true
    case 'angel':
    case 'bat':
    case 'fairy': {
      const kind = o.bagType as string
      for (const side of [-1, 1]) {
        if (kind === 'angel') for (let i = 0; i < 5; i++) s.push({ sphere: [0.1, 12, 8], at: [side * (0.2 + i * 0.1), 0.14 + i * 0.05 - i * i * 0.014, -0.4 - i * 0.012], scale: [0.75, 1.75 - i * 0.14, 0.24], rot: [0, 0, side * (-0.3 - i * 0.16)], color: i % 2 ? shade(c, -0.03) : c })
        else if (kind === 'bat') {
          for (let i = 0; i < 4; i++) s.push({ cyl: [0.003, 0.13, 0.42 - i * 0.05, 8], at: [side * (0.22 + i * 0.12), 0.1 + i * 0.03, -0.4], rot: [0, 0, Math.PI + side * (0.1 + i * 0.16)], scale: [1, 1, 0.14], color: i % 2 ? d : c })
          s.push({ cyl: [0.014, 0.022, 0.56, 6], at: [side * 0.36, 0.3, -0.4], rot: [0, 0, side * -1.35], color: d }, { cyl: [0, 0.024, 0.09, 6], at: [side * 0.62, 0.4, -0.4], color: d })
        } else {
          s.push({ sphere: [0.2, 16, 12], at: [side * 0.36, 0.24, -0.4], scale: [1.1, 1.2, 0.08], rot: [0, side * 0.2, side * -0.6], color: c }, { sphere: [0.15, 16, 12], at: [side * 0.31, -0.04, -0.4], scale: [1.1, 1.05, 0.08], rot: [0, side * 0.2, side * 0.6], color: shade(c, 0.1) })
          s.push({ sphere: [0.05, 8, 6], at: [side * 0.42, 0.28, -0.42], scale: [1, 1, 0.3], color: '#ffffff' })
        }
      }
      return true
    }
    case 'cape':
      s.push({ geometry: t.geo('mCape', () => t.skirt(0.2, -0.44, 0.13, 0.33, 9, 0.08, false)), at: [0, 0, -0.13], scale: [1.05, 1, 0.72], color: c })
      s.push({ sphere: [0.02, 8, 6], at: [0.07, 0.2, 0.1], color: '#f2c14e' }, { sphere: [0.02, 8, 6], at: [-0.07, 0.2, 0.1], color: '#f2c14e' })
      return true
    case 'teddy':
      s.push({ sphere: [0.13, 14, 10], at: [0, -0.02, -0.31], scale: [1, 1.1, 0.8], color: c }, { sphere: [0.1, 14, 10], at: [0, 0.15, -0.31], color: c }, { sphere: [0.04, 10, 8], at: [0, 0.13, -0.4], color: shade(c, 0.2) }, { sphere: [0.014, 6, 5], at: [0, 0.14, -0.435], color: '#2a2224' })
      for (const side of [-1, 1]) {
        s.push({ sphere: [0.035, 10, 8], at: [side * 0.075, 0.23, -0.31], color: c }, { sphere: [0.012, 6, 5], at: [side * 0.035, 0.17, -0.4], color: '#2a2224' }, { sphere: [0.045, 10, 8], at: [side * 0.12, 0.03, -0.34], color: d }, { sphere: [0.05, 10, 8], at: [side * 0.08, -0.14, -0.34], color: d })
        strap(side)
      }
      return true
    case 'guitar':
      s.push({ sphere: [0.15, 16, 10], at: [0.05, -0.12, -0.29], scale: [1, 1, 0.35], color: c }, { sphere: [0.11, 16, 10], at: [-0.01, 0.05, -0.29], scale: [1, 1, 0.38], color: c }, { box: [0.05, 0.42, 0.04], at: [-0.1, 0.28, -0.29], rot: [0, 0, 0.35], color: d }, { box: [0.075, 0.1, 0.045], at: [-0.19, 0.5, -0.29], rot: [0, 0, 0.35], color: shade(c, -0.25) }, { cyl: [0.045, 0.045, 0.012, 16], at: [0.03, -0.06, -0.34], rot: [Math.PI / 2, 0, 0], color: '#3a2a22' })
      strap(1)
      return true
    case 'turtle':
      s.push({ sphere: [0.2, 18, 10, Math.PI / 2], at: [0, 0.0, -0.22], rot: [-Math.PI / 2, 0, 0], scale: [1, 0.7, 1.15], color: c }, { torus: [0.2, 0.022, 6, 22], at: [0, 0, -0.225], scale: [1, 1.15, 1], color: '#e8d9a0' })
      for (const [x, y] of [[0, 0], [0.09, 0.09], [-0.09, 0.09], [0.09, -0.09], [-0.09, -0.09]] as const) s.push({ ico: [0.045, 0], at: [x, y, -0.335 + Math.hypot(x, y) * 0.28], scale: [1, 1, 0.35], color: d })
      strap(-1)
      strap(1)
      return true
    case 'balloon':
      s.push({ cyl: [0.004, 0.004, 0.75, 4], at: [0.02, 0.45, -0.26], rot: [0.12, 0, -0.05], color: '#ffffff' }, { sphere: [0.15, 16, 12], at: [0.04, 0.93, -0.22], scale: [1, 1.15, 1], color: c }, { cyl: [0, 0.03, 0.04, 8], at: [0.035, 0.75, -0.23], color: d })
      return true
    case 'jetpack':
      for (const side of [-1, 1]) {
        s.push({ cyl: [0.07, 0.07, 0.3, 14], at: [side * 0.085, 0.02, -0.29], color: c }, { sphere: [0.07, 14, 8, Math.PI / 2], at: [side * 0.085, 0.17, -0.29], color: d }, { cyl: [0.05, 0.07, 0.07, 14], at: [side * 0.085, -0.16, -0.29], color: '#4a4a55' }, { cyl: [0.035, 0.004, 0.12, 10], at: [side * 0.085, -0.25, -0.29], color: '#ff9b3d' })
        strap(side)
      }
      return true
  }
  return false
}

/** New shoes (shin space; null = not one of mine). */
export function moreShoe(o: Outfit, sole: (w: number, l: number, h: number) => BufferGeometry): ShapeItem[] | null {
  const c = o.shoe
  const skin = o.skin
  const foot = -SHIN
  const ground = foot - 0.06
  const d = shade(c, -0.15)
  const upper = (h = 0.72, r = 0.085): ShapeItem => ({ sphere: [r, 14, 8, Math.PI / 2], at: [0, ground + 0.026, 0.03], scale: [0.93, h, 1.3], color: c })
  switch (o.shoeType as string) {
    case 'heel':
      return [
        { sphere: [0.075, 14, 8, Math.PI / 2], at: [0, ground + 0.02, 0.06], scale: [0.85, 0.5, 1.2], color: c },
        { box: [0.1, 0.02, 0.2], at: [0, ground + 0.04, 0.01], rot: [0.3, 0, 0], color: d },
        { cyl: [0.02, 0.012, 0.075, 8], at: [0, ground + 0.036, -0.07], color: d },
        { sphere: [0.05, 10, 6, Math.PI / 2], at: [0, ground + 0.05, -0.02], color: skin },
      ]
    case 'highTop':
      return [{ geometry: sole(0.14, 0.23, 0.03), at: [0, ground, 0.03], color: '#f4f1ea' }, upper(), { cyl: [0.062, 0.07, 0.085, 14], at: [0, foot + 0.005, -0.006], color: c }, { box: [0.05, 0.09, 0.012], at: [0, foot + 0.0, 0.058], rot: [-0.18, 0, 0], color: '#ffffff' }, { sphere: [0.05, 10, 6, Math.PI / 2], at: [0, ground + 0.026, 0.1], scale: [1.15, 0.45, 0.75], color: '#f4f1ea' }, { cyl: [0.022, 0.022, 0.004, 12], at: [0.066, foot, -0.006], rot: [0, 0, Math.PI / 2], color: '#ffffff' }]
    case 'rainBoot':
      return [{ geometry: sole(0.15, 0.235, 0.028), at: [0, ground, 0.03], color: d }, { cyl: [0.078, 0.07, 0.13, 14], at: [0, foot + 0.02, 0], color: c }, { torus: [0.077, 0.01, 5, 16], at: [0, foot + 0.084, 0], rot: [Math.PI / 2, 0, 0], color: shade(c, 0.12) }, upper(0.8, 0.086)]
    case 'tallBoot':
      return [{ geometry: sole(0.145, 0.23, 0.03), at: [0, ground, 0.03], color: shade(c, -0.3) }, { cyl: [0.07, 0.068, 0.15, 14], at: [0, foot + 0.03, 0], color: c }, { torus: [0.07, 0.01, 5, 16], at: [0, foot + 0.1, 0], rot: [Math.PI / 2, 0, 0], color: d }, upper(0.75, 0.085), { box: [0.145, 0.018, 0.1], at: [0, foot - 0.02, 0.01], color: '#c9a24a' }]
    case 'slipper':
      return [{ geometry: sole(0.15, 0.24, 0.026), at: [0, ground, 0.03], color: d }, upper(0.8, 0.09), { sphere: [0.022, 8, 6], at: [0.026, ground + 0.11, 0.06], scale: [0.6, 1.7, 0.5], color: c }, { sphere: [0.022, 8, 6], at: [-0.026, ground + 0.11, 0.06], scale: [0.6, 1.7, 0.5], color: c }, { sphere: [0.012, 6, 5], at: [0, ground + 0.06, 0.138], color: '#ff8fa3' }, { sphere: [0.008, 6, 5], at: [0.026, ground + 0.072, 0.125], color: '#2a2224' }, { sphere: [0.008, 6, 5], at: [-0.026, ground + 0.072, 0.125], color: '#2a2224' }]
    case 'guoc':
      return [{ geometry: sole(0.13, 0.22, 0.03), at: [0, ground + 0.016, 0.03], color: c }, { box: [0.11, 0.03, 0.06], at: [0, ground + 0.012, -0.04], color: d }, { box: [0.11, 0.022, 0.06], at: [0, ground + 0.01, 0.09], color: d }, { sphere: [0.066, 12, 8, Math.PI / 2], at: [0, ground + 0.046, 0.03], scale: [0.95, 0.65, 1.35], color: skin }, { torus: [0.06, 0.016, 5, 14, Math.PI], at: [0, ground + 0.045, 0.075], scale: [1.05, 0.65, 1], color: '#2a2224' }]
    case 'mary':
      return [{ geometry: sole(0.13, 0.215, 0.022), at: [0, ground, 0.03], color: shade(c, -0.25) }, { sphere: [0.082, 14, 8, Math.PI / 2], at: [0, ground + 0.02, 0.035], scale: [0.92, 0.55, 1.28], color: c }, { cyl: [0.056, 0.06, 0.06, 12], at: [0, foot - 0.005, 0], color: o.socks ?? '#ffffff' }, { torus: [0.058, 0.009, 5, 14], at: [0, ground + 0.062, 0.02], rot: [Math.PI / 2 + 0.3, 0, 0], color: c }]
    case 'skate':
      return [{ box: [0.11, 0.02, 0.22], at: [0, ground + 0.045, 0.03], color: '#8a929c' }, ...[-0.05, 0.1].flatMap((z): ShapeItem[] => [-1, 1].map((k) => ({ cyl: [0.026, 0.026, 0.03, 12], at: [k * 0.05, ground + 0.026, z], rot: [0, 0, Math.PI / 2], color: '#ff7a9c' }))), { sphere: [0.085, 14, 8, Math.PI / 2], at: [0, ground + 0.055, 0.03], scale: [0.9, 0.62, 1.25], color: c }, { cyl: [0.062, 0.07, 0.07, 14], at: [0, foot + 0.02, -0.005], color: c }, { torus: [0.062, 0.01, 5, 14], at: [0, foot + 0.055, -0.005], rot: [Math.PI / 2, 0, 0], color: '#ffffff' }]
    case 'geta':
      return [{ box: [0.13, 0.022, 0.23], at: [0, ground + 0.045, 0.03], color: c }, ...[-0.03, 0.09].map((z): ShapeItem => ({ box: [0.12, 0.04, 0.025], at: [0, ground + 0.018, z], color: d })), { sphere: [0.066, 12, 8, Math.PI / 2], at: [0, ground + 0.056, 0.03], scale: [0.95, 0.6, 1.35], color: '#f6f1e7' }, { torus: [0.05, 0.01, 4, 12, Math.PI], at: [0, ground + 0.055, 0.07], scale: [1.1, 0.8, 1], color: '#c8322b' }]
    case 'boot2':
      return null
  }
  return null
}
