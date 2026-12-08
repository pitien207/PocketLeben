import { CITIES, CITY_IDS, routeBetween } from '../data/cities'
import { currentCity, flightsNow, flyTo, homeCity } from '../game/systems/city'
import { useT } from '../i18n'
import { useLocalize } from '../i18n/localized'
import { usePlayer } from '../store/playerStore'
import { useFlags } from '../store/flagsStore'
import { useTime } from '../store/timeStore'
import { useUI } from '../store/uiStore'
import { CITY_PICTURES } from './cityPictures'
import { Icon3d } from './Icon3d'
import { Money } from './kit/Amount'
import { Sheet } from './Sheet'

/** 1.50 The domestic counter at the airport: one ticket card per other city. */
export function DomesticPanel() {
  const t = useT()
  const localize = useLocalize()
  const open = useUI((s) => s.panel?.type === 'domestic')
  // 1.53 opened from the gem shop: fly with a "đi nhanh" ticket from wherever you are
  const fast = useUI((s) => s.panel?.type === 'domestic' && !!s.panel.fast)
  const passes = useFlags((s) => (typeof s.flags['gem.fastPass'] === 'number' ? (s.flags['gem.fastPass'] as number) : 0))
  const closePanel = useUI((s) => s.closePanel)
  const money = usePlayer((s) => s.money)
  const hours = useTime((s) => Math.floor(s.minutes / 30))
  if (!open) return null
  const from = currentCity()
  const flying = flightsNow()
  void hours
  return (
    <Sheet title={t('domestic.title')} icon="airplane-departure" onClose={closePanel}>
      <p className="text-center text-sm font-bold text-ink/70">{fast ? `Vé đi nhanh: ${passes} vé · bay ngay từ chỗ bạn đứng, không cần ra sân bay` : flying ? t('domestic.from', { city: localize(CITIES[from].airport) }) : t('domestic.closed')}</p>
      <div className="mt-3 grid gap-3 land:grid-cols-2">
        {CITY_IDS.filter((c) => c !== from).map((id) => {
          const c = CITIES[id]
          const r = routeBetween(from, id)!
          const poor = money < r.fare
          return (
            <div key={id} data-testid={`fly-${id}`} className="overflow-hidden rounded-3xl border-[3px] border-outline bg-white shadow-[0_4px_0_rgba(74,50,38,0.3)]">
              <div className="relative h-28 bg-linear-to-b from-[#bfe3ff] to-[#ffe9cc] short:h-20">
                {CITY_PICTURES[id] && <img src={CITY_PICTURES[id]} alt="" className="h-full w-full object-cover" draggable={false} />}
                <span className="absolute top-2 left-2 rounded-full bg-ink/80 px-3 py-0.5 font-display text-sm font-extrabold text-white">
                  {CITIES[from].code} → {c.code}
                </span>
                {homeCity() === id && <span className="absolute top-2 right-2 rounded-full bg-jade px-3 py-0.5 text-xs font-extrabold text-white">{t('domestic.home')}</span>}
              </div>
              <div className="p-3">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-display text-xl font-extrabold">{localize(c.name)}</span>
                  <span className="text-xs font-bold text-ink/60">{r.flight}</span>
                </div>
                <p className="text-[12px] leading-snug font-semibold text-ink/60">{localize(c.famous)}</p>
                <div className="mt-2 flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1 text-sm font-bold">
                    <Icon3d name="stopwatch" /> {Math.floor(r.minutes / 60)}h{String(r.minutes % 60).padStart(2, '0')}
                  </span>
                  {fast || (passes > 0 && !flying) ? (
                    <button
                      type="button"
                      data-testid={`fly-fast-${id}`}
                      disabled={passes <= 0}
                      onClick={() => flyTo(id, { fast: true })}
                      className="flex items-center gap-1 rounded-full btn-jade px-4 py-2 font-display text-base font-extrabold disabled:opacity-50"
                    >
                      <Icon3d name="gem-stone" className="h-5 w-5" /> Đi nhanh
                    </button>
                  ) : (
                    <button
                      type="button"
                      data-testid={`fly-buy-${id}`}
                      disabled={!flying || poor}
                      onClick={() => flyTo(id)}
                      className="rounded-full btn-lacquer px-4 py-2 font-display text-lg font-extrabold disabled:opacity-50"
                    >
                      <Money amount={r.fare} currency="VND" />
                    </button>
                  )}
                </div>
                {passes > 0 && !fast && flying && (
                  <button type="button" data-testid={`fly-fast-${id}`} onClick={() => flyTo(id, { fast: true })} className="mt-1 ml-auto flex items-center gap-1 text-xs font-extrabold text-jade underline">
                    <Icon3d name="gem-stone" className="h-4 w-4" /> Dùng vé đi nhanh ({passes})
                  </button>
                )}
                {poor && !fast && <p className="mt-1 text-right text-xs font-bold text-lacquer">{t('domestic.poor')}</p>}
              </div>
            </div>
          )
        })}
      </div>
    </Sheet>
  )
}
