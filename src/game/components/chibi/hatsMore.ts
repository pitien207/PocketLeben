import type { Outfit } from '../../../data/npcs'
import type { ShapeItem } from '../../scenes/shared/Shapes'
import { lightness as shade } from './face'
import { HEAD_R as R } from './rig'

/** 1.52 more hats, hair ornaments and glasses (head space). Null = not one of mine. */
const v = (x: number, y: number, z: number): [number, number, number] => [x * R, y * R, z * R]
const pair = (f: (k: number) => ShapeItem[]) => [-1, 1].flatMap(f)
/** A cap shell on the head, from the crown down to `turn` × π. */
const shell = (color: string, r = 1.12, turn = 0.5, y = 0.28): ShapeItem => ({ sphere: [R * r, 22, 10, Math.PI * turn], at: v(0, y, -0.06), scale: [1.03, 1, 1.03], color })
const band = (color: string, y = 0.3, r = 1.12, tube = 0.07): ShapeItem => ({ torus: [R * r, R * tube, 6, 26], at: v(0, y, -0.06), rot: [Math.PI / 2, 0, 0], scale: [1.03, 1.03, 1], color })
/** A tilted group on the crown. */
const on = (items: ShapeItem[], y = 0.9, tilt = -0.08, roll = 0): ShapeItem[] => [{ group: items, at: v(0, y, -0.06), rot: [tilt, 0, roll] }]

/** Those that cover the hair on top. */
export const MORE_HATS = ['topHat', 'cowboy', 'chef', 'gradCap', 'witch', 'santaHat', 'khanDong', 'khanVan', 'quaiThao', 'pirate', 'viking', 'policeCap', 'frogHat', 'pandaHat', 'sharkHat', 'visor', 'sunHat', 'furHat', 'sailorCap', 'propeller', 'turban', 'mushroom', 'strawberry', 'watermelon', 'sombrero', 'bandanaHead']

export function moreAccessory(o: Outfit): ShapeItem[] | null {
  const a = o.accent
  switch (o.accessory as string) {
    case 'crown': {
      const c = a ?? '#f2c14e'
      const s: ShapeItem[] = [{ cyl: [R * 0.62, R * 0.58, R * 0.26, 20], color: c }]
      for (let i = 0; i < 8; i++) {
        const t = (i / 8) * Math.PI * 2
        s.push({ cyl: [0, R * 0.14, R * 0.3, 4], at: [Math.sin(t) * R * 0.58, R * 0.26, Math.cos(t) * R * 0.58], color: c }, { sphere: [R * 0.06, 8, 6], at: [Math.sin(t) * R * 0.58, R * 0.42, Math.cos(t) * R * 0.58], color: ['#e8374a', '#5aa0e8', '#7fd18a', '#ffffff'][i % 4] })
      }
      return on(s, 1.06)
    }
    case 'tiara': {
      const c = a ?? '#e6e9ef'
      return [{ torus: [R * 1.06, R * 0.04, 5, 22, Math.PI], at: v(0, 0.3, 0.02), rot: [-0.5, 0, 0], color: c }, ...[-2, -1, 0, 1, 2].map((i): ShapeItem => ({ cyl: [0, R * 0.09, R * (0.34 - Math.abs(i) * 0.07), 4], at: v(i * 0.2, 1.2 - Math.abs(i) * 0.07, 0.42), rot: [-0.3, 0, -i * 0.16], color: c })), { sphere: [R * 0.08, 8, 6], at: v(0, 1.18, 0.5), color: '#7fb8e8' }]
    }
    case 'topHat':
      return on([{ cyl: [R * 1.15, R * 1.15, 0.018, 24], color: a ?? '#2a2a30' }, { cyl: [R * 0.75, R * 0.7, R * 0.95, 22], at: v(0, 0.48, 0), color: a ?? '#2a2a30' }, { cyl: [R * 0.73, R * 0.73, R * 0.16, 22], at: v(0, 0.12, 0), color: '#c8322b' }], 0.86, -0.1, 0.06)
    case 'cowboy':
      return on([{ cyl: [R * 1.5, R * 1.5, 0.02, 26], scale: [1, 1, 0.82], color: a ?? '#a5713f' }, ...pair((k) => [{ cyl: [R * 0.5, R * 0.5, 0.02, 14], at: v(k * 1.15, 0.12, 0), rot: [0, 0, k * 0.7], scale: [1, 1, 1.7], color: shade(a ?? '#a5713f', -0.06) }]), { sphere: [R * 0.72, 18, 10, Math.PI / 2], scale: [0.95, 1.05, 1.05], color: a ?? '#a5713f' }, { cyl: [R * 0.72, R * 0.74, R * 0.12, 20], at: v(0, 0.06, 0), color: shade(a ?? '#a5713f', -0.25) }], 0.82)
    case 'chef':
      return on([{ cyl: [R * 0.72, R * 0.7, R * 0.4, 20], at: v(0, 0.1, 0), color: a ?? '#ffffff' }, ...[0, 1, 2, 3, 4, 5].map((i): ShapeItem => ({ sphere: [R * 0.4, 12, 8], at: [Math.sin((i / 6) * 6.283) * R * 0.42, R * 0.52, Math.cos((i / 6) * 6.283) * R * 0.42], scale: [1, 0.85, 1], color: shade(a ?? '#ffffff', i % 2 ? -0.03 : 0) })), { sphere: [R * 0.45, 12, 8], at: v(0, 0.68, 0), scale: [1, 0.7, 1], color: a ?? '#ffffff' }], 0.86)
    case 'gradCap':
      return [shell(a ?? '#2a2a30', 1.08, 0.4, 0.28), ...on([{ box: [R * 1.7, 0.02, R * 1.7], rot: [0, Math.PI / 4, 0], color: a ?? '#2a2a30' }, { sphere: [R * 0.07, 8, 6], at: v(0, 0.05, 0), color: '#f2c14e' }, { cyl: [0.006, 0.006, R * 0.9, 4], at: v(0.42, 0.04, 0.42), rot: [Math.PI / 2, 0, Math.PI / 4], color: '#f2c14e' }, { cyl: [R * 0.04, R * 0.09, R * 0.4, 6], at: v(0.84, -0.18, 0.84), color: '#f2c14e' }], 1.3, -0.08)]
    case 'witch':
      return on([{ cyl: [R * 1.55, R * 1.55, 0.02, 26], color: a ?? '#4a3a7a' }, { cyl: [R * 0.28, R * 0.78, R * 0.8, 18], at: v(0, 0.4, 0), color: a ?? '#4a3a7a' }, { cyl: [0.004, R * 0.28, R * 0.7, 14], at: v(0.12, 1.1, 0), rot: [0, 0, -0.35], color: a ?? '#4a3a7a' }, { cyl: [R * 0.76, R * 0.79, R * 0.16, 18], at: v(0, 0.1, 0), color: '#f29a3d' }], 0.8, -0.1)
    case 'santaHat':
      return [band('#ffffff', 0.34, 1.12, 0.15), { sphere: [R * 1.08, 20, 10, Math.PI * 0.5], at: v(0, 0.36, -0.06), scale: [1, 1.1, 1], color: a ?? '#d4202a' }, { cyl: [R * 0.12, R * 0.5, R * 0.8, 12], at: v(0.4, 1.35, -0.2), rot: [-0.2, 0, -1.0], color: a ?? '#d4202a' }, { sphere: [R * 0.22, 10, 8], at: v(0.82, 1.42, -0.28), color: '#ffffff' }]
    case 'partyHat':
      return on([{ cyl: [0.004, R * 0.45, R * 1.0, 16], at: v(0, 0.5, 0), color: a ?? '#ff8fab' }, { sphere: [R * 0.14, 8, 6], at: v(0, 1.02, 0), color: '#ffe08a' }, ...[0.2, 0.45].map((y, i): ShapeItem => ({ torus: [R * (0.38 - i * 0.12), R * 0.04, 5, 16], at: v(0, y, 0), rot: [Math.PI / 2, 0, 0], color: i ? '#7fd1e8' : '#ffffff' }))], 0.95, -0.1, 0.2)
    case 'bunnyEars':
      return pair((k) => [{ sphere: [R * 0.2, 12, 8], at: v(k * 0.38, 1.5, -0.1), scale: [0.85, 2.6, 0.5], rot: [0, 0, k * -0.14], color: a ?? '#ffffff' }, { sphere: [R * 0.11, 10, 8], at: v(k * 0.38, 1.5, 0.0), scale: [0.85, 2.8, 0.4], rot: [0, 0, k * -0.14], color: '#ffb3c7' }])
    case 'bearEars':
      return pair((k) => [{ sphere: [R * 0.28, 14, 10], at: v(k * 0.66, 1.0, -0.08), scale: [1, 1, 0.55], color: a ?? '#8a5a3a' }, { sphere: [R * 0.15, 10, 8], at: v(k * 0.66, 1.0, 0.06), scale: [1, 1, 0.4], color: '#f2c9a0' }])
    case 'foxEars':
      return pair((k) => [{ cyl: [0, R * 0.34, R * 0.75, 4], at: v(k * 0.58, 1.18, -0.06), rot: [0, Math.PI / 4, k * -0.3], color: a ?? '#e8853a' }, { cyl: [0, R * 0.2, R * 0.5, 4], at: v(k * 0.57, 1.12, 0.06), rot: [0, Math.PI / 4, k * -0.3], color: '#fff6ea' }])
    case 'deer':
      return pair((k) => [{ cyl: [R * 0.05, R * 0.07, R * 0.75, 7], at: v(k * 0.55, 1.25, -0.08), rot: [0, 0, k * -0.35], color: a ?? '#8a5a3a' }, { cyl: [R * 0.035, R * 0.05, R * 0.4, 6], at: v(k * 0.85, 1.45, -0.06), rot: [0, 0, k * -1.0], color: a ?? '#8a5a3a' }, { cyl: [R * 0.035, R * 0.05, R * 0.35, 6], at: v(k * 0.52, 1.5, -0.04), rot: [0, 0, k * 0.4], color: a ?? '#8a5a3a' }])
    case 'devil':
      return pair((k) => [{ cyl: [0, R * 0.16, R * 0.5, 8], at: v(k * 0.55, 1.1, 0.12), rot: [0.1, 0, k * -0.5], color: a ?? '#d4202a' }])
    case 'halo':
      return [{ torus: [R * 0.5, R * 0.07, 8, 26], at: v(0, 1.45, -0.1), rot: [Math.PI / 2 - 0.15, 0, 0], color: a ?? '#ffe08a' }, { cyl: [0.005, 0.005, R * 0.6, 4], at: v(0, 1.15, -0.55), rot: [-0.1, 0, 0], color: '#ffffff' }]
    case 'unicorn':
      return [{ cyl: [0.004, R * 0.16, R * 0.75, 10], at: v(0, 1.2, 0.5), rot: [0.45, 0, 0], color: a ?? '#f2c14e' }, ...pair((k) => [{ cyl: [0, R * 0.17, R * 0.36, 5], at: v(k * 0.6, 1.02, 0), rot: [0, 0, k * -0.3], color: '#ffffff' } as ShapeItem]), ...['#ff9fb2', '#cdb8f0', '#a9d6ff'].map((c, i): ShapeItem => ({ sphere: [R * 0.2, 10, 8], at: v(0.2 - i * 0.16, 1.05, 0.1 - i * 0.25), color: c }))]
    case 'sprout':
      return [{ cyl: [0.008, 0.01, R * 0.5, 6], at: v(0, 1.2, 0), color: '#6fae5a' }, ...pair((k) => [{ sphere: [R * 0.2, 12, 8], at: v(k * 0.2, 1.48, 0), scale: [1.1, 0.45, 0.7], rot: [0, 0, k * 0.5], color: a ?? '#7fc96a' } as ShapeItem])]
    case 'duckling':
      return on([{ sphere: [R * 0.3, 14, 10], at: v(0, 0.22, 0), scale: [1, 0.85, 1.15], color: a ?? '#ffd84a' }, { sphere: [R * 0.2, 12, 8], at: v(0, 0.52, 0.16), color: a ?? '#ffd84a' }, { cyl: [0, R * 0.09, R * 0.16, 6], at: v(0, 0.5, 0.38), rot: [Math.PI / 2, 0, 0], scale: [1.3, 1, 0.6], color: '#ff9b3d' }, ...pair((k) => [{ sphere: [R * 0.03, 6, 5], at: v(k * 0.1, 0.57, 0.32), color: '#2a2224' } as ShapeItem])], 0.9, -0.06)
    case 'sunflower': {
      const s: ShapeItem[] = [{ sphere: [R * 0.16, 12, 8], scale: [1, 1, 0.5], color: '#7a4f33' }]
      for (let i = 0; i < 10; i++) s.push({ sphere: [R * 0.13, 8, 6], at: [Math.sin((i / 10) * 6.283) * R * 0.25, Math.cos((i / 10) * 6.283) * R * 0.25, 0], scale: [0.6, 1.2, 0.35], rot: [0, 0, -(i / 10) * 6.283], color: a ?? '#ffd23f' })
      return [{ group: s, at: v(0.72, 0.62, 0.45), rot: [-0.4, 0.9, 0] }]
    }
    case 'butterflyClip':
      return [{ group: pair((k) => [{ sphere: [R * 0.16, 10, 8], at: v(k * 0.14, 0.06, 0), scale: [1, 1.1, 0.2], rot: [0, 0, k * -0.5], color: a ?? '#8fc4ff' }, { sphere: [R * 0.11, 10, 8], at: v(k * 0.12, -0.12, 0), scale: [1, 1, 0.2], rot: [0, 0, k * 0.5], color: shade(a ?? '#8fc4ff', 0.12) }]), at: v(0.66, 0.66, 0.5), rot: [-0.4, 0.8, 0.2] }]
    case 'ribbonBig':
      return [...pair((k) => [{ sphere: [R * 0.42, 14, 10], at: v(k * 0.45, 1.0, -0.35), scale: [1.2, 0.75, 0.4], rot: [0, 0, k * 0.35], color: a ?? '#e8374a' }, { box: [R * 0.2, R * 0.6, 0.015], at: v(k * 0.28, 0.62, -0.85), rot: [0.2, 0, k * 0.3], color: shade(a ?? '#e8374a', -0.08) }]), { sphere: [R * 0.18, 10, 8], at: v(0, 1.0, -0.33), color: shade(a ?? '#e8374a', -0.1) }]
    case 'heartGlasses':
    case 'starGlasses': {
      const c = a ?? (o.accessory === ('heartGlasses' as string) ? '#ff6f91' : '#ffd23f')
      const lens = (k: number): ShapeItem[] => (o.accessory === ('heartGlasses' as string) ? [{ sphere: [R * 0.17, 10, 8], at: v(k * 0.48 - 0.1, 0.0, 0.95), scale: [1, 1, 0.35], color: c }, { sphere: [R * 0.17, 10, 8], at: v(k * 0.48 + 0.1, 0.0, 0.95), scale: [1, 1, 0.35], color: c }, { cyl: [0, R * 0.24, R * 0.3, 4], at: v(k * 0.48, -0.2, 0.94), rot: [Math.PI, Math.PI / 4, 0], scale: [1, 1, 0.3], color: c }] : [0, 1, 2, 3, 4].map((i): ShapeItem => ({ cyl: [0, R * 0.12, R * 0.22, 4], at: [k * R * 0.48 + Math.sin((i / 5) * 6.283) * R * 0.14, -R * 0.06 + Math.cos((i / 5) * 6.283) * R * 0.14, R * 0.96], rot: [0, 0, -(i / 5) * 6.283], scale: [1, 1, 0.35], color: c })))
      return [...pair(lens), { box: [R * 0.24, 0.016, 0.016], at: v(0, 0, 1.02), color: shade(c, -0.15) }]
    }
    case 'monocle':
      return [{ torus: [R * 0.26, 0.012, 5, 18], at: v(0.5, -0.1, 0.96), rot: [0, 0.45, 0], color: a ?? '#e8c35a' }, { cyl: [0.005, 0.005, R * 0.9, 4], at: v(0.82, -0.6, 0.6), rot: [0, 0, 0.1], color: a ?? '#e8c35a' }]
    case 'eyePatch':
      return [{ sphere: [R * 0.27, 12, 8], at: v(0.46, -0.08, 0.9), rot: [0, 0.45, 0], scale: [1, 1, 0.3], color: a ?? '#2a2224' }, { torus: [R * 1.03, 0.01, 4, 26], at: v(0, 0.12, 0), rot: [Math.PI / 2 - 0.15, 0, 0.35], color: a ?? '#2a2224' }]
    case 'goggles':
      return [{ torus: [R * 1.05, R * 0.06, 5, 26], at: v(0, 0.42, -0.02), rot: [Math.PI / 2 - 0.1, 0, 0], color: '#4a4a55' }, ...pair((k) => [{ cyl: [R * 0.26, R * 0.28, R * 0.16, 16], at: v(k * 0.32, 0.52, 0.92), rot: [Math.PI / 2 - 0.35, 0, 0], color: a ?? '#e8853a' }, { cyl: [R * 0.2, R * 0.2, R * 0.18, 16], at: v(k * 0.32, 0.53, 0.94), rot: [Math.PI / 2 - 0.35, 0, 0], color: '#9fd8f0' }])]
    case 'earmuffs':
      return [{ torus: [R * 1.1, 0.02, 5, 18, Math.PI], at: v(0, 0.1, -0.05), color: '#ffffff' }, ...pair((k) => [{ sphere: [R * 0.32, 14, 10], at: v(k * 1.06, -0.08, -0.05), scale: [0.6, 1, 1], color: a ?? '#ff9fb2' } as ShapeItem])]
    case 'ninja':
      return [{ torus: [R * 1.05, R * 0.09, 5, 26], at: v(0, 0.38, 0), rot: [Math.PI / 2 - 0.08, 0, 0], scale: [1, 1, 1.2], color: a ?? '#24508a' }, { box: [R * 0.75, R * 0.24, 0.02], at: v(0, 0.46, 1.0), rot: [-0.35, 0, 0], color: '#c9ced6' }, ...pair((k) => [{ box: [R * 0.14, R * 0.7, 0.012], at: v(k * 0.15, 0.0, -1.1), rot: [0.25, 0, k * 0.25], color: a ?? '#24508a' } as ShapeItem])]
    case 'starBand':
      return [{ torus: [R * 1.06, R * 0.03, 5, 20, Math.PI], at: v(0, 0.05, -0.1), rot: [-0.35, 0, 0], color: '#2a2a30' }, ...pair((k) => [{ cyl: [0.006, 0.006, R * 0.5, 4], at: v(k * 0.35, 1.25, 0.05), rot: [0, 0, k * -0.35], color: '#c9ced6' }, { ico: [R * 0.16, 0], at: v(k * 0.45, 1.55, 0.05), color: a ?? '#ffd23f' }])]
    // Việt Nam
    case 'khanDong': {
      // khăn đóng: a wound turban, rings one above the other, open on top
      const c = a ?? '#24508a'
      return [0, 1, 2, 3].map((i): ShapeItem => ({ torus: [R * (1.02 - i * 0.02), R * 0.1, 6, 26], at: v(0, 0.4 + i * 0.13, -0.06 - i * 0.02), rot: [Math.PI / 2 - 0.06, 0, 0], color: i % 2 ? shade(c, 0.05) : c }))
    }
    case 'khanVan': {
      // mấn / khăn vấn: one thick roll like a halo round the head
      const c = a ?? '#c8322b'
      return [{ torus: [R * 0.98, R * 0.2, 10, 30], at: v(0, 0.62, -0.18), rot: [Math.PI / 2 - 0.35, 0, 0], color: c }, { torus: [R * 1.02, R * 0.07, 6, 30], at: v(0, 0.8, -0.24), rot: [Math.PI / 2 - 0.35, 0, 0], color: '#f2c14e' }]
    }
    case 'quaiThao':
      return [{ cyl: [R * 1.75, R * 1.7, R * 0.28, 30], at: v(0, 0.9, -0.08), rot: [-0.14, 0, 0], color: '#efd9a0' }, { torus: [R * 1.75, 0.014, 4, 30], at: v(0, 1.03, -0.1), rot: [Math.PI / 2 - 0.14, 0, 0], color: '#cdb47c' }, ...pair((k) => [{ cyl: [0.012, 0.012, R * 1.7, 5], at: v(k * 0.98, -0.1, 0.1), rot: [0, 0, k * 0.08], color: a ?? '#d4473b' }, { cyl: [R * 0.05, R * 0.13, R * 0.4, 7], at: v(k * 1.05, -1.0, 0.12), color: a ?? '#d4473b' }])]
    case 'nonBaiTho':
      return [{ cyl: [0.01, R * 1.5, R * 0.95, 22], at: v(0, 1.22, -0.1), rot: [-0.12, 0, 0], color: '#f4e6bd' }, ...[0.75, 1.05, 1.32].map((y, i): ShapeItem => ({ torus: [R * (1.2 - i * 0.38), 0.006, 3, 20], at: v(0, y + 0.12, -0.11), rot: [Math.PI / 2 - 0.12, 0, 0], color: a ?? '#e86a8a' })), { torus: [R * 0.95, 0.012, 3, 16, Math.PI], at: v(0, -0.15, 0.05), rot: [0, 0, Math.PI], color: a ?? '#b98bd0' }]
    // costume hats
    case 'pirate':
      return on([{ sphere: [R * 0.95, 20, 8, Math.PI / 2], scale: [1.25, 0.8, 0.95], color: a ?? '#2a2224' }, { torus: [R * 1.05, R * 0.06, 5, 24], rot: [Math.PI / 2, 0, 0], scale: [1.15, 0.95, 1], color: '#f2c14e' }, { sphere: [R * 0.17, 10, 8], at: v(0, 0.42, 0.78), color: '#ffffff' }, ...pair((k) => [{ cyl: [0.012, 0.012, R * 0.5, 4], at: v(0, 0.2, 0.86), rot: [0, 0, k * 0.9], color: '#ffffff' } as ShapeItem])], 0.5)
    case 'viking':
      return [shell(a ?? '#9aa3ad', 1.12, 0.5, 0.3), band('#c9a24a', 0.32, 1.13, 0.08), { box: [0.03, R * 1.0, 0.02], at: v(0, 0.9, 0.82), rot: [-0.7, 0, 0], color: '#c9a24a' }, ...pair((k) => [{ cyl: [R * 0.06, R * 0.18, R * 0.5, 10], at: v(k * 1.25, 0.72, -0.05), rot: [0, 0, k * -1.0], color: '#f6efdc' }, { cyl: [0, R * 0.07, R * 0.42, 8], at: v(k * 1.52, 1.05, -0.05), rot: [0, 0, k * -0.2], color: '#f6efdc' }])]
    case 'policeCap':
      return on([{ cyl: [R * 1.12, R * 0.95, R * 0.28, 24], at: v(0, 0.38, -0.05), color: a ?? '#2f4a6b' }, { cyl: [R * 0.95, R * 0.97, R * 0.2, 24], at: v(0, 0.16, 0), color: shade(a ?? '#2f4a6b', -0.12) }, { cyl: [R * 0.5, R * 0.5, 0.02, 16], at: v(0, 0.06, 0.85), rot: [0.3, 0, 0], scale: [1.2, 1, 0.8], color: '#2a2224' }, { ico: [R * 0.13, 0], at: v(0, 0.24, 0.95), color: '#f2c14e' }], 0.55)
    case 'frogHat':
      return [shell(a ?? '#7fc96a', 1.13, 0.5, 0.24), band(shade(a ?? '#7fc96a', -0.1), 0.26), ...pair((k) => [{ sphere: [R * 0.28, 12, 10], at: v(k * 0.5, 1.28, 0.22), color: a ?? '#7fc96a' }, { sphere: [R * 0.17, 10, 8], at: v(k * 0.5, 1.32, 0.4), color: '#ffffff' }, { sphere: [R * 0.08, 8, 6], at: v(k * 0.5, 1.33, 0.53), color: '#2a2224' }]), { torus: [R * 0.3, 0.012, 4, 14, Math.PI], at: v(0, 0.75, 1.02), rot: [-0.3, 0, Math.PI], color: '#4f8f3f' }]
    case 'pandaHat':
      return [shell('#ffffff', 1.13, 0.5, 0.24), band('#e6e6e6', 0.26), ...pair((k) => [{ sphere: [R * 0.27, 12, 10], at: v(k * 0.72, 1.12, 0), color: '#2a2a30' }, { sphere: [R * 0.16, 10, 8], at: v(k * 0.38, 0.78, 0.9), scale: [0.85, 1.1, 0.4], color: '#2a2a30' }, { sphere: [R * 0.05, 8, 6], at: v(k * 0.36, 0.82, 0.98), color: '#ffffff' }]), { sphere: [R * 0.08, 8, 6], at: v(0, 0.64, 1.06), color: '#2a2a30' }]
    case 'sharkHat':
      return [shell(a ?? '#6f8fb3', 1.14, 0.5, 0.24), { cyl: [0, R * 0.4, R * 0.7, 4], at: v(0, 1.5, -0.2), rot: [-0.35, Math.PI / 4, 0], scale: [0.35, 1, 1.2], color: shade(a ?? '#6f8fb3', -0.08) }, ...[-2, -1, 0, 1, 2].map((i): ShapeItem => ({ cyl: [0, R * 0.12, R * 0.22, 4], at: v(i * 0.28, 0.36, 1.04 - Math.abs(i) * 0.12), rot: [Math.PI, 0, 0], color: '#ffffff' })), ...pair((k) => [{ sphere: [R * 0.08, 8, 6], at: v(k * 0.62, 0.85, 0.75), color: '#2a2224' } as ShapeItem])]
    case 'visor':
      return [band(a ?? '#ffffff', 0.36, 1.08, 0.1), { cyl: [R * 0.62, R * 0.62, 0.025, 18], at: v(0, 0.42, 0.95), rot: [0.18, 0, 0], scale: [1.1, 1, 1.15], color: shade(a ?? '#ffffff', -0.08) }]
    case 'sunHat':
      return on([{ cyl: [R * 2.1, R * 2.2, 0.02, 30], color: a ?? '#f7e3e8' }, { sphere: [R * 0.95, 20, 10, Math.PI / 2], scale: [1, 0.9, 1], color: a ?? '#f7e3e8' }, { cyl: [R * 0.96, R * 0.98, R * 0.18, 22], at: v(0, 0.1, 0), color: '#8e6bb8' }, { sphere: [R * 0.2, 10, 8], at: v(0.85, 0.2, 0.45), color: '#ffffff' }], 0.52, -0.12)
    case 'furHat':
      return [{ cyl: [R * 1.05, R * 1.16, R * 0.62, 22], at: v(0, 0.72, -0.06), color: a ?? '#7a5a42' }, { sphere: [R * 1.05, 20, 8, Math.PI / 2], at: v(0, 1.0, -0.06), scale: [1, 0.25, 1], color: shade(a ?? '#7a5a42', 0.06) }, ...pair((k) => [{ sphere: [R * 0.4, 12, 8], at: v(k * 1.0, -0.05, -0.05), scale: [0.4, 1.2, 0.75], color: a ?? '#7a5a42' } as ShapeItem])]
    case 'sailorCap':
      return on([{ cyl: [R * 0.92, R * 0.82, R * 0.3, 22], at: v(0, 0.15, 0), color: '#ffffff' }, { cyl: [R * 0.84, R * 0.86, R * 0.14, 22], at: v(0, 0.02, 0), color: a ?? '#24508a' }, ...pair((k) => [{ box: [R * 0.1, R * 0.5, 0.01], at: v(0.06 + k * 0.09, -0.2, -0.88), rot: [0.1, 0, k * 0.2], color: a ?? '#24508a' } as ShapeItem])], 0.86, -0.1, 0.1)
    case 'propeller':
      return [shell(a ?? '#e8574d', 1.1, 0.5, 0.26), band('#5d8fd9', 0.28, 1.1, 0.06), { cyl: [0.01, 0.012, R * 0.3, 6], at: v(0, 1.5, -0.06), color: '#f2c14e' }, { box: [R * 1.1, 0.015, R * 0.16], at: v(0, 1.64, -0.06), rot: [0.2, 0.4, 0], color: '#ffd23f' }]
    case 'turban':
      return [shell(a ?? '#e0a43a', 1.16, 0.52, 0.26), ...[0.35, 0.6, 0.85].map((y, i): ShapeItem => ({ torus: [R * (1.12 - i * 0.14), R * 0.13, 6, 26], at: v(0, y, -0.06), rot: [Math.PI / 2 + (i % 2 ? 0.2 : -0.2), 0, 0], color: shade(a ?? '#e0a43a', i % 2 ? 0.05 : -0.04) })), { ico: [R * 0.15, 0], at: v(0, 0.66, 1.08), color: '#e8374a' }]
    case 'mushroom':
      return on([{ sphere: [R * 1.35, 24, 10, Math.PI * 0.5], scale: [1, 0.78, 1], color: a ?? '#e8374a' }, { cyl: [R * 1.3, R * 1.1, 0.04, 24], color: '#fff6ea' }, ...[[0.5, 0.75, 0.6], [-0.6, 0.6, 0.65], [0.1, 1.0, -0.1], [-0.7, 0.6, -0.5], [0.8, 0.5, -0.4], [0.0, 0.55, 1.05]].map(([x, y, z]): ShapeItem => ({ sphere: [R * 0.2, 10, 8], at: v(x, y, z), scale: [1, 0.6, 1], color: '#ffffff' }))], 0.35)
    case 'strawberry':
      return [shell(a ?? '#f04a5c', 1.16, 0.52, 0.24), ...[0, 1, 2, 3, 4].map((i): ShapeItem => ({ sphere: [R * 0.3, 10, 8], at: [Math.sin((i / 5) * 6.283) * R * 0.3, R * 1.42, Math.cos((i / 5) * 6.283) * R * 0.3 - R * 0.06], scale: [0.7, 0.22, 1.2], rot: [0, (i / 5) * 6.283, 0], color: '#5fae4a' })), ...Array.from({ length: 12 }, (_, i): ShapeItem => { const t = i * 2.4; const y = 0.5 + (i % 4) * 0.2; const r = 1.13 * Math.cos((y - 0.3) * 0.95); return { sphere: [R * 0.045, 6, 5], at: v(Math.sin(t) * r, y, Math.cos(t) * r - 0.06), color: '#ffe9a0' } })]
    case 'watermelon':
      return [shell(a ?? '#3f8f4a', 1.16, 0.52, 0.24), ...[0, 1, 2, 3, 4, 5].map((i): ShapeItem => ({ torus: [R * 1.15, R * 0.035, 4, 18, Math.PI], at: v(0, 0.24, -0.06), rot: [0, (i / 6) * Math.PI, 0], color: '#1f5a34' })), { cyl: [0.01, 0.014, R * 0.2, 5], at: v(0.05, 1.45, -0.06), rot: [0, 0, -0.4], color: '#7a5a3a' }]
    case 'sombrero':
      return on([{ cyl: [R * 2.0, R * 2.0, 0.02, 30], color: a ?? '#e8c88a' }, { torus: [R * 1.98, R * 0.1, 6, 30], at: v(0, 0.06, 0), rot: [Math.PI / 2, 0, 0], color: '#c8322b' }, { cyl: [R * 0.4, R * 0.85, R * 0.95, 18], at: v(0, 0.5, 0), color: a ?? '#e8c88a' }, { cyl: [R * 0.8, R * 0.86, R * 0.14, 18], at: v(0, 0.12, 0), color: '#3fae72' }], 0.66)
    case 'bandanaHead':
      return [shell(a ?? '#d4473b', 1.1, 0.46, 0.28), ...pair((k) => [{ sphere: [R * 0.16, 8, 6], at: v(k * 0.16, 0.2, -1.12), scale: [1.2, 0.6, 0.6], rot: [0, 0, k * 0.5], color: shade(a ?? '#d4473b', -0.08) } as ShapeItem]), ...[[0.3, 1.0, 0.75], [-0.35, 0.9, 0.8], [0, 1.3, 0.3]].map(([x, y, z]): ShapeItem => ({ sphere: [R * 0.06, 6, 5], at: v(x, y, z), color: '#ffffff' }))]
    case 'mustache':
      return pair((k) => [{ sphere: [R * 0.16, 10, 8], at: v(k * 0.14, -0.5, 0.95), scale: [1.3, 0.6, 0.5], rot: [0, 0, k * -0.35], color: a ?? '#3a2a26' }, { cyl: [0.002, R * 0.06, R * 0.2, 6], at: v(k * 0.36, -0.44, 0.9), rot: [0, 0, k * -1.1], color: a ?? '#3a2a26' }])
    case 'clownNose':
      return [{ sphere: [R * 0.15, 12, 10], at: v(0, -0.3, 1.06), color: a ?? '#e8262f' }]
    case 'chopsticks':
      return pair((k) => [{ cyl: [0.01, 0.006, R * 1.6, 6], at: v(k * 0.1, 0.75, -0.75), rot: [0.1, 0, k * 0.8], color: a ?? '#8a3a2a' }, { sphere: [R * 0.06, 8, 6], at: v(k * 0.68, 1.3, -0.7), color: '#f2c14e' }])
    case 'feather':
      return [{ torus: [R * 1.05, R * 0.06, 5, 26], at: v(0, 0.42, 0), rot: [Math.PI / 2 - 0.08, 0, 0], color: '#a5713f' }, ...[-2, -1, 0, 1, 2].map((i): ShapeItem => ({ sphere: [R * 0.16, 10, 8], at: v(i * 0.26, 1.35 - Math.abs(i) * 0.14, -0.7), scale: [0.6, 2.8, 0.2], rot: [-0.15, 0, -i * 0.22], color: i % 2 ? '#ffffff' : (a ?? '#e8574d') }))]
    case 'angelBow':
      return [{ torus: [R * 1.06, R * 0.05, 5, 20, Math.PI], at: v(0, 0.05, -0.1), rot: [-0.35, 0, 0], color: '#ffffff' }, ...pair((k) => [{ sphere: [R * 0.22, 10, 8], at: v(k * 0.95, 0.75, -0.05), scale: [0.5, 1.2, 0.35], rot: [0, 0, k * -0.7], color: a ?? '#ffffff' } as ShapeItem])]
  }
  return null
}
