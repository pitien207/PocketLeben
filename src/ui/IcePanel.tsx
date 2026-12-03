import { AIR_EXTRA_MIN, DE_CITIES, DE_CITY_IDS, deRouteBetween } from '../data/deCities'
import { deCity, deNow, travelHours, tripTo } from '../game/systems/deCity'
import { useT } from '../i18n'
import { useLocalize } from '../i18n/localized'
import { usePlayer } from '../store/playerStore'
import { useTime } from '../store/timeStore'
import { useUI } from '../store/uiStore'
import { CITY_PICTURES } from './cityPictures'
import { Icon3d } from './Icon3d'
import { Money } from './kit/Amount'
import { Sheet } from './Sheet'

/** 1.51 The long-distance counter of a German station: ICE or plane to the two other cities. */
export function IcePanel() {
  const t = useT()
  const localize = useLocalize()
  const open = useUI((s) => s.panel?.type === 'ice')
  const closePanel = useUI((s) => s.closePanel)
  const money = usePlayer((s) => s.money)
  const bucket = useTime((s) => Math.floor(s.minutes / 30))
  if (!open) return null
  const from = deNow()
  const going = travelHours()
  const hm = (m: number) => `${Math.floor(m / 60)}h${String(m % 60).padStart(2, '0')}`
  void bucket
  return (
    <Sheet title={t('ice.title')} icon="light-rail" onClose={closePanel}>
      <p className="text-center text-sm font-bold text-ink/70">{going ? t('ice.from', { city: DE_CITIES[from].station }) : t('ice.closed')}</p>
      <div className="mt-3 grid grid-cols-1 gap-3 land:grid-cols-2">
        {DE_CITY_IDS.filter((c) => c !== from).map((id) => {
          const c = DE_CITIES[id]
          const r = deRouteBetween(from, id)!
          return (
            <div key={id} data-testid={`ice-${id}`} className="overflow-hidden rounded-3xl border-[3px] border-outline bg-white shadow-[0_4px_0_rgba(74,50,38,0.3)]">
              <div className="relative h-24 bg-linear-to-b from-sky to-cream short:h-16">
                {CITY_PICTURES[id] && <img src={CITY_PICTURES[id]} alt="" className="h-full w-full object-cover" draggable={false} />}
                <span className="absolute top-2 left-2 rounded-full bg-ink/80 px-3 py-0.5 font-display text-base font-extrabold text-white">{localize(c.name)}</span>
                {deCity() === id && <span className="absolute top-2 right-2 rounded-full bg-jade px-3 py-0.5 text-xs font-extrabold text-white">{t('ice.home')}</span>}
              </div>
              <div className="flex flex-col gap-1.5 p-2.5">
                {(['ice', 'air'] as const).map((mode) => (
                  <div key={mode} className="flex items-center justify-between gap-2">
                    <span className="flex min-w-0 items-center gap-1.5">
                      <Icon3d name={mode === 'ice' ? 'light-rail' : 'airplane'} className="h-6 w-6 shrink-0" />
                      <span className="min-w-0">
                        <span className="block font-display text-sm leading-tight font-extrabold">{t(mode === 'ice' ? 'ice.train' : 'ice.plane')}</span>
                        <span className="block text-[11px] leading-tight font-bold text-ink/55">
                          {mode === 'ice' ? r.ice.train : r.air.flight} · {hm(mode === 'ice' ? r.ice.minutes : r.air.minutes + AIR_EXTRA_MIN)}
                        </span>
                      </span>
                    </span>
                    <button
                      type="button"
                      data-testid={`ice-buy-${id}-${mode}`}
                      disabled={!going || money < r[mode].fare}
                      onClick={() => tripTo(id, mode)}
                      className={`shrink-0 rounded-full px-3 py-1.5 font-display text-base font-extrabold disabled:opacity-50 ${mode === 'ice' ? 'btn-lacquer' : 'btn-paper'}`}
                    >
                      <Money amount={r[mode].fare} currency="EUR" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )
        })}
      </div>
    </Sheet>
  )
}
