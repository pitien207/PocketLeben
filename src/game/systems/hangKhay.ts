import { CITY_PLACES, type CityPlaceId } from '../../data/cityPlaces'
import { usePlayer } from '../../store/playerStore'
import { useUI } from '../../store/uiStore'
import { registerActions, runAction } from './actions'
import { playSfx } from './audio'
import { bumpFlag, getFlag, setFlag } from './conditions'
import { pay } from './effects'
import { say, vnd } from './say'
import { spendTime } from './time'
import { useTime } from '../../store/timeStore'

/**
 * 1.53 the Hàng Khay places that said "sắp mở cửa" (data/cityPlaces.ts) are open: each door runs `hk.do <place>` —
 * a small real activity (a film, karaoke, the gym, a check-up, German at the library, flowers, the bank's exchange…).
 * Flags `hk.<place>` = how often, `hk.<place>.day` = the last game day (things that make sense once a day).
 */

const pick = <T,>(list: T[]) => list[Math.floor(Math.random() * list.length)]
const today = () => useTime.getState().day
const onceToday = (id: string, text: string) => {
  if (getFlag(`hk.${id}.day`) === today()) {
    say({ vi: text, en: text }, 'info')
    return false
  }
  return true
}
const done = (id: string) => {
  bumpFlag(`hk.${id}`)
  setFlag(`hk.${id}.day`, today())
}
const paid = (amount: number) => {
  if (usePlayer.getState().currency !== 'VND' || !pay(amount)) return false
  playSfx('till')
  return true
}

const FILMS = ['Mắt Biếc', 'Hai Phượng', 'Bố Già', 'Lật Mặt', 'Em Chưa 18', 'Nhà Bà Nữ', 'Tháng Năm Rực Rỡ', 'Đào, Phở và Piano']
const SONGS = ['Diễm Xưa', 'Hát Cho Nhau Nghe', 'Nối Vòng Tay Lớn', 'Em Của Ngày Hôm Qua', 'Chúng Ta Của Hiện Tại', 'See Tình', 'Bống Bống Bang Bang', 'Neunundneunzig Luftballons (tập tiếng Đức!)']

const ACTIVITIES: Partial<Record<CityPlaceId, () => boolean>> = {
  bank: () => {
    const p = usePlayer.getState()
    if (p.currency !== 'VND' || p.money < 1_000_000) {
      say({ vi: 'Chị giao dịch viên: „Đổi ngoại tệ từ 1.000.000đ em nhé. Em còn thiếu một chút."', en: 'Exchange from 1,000,000đ.' }, 'info')
      return false
    }
    return runAction('bank.exchange', '1000000')
  },
  supermarket: () => {
    useUI.getState().openPanel({ type: 'shop', shopId: 'sieuThi' })
    return true
  },
  bookstore: () => runAction('place.readBook'),
  cinema: () => {
    if (!paid(90_000)) return false
    const film = pick(FILMS)
    spendTime(120)
    done('cinema')
    playSfx('success')
    say({ vi: `Xem phim „${film}" (${vnd(90_000)}). Bỏng ngô thơm, phim hay, ra về trời đã khác hẳn.`, en: `You watch “${film}”.` }, 'good')
    return true
  },
  hotel: () => runAction('city.hotel'),
  phoneShop: () => {
    if (getFlag('phone.cracked')) return runAction('phone.fixScreen')
    say({ vi: 'Anh Minh Phát: „Điện thoại em còn ngon, dán thêm miếng kính cường lực là bền lắm!" (Dán miễn phí.)', en: 'Your phone is fine — free screen protector.' }, 'good')
    done('phoneShop')
    return true
  },
  karaoke: () => {
    if (!paid(150_000)) return false
    const song = pick(SONGS)
    spendTime(60)
    done('karaoke')
    playSfx('bell')
    say({ vi: `Một giờ karaoke (${vnd(150_000)}): bạn hát „${song}"… máy chấm ${85 + Math.floor(Math.random() * 15)} điểm!`, en: `You sing “${song}”.` }, 'good')
    return true
  },
  gym: () => {
    if (!onceToday('gym', 'Hôm nay tập rồi, mai quay lại nhé — tập quá sức là đau cơ đấy!')) return false
    if (!paid(50_000)) return false
    spendTime(60)
    done('gym')
    playSfx('success')
    const n = Number(getFlag('hk.gym') ?? 0)
    say({ vi: `Tập một tiếng (${vnd(50_000)}). Buổi thứ ${n}${n % 10 === 0 ? ' — huấn luyện viên khen bạn khỏe hẳn ra!' : '.'}`, en: 'One hour at the gym.' }, 'good')
    return true
  },
  hospital: () => {
    if (!onceToday('hospital', 'Bác sĩ: „Hôm nay khám rồi mà, em khỏe lắm, về đi!"')) return false
    if (!paid(300_000)) return false
    spendTime(90)
    done('hospital')
    playSfx('stamp')
    say({ vi: `Khám tổng quát (${vnd(300_000)}): huyết áp đẹp, mắt tốt. Bác sĩ dặn: „Sang Đức nhớ mua bảo hiểm y tế đầy đủ nhé!"`, en: 'A check-up: all good.' }, 'good')
    return true
  },
  school: () => {
    const h = useTime.getState().minutes / 60
    done('school')
    say({ vi: h < 11 ? 'Giờ ra chơi: cả sân trường tập thể dục giữa giờ. Bạn nhớ hồi mình còn đi học…' : 'Cô giáo chủ nhiệm cũ nhận ra bạn: „Đi Đức à? Giỏi quá, nhớ về thăm trường nhé!"', en: 'Memories of school.' }, 'good')
    return true
  },
  police: () => {
    done('police')
    say({ vi: 'Chú công an phường: „Làm giấy tờ đi nước ngoài thì nhớ xác nhận cư trú trên ứng dụng VNeID nhé, nhanh lắm!"', en: 'The ward police give advice.' }, 'info')
    return true
  },
  library: () => runAction('german.nicos'),
  flowerMarket: () => {
    useUI.getState().openPanel({ type: 'shop', shopId: 'choHoa' })
    return true
  },
}

function hkDo(arg?: string) {
  const id = arg as CityPlaceId
  if (!CITY_PLACES[id]) return false
  const fn = ACTIVITIES[id]
  return fn ? fn() : false
}

registerActions({ 'hk.do': hkDo })
