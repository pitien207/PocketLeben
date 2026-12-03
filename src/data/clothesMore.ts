import type { Currency } from '../i18n/format'
import type { ClothesShopId, ClothingDef, ClothingSlot, ClothingTheme } from './clothes'
import type { Outfit } from './npcs'

/**
 * 1.52 (user: "thêm càng nhiều quần áo càng tốt"): one line per garment, with every colour it comes in. Each colour is its
 * own item (`id`, `id-2`, `id-3` …) of the group `id`; the shop shows one card per group with colour dots.
 * Cuts: chibi/clothMore.ts, hats: chibi/hatsMore.ts, prints: src/assets/patterns.
 */
type Shop = ClothesShopId
type Make = (color: string) => Partial<Outfit>

const out: ClothingDef[] = []
const currencyOf = (shop: Shop): Currency => (shop === 'flohmarkt' ? 'EUR' : 'VND')

function add(shop: Shop, theme: ClothingTheme, slot: ClothingSlot, id: string, vi: string, price: number, colors: string[], make: Make) {
  colors.forEach((color, i) => {
    const key = i === 0 ? id : `${id}-${i + 1}`
    out.push({ id: key, group: id, theme, name: { vi, en: vi }, slot, price, currency: currencyOf(shop), shop, apply: make(color), swatch: color })
  })
}

// --- colours -------------------------------------------------------------------------------------
const PASTEL = ['#ffb3c7', '#a9d6ff', '#b8e6c9', '#ffe08a', '#cdb8f0', '#ffffff']
const BASIC = ['#ffffff', '#2a2a30', '#8a8f98', '#c9ad85', '#24508a', '#c8322b']
const RICH = ['#c8322b', '#24508a', '#2f6b4f', '#6b4a8a', '#e0a43a', '#2a2a30']
const DENIM = ['#4f6fa8', '#2f3f63', '#8fb0d9', '#2a2a30', '#e9e2d4']
const LEATHER = ['#2a2224', '#6b4a32', '#a5713f', '#f4f1ea', '#c8322b']
const BRIGHT = ['#e8374a', '#ff9b3d', '#ffd23f', '#3fae72', '#3a8fd9', '#8e6bb8']
const SOFT = ['#f2e6cf', '#ffb59e', '#8fae9a', '#8fc4e8', '#d9a9c8', '#5b6070']
const SILK = ['#c8322b', '#f4c04e', '#2f8f9d', '#8e6bb8', '#f7eef2', '#1f4f3a']

// --- everyday (Chị Hằng and the Flohmarkt share most cuts) ---------------------------------------------
const top = (cut: Outfit['top'], more: Partial<Outfit> = {}): Make => (c) => ({ shirt: c, top: cut, ...more })
const bot = (cut: Outfit['bottom'], more: Partial<Outfit> = {}): Make => (c) => ({ shorts: c, bottom: cut, ...more })
const acc = (a: Outfit['accessory']): Make => (c) => ({ accessory: a, accent: c })
const neck = (n: Outfit['neck']): Make => (c) => ({ neck: n, neckColor: c })
const shoe = (t: Outfit['shoeType'], more: Partial<Outfit> = {}): Make => (c) => ({ shoe: c, shoeType: t, ...more })
const bag = (t: Outfit['bagType']): Make => (c) => ({ bag: c, bagType: t })
const print = (pattern: string, under: string, cut: Outfit['top'] = 'tee'): Make => (c) => ({ shirt: under, top: cut, pattern, patternColor: c })

for (const [shop, k, pre] of [
  ['vnClothes', 1, 'v'],
  ['flohmarkt', 0.00006, 'd'],
] as const) {
  const p = (vnd: number) => (k === 1 ? vnd : Math.max(2, Math.round(vnd * k)))
  const a = (slot: ClothingSlot, id: string, vi: string, price: number, colors: string[], make: Make, theme: ClothingTheme = 'daily') => add(shop, theme, slot, pre + id, vi, p(price), colors, make)
  a('shirt', 'Tee', 'Áo thun trơn', 70_000, [...PASTEL, '#2a2a30', '#e8574d', '#3f7d5c'], top('tee'))
  a('shirt', 'Crop', 'Áo croptop', 90_000, PASTEL, top('crop'))
  a('shirt', 'Shoulder', 'Áo trễ vai bèo', 150_000, PASTEL, top('offShoulder'))
  a('shirt', 'Blouse', 'Áo kiểu tay phồng cổ nơ', 170_000, PASTEL, top('blouse', { patternColor: '#ffffff' }))
  a('shirt', 'Turtle', 'Áo len cổ lọ', 190_000, SOFT, top('turtleneck'))
  a('shirt', 'Shirt2', 'Sơ mi màu', 150_000, SOFT, top('long'))
  a('shirt', 'Linen', 'Sơ mi kẻ sọc', 160_000, RICH, (c) => ({ shirt: '#ffffff', top: 'long', pattern: 'ke-soc', patternColor: c }))
  a('shirt', 'Vest', 'Gile khoác ngoài sơ mi', 240_000, SOFT, top('vest', { patternColor: '#ffffff' }))
  a('shirt', 'Denim', 'Áo khoác bò', 290_000, DENIM, top('denim', { patternColor: '#ffffff' }))
  a('shirt', 'Varsity', 'Áo bóng chày', 320_000, RICH, top('varsity', { patternColor: '#f6f1e6' }))
  a('shirt', 'Trench', 'Áo măng tô', 480_000, ['#c9ad85', '#2a2a30', '#5b6070', '#8a3a3a', '#2f4a3a'], top('trench', { patternColor: '#ffffff' }))
  a('shirt', 'Rain', 'Áo mưa dài', 120_000, ['#ffd23f', '#3a8fd9', '#ff9fb2', '#7fc96a', '#2f3a5a'], top('raincoat'))
  a('shirt', 'Hood2', 'Áo hoodie màu', 210_000, [...SOFT, '#2a2a30'], top('hoodie'))
  a('shirt', 'Puff', 'Áo phao màu', 380_000, BRIGHT, top('puffer'))
  a('shirt', 'Dress2', 'Váy liền trơn', 220_000, PASTEL, top('dress'))
  a('shirt', 'DressDot', 'Váy liền chấm bi', 250_000, ['#ffffff', '#2a2a30', '#ffd23f'], (c) => ({ shirt: c === '#ffffff' ? '#e8374a' : c === '#2a2a30' ? '#f6f1e6' : '#24508a', top: 'dress', pattern: 'cham-bi', patternColor: c }))
  a('shirt', 'DressDaisy', 'Váy hoa cúc', 270_000, ['#ffffff', '#ffd23f', '#ff9fb2'], (c) => ({ shirt: '#8fc4e8', top: 'dress', pattern: 'hoa-cuc', patternColor: c }))
  a('shirt', 'Cardi2', 'Cardigan màu', 240_000, SOFT, top('cardigan', { patternColor: '#ffffff' }))
  a('shirt', 'Sailor', 'Áo thủy thủ', 180_000, ['#24508a', '#c8322b', '#2a2a30', '#ff9fb2'], (c) => ({ shirt: '#ffffff', top: 'sailor', patternColor: c }))
  // printed tees
  for (const [id, vi, pat, under, colors] of [
    ['Dots', 'Áo chấm bi', 'cham-bi', '#ffffff', BRIGHT],
    ['Heart', 'Áo trái tim', 'trai-tim', '#fff0f3', ['#e8374a', '#ff8fb8', '#8e6bb8']],
    ['Camo', 'Áo rằn ri', 'ran-ri', '#8a9a5b', ['#4f5a2f', '#5b4636', '#2a2a30']],
    ['Leo', 'Áo da báo', 'da-bao', '#e8c48a', ['#3a2a1c', '#7a3a2a']],
    ['Tartan', 'Áo kẻ tartan', 'tartan', '#f2e6cf', RICH],
    ['Argyle', 'Áo len quả trám', 'qua-tram', '#f2e6cf', RICH],
    ['Cloud', 'Áo mây trời', 'may', '#8fc4e8', ['#ffffff', '#ffe08a']],
    ['Berry', 'Áo dâu tây', 'dau-tay', '#fff6ea', ['#e8374a', '#ff8fb8']],
    ['Check', 'Áo bàn cờ', 'ban-co', '#ffffff', ['#2a2a30', '#e8574d', '#3fae72', '#8e6bb8']],
    ['Moon', 'Áo trăng sao', 'trang-sao', '#24305a', ['#ffe08a', '#ffffff']],
    ['Cherry', 'Áo quả cherry', 'cherry', '#ffffff', ['#d4202a', '#8a1f3a']],
    ['Zebra', 'Áo ngựa vằn', 'ngua-van', '#ffffff', ['#2a2a30', '#6b4a32']],
    ['Daisy', 'Áo hoa cúc', 'hoa-cuc', '#fff3c4', ['#ffffff', '#ff9fb2', '#8fc4ff']],
    ['Paw', 'Áo chân mèo', 'chan-meo', '#ffe3ea', ['#8a5a3a', '#e86a8a', '#5b6070']],
    ['Palm', 'Áo lá cọ đi biển', 'la-co', '#fff6ea', ['#2f8c7f', '#e8574d', '#24508a']],
    ['Bolt', 'Áo tia chớp', 'tia-chop', '#2a2a30', ['#ffd23f', '#5ad1ff', '#ff6fae']],
    ['Tie', 'Áo nhuộm loang', 'loang', '#ffffff', BRIGHT],
    ['Ban', 'Áo quả chuối', 'chuoi', '#c9ecd8', ['#ffd23f', '#ffb03a']],
  ] as const)
    a('shirt', id, vi, 130_000, [...colors], print(pat, under))
  // sport
  a('shirt', 'Jersey', 'Áo bóng đá số 10', 160_000, ['#c8322b', '#ffffff', '#24508a', '#3fae72', '#ffd23f', '#2a2a30'], (c) => ({ shirt: c, top: 'jersey', patternColor: c === '#ffffff' ? '#2a2a30' : c === '#c8322b' ? '#ffd23f' : '#ffffff' }), 'sport')
  a('shirt', 'Track', 'Áo khoác thể thao', 230_000, RICH, top('track', { patternColor: '#ffffff' }), 'sport')
  a('shirt', 'Tank', 'Áo ba lỗ thể thao', 60_000, BRIGHT, top('sleeveless'), 'sport')
  a('shorts', 'Jogger', 'Quần jogger', 150_000, BASIC, bot('jogger'), 'sport')
  a('shorts', 'Legging', 'Quần legging', 110_000, [...BASIC, '#8e6bb8'], bot('leggings'), 'sport')
  a('shorts', 'SportS', 'Quần đùi thể thao', 70_000, BRIGHT, bot('shorts'), 'sport')
  a('shoe', 'Skate', 'Giày trượt patin', 420_000, PASTEL, shoe('skate'), 'sport')
  a('hat', 'Visor', 'Mũ nửa đầu', 60_000, PASTEL, acc('visor'), 'sport')
  a('hat', 'Gog', 'Kính bơi trượt tuyết', 140_000, ['#e8853a', '#3a8fd9', '#ff6fae'], acc('goggles'), 'sport')
  a('neck', 'Medal', 'Huy chương vàng', 90_000, ['#c8322b', '#24508a', '#3fae72'], neck('medal'), 'sport')
  // bottoms
  a('shorts', 'Jean2', 'Quần bò ống đứng', 190_000, DENIM, bot('pants'))
  a('shorts', 'Rip', 'Quần bò rách gối', 210_000, DENIM, bot('ripped'))
  a('shorts', 'Bell', 'Quần ống loe', 200_000, [...DENIM, '#8a5a3a'], bot('bell'))
  a('shorts', 'Cargo', 'Quần túi hộp', 220_000, ['#6b7a4a', '#c9ad85', '#2a2a30', '#8a8f98'], bot('cargo'))
  a('shorts', 'Capri', 'Quần lửng xắn gấu', 130_000, [...BASIC, '#8fb0d9'], bot('capri'))
  a('shorts', 'Cul', 'Quần ống rộng lửng', 150_000, SOFT, bot('culottes'))
  a('shorts', 'Wide2', 'Quần ống rộng', 170_000, BASIC, bot('widePants'))
  a('shorts', 'Trouser', 'Quần âu', 180_000, ['#2a2a30', '#5b6070', '#c9ad85', '#24305a'], bot('pants'))
  a('shorts', 'Mini', 'Chân váy ngắn', 120_000, [...PASTEL, '#2a2a30', '#c8322b'], bot('miniSkirt'))
  a('shorts', 'MiniT', 'Chân váy kẻ tartan', 150_000, RICH, (c) => ({ shorts: '#f2e6cf', bottom: 'miniSkirt', patternBottom: 'tartan', patternBottomColor: c }))
  a('shorts', 'Skirt2', 'Chân váy xếp ly', 130_000, [...SOFT, '#2a2a30'], bot('skirt'))
  a('shorts', 'Tier', 'Chân váy tầng', 190_000, PASTEL, bot('tiered'))
  a('shorts', 'Tutu', 'Váy xòe tutu', 210_000, PASTEL, bot('tutu'))
  a('shorts', 'Pina', 'Váy yếm', 200_000, [...DENIM, '#c8322b', '#8fae9a'], bot('pinafore'))
  a('shorts', 'Maxi2', 'Váy dài', 180_000, [...SOFT, '#2a2a30'], bot('longSkirt'))
  a('shorts', 'PalmP', 'Quần đùi lá cọ', 110_000, ['#2f8c7f', '#e8574d'], (c) => ({ shorts: '#fff6ea', bottom: 'shorts', patternBottom: 'la-co', patternBottomColor: c }))
  a('shorts', 'CamoP', 'Quần rằn ri', 190_000, ['#4f5a2f', '#2a2a30'], (c) => ({ shorts: '#8a9a5b', bottom: 'cargo', patternBottom: 'ran-ri', patternBottomColor: c }))
  a('shorts', 'PJ', 'Quần ngủ chấm bi', 90_000, ['#ffffff', '#ffb3c7'], (c) => ({ shorts: c === '#ffffff' ? '#8fc4e8' : '#ffffff', bottom: 'widePants', patternBottom: 'cham-bi', patternBottomColor: c }))
  // shoes
  a('shoe', 'Sneak2', 'Giày thể thao màu', 160_000, [...PASTEL, '#2a2a30', '#e8374a'], shoe('sneaker'))
  a('shoe', 'High', 'Giày cổ cao', 200_000, ['#e8374a', '#2a2a30', '#ffffff', '#3a8fd9', '#ffd23f'], shoe('highTop'))
  a('shoe', 'Heel', 'Giày cao gót', 230_000, ['#e8374a', '#2a2a30', '#f4f1ea', '#ff9fb2', '#c9a24a'], shoe('heel'))
  a('shoe', 'Mary', 'Giày quai ngang tất trắng', 170_000, LEATHER, shoe('mary'))
  a('shoe', 'RainB', 'Ủng đi mưa', 90_000, ['#ffd23f', '#e8374a', '#3fae72', '#3a8fd9', '#ff9fb2'], shoe('rainBoot'))
  a('shoe', 'Tall', 'Bốt cao có khóa', 290_000, LEATHER, shoe('tallBoot'))
  a('shoe', 'Boot2', 'Bốt cổ ngắn', 220_000, LEATHER, shoe('boot'))
  a('shoe', 'Loaf2', 'Giày lười', 190_000, LEATHER, shoe('loafer'))
  a('shoe', 'Bunny', 'Dép bông tai thỏ', 70_000, PASTEL, shoe('slipper'))
  a('shoe', 'Sand2', 'Dép quai', 40_000, BRIGHT, shoe('sandal'))
  // hats, glasses, hair ornaments
  a('hat', 'Cap2', 'Mũ lưỡi trai màu', 60_000, [...BRIGHT, '#2a2a30'], acc('cap'))
  a('hat', 'Bucket2', 'Mũ tai bèo màu', 70_000, SOFT, acc('bucketHat'))
  a('hat', 'Beanie2', 'Mũ len màu', 60_000, [...SOFT, '#c8322b'], acc('beanie'))
  a('hat', 'Beret2', 'Mũ nồi màu', 90_000, RICH, acc('beret'))
  a('hat', 'SunH', 'Mũ rộng vành đính hoa', 130_000, ['#f7e3e8', '#f2e6cf', '#ffffff'], acc('sunHat'))
  a('hat', 'Fur', 'Mũ lông che tai', 190_000, ['#7a5a42', '#5b6070', '#f2e6cf'], acc('furHat'))
  a('hat', 'Muff', 'Chụp tai bông', 60_000, PASTEL, acc('earmuffs'))
  a('hat', 'Phones', 'Tai nghe màu', 180_000, PASTEL, acc('headphones'))
  a('hat', 'Bow2', 'Kẹp nơ màu', 30_000, BRIGHT, acc('bow'))
  a('hat', 'BowBig', 'Nơ to sau đầu', 50_000, ['#e8374a', '#2a2a30', '#ff9fb2', '#ffffff'], acc('ribbonBig'))
  a('hat', 'Butter', 'Kẹp bướm', 35_000, PASTEL, acc('butterflyClip'))
  a('hat', 'Sunf', 'Hoa hướng dương cài tóc', 30_000, ['#ffd23f', '#ff9b3d', '#ffffff'], acc('sunflower'))
  a('hat', 'Sprout', 'Mầm cây trên đầu', 15_000, ['#7fc96a', '#ff9fb2', '#ffd23f'], acc('sprout'))
  a('hat', 'Duck', 'Vịt vàng đội đầu', 25_000, ['#ffd84a', '#ffffff', '#ffb3c7'], acc('duckling'))
  a('hat', 'HeartG', 'Kính trái tim', 60_000, ['#ff6f91', '#e8374a', '#8e6bb8'], acc('heartGlasses'))
  a('hat', 'StarG', 'Kính ngôi sao', 60_000, ['#ffd23f', '#5ad1ff', '#ff8fb8'], acc('starGlasses'))
  a('hat', 'Stick', 'Trâm cài tóc', 45_000, ['#8a3a2a', '#2a2a30', '#3fae9a'], acc('chopsticks'))
  a('hat', 'Band2', 'Băng đô nơ màu', 35_000, PASTEL, acc('headband'))
  a('hat', 'Bandana', 'Khăn turban buộc đầu', 45_000, BRIGHT, acc('bandanaHead'))
  a('hat', 'StarB', 'Cài tóc hai ngôi sao', 30_000, ['#ffd23f', '#ff8fb8', '#5ad1ff'], acc('starBand'))
  a('hat', 'Ear2', 'Khuyên tai màu', 70_000, ['#e8374a', '#3a8fd9', '#3fae72', '#ffffff'], acc('earrings'))
  // neck
  a('neck', 'Scarf2', 'Khăn len màu', 60_000, [...RICH, '#ffb3c7'], neck('scarf'))
  a('neck', 'Tie2', 'Cà vạt màu', 70_000, RICH, neck('tie'))
  a('neck', 'BowT', 'Nơ bướm', 50_000, RICH, neck('bowtie'))
  a('neck', 'Pearl', 'Chuỗi ngọc trai', 190_000, ['#f6f1ea', '#ffd9e2', '#2a2a30'], neck('pearls'))
  a('neck', 'Pend', 'Dây chuyền mặt đá', 220_000, ['#e8374a', '#3a8fd9', '#3fae72', '#8e6bb8'], neck('pendant'))
  a('neck', 'Banda', 'Khăn bandana', 40_000, BRIGHT, neck('bandana'))
  a('neck', 'Lei', 'Vòng hoa đeo cổ', 50_000, ['#ff6f91', '#ffd23f', '#8e6bb8'], neck('lei'))
  a('neck', 'Cam', 'Máy ảnh đeo cổ', 650_000, ['#6b4a32', '#2a2a30', '#c8322b'], neck('camera'))
  a('neck', 'NeckBell', 'Vòng cổ chuông', 30_000, ['#e8374a', '#2a2a30', '#8fc4ff'], neck('bell'))
  // bags
  a('bag', 'Pack2', 'Ba lô màu', 150_000, BRIGHT, (c) => ({ bag: c }))
  a('bag', 'Tote', 'Túi vải đeo vai', 60_000, SOFT, bag('tote'))
  a('bag', 'Cross', 'Túi đeo chéo', 140_000, LEATHER, bag('crossbody'))
  a('bag', 'Teddy', 'Ba lô gấu bông', 230_000, ['#b98a64', '#f2e6cf', '#ffb3c7'], bag('teddy'))
  a('bag', 'Guitar', 'Đàn ghi ta sau lưng', 390_000, ['#c98a4a', '#2a2a30', '#8a2a2a'], bag('guitar'))
  a('bag', 'Balloon', 'Bóng bay', 20_000, BRIGHT, bag('balloon'))
}

// --- traditional (Cô Hoa's tailor shop) -----------------------------------------------------------
const t = (slot: ClothingSlot, id: string, vi: string, price: number, colors: string[], make: Make) => add('tailor', 'trad', slot, id, vi, price, colors, make)
t('shirt', 'aoDaiMau', 'Áo dài trơn', 1_150_000, [...SILK, '#ffb3c7', '#8fd3c1'], top('aoDai'))
t('shirt', 'aoDaiCuc', 'Áo dài hoa cúc', 1_400_000, ['#ffffff', '#ffd23f'], (c) => ({ shirt: '#2f8f9d', top: 'aoDai', pattern: 'hoa-cuc', patternColor: c }))
t('shirt', 'aoDaiTruc', 'Áo dài lá trúc', 1_450_000, ['#3f7d5c', '#24508a', '#c9a24a'], (c) => ({ shirt: '#f6f1e6', top: 'aoDai', pattern: 'la-truc', patternColor: c }))
t('shirt', 'aoDaiHac', 'Áo dài mây chim hạc', 1_700_000, ['#ffffff', '#f2c14e'], (c) => ({ shirt: '#8a2a3a', top: 'aoDai', pattern: 'may', patternColor: c }))
t('shirt', 'tuThan', 'Áo tứ thân', 950_000, ['#8a5a3a', '#6b3a4a', '#3f5a4a', '#2a2a30'], (c) => ({ shirt: c, top: 'tuThan', shorts: '#2a2224', patternColor: '#e8574d', apron: '#8fd18a' }))
t('shirt', 'yem', 'Áo yếm', 320_000, ['#e8374a', '#ffd23f', '#ffb3c7', '#f6f1e6', '#3fae9a'], top('yem'))
t('shirt', 'nhatBinh', 'Áo Nhật Bình cung đình', 2_800_000, ['#e8574d', '#3f7fc8', '#3fae72', '#8e6bb8', '#f29a3d'], (c) => ({ shirt: c, top: 'nhatBinh', shorts: '#f6f1e7', patternColor: '#2f6b4f' }))
t('shirt', 'baBaMau', 'Áo bà ba màu', 260_000, ['#2a2224', '#8e6bb8', '#f2a7bd', '#8fd3c1', '#f6f1e6', '#7a4a32'], top('baba'))
t('shirt', 'baBaBatik', 'Áo bà ba hoa văn', 320_000, ['#f2c14e', '#ffffff'], (c) => ({ shirt: '#5b3a6b', top: 'baba', pattern: 'batik', patternColor: c }))
t('shorts', 'vayDup', 'Váy đụp đen', 220_000, ['#2a2224', '#4a2a2a', '#24305a'], bot('longSkirt'))
t('shorts', 'quanLuaMau', 'Quần lụa màu', 210_000, SILK, bot('widePants'))
t('shorts', 'xaRong', 'Xà rông', 260_000, ['#f2c14e', '#e8574d', '#3fae9a'], (c) => ({ shorts: '#4a2a3a', bottom: 'sarong', patternBottom: 'batik', patternBottomColor: c }))
t('shorts', 'vayHmong', 'Váy xòe Mông', 380_000, ['#e8374a', '#3a8fd9', '#ffd23f'], (c) => ({ shorts: '#24305a', bottom: 'tiered', patternBottom: 'tho-cam', patternBottomColor: c }))
t('shoe', 'guoc', 'Guốc mộc', 90_000, ['#b98a64', '#8a3a2a', '#2a2224', '#e8574d'], shoe('guoc'))
t('shoe', 'hai', 'Hài thêu', 190_000, ['#c8322b', '#f2c14e', '#3fae9a'], shoe('loafer'))
t('hat', 'khanDong', 'Khăn đóng', 260_000, ['#24508a', '#2a2224', '#c8322b', '#f2c14e'], acc('khanDong'))
t('hat', 'man', 'Mấn cô dâu', 320_000, ['#c8322b', '#f2c14e', '#f7eef2', '#2f8f9d'], acc('khanVan'))
t('hat', 'quaiThao', 'Nón quai thao', 280_000, ['#d4473b', '#8e6bb8', '#2a2224'], acc('quaiThao'))
t('hat', 'baiTho', 'Nón bài thơ Huế', 110_000, ['#e86a8a', '#8e6bb8', '#3f7fc8'], acc('nonBaiTho'))
t('neck', 'kieng', 'Kiềng bạc mặt ngọc', 420_000, ['#3fae9a', '#e8374a', '#f2c14e'], neck('pendant'))
t('shirt', 'qipao', 'Sườn xám', 980_000, ['#c8322b', '#24508a', '#2f6b4f', '#2a2224', '#f2a7bd'], (c) => ({ shirt: c, top: 'qipao', patternColor: '#f2c14e' }))
t('shirt', 'qipaoHoa', 'Sườn xám hoa mai', 1_150_000, ['#f2c14e', '#ffffff'], (c) => ({ shirt: '#8a2a3a', top: 'qipao', pattern: 'mai', patternColor: c }))
t('shirt', 'kimono', 'Kimono', 1_600_000, ['#e86a8a', '#24508a', '#8e6bb8', '#2f6b4f', '#f6efe2'], (c) => ({ shirt: c, top: 'kimono', patternColor: '#f2c14e' }))
t('shirt', 'yukata', 'Yukata hoa đào', 1_250_000, ['#f06292', '#ffffff'], (c) => ({ shirt: c === '#ffffff' ? '#24508a' : '#fff0f3', top: 'kimono', pattern: 'dao', patternColor: c }))
t('shirt', 'hanbok', 'Hanbok', 1_500_000, ['#ffd9e2', '#fff3c4', '#cfe8f7', '#d9f0d4'], (c) => ({ shirt: c, top: 'hanbok', shorts: c === '#ffd9e2' ? '#c8322b' : c === '#fff3c4' ? '#8e6bb8' : c === '#cfe8f7' ? '#24508a' : '#e86a8a', patternColor: '#e8374a' }))
t('shoe', 'geta', 'Guốc geta', 150_000, ['#8a5a3a', '#2a2224', '#c8322b'], shoe('geta'))

// --- dressing up (both countries) ----------------------------------------------------------------------
for (const [shop, k, pre] of [
  ['vnClothes', 1, 'vh'],
  ['flohmarkt', 0.00006, 'dh'],
] as const) {
  const a = (slot: ClothingSlot, id: string, vi: string, price: number, colors: string[], make: Make) => add(shop, 'party', slot, pre + id, vi, k === 1 ? price : Math.max(2, Math.round(price * k)), colors, make)
  a('shirt', 'Gown', 'Váy dạ hội', 890_000, ['#e86a8a', '#3a64a8', '#f2c14e', '#f6f1ea', '#3fae9a', '#6b3a8a'], top('gown', { patternColor: '#ffffff' }))
  a('shirt', 'Santa', 'Áo ông già Noel', 350_000, ['#d4202a', '#3fae72', '#3a8fd9'], top('santa'))
  a('shirt', 'Bear', 'Bộ liền thân thú bông', 320_000, ['#8a5a3a', '#ff9fb2', '#7fc96a', '#8fc4e8', '#f4c04e', '#e8853a'], (c) => ({ shirt: c, top: 'onesie', patternColor: '#fff3df' }))
  a('shirt', 'Cow', 'Bộ liền thân bò sữa', 340_000, ['#2a2a30', '#8a5a3a'], (c) => ({ shirt: '#ffffff', top: 'onesie', pattern: 'bo-sua', patternColor: c }))
  a('hat', 'Crown', 'Vương miện', 250_000, ['#f2c14e', '#d9dde3', '#e86a8a'], acc('crown'))
  a('hat', 'Tiara', 'Vương miện công chúa', 220_000, ['#e6e9ef', '#f2c14e', '#ffb3c7'], acc('tiara'))
  a('hat', 'Top', 'Mũ chóp cao', 180_000, ['#2a2a30', '#6b3a8a', '#8a2a2a'], acc('topHat'))
  a('hat', 'Cowboy', 'Mũ cao bồi', 160_000, ['#a5713f', '#2a2224', '#f2e6cf'], acc('cowboy'))
  a('hat', 'Chef', 'Mũ đầu bếp', 60_000, ['#ffffff', '#ffb3c7'], acc('chef'))
  a('hat', 'Grad', 'Mũ tốt nghiệp', 90_000, ['#2a2a30', '#24508a', '#8a2a2a'], acc('gradCap'))
  a('hat', 'Witch', 'Mũ phù thủy', 110_000, ['#4a3a7a', '#2a2a30', '#2f6b4f'], acc('witch'))
  a('hat', 'SantaH', 'Mũ Noel', 40_000, ['#d4202a', '#3fae72', '#ff9fb2'], acc('santaHat'))
  a('hat', 'Party', 'Mũ sinh nhật', 25_000, BRIGHT, acc('partyHat'))
  a('hat', 'Bunny', 'Tai thỏ', 50_000, ['#ffffff', '#ffb3c7', '#8a8f98', '#2a2a30'], acc('bunnyEars'))
  a('hat', 'BearE', 'Tai gấu', 45_000, ['#8a5a3a', '#f2e6cf', '#2a2a30'], acc('bearEars'))
  a('hat', 'Fox', 'Tai cáo', 45_000, ['#e8853a', '#f4f1ea', '#8a8f98'], acc('foxEars'))
  a('hat', 'Cat2', 'Tai mèo màu', 45_000, ['#ffffff', '#e8853a', '#8a8f98', '#ffb3c7'], acc('catEars'))
  a('hat', 'Deer', 'Sừng tuần lộc', 55_000, ['#8a5a3a', '#c9a24a'], acc('deer'))
  a('hat', 'Devil', 'Sừng quỷ nhỏ', 40_000, ['#d4202a', '#2a2a30', '#8e6bb8'], acc('devil'))
  a('hat', 'Halo', 'Vòng thiên thần', 50_000, ['#ffe08a', '#ffffff'], acc('halo'))
  a('hat', 'Uni', 'Sừng kỳ lân', 70_000, ['#f2c14e', '#ff9fb2', '#a9d6ff'], acc('unicorn'))
  a('hat', 'Frog', 'Mũ ếch', 80_000, ['#7fc96a', '#8fc4e8', '#ffb3c7'], acc('frogHat'))
  a('hat', 'Panda', 'Mũ gấu trúc', 80_000, ['#ffffff'], acc('pandaHat'))
  a('hat', 'Shark', 'Mũ cá mập', 80_000, ['#6f8fb3', '#ff9fb2', '#4a4a55'], acc('sharkHat'))
  a('hat', 'Mush', 'Mũ nấm', 90_000, ['#e8374a', '#8e6bb8', '#f29a3d'], acc('mushroom'))
  a('hat', 'Straw', 'Mũ dâu tây', 70_000, ['#f04a5c', '#ff9fb2'], acc('strawberry'))
  a('hat', 'Melon', 'Mũ dưa hấu', 70_000, ['#3f8f4a', '#7fc96a'], acc('watermelon'))
  a('hat', 'Pirate', 'Mũ cướp biển', 150_000, ['#2a2224', '#8a2a2a'], acc('pirate'))
  a('hat', 'Viking', 'Mũ Viking', 170_000, ['#9aa3ad', '#c9a24a'], acc('viking'))
  a('hat', 'Police', 'Mũ cảnh sát', 120_000, ['#2f4a6b', '#3f7d5c', '#2a2a30'], acc('policeCap'))
  a('hat', 'SailorC', 'Mũ thủy thủ', 90_000, ['#24508a', '#c8322b'], acc('sailorCap'))
  a('hat', 'Prop', 'Mũ chong chóng', 70_000, ['#e8574d', '#3a8fd9', '#3fae72'], acc('propeller'))
  a('hat', 'Turban', 'Khăn xếp Ả Rập', 110_000, ['#e0a43a', '#f6f1e6', '#8e6bb8'], acc('turban'))
  a('hat', 'Sombrero', 'Mũ sombrero', 140_000, ['#e8c88a', '#2a2224'], acc('sombrero'))
  a('hat', 'Ninja', 'Băng trán ninja', 60_000, ['#24508a', '#2a2a30', '#c8322b'], acc('ninja'))
  a('hat', 'Feather', 'Băng lông vũ', 80_000, ['#e8574d', '#3a8fd9', '#3fae72'], acc('feather'))
  a('hat', 'Patch', 'Bịt mắt cướp biển', 25_000, ['#2a2224', '#e8374a'], acc('eyePatch'))
  a('hat', 'Mono', 'Kính một mắt', 60_000, ['#e8c35a', '#d9dde3'], acc('monocle'))
  a('hat', 'Must', 'Ria mép giả', 20_000, ['#3a2a26', '#e0b45e', '#8a8a94'], acc('mustache'))
  a('hat', 'Nose', 'Mũi hề', 10_000, ['#e8262f'], acc('clownNose'))
  a('hat', 'AngelB', 'Cài tóc cánh nhỏ', 50_000, ['#ffffff', '#ffb3c7', '#2a2a30'], acc('angelBow'))
  a('bag', 'Angel', 'Cánh thiên thần', 420_000, ['#ffffff', '#ffd9e2', '#ffe9a8'], bag('angel'))
  a('bag', 'Bat', 'Cánh dơi', 380_000, ['#2a2a30', '#6b3a8a', '#8a2a2a'], bag('bat'))
  a('bag', 'Fairy', 'Cánh tiên', 360_000, ['#8fc4ff', '#ff9fb2', '#b8e6c9', '#cdb8f0'], bag('fairy'))
  a('bag', 'Cape', 'Áo choàng siêu nhân', 180_000, ['#d4202a', '#24508a', '#2a2a30', '#6b3a8a', '#f2c14e'], bag('cape'))
  a('bag', 'Turtle', 'Mai rùa Hồ Gươm', 260_000, ['#5f8f4a', '#8a6a3a'], bag('turtle'))
  a('bag', 'Jet', 'Ba lô phản lực', 480_000, ['#c9ced6', '#e8374a', '#3a8fd9'], bag('jetpack'))
  a('neck', 'Steth', 'Ống nghe bác sĩ', 150_000, ['#2a2a30', '#3a8fd9', '#e8374a'], neck('stethoscope'))
}

// --- barber: more dyes, contact lenses ------------------------------------------------------------------
for (const [id, vi, colors] of [
  ['nhuomTram', 'Nhuộm tông trầm', ['#1d1418', '#4a2f26', '#5a3a2c', '#8a5a3a', '#6b3a3a']],
  ['nhuomSang', 'Nhuộm tông sáng', ['#f2d79c', '#e0b45e', '#c97b4a', '#f4efe2', '#d9d6dc']],
  ['nhuomKeo', 'Nhuộm màu kẹo', ['#ff9fb2', '#cdb8f0', '#a9d6ff', '#b8e6c9', '#ffd9a0']],
  ['nhuomNoi', 'Nhuộm màu nổi', ['#e8374a', '#3a64a8', '#3fae72', '#8e6bb8', '#ff7a3d', '#12a5b8']],
] as const)
  add('barber', 'daily', 'hair', id, vi, 200_000, [...colors], (c) => ({ hair: c }))
add('barber', 'daily', 'face', 'kinhApTrong', 'Kính áp tròng màu', 120_000, ['#5a3424', '#4f86d9', '#3f8f6a', '#8e6bb8', '#8a8f98', '#c9862a', '#d4473b', '#e86a8a'], (c) => ({ eye: c }))

export const MORE_CLOTHES: ClothingDef[] = out
