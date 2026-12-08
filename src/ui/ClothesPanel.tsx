import { useEffect, useMemo, useRef, useState } from 'react'
import { CLOTHES, CLOTHES_SHOP_NAMES, themeOf, type ClothesShopId, type ClothingDef, type ClothingSlot, type ClothingTheme } from '../data/clothes'
import type { Outfit } from '../data/npcs'
import { swatchStyle } from '../game/components/chibi/patterns'
import { usePortraitShot, type ShotFrame } from '../game/components/chibi/portraitShot'
import { buyClothing, isWearing, wear, withItem } from '../game/systems/wardrobe'
import { formatMoney } from '../i18n/format'
import { useT, type I18nKey } from '../i18n'
import { useLocalize } from '../i18n/localized'
import { usePlayer } from '../store/playerStore'
import { useUI } from '../store/uiStore'
import { Icon3d } from './Icon3d'
import { Tabs } from './kit/Tabs'
import { Sheet } from './Sheet'

/**
 * Clothes stall / barber / flea market (M8; 1.34 user: one category per tab and SHOW the clothes). Tabs by slot;
 * every item is a picture of your own chibi wearing it (3D photo, chibi/portraitShot.ts — whole body for clothes,
 * the head for hats and hair); tap one to see it big, then buy or wear it.
 */

type Tab = 'shirt' | 'shorts' | 'shoe' | 'acc' | 'hair' | 'face'
const TAB_OF: Record<ClothingSlot, Tab> = { shirt: 'shirt', shorts: 'shorts', shoe: 'shoe', hat: 'acc', bag: 'acc', neck: 'acc', hair: 'hair', face: 'face' }
const TABS: Tab[] = ['shirt', 'shorts', 'shoe', 'acc', 'hair', 'face']
const frameOf = (item: ClothingDef): ShotFrame => (item.slot === 'bag' ? 'back' : item.slot === 'hat' ? 'hat' : item.slot === 'hair' || item.slot === 'neck' || item.slot === 'face' ? 'face' : 'body')

/** Your chibi wearing the item (a swatch until the photo is ready / without WebGL). */
function TryOn({ outfit, item, big = false }: { outfit: Outfit; item: ClothingDef; big?: boolean }) {
  // 1.52 hundreds of clothes: the picture is only taken once the card is (almost) on screen
  const box = useRef<HTMLSpanElement>(null)
  const [seen, setSeen] = useState(big)
  useEffect(() => {
    const el = box.current
    if (!el || seen) return
    const io = new IntersectionObserver((e) => e.some((x) => x.isIntersecting) && setSeen(true), { rootMargin: '120px' })
    io.observe(el)
    return () => io.disconnect()
  }, [seen])
  return (
    <span ref={box} className="block w-full">
      {seen ? <Photo outfit={outfit} item={item} big={big} /> : <span className="block h-24 w-full rounded-2xl bg-[#f3e2c2] short:h-20" />}
    </span>
  )
}

function Photo({ outfit, item, big }: { outfit: Outfit; item: ClothingDef; big: boolean }) {
  // bags are seen from behind: long hair would hide them in the picture
  const look = useMemo(() => (item.slot === 'bag' ? { ...withItem(outfit, item.id), hairStyle: 'pixie' as const } : withItem(outfit, item.id)), [outfit, item.id, item.slot])
  const frame: ShotFrame = big ? (item.slot === 'bag' ? 'back' : 'body') : frameOf(item)
  const url = usePortraitShot(look, frame)
  return (
    <span className={`relative grid place-items-center overflow-hidden rounded-2xl bg-gradient-to-b from-[#fff7e6] to-[#f3e2c2] ${big ? 'h-44 w-36 short:h-28 short:w-28' : 'h-24 w-full short:h-20'}`}>
      {url ? (
        <img src={url} alt="" draggable={false} className="h-full w-full object-contain" />
      ) : (
        <span className="h-10 w-10 rounded-full shadow-[inset_0_0_0_3px_rgba(91,70,54,0.15)]" style={swatchStyle(item.swatch, item.apply)} />
      )}
      {!big && <span className="absolute right-1.5 bottom-1.5 h-4 w-4 rounded-full shadow-[0_0_0_2px_#fff]" style={swatchStyle(item.swatch, item.apply)} />}
    </span>
  )
}

/** 1.53 đồng / euro, or diamonds for the diamond wardrobe. */
function PriceTag({ item }: { item: ClothingDef }) {
  if (!item.gems) return <>{formatMoney(item.price, item.currency)}</>
  return (
    <span className="inline-flex items-center gap-0.5">
      <Icon3d name="gem-stone" className="h-3.5 w-3.5" />
      {item.gems}
    </span>
  )
}

type Theme = ClothingTheme | 'all'
const THEMES: Theme[] = ['all', 'daily', 'sport', 'trad', 'party']
const groupOf = (c: ClothingDef) => c.group ?? c.id

export function ClothesPanel() {
  const t = useT()
  const localize = useLocalize()
  const panel = useUI((s) => s.panel)
  const closePanel = useUI((s) => s.closePanel)
  const outfit = usePlayer((s) => s.outfit)
  const wardrobe = usePlayer((s) => s.wardrobe)
  const money = usePlayer((s) => s.money)
  const gems = usePlayer((s) => s.gems)
  const shopId = (panel?.type === 'clothes' ? panel.shopId : null) as ClothesShopId | null
  const items = useMemo(() => (shopId ? CLOTHES.filter((c) => c.shop === shopId) : []), [shopId])
  const tabs = useMemo(() => TABS.filter((tab) => items.some((i) => TAB_OF[i.slot] === tab)), [items])
  const [tabPick, setTab] = useState<Tab | null>(null)
  const tab = tabPick && tabs.includes(tabPick) ? tabPick : tabs[0]
  const [themePick, setTheme] = useState<Theme>('all')
  const inTab = items.filter((i) => TAB_OF[i.slot] === tab)
  const themes = THEMES.filter((th) => th === 'all' || inTab.some((i) => themeOf(i) === th))
  const theme = themes.includes(themePick) ? themePick : 'all'
  const inTheme = inTab.filter((i) => theme === 'all' || themeOf(i) === theme)
  const [pickId, setPick] = useState<string | null>(null)
  const picked = inTheme.find((i) => i.id === pickId) ?? inTheme[0]
  // one card per garment: the picked colour, else one you own, else the first
  const shown = useMemo(() => {
    const by = new Map<string, ClothingDef>()
    for (const i of inTheme) {
      const g = groupOf(i)
      const cur = by.get(g)
      if (!cur || i.id === pickId) by.set(g, i)
    }
    return [...by.values()]
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shopId, tab, theme, pickId])
  const list = useRef<HTMLUListElement>(null)
  useEffect(() => {
    list.current?.scrollTo({ top: 0 })
  }, [tab, theme, shopId])
  if (!shopId || !picked) return null
  const colors = inTheme.filter((i) => groupOf(i) === groupOf(picked))

  const owned = wardrobe.includes(picked.id)
  const wearing = owned && isWearing(picked.id)
  return (
    <Sheet title={localize(CLOTHES_SHOP_NAMES[shopId])} icon="t-shirt" onClose={closePanel}>
      {tabs.length > 1 && (
        <Tabs value={tab} onChange={setTab} scroll size="sm" className="mb-2" items={tabs.map((id) => ({ id, label: t(`clothes.tab.${id}` as I18nKey), testId: `clothes-tab-${id}` }))} />
      )}
      {themes.length > 2 && (
        <div className="mb-2 flex flex-wrap gap-1.5" data-testid="clothes-themes">
          {themes.map((th) => (
            <button key={th} type="button" data-testid={`clothes-theme-${th}`} aria-pressed={theme === th} onClick={() => setTheme(th)} className={`rounded-full border-2 px-2.5 py-0.5 text-[12px] font-extrabold ${theme === th ? 'border-outline bg-gold' : 'border-outline/30 bg-white/70'}`}>
              {t(`clothes.theme.${th}` as I18nKey)}
            </button>
          ))}
        </div>
      )}
      <div className="flex gap-3 short:items-start">
        {/* The picked item, big, with buy / wear */}
        <div className="flex w-36 shrink-0 flex-col items-center gap-1.5 short:w-28" data-testid="clothes-preview">
          <TryOn outfit={outfit} item={picked} big />
          <span className="text-center text-[13px] leading-tight font-extrabold">{localize(picked.name)}</span>
          {colors.length > 1 && (
            <span className="flex flex-wrap justify-center gap-1" data-testid="clothes-colors">
              {colors.map((c, i) => (
                <button key={c.id} type="button" aria-label={`Màu ${i + 1}`} data-testid={`clothes-color-${i}`} onClick={() => setPick(c.id)} className={`h-6 w-6 rounded-full border-2 ${c.id === picked.id ? 'border-lacquer ring-2 ring-gold' : wardrobe.includes(c.id) ? 'border-jade' : 'border-outline/40'}`} style={c.apply.pattern || c.apply.patternBottom ? { backgroundColor: c.swatch } : swatchStyle(c.swatch, c.apply)} />
              ))}
            </span>
          )}
          {owned ? (
            <button type="button" disabled={wearing} onClick={() => wear(picked.id)} className="w-full rounded-xl btn-jade py-1.5 text-sm font-black disabled:opacity-60">
              {wearing ? t('wardrobe.wearing') : t('wardrobe.wear')}
            </button>
          ) : (
            <button
              type="button"
              data-testid="clothes-buy"
              onClick={() => buyClothing(picked.id)}
              className={`flex w-full items-center justify-center gap-1 rounded-xl py-1.5 text-sm font-black ${(picked.gems ? picked.gems > gems : picked.price > money) ? 'bg-ink/15 text-ink/50' : 'btn-lacquer'}`}
            >
              {t('shop.buy')} · <PriceTag item={picked} />
            </button>
          )}
        </div>
        {/* Everything in this category */}
        <ul ref={list} className="grid max-h-[46vh] flex-1 grid-cols-2 content-start gap-2 ui-scroll overflow-y-auto pr-0.5 short:max-h-[58vh] short:grid-cols-3">
          {shown.map((item) => {
            const mine = wardrobe.includes(item.id)
            const on = groupOf(item) === groupOf(picked)
            const n = item.group ? inTheme.filter((x) => x.group === item.group).length : 1
            return (
              <li key={item.id}>
                <button
                  type="button"
                  data-testid={`clothes-item-${item.id}`}
                  onClick={() => setPick(item.id)}
                  className={`flex w-full flex-col items-center gap-1 rounded-2xl bg-white/80 p-1.5 text-center ${on ? 'shadow-[inset_0_0_0_3px_var(--color-gold)]' : 'shadow-[inset_0_0_0_2px_#f1dcb6]'}`}
                >
                  <TryOn outfit={outfit} item={item} />
                  <span className="line-clamp-2 text-[12px] leading-tight font-extrabold">{localize(item.name)}</span>
                  <span className="text-[11px] font-black text-ink/60">
                    {mine ? t('clothes.owned') : <PriceTag item={item} />}
                    {n > 1 && <span className="font-bold text-ink/45"> · {n} màu</span>}
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
      </div>
    </Sheet>
  )
}
