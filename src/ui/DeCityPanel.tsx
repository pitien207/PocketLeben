import { useState } from 'react'
import { DE_CITIES, DE_CITY_IDS, type DeCityId } from '../data/deCities'
import { setFlag } from '../game/systems/conditions'
import { useT } from '../i18n'
import { useLocalize } from '../i18n/localized'
import { useUI } from '../store/uiStore'
import { CITY_PICTURES } from './cityPictures'
import { Sheet } from './Sheet'

/** 1.51 "Sống ở đâu bên Đức?" — München, Berlin or Hamburg (asked after choosing the path, or at the airport gate). */
export function DeCityPanel() {
  const t = useT()
  const localize = useLocalize()
  const open = useUI((s) => s.panel?.type === 'deCity')
  const closePanel = useUI((s) => s.closePanel)
  const [city, setCity] = useState<DeCityId>('munich')
  if (!open) return null
  const ok = () => {
    setFlag('de.city', city)
    setFlag('de.now', city)
    closePanel()
  }
  return (
    <Sheet title={t('deCity.title')} icon="houses" onClose={closePanel}>
      <p className="text-center text-sm font-bold text-ink/70 short:text-xs">{t('deCity.question')}</p>
      <div className="mt-2 grid grid-cols-1 gap-2 land:grid-cols-3">
        {DE_CITY_IDS.map((id) => {
          const c = DE_CITIES[id]
          const on = city === id
          return (
            <button
              key={id}
              type="button"
              data-testid={`decity-${id}`}
              aria-pressed={on}
              onClick={() => setCity(id)}
              className={`flex min-w-0 overflow-hidden rounded-2xl border-[3px] text-left transition active:translate-y-0.5 land:flex-col ${
                on ? 'border-lacquer bg-white shadow-[0_3px_0_var(--color-lacquer)]' : 'border-outline/30 bg-cream/70 shadow-[0_3px_0_rgba(74,50,38,0.25)]'
              }`}
            >
              <span className="block w-24 shrink-0 bg-linear-to-b from-sky to-cream land:h-14 land:w-full tall:h-28">
                {CITY_PICTURES[id] && <img src={CITY_PICTURES[id]} alt="" className="h-full w-full object-cover" draggable={false} />}
              </span>
              <span className="flex min-w-0 flex-col px-2.5 py-1.5">
                <span className="font-display text-lg leading-tight font-extrabold">{localize(c.name)}</span>
                <span className="text-[12px] leading-snug font-bold text-ink/75">{localize(c.tagline)}</span>
                <span className="text-[11px] leading-snug font-semibold text-ink/55 short:hidden">{localize(c.famous)}</span>
              </span>
            </button>
          )
        })}
      </div>
      <p className="mt-2 text-center text-[11px] font-bold text-ink/55 short:hidden">{t('deCity.note')}</p>
      <button type="button" data-testid="decity-ok" onClick={ok} className="mt-2 w-full rounded-full btn-lacquer px-4 py-2 font-display text-xl font-extrabold active:translate-y-1 active:shadow-none">
        {t('deCity.ok')}
      </button>
    </Sheet>
  )
}
