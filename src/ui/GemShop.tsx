import { useState } from 'react'
import { CONFIG } from '../data/config'
import { CLOTHES } from '../data/clothes'
import { HOME_DECOR } from '../data/homeDecor'
import { GEM_PAINT_FROM, GEM_PAINTS } from '../data/vehiclesMore'
import { buyDecor, buyFastPass, claimDailyLogin, fastPasses, loginStatus, unlockPaint } from '../game/systems/gems'
import { canFlyFast } from '../game/systems/city'
import { useFlags } from '../store/flagsStore'
import { usePlayer } from '../store/playerStore'
import { useUI } from '../store/uiStore'
import { Icon3d } from './Icon3d'
import { Tabs } from './kit/Tabs'
import { Sheet } from './Sheet'

type Tab = 'earn' | 'clothes' | 'paint' | 'home' | 'fast'
const TABS: { id: Tab; label: string }[] = [
  { id: 'earn', label: 'Nhận' },
  { id: 'clothes', label: 'Trang phục' },
  { id: 'paint', label: 'Sơn xe' },
  { id: 'home', label: 'Trang trí nhà' },
  { id: 'fast', label: 'Vé đi nhanh' },
]

function Gems({ n, className = '' }: { n: number; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-0.5 font-black tabular-nums ${className}`}>
      <Icon3d name="gem-stone" className="h-4 w-4" />
      {n}
    </span>
  )
}

const card = 'rounded-2xl border-2 border-outline/25 bg-white/80 p-2.5'

/** 1.53 the diamond shop: tap the diamond wallet on the HUD (panel `gems`). */
export function GemShop() {
  const panel = useUI((s) => s.panel)
  const closePanel = useUI((s) => s.closePanel)
  const openPanel = useUI((s) => s.openPanel)
  const gems = usePlayer((s) => s.gems)
  useFlags((s) => s.flags)
  const [pick, setTab] = useState<Tab | null>(null)
  if (panel?.type !== 'gems') return null
  const tab = pick ?? ((panel.tab as Tab | undefined) || 'earn')
  const login = loginStatus()
  const exclusive = CLOTHES.filter((c) => c.shop === 'gems')
  const owned = usePlayer.getState().wardrobe

  return (
    <Sheet title="Cửa hàng kim cương" icon="gem-stone" onClose={closePanel}>
      <div className="mb-2 flex items-center justify-center gap-2 text-sm font-extrabold text-ink/70">
        Bạn đang có <Gems n={gems} className="text-base text-ink" /> kim cương
      </div>
      <Tabs value={tab} onChange={setTab} scroll size="sm" className="mb-2" items={TABS.map((t) => ({ id: t.id, label: t.label, testId: `gem-tab-${t.id}` }))} />
      <div className="max-h-[52vh] ui-scroll overflow-y-auto pr-0.5 short:max-h-[50vh]" data-testid={`gem-page-${tab}`}>
        {tab === 'earn' && (
          <div className="grid gap-2">
            <div className={`${card} flex items-center gap-3`}>
              <Icon3d name="party-popper" className="h-10 w-10 shrink-0" />
              <div className="min-w-0 flex-1">
                <p className="font-display text-base font-extrabold">Quà đăng nhập mỗi ngày</p>
                <p className="text-[12px] font-bold text-ink/60">
                  Chuỗi {login.streak} ngày. Vào game ngày nào cũng có quà, 7 ngày liền được nhiều nhất.
                </p>
                <div className="mt-1 flex gap-1" data-testid="gem-streak">
                  {CONFIG.gems.login.map((n, i) => (
                    <span key={i} className={`flex-1 rounded-lg py-0.5 text-center text-[11px] font-black ${i < (login.claimed ? login.streak : login.streak - 1) ? 'bg-jade text-white' : 'bg-ink/10 text-ink/60'}`}>
                      {n}
                    </span>
                  ))}
                </div>
              </div>
              <button type="button" data-testid="gem-claim" disabled={login.claimed} onClick={() => claimDailyLogin()} className="shrink-0 rounded-xl btn-lacquer px-3 py-1.5 text-sm font-black disabled:opacity-50">
                {login.claimed ? 'Đã nhận' : <>Nhận <Gems n={login.reward} /></>}
              </button>
            </div>
            <ul className={`${card} grid gap-1.5 text-[13px] font-bold`}>
              <li className="flex items-center gap-2"><Icon3d name="trophy" className="h-6 w-6" /> Xong một nhiệm vụ chính <Gems n={CONFIG.gems.questMain} className="ml-auto" /></li>
              <li className="flex items-center gap-2"><Icon3d name="bookmark-tabs" className="h-6 w-6" /> Xong một nhiệm vụ phụ <Gems n={CONFIG.gems.questSide} className="ml-auto" /></li>
              <li className="flex items-center gap-2"><Icon3d name="sports-medal" className="h-6 w-6" /> Mỗi thành tựu <Gems n={CONFIG.gems.achievement} className="ml-auto" /></li>
              <li className="flex items-center gap-2"><Icon3d name="recycling-symbol" className="h-6 w-6" /> Mỗi chai Pfand vàng trả ở máy <Gems n={CONFIG.gems.goldBottle} className="ml-auto" /></li>
              <li className="flex items-center gap-2"><Icon3d name="stadium" className="h-6 w-6" /> Thắng pickleball online (tối đa {CONFIG.gems.pbDailyCap} trận/ngày) <Gems n={CONFIG.gems.pbWin} className="ml-auto" /></li>
            </ul>
          </div>
        )}

        {tab === 'clothes' && (
          <div className="grid gap-2">
            <p className="text-center text-[13px] font-bold text-ink/70">{exclusive.length} món chỉ có ở đây: áo dài gấm, vương miện, cánh thiên thần, ba lô phản lực…</p>
            <div className="flex flex-wrap justify-center gap-1.5">
              {exclusive.map((c) => (
                <span key={c.id} title={c.name.vi} className={`h-7 w-7 rounded-full border-2 ${owned.includes(c.id) ? 'border-jade' : 'border-outline/40'}`} style={{ background: c.swatch }} />
              ))}
            </div>
            <button type="button" data-testid="gem-wardrobe" onClick={() => openPanel({ type: 'clothes', shopId: 'gems' })} className="mx-auto rounded-xl btn-lacquer px-5 py-2 font-display text-base font-extrabold">
              Mở tủ đồ kim cương
            </button>
          </div>
        )}

        {tab === 'paint' && (
          <div className="grid gap-2 land:grid-cols-2">
            <p className="text-[13px] font-bold text-ink/70 land:col-span-2">Mở khóa một lần, sau đó sơn miễn phí cho mọi xe của bạn (ở showroom hoặc Auto &amp; Rad).</p>
            {GEM_PAINTS.map((p, i) => {
              const index = GEM_PAINT_FROM + i
              const has = !!useFlags.getState().flags[`gem.paint.${index}`]
              return (
                <div key={p.name} className={`${card} flex items-center gap-2`}>
                  <span className="h-9 w-9 shrink-0 rounded-full border-[3px] border-outline shadow-[inset_0_-6px_0_rgba(0,0,0,0.18),inset_0_4px_0_rgba(255,255,255,0.35)]" style={{ background: p.color }} />
                  <span className="flex-1 font-display text-base font-extrabold">{p.name}</span>
                  <button type="button" data-testid={`gem-paint-${index}`} disabled={has} onClick={() => unlockPaint(index)} className="rounded-xl btn-lacquer px-3 py-1.5 text-sm font-black disabled:opacity-60">
                    {has ? 'Đã có' : <Gems n={CONFIG.gems.paint} />}
                  </button>
                </div>
              )
            })}
          </div>
        )}

        {tab === 'home' && (
          <div className="grid gap-2 land:grid-cols-2">
            {HOME_DECOR.map((d) => {
              const has = !!useFlags.getState().flags[`decor.${d.id}`]
              return (
                <div key={d.id} className={`${card} flex items-center gap-2`}>
                  <Icon3d name={d.icon} className="h-10 w-10 shrink-0" />
                  <div className="min-w-0 flex-1">
                    <p className="font-display text-base leading-tight font-extrabold">{d.name}</p>
                    <p className="text-[11px] leading-snug font-bold text-ink/60">{d.blurb}</p>
                  </div>
                  <button type="button" data-testid={`gem-decor-${d.id}`} disabled={has} onClick={() => buyDecor(d.id)} className="shrink-0 rounded-xl btn-lacquer px-3 py-1.5 text-sm font-black disabled:opacity-60">
                    {has ? 'Ở nhà rồi' : <Gems n={d.gems} />}
                  </button>
                </div>
              )
            })}
          </div>
        )}

        {tab === 'fast' && (
          <div className="grid gap-2">
            <div className={`${card} flex items-center gap-3`}>
              <Icon3d name="airplane-departure" className="h-10 w-10 shrink-0" />
              <div className="min-w-0 flex-1">
                <p className="font-display text-base font-extrabold">Vé đi nhanh nội địa</p>
                <p className="text-[12px] font-bold text-ink/60">Bay giữa Hà Nội, Đà Nẵng, TP.HCM từ bất cứ đâu ở Việt Nam, giờ nào cũng được, không cần ra sân bay hay xếp hàng.</p>
                <p className="mt-0.5 text-[12px] font-black" data-testid="gem-passes">Đang có: {fastPasses()} vé</p>
              </div>
              <button type="button" data-testid="gem-buy-pass" onClick={() => buyFastPass()} className="shrink-0 rounded-xl btn-lacquer px-3 py-1.5 text-sm font-black">
                Mua <Gems n={CONFIG.gems.fastPass} />
              </button>
            </div>
            <button type="button" data-testid="gem-fly" disabled={fastPasses() <= 0 || !canFlyFast()} onClick={() => openPanel({ type: 'domestic', fast: true })} className="mx-auto rounded-xl btn-jade px-5 py-2 font-display text-base font-extrabold disabled:opacity-50">
              {canFlyFast() ? 'Chọn nơi bay ngay' : 'Chỉ dùng được khi ở Việt Nam'}
            </button>
          </div>
        )}
      </div>
    </Sheet>
  )
}
