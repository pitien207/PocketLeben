import { useState } from 'react'
import { CITIES, CITY_IDS, type CityId } from '../data/cities'
import { PLAYER_OUTFITS, type Gender } from '../data/npcs'
import { setFlag } from '../game/systems/conditions'
import { saveGame } from '../game/systems/save'
import { travelTo } from '../game/systems/travel'
import { useT } from '../i18n'
import { useLocalize } from '../i18n/localized'
import { usePlayer } from '../store/playerStore'
import { useUI } from '../store/uiStore'
import { CITY_PICTURES } from './cityPictures'
import { Portrait } from './Portrait'

/**
 * New game: "Chọn nhân vật" — male or female (only the look changes; clothes, hair and the story stay open to
 * everyone), then (1.50) the hometown: Hà Nội, Đà Nẵng or TP. Hồ Chí Minh. Opened by boot.tsx when there is no save
 * yet; no way around it. A new sandbox game already has a look and only asks for the city (`step: 'city'`).
 */
export function CharacterCreate() {
  const t = useT()
  const localize = useLocalize()
  const panel = useUI((s) => s.panel)
  const closePanel = useUI((s) => s.closePanel)
  const [pick, setPick] = useState<Gender | null>(null)
  const [city, setCity] = useState<CityId>('hanoi')
  const [cityStep, setCityStep] = useState(false)
  if (panel?.type !== 'create') return null
  const onlyCity = panel.step === 'city'
  const choosingCity = onlyCity || cityStep

  const start = () => {
    if (!onlyCity) {
      if (!pick) return
      usePlayer.setState({ gender: pick, outfit: PLAYER_OUTFITS[pick] })
    }
    setFlag('city.home', city)
    setFlag('city.now', city)
    closePanel()
    if (city !== 'hanoi') travelTo(CITIES[city].scene, 'default', { minutes: 0 })
    saveGame()
  }

  const shell = 'pointer-events-auto absolute inset-0 z-40 modal-scroll bg-linear-to-b from-[#bfe3ff]/95 via-[#ffe9cc]/95 to-[#ffd9a8]/95 p-4'
  const title = 'absolute -top-4 left-1/2 -translate-x-1/2 rounded-full ribbon px-6 py-1 text-xl whitespace-nowrap'
  const go = 'mt-4 w-full rounded-full btn-lacquer px-6 py-3 font-display text-2xl font-extrabold active:translate-y-1 active:shadow-none disabled:opacity-50 short:mt-2 short:py-1.5 short:text-xl'

  if (choosingCity)
    return (
      <div className={shell} data-testid="create-city-step">
        <div role="dialog" aria-modal="true" aria-label={t('create.cityTitle')} className="panel animate-pop relative w-full max-w-md p-5 pt-8 text-center text-ink land:max-w-4xl short:p-3 short:pt-7">
          <h2 className={title}>{t('create.cityTitle')}</h2>
          <p className="text-[15px] font-bold text-ink/75 short:text-[13px]">{t('create.cityQuestion')}</p>
          <div className="mt-3 grid grid-cols-1 gap-3 land:grid-cols-3 short:mt-1.5">
            {CITY_IDS.map((id) => {
              const c = CITIES[id]
              const on = city === id
              return (
                <button
                  key={id}
                  type="button"
                  data-testid={`create-city-${id}`}
                  aria-pressed={on}
                  onClick={() => setCity(id)}
                  className={`flex min-w-0 overflow-hidden rounded-3xl border-[3px] text-left transition active:translate-y-0.5 land:flex-col ${
                    on ? 'border-lacquer bg-white shadow-[0_4px_0_var(--color-lacquer)]' : 'border-outline/30 bg-cream/70 shadow-[0_3px_0_rgba(74,50,38,0.25)]'
                  }`}
                >
                  <span className="block w-28 shrink-0 bg-linear-to-b from-[#bfe3ff] to-[#ffe9cc] land:h-20 land:w-full tall:h-44">
                    {CITY_PICTURES[id] && <img src={CITY_PICTURES[id]} alt="" className="h-full w-full object-cover" draggable={false} />}
                  </span>
                  <span className="flex min-w-0 flex-col gap-0.5 px-3 py-2">
                    <span className="font-display text-xl leading-tight font-extrabold">{localize(c.name)}</span>
                    <span className="text-[13px] leading-snug font-bold text-ink/75">{localize(c.tagline)}</span>
                    <span className="text-[11px] leading-snug font-semibold text-ink/55 short:hidden">{localize(c.famous)}</span>
                  </span>
                </button>
              )
            })}
          </div>
          <p className="mt-3 text-[12px] font-bold text-ink/55 short:mt-1.5 short:text-[11px]">{t('create.cityNote')}</p>
          <div className="flex items-stretch gap-2">
            {!onlyCity && (
              <button type="button" data-testid="create-back" onClick={() => setCityStep(false)} className="mt-4 rounded-full btn-paper px-3 py-3 font-display text-base font-extrabold whitespace-nowrap short:mt-2 short:py-1.5">
                {t('create.back')}
              </button>
            )}
            <button type="button" data-testid="create-start" onClick={start} className={`${go} min-w-0 flex-1 px-2! text-lg! land:text-2xl!`}>
              {t('create.start')}
            </button>
          </div>
        </div>
      </div>
    )

  return (
    <div className={shell} data-testid="create">
      <div role="dialog" aria-modal="true" aria-label={t('create.title')} className="panel animate-pop relative w-full max-w-md p-5 pt-8 text-center text-ink">
        <h2 className={title}>{t('create.title')}</h2>
        <p className="text-[15px] font-bold text-ink/75">{t('create.question')}</p>
        <div className="mt-4 grid grid-cols-2 gap-3">
          {(['female', 'male'] as Gender[]).map((g) => (
            <button
              key={g}
              type="button"
              data-testid={`create-${g}`}
              aria-pressed={pick === g}
              onClick={() => setPick(g)}
              className={`flex flex-col items-center gap-1 rounded-3xl border-[3px] px-2 pt-3 pb-2.5 transition active:translate-y-0.5 ${
                pick === g ? 'border-lacquer bg-white shadow-[0_4px_0_var(--color-lacquer)]' : 'border-outline/30 bg-cream/70 shadow-[0_3px_0_rgba(74,50,38,0.25)]'
              }`}
            >
              <span className={`rounded-full p-1 ${pick === g ? 'bg-gold-light' : 'bg-white/60'}`}>
                <Portrait outfit={PLAYER_OUTFITS[g]} size={112} />
              </span>
              <span className="font-display text-2xl font-extrabold">{t(g === 'female' ? 'create.female' : 'create.male')}</span>
            </button>
          ))}
        </div>
        <p className="mt-3 text-[12px] font-bold text-ink/55">{t('create.note')}</p>
        <button type="button" data-testid="create-next" disabled={!pick} onClick={() => setCityStep(true)} className={go}>
          {t('create.next')}
        </button>
      </div>
    </div>
  )
}
