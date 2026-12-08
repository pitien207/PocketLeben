import { useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import { FLAT, FURNITURE, furnitureById, type FlatItem } from '../data/furniture'
import { buyFurniture, findSpot, fits, flatItems, halfOf, saveFlatItems } from '../game/systems/flatDecor'
import { playSfx } from '../game/systems/audio'
import { formatMoney } from '../i18n/format'
import { useLocalize } from '../i18n/localized'
import { useFlags } from '../store/flagsStore'
import { usePlayer } from '../store/playerStore'
import { useUI } from '../store/uiStore'
import { Tabs } from './kit/Tabs'
import { Sheet } from './Sheet'

/**
 * 1.53 the own flat: the "ELCH Möbel" online shop and the floor plan (drag a piece to move it, buttons to turn / store it).
 * The plan is an SVG in metres (x right, z down = toward the door). Moves are saved on release when the spot is free.
 */

type Tab = 'plan' | 'shop'
const SNAP = 0.05
const snap = (v: number) => Math.round(v / SNAP) * SNAP

export function FlatDecorPanel() {
  const panel = useUI((s) => s.panel)
  const closePanel = useUI((s) => s.closePanel)
  useFlags((s) => s.flags['flat.items'])
  const money = usePlayer((s) => s.money)
  const localize = useLocalize()
  const [tab, setTab] = useState<Tab>('plan')
  const [sel, setSel] = useState<number | null>(null)
  const [drag, setDrag] = useState<{ i: number; dx: number; dz: number; item: FlatItem; ok: boolean } | null>(null)
  const svg = useRef<SVGSVGElement | null>(null)
  if (panel?.type !== 'flatDecor') return null
  const list = flatItems()
  const stored = list.map((it, i) => ({ it, i })).filter((x) => !x.it.p)

  const toPlan = (e: ReactPointerEvent) => {
    const el = svg.current
    const m = el?.getScreenCTM()
    if (!el || !m) return { x: 0, z: 0 }
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse())
    return { x: p.x, z: p.y }
  }
  const down = (e: ReactPointerEvent, i: number) => {
    e.stopPropagation()
    svg.current?.setPointerCapture(e.pointerId)
    const p = toPlan(e)
    setSel(i)
    setDrag({ i, dx: list[i].x - p.x, dz: list[i].z - p.z, item: list[i], ok: true })
  }
  const move = (e: ReactPointerEvent) => {
    if (!drag) return
    const p = toPlan(e)
    const item = { ...drag.item, x: snap(p.x + drag.dx), z: snap(p.z + drag.dz) }
    setDrag({ ...drag, item, ok: fits(item, list, drag.i) })
  }
  const up = () => {
    if (!drag) return
    if (drag.ok && (drag.item.x !== list[drag.i].x || drag.item.z !== list[drag.i].z)) {
      const next = list.slice()
      next[drag.i] = drag.item
      saveFlatItems(next)
      playSfx('pickup')
    } else if (!drag.ok) playSfx('wrong')
    setDrag(null)
  }
  const update = (i: number, change: Partial<FlatItem>) => {
    const next = list.slice()
    const item = { ...next[i], ...change }
    if (item.p && !fits(item, next, i)) {
      playSfx('wrong')
      return false
    }
    next[i] = item
    saveFlatItems(next)
    playSfx('click')
    return true
  }
  const place = (i: number) => {
    const spot = findSpot(list[i].id, list)
    if (!spot) {
      playSfx('wrong')
      return
    }
    update(i, { x: spot.x, z: spot.z, r: spot.r, p: 1 })
    setSel(i)
  }

  const selItem = sel !== null && list[sel]?.p ? list[sel] : null

  return (
    <Sheet title="ELCH Möbel · Căn hộ của bạn" icon="house" onClose={closePanel}>
      <Tabs
        value={tab}
        onChange={setTab}
        size="sm"
        className="mb-2"
        items={[
          { id: 'plan', label: 'Xếp đồ (kéo thả)', testId: 'flat-tab-plan' },
          { id: 'shop', label: 'Cửa hàng', testId: 'flat-tab-shop' },
        ]}
      />
      {tab === 'plan' ? (
        <div data-testid="flat-plan">
          <svg
            ref={svg}
            viewBox={`${FLAT.x0 - 0.15} ${FLAT.z0 - 0.15} ${FLAT.x1 - FLAT.x0 + 0.3} ${FLAT.z1 - FLAT.z0 + 0.3}`}
            className="w-full touch-none rounded-xl bg-[#f3e2c6] select-none short:max-h-[46vh]"
            onPointerMove={move}
            onPointerUp={up}
            onPointerCancel={up}
            onPointerDown={() => setSel(null)}
          >
            <rect x={FLAT.x0} y={FLAT.z0} width={FLAT.x1 - FLAT.x0} height={FLAT.z1 - FLAT.z0} fill="#e2c49c" stroke="#4a3226" strokeWidth={0.06} />
            {FLAT.keepFree.map(([x, z, hx, hz], k) => (
              <rect key={`f${k}`} x={x - hx} y={z - hz} width={hx * 2} height={hz * 2} fill="#ffffff55" stroke="#4a322666" strokeWidth={0.025} strokeDasharray="0.08 0.06" />
            ))}
            {FLAT.fixed.map(([x, z, hx, hz], k) => (
              <rect key={`x${k}`} x={x - hx} y={z - hz} width={hx * 2} height={hz * 2} rx={0.05} fill="#a8927a" />
            ))}
            <text x={0} y={FLAT.z1 - 0.12} fontSize={0.22} textAnchor="middle" fill="#4a3226" fontWeight={800}>
              cửa
            </text>
            {list.map((stored, i) => {
              if (!stored.p) return null
              const it = drag?.i === i ? drag.item : stored
              const f = furnitureById(it.id)!
              const [hx, hz] = halfOf(it)
              const bad = drag?.i === i && !drag.ok
              return (
                <g key={i} onPointerDown={(e) => down(e, i)} data-testid={`flat-item-${i}`} data-id={it.id} className="cursor-grab">
                  <rect x={it.x - hx} y={it.z - hz} width={hx * 2} height={hz * 2} rx={f.flat ? hx : 0.06} fill={bad ? '#e8402f' : f.color} fillOpacity={f.flat ? 0.55 : 0.95} stroke={sel === i ? '#f4c04e' : '#4a3226'} strokeWidth={sel === i ? 0.07 : 0.03} />
                  <text x={it.x} y={it.z + 0.07} fontSize={0.17} textAnchor="middle" fill="#2a1a10" fontWeight={800} pointerEvents="none">
                    {f.name.split(' ')[0]}
                  </text>
                </g>
              )
            })}
          </svg>
          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            {selItem ? (
              <>
                <span className="mr-auto text-[13px] font-black">{furnitureById(selItem.id)!.name}</span>
                <button type="button" data-testid="flat-rotate" onClick={() => sel !== null && update(sel, { r: (selItem.r + 1) & 3 })} className="btn-paper rounded-xl px-3 py-1.5 text-[13px] font-extrabold">
                  Xoay 90°
                </button>
                <button type="button" data-testid="flat-store" onClick={() => sel !== null && update(sel, { p: 0 }) && setSel(null)} className="btn-paper rounded-xl px-3 py-1.5 text-[13px] font-extrabold">
                  Cất vào kho
                </button>
              </>
            ) : (
              <span className="text-[12px] font-bold text-ink/60">Chạm và kéo một món để đổi chỗ. Ô xám là đồ cố định, ô viền chấm là lối đi.</span>
            )}
          </div>
          {stored.length > 0 && (
            <div className="mt-2 rounded-xl bg-ink/5 p-2">
              <p className="mb-1 text-[11px] font-black tracking-wide text-ink/55 uppercase">Trong kho</p>
              <div className="flex flex-wrap gap-1.5">
                {stored.map(({ it, i }) => (
                  <button key={i} type="button" data-testid={`flat-place-${i}`} onClick={() => place(i)} className="btn-paper rounded-xl px-2.5 py-1 text-[12px] font-extrabold">
                    Đặt {furnitureById(it.id)!.name}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="grid max-h-[52vh] grid-cols-2 gap-2 ui-scroll overflow-y-auto pr-0.5 short:grid-cols-3" data-testid="flat-shop">
          {FURNITURE.map((f) => (
            <div key={f.id} className="flex flex-col rounded-2xl border-2 border-outline/25 bg-white/85 p-2">
              <div className="mb-1 h-8 rounded-lg" style={{ background: f.flat ? `radial-gradient(circle, ${f.color} 55%, transparent 60%)` : f.color }} />
              <p className="text-[13px] leading-tight font-black">{f.name}</p>
              <p className="text-[11px] font-bold text-ink/60">
                {localize(f.what)} · {f.w}×{f.d} m
              </p>
              <button
                type="button"
                data-testid={`flat-buy-${f.id}`}
                disabled={money < f.price}
                onClick={() => buyFurniture(f.id)}
                className={`mt-auto rounded-xl py-1 text-[13px] font-extrabold ${money < f.price ? 'bg-ink/15 text-ink/45' : 'btn-jade'}`}
              >
                {formatMoney(f.price, 'EUR')}
              </button>
            </div>
          ))}
        </div>
      )}
    </Sheet>
  )
}
