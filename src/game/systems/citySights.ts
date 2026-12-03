import { CITIES } from '../../data/cities'
import { SIGHTS, type SightCity } from '../../data/citySights'
import { DE_CITIES } from '../../data/deCities'
import { SCENES } from '../scenes/registry'
import { deNow } from './deCity'
import { usePlayer } from '../../store/playerStore'
import { useTime } from '../../store/timeStore'
import { useUI } from '../../store/uiStore'
import { useWorld } from '../../store/worldStore'
import { registerActions } from './actions'
import { playSfx } from './audio'
import { waitFor } from './calendar'
import { bumpFlag, getFlag, registerTests, setFlag } from './conditions'
import { currentCity } from './city'
import { pay } from './effects'
import { say, vnd } from './say'
import { travelTo } from './travel'

/** 1.50 What you can do at the sights of Đà Nẵng and TP.HCM (data/citySights.ts). */

const cityHere = (): SightCity | null => {
  if (SCENES[useWorld.getState().scene].country === 'de') {
    const d = deNow()
    return d === 'munich' ? null : d
  }
  const c = currentCity()
  return c === 'hanoi' ? null : c
}
const nameOf = (c: SightCity) => (c === 'berlin' || c === 'hamburg' ? DE_CITIES[c].name : CITIES[c].name)
export const sightsSeenIn = (c: SightCity) => SIGHTS[c].filter((s) => getFlag(`sight.${c}.${s.id}`)).length

function seen(c: SightCity, id: string) {
  if (getFlag(`sight.${c}.${id}`)) return false
  setFlag(`sight.${c}.${id}`, true)
  bumpFlag('stats.sights')
  const n = sightsSeenIn(c)
  const all = SIGHTS[c].length
  const name = nameOf(c).vi
  if (n === all) say({ vi: `🏆 Bạn đã đi hết ${all} địa danh của ${name}!`, en: `All ${all} sights of ${nameOf(c).en}!` }, 'good')
  else say({ vi: `Khám phá ${name}: ${n}/${all} địa danh`, en: `${n}/${all} sights` }, 'good')
  return true
}

function look(arg?: string) {
  const c = cityHere()
  const s = c && SIGHTS[c].find((x) => x.id === arg)
  if (!c || !s) return false
  playSfx(getFlag(`sight.${c}.${s.id}`) ? 'click' : 'success')
  say({ vi: `📍 ${s.name.vi}: ${s.blurb.vi}`, en: s.name.en }, 'info')
  seen(c, s.id)
  return true
}

const minutes = () => useTime.getState().minutes
export const DRAGON_SHOW: [number, number] = [21 * 60, 21 * 60 + 20]
export const dragonShow = () => minutes() >= DRAGON_SHOW[0] && minutes() < DRAGON_SHOW[1]

function dragon() {
  seen('danang', 'cauRong')
  if (dragonShow()) say({ vi: '🔥 Rồng đang phun lửa! Ai cũng ồ lên và giơ điện thoại quay.', en: 'The dragon is breathing fire!' }, 'good')
  else if (minutes() >= 19 * 60 && minutes() < DRAGON_SHOW[0]) {
    waitFor(DRAGON_SHOW[0] - minutes(), { vi: 'Chờ rồng phun lửa…', en: 'Waiting for the fire show…' }, () => say({ vi: '🔥 21 giờ rồi — rồng phun lửa!', en: 'Fire!' }, 'good'))
  } else say({ vi: 'Rồng phun lửa lúc 21h mỗi tối. Từ 19h bạn có thể đứng đây chờ.', en: 'The dragon breathes fire at 21:00.' }, 'info')
  return true
}

/** Pay, pass some time, a line. */
function treat(price: number, min: number, wait: string, line: string) {
  if (price && !pay(price)) return false
  return waitFor(min, { vi: wait, en: wait }, () => {
    usePlayer.getState().changeMood(8)
    say({ vi: line, en: line }, 'good')
  })
}

const cable = (up: boolean) => {
  if (useUI.getState().transition) return false
  if (up) {
    const h = minutes() / 60
    if (h < 7 || h >= 20) {
      say({ vi: 'Cáp treo chạy từ 7h đến 20h.', en: 'The cable car runs 7:00–20:00.' }, 'info')
      return false
    }
    if (!pay(250_000)) return false
    say({ vi: `Vé cáp treo khứ hồi ${vnd(250_000)}.`, en: 'Return ticket bought.' }, 'info')
  }
  seen('danang', 'capTreo')
  travelTo('danang', up ? 'baNa' : 'cable', {
    minutes: 20,
    long: true,
    icon: '🚡',
    label: up ? { vi: 'Cáp treo lên Bà Nà…', en: 'Up to Bà Nà…' } : { vi: 'Cáp treo xuống núi…', en: 'Down the mountain…' },
    subtitle: up ? { vi: 'Rừng xanh lùi xuống dưới chân, mây ùa vào cửa kính', en: 'Into the clouds' } : null,
  })
  return true
}

registerActions({
  'city.sight': look,
  'city.dragon': dragon,
  'city.wheel': () => {
    if (cityHere() === 'hamburg') {
      seen('hamburg', 'dom')
      return treat(8, 15, 'Vòng quay từ từ lên cao…', 'Từ trên đỉnh thấy cả cảng, tháp Michel và Elbphilharmonie lấp lánh!')
    }
    seen('danang', 'sunWheel')
    return treat(100_000, 20, 'Vòng quay từ từ lên cao…', 'Từ đỉnh Sun Wheel, Cầu Rồng và sông Hàn nhỏ xíu như đồ chơi!')
  },
  'city.swim': () => {
    const h = minutes() / 60
    seen('danang', 'myKhe')
    if (h < 5 || h >= 18.5) {
      say({ vi: 'Tối rồi, cứu hộ đã nghỉ — mai hãy tắm biển nhé.', en: 'The lifeguards are gone for today.' }, 'info')
      return false
    }
    return treat(0, 40, 'Tắm biển Mỹ Khê…', 'Nước mát, sóng êm — mệt mỏi trôi hết! Nhớ tráng nước ngọt nhé.')
  },
  'city.pray': (arg) => {
    const c = cityHere()
    if (c && arg) seen(c, arg)
    playSfx('bell')
    return treat(0, 10, 'Thắp nén nhang…', 'Bạn thắp nhang, cầu cho cả nhà bình an và giấy tờ suôn sẻ.')
  },
  'city.postcard': () => {
    seen('saigon', 'buuDien')
    return treat(20_000, 15, 'Viết bưu thiếp…', 'Bạn gửi một tấm bưu thiếp về nhà, con tem in hình Bưu điện Thành phố.')
  },
  'city.skydeck': () => {
    seen('saigon', 'bitexco')
    return treat(200_000, 30, 'Thang máy lên tầng 49…', 'Cả Sài Gòn dưới chân: sông uốn quanh, xe cộ như dòng đom đóm.')
  },
  'city.read': () => {
    seen('saigon', 'duongSach')
    return treat(0, 60, 'Đọc sách dưới bóng cây…', 'Bạn đọc được mấy truyện ngắn và một trang ngữ pháp tiếng Đức.')
  },
  // 1.51 Berlin
  'city.dome': () => {
    seen('berlin', 'reichstag')
    return treat(0, 40, 'Đi vòng lên mái vòm kính…', 'Từ mái vòm nhìn thấy cả Berlin, và nhìn xuống được phòng họp Quốc hội. Vào cửa miễn phí!')
  },
  'city.museum': () => {
    seen('berlin', 'museum')
    return treat(14, 90, 'Xem bảo tàng…', 'Bạn đứng trước nữ hoàng Nefertiti 3.300 tuổi. Không được chụp ảnh, nhưng nhớ mãi.')
  },
  'city.tvTower': () => {
    seen('berlin', 'fernsehturm')
    return treat(25, 40, 'Thang máy lên 203 m trong 40 giây…', 'Cả Berlin dưới chân: sông Spree, Reichstag, công viên xanh mướt. Trời đẹp thấy xa 70 km!')
  },
  'city.photoWall': () => {
    seen('berlin', 'eastSide')
    return treat(0, 15, 'Chụp ảnh với Bức tường…', 'Bạn chụp một tấm với „Nụ hôn" và gửi về cho cả nhà xem.')
  },
  // 1.51 Hamburg
  'city.plaza': () => {
    seen('hamburg', 'elphi')
    return treat(0, 30, 'Đi thang cuốn cong lên Plaza…', 'Gió biển lồng lộng, tàu bè ra vào cảng ngay dưới chân.')
  },
  'city.wunderland': () => {
    seen('hamburg', 'wunderland')
    return treat(20, 120, 'Xem thế giới tí hon…', 'Cứ 15 phút trời lại tối, 500.000 bóng đèn nhỏ xíu bật sáng. Bạn tìm được cả một đám cưới tí hon!')
  },
  'city.climb': () => {
    seen('hamburg', 'michel')
    return treat(8, 30, 'Leo 452 bậc thang…', 'Từ tháp Michel thấy trọn cảng Hamburg. Chân hơi run nhưng đáng!')
  },
  'city.harbourTrip': () => {
    seen('hamburg', 'landung')
    return treat(18, 60, 'Đi tàu vòng quanh cảng…', 'Thuyền trưởng kể chuyện bằng giọng Plattdeutsch, bạn hiểu được một nửa. Tàu container cao như tòa nhà 20 tầng!')
  },
  'city.cableUp': () => cable(true),
  'city.cableDown': () => cable(false),
})

registerTests({
  'sights.danang.all': () => sightsSeenIn('danang') === SIGHTS.danang.length,
  'sights.berlin.all': () => sightsSeenIn('berlin') === SIGHTS.berlin.length,
  'sights.hamburg.all': () => sightsSeenIn('hamburg') === SIGHTS.hamburg.length,
  'sights.saigon.all': () => sightsSeenIn('saigon') === SIGHTS.saigon.length,
  'city.inDanang': () => useWorld.getState().scene === 'danang',
})
