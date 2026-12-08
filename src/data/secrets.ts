import type { Localized } from '../i18n/localized'
import type { SceneId } from '../store/worldStore'
import type { Condition } from './conditions'

/**
 * Hidden things to discover (exploration): walk close to one and it is found — a card tells
 * its little story and gives a reward. A faint sparkle shows within a few metres; the
 * Quest log's "Khám phá" tab lists hints for the ones still missing.
 * Flags: `secret.<id>` = found.
 */

/**
 * Off from 1.10 (the user's request), back on in 1.53 with secrets for Đà Nẵng, Sài Gòn, Berlin and Hamburg.
 * false = no discovery, no sparkles, no "Khám phá" tab, and the side quests / achievements that need secrets hidden.
 */
export const SECRETS_ENABLED = true
/** Condition that holds only while secrets are on (for quests). */
export const SECRETS_ON = { flag: SECRETS_ENABLED ? 'tut.done' : 'feature.secrets.off' } as const

export interface SecretReward {
  money?: number
  mood?: number
  energy?: number
  /** Free clothing (shop `gift` in data/clothes.ts). */
  clothing?: string
  /** German XP (vocabulary practice). */
  german?: number
  /** Diamonds (1.53); every secret gives at least 2. */
  gems?: number
}

export interface SecretDef {
  id: string
  scene: SceneId
  at: { x: number; z: number }
  /** How close you must get (m). */
  radius: number
  /** Extra condition (time of day…). */
  when?: Condition
  icon: string
  name: Localized
  /** Shown in the list while not found yet. */
  hint: Localized
  /** The little story on the discovery card. */
  story: Localized
  reward: SecretReward
}

const L = (vi: string, en: string, de?: string): Localized => ({ vi, en, de })

export const SECRETS: SecretDef[] = [
  // --- Hà Nội -------------------------------------------------------------------------
  {
    id: 'meoNgo',
    scene: 'vietnam',
    at: { x: 24.9, z: -10.2 },
    radius: 1.3,
    icon: '🐈',
    name: L('Con mèo trong ngõ', 'The alley cat', 'Die Gassenkatze'),
    hint: L('Có tiếng "meo" từ một con ngõ hẹp cạnh đình làng…', 'A "meow" from a narrow alley next to the communal house…'),
    story: L(
      'Một con mèo mướp nằm phơi nắng trên thùng gỗ. Nó dụi đầu vào tay bạn rồi… để lại một chiếc băng đô tai mèo ai đánh rơi. Coi như quà làm quen!',
      'A tabby cat naps on a crate. It nuzzles your hand and… there’s a cat-ear headband someone dropped. A welcome gift!',
    ),
    reward: { mood: 12, clothing: 'giftCatEars' },
  },
  {
    id: 'gieng',
    scene: 'vietnam',
    at: { x: 25.0, z: -12.2 },
    radius: 1.0,
    icon: '🪙',
    name: L('Giếng cổ cuối ngõ', 'The old well', 'Der alte Brunnen'),
    hint: L('Cuối con ngõ ấy còn sâu hơn bạn tưởng.', 'That alley goes deeper than you think.'),
    story: L(
      'Một cái giếng đá rêu phong từ thời phố cổ còn là làng. Dưới đáy lấp lánh một đồng xu cổ — bà cụ đầu ngõ bảo cứ giữ lấy, lấy may đi xa.',
      'A mossy stone well from when the Old Quarter was a village. An old coin glints at the bottom — the granny at the corner says keep it, for luck abroad.',
    ),
    reward: { money: 50_000, mood: 6 },
  },
  {
    id: 'rua',
    scene: 'vietnam',
    at: { x: 30.6, z: 13.6 },
    radius: 1.5,
    icon: '🐢',
    name: L('Bóng rùa Hồ Gươm', 'The turtle of Hồ Gươm', 'Die Schildkröte vom Hồ Gươm'),
    hint: L('Đằng sau chợ đêm, sát lan can hồ, mặt nước đôi khi gợn sóng lạ…', 'Behind the night market, by the lake railing, the water sometimes ripples strangely…'),
    story: L(
      'Một cái mai rùa to như cái nia nổi lên rồi lặn mất. Người ta bảo ai thấy rùa Hồ Gươm sẽ gặp may — chuyến đi Đức chắc chắn suôn sẻ!',
      'A shell as big as a winnowing basket surfaces, then sinks away. They say whoever sees the lake’s turtle has good luck — Germany will go well!',
    ),
    reward: { mood: 15, clothing: 'giftTurtleTee' },
  },
  {
    id: 'caDa',
    scene: 'vietnam',
    at: { x: -29.4, z: -5.9 },
    radius: 1.2,
    icon: '🌳',
    name: L('Miếu thổ địa dưới gốc đa', 'The shrine under the banyan', 'Der Schrein unter dem Banyanbaum'),
    hint: L('Cây đa cuối phố phía tây có giữ một bí mật nhỏ.', 'The banyan at the west end keeps a small secret.'),
    story: L(
      'Bạn thắp một nén hương ở cái miếu nhỏ xíu dưới gốc đa. Gió thổi mát rượi, tự nhiên thấy khỏe hẳn ra.',
      'You light a stick of incense at the tiny shrine under the banyan. A cool breeze — suddenly you feel stronger.',
    ),
    reward: { energy: 15, mood: 5 },
  },
  {
    id: 'tranhTuong',
    scene: 'vietnam',
    at: { x: 11.8, z: -12.0 },
    radius: 1.4,
    icon: '🎨',
    name: L('Bức tranh tường cuối phố', 'The mural at the end of the road', 'Das Wandbild'),
    hint: L('Đi hết con đường bên cạnh tiệm trà sữa xem sao.', 'Walk all the way up the side road by the café.'),
    story: L(
      'Ai đó vẽ một chiếc xe đạp chở đầy hoa và dòng chữ "Hà Nội luôn chờ bạn về". Bạn chụp một tấm ảnh để mang theo.',
      'Someone painted a bicycle full of flowers and the words "Hà Nội is always waiting for you". You take a photo to bring along.',
    ),
    reward: { mood: 10 },
  },
  {
    id: 'xeDapCo',
    scene: 'vietnam',
    at: { x: 23.0, z: -8.7 },
    radius: 1.0,
    icon: '🚲',
    name: L('Chiếc Peugeot của ông từ', 'The temple keeper’s Peugeot', 'Das alte Peugeot-Rad'),
    hint: L('Góc sân đình có thứ gì đó đã dựng ở đó rất lâu.', 'Something has stood in the corner of the temple yard for a long time.'),
    story: L(
      'Chiếc xe đạp Peugeot đời 1960 của ông từ. Ông kể ngày xưa đạp nó đi khắp Hà Nội chở bà đi chơi. "Đồ cũ mà bền, như tình cảm vậy cháu ạ."',
      'The keeper’s 1960 Peugeot bike. He used to ride Grandma all over Hà Nội on it. "Old but sturdy — like love, child."',
    ),
    reward: { mood: 8 },
  },
  {
    id: 'denLong',
    scene: 'vietnam',
    at: { x: 24.0, z: 12.4 },
    radius: 3.0,
    when: { any: [{ hourBetween: [19, 24] }, { hourBetween: [0, 1] }] },
    icon: '🏮',
    name: L('Chợ đêm lên đèn', 'The night market lights up', 'Der Nachtmarkt leuchtet'),
    hint: L('Có một nơi chỉ đẹp nhất sau 7 giờ tối.', 'One place is at its prettiest after 7 pm.'),
    story: L(
      'Hàng trăm chiếc đèn lồng đỏ vàng bật sáng cùng lúc. Mùi bánh tráng nướng, tiếng rao chè… Đây là Hà Nội bạn sẽ nhớ nhất.',
      'Hundreds of red and gold lanterns light up at once. Grilled rice paper, the sweet-soup seller calling… This is the Hà Nội you’ll miss most.',
    ),
    reward: { mood: 15 },
  },
  {
    id: 'thuCu',
    scene: 'vietnam',
    at: { x: 33.3, z: -3.0 },
    radius: 0.9,
    icon: '✉️',
    name: L('Lá thư năm 1989', 'A letter from 1989', 'Ein Brief von 1989'),
    hint: L('Hiệu sách cũ có một góc chẳng ai để ý.', 'The old bookshop has a corner nobody notices.'),
    story: L(
      'Kẹp trong cuốn từ điển Việt–Đức cũ là lá thư một chàng trai viết từ Leipzig năm 1989: "Mẹ ơi, tiếng Đức khó lắm, nhưng con sẽ cố." Bạn mỉm cười — 35 năm sau, vẫn là câu chuyện ấy.',
      'Tucked in an old Vietnamese–German dictionary: a letter a young man wrote from Leipzig in 1989: "Mum, German is hard, but I’ll keep trying." You smile — 35 years later, the same story.',
    ),
    reward: { mood: 10, german: 25 },
  },
  {
    id: 'anhCu',
    scene: 'home',
    at: { x: -0.4, z: -2.7 },
    radius: 0.8,
    icon: '📷',
    name: L('Ảnh cưới của bố mẹ', 'Mum and Dad’s wedding photo', 'Das Hochzeitsfoto'),
    hint: L('Trên bàn thờ, sau khung ảnh ông bà…', 'On the altar, behind the grandparents’ photo…'),
    story: L(
      'Một tấm ảnh đen trắng: bố mẹ ngày cưới, bố gầy nhom, mẹ cười tít mắt. Phía sau mẹ ghi: "Mong con sau này đi thật xa, rồi nhớ đường về."',
      'A black-and-white photo: Mum and Dad on their wedding day. On the back, in Mum’s hand: "May our child go far one day — and remember the way home."',
    ),
    reward: { mood: 12 },
  },
  {
    id: 'khanBa',
    scene: 'home',
    at: { x: -3.9, z: 0.2 },
    radius: 0.9,
    icon: '🧣',
    name: L('Chiếc khăn bà đan', 'Grandma’s knitted scarf', 'Omas Schal'),
    hint: L('Cuối giường có một túi đồ cũ chưa ai mở.', 'At the foot of the bed, an old bag nobody has opened.'),
    story: L(
      'Một chiếc khăn len vàng bà nội đan từ mùa đông năm nào, kèm mẩu giấy: "Cho cháu sang Tây khỏi lạnh." Bên Đức chắc chắn sẽ cần!',
      'A yellow wool scarf Grandma knitted long ago, with a note: "So you won’t be cold over there." You’ll need it in Germany!',
    ),
    reward: { mood: 10, clothing: 'giftScarf' },
  },
  // --- Lindenstraße ---------------------------------------------------------------------
  {
    id: 'igel',
    scene: 'germany',
    at: { x: 34.3, z: -11.0 },
    radius: 1.4,
    icon: '🦔',
    name: L('Chú nhím trong bụi cây', 'The hedgehog in the bush', 'Der Igel im Gebüsch'),
    hint: L('Góc xa nhất của Stadtpark có tiếng sột soạt.', 'Rustling in the far corner of the Stadtpark.'),
    story: L(
      'Một chú nhím (der Igel) thò mũi ra khỏi đống lá. Ở Đức người ta còn để sẵn nhà nhỏ cho nhím ngủ đông đấy!',
      'A hedgehog (der Igel) pokes its nose out of the leaves. In Germany people even build little houses for hedgehogs to hibernate in!',
    ),
    reward: { mood: 12, german: 10 },
  },
  {
    id: 'geocache',
    scene: 'germany',
    at: { x: 20.6, z: -11.5 },
    radius: 1.0,
    icon: '📦',
    name: L('Hộp geocache', 'The geocache', 'Der Geocache'),
    hint: L('Một cái cây trong công viên có hốc rỗng…', 'A tree in the park has a hollow…'),
    story: L(
      'Trong hốc cây là một hộp nhựa nhỏ: sổ ký tên của dân "geocaching" và 5 € kèm lời nhắn "Für den nächsten Finder — viel Spaß!" Bạn ký tên mình bằng tiếng Việt.',
      'In the hollow: a little box with a geocachers’ logbook and €5 with the note "For the next finder — have fun!" You sign your name in Vietnamese.',
    ),
    reward: { money: 5, mood: 8, german: 10 },
  },
  {
    id: 'handschuh',
    scene: 'germany',
    at: { x: 22.0, z: -5.6 },
    radius: 1.2,
    icon: '🧤',
    name: L('Chiếc găng tay trên tượng', 'The glove on the statue', 'Der Handschuh am Denkmal'),
    hint: L('Bức tượng ở cổng công viên đang giữ hộ ai đó một món đồ.', 'The statue at the park gate is keeping something safe for someone.'),
    story: L(
      'Ai đánh rơi một chiếc găng tay, người qua đường nhặt lên đặt lên tay tượng cho dễ thấy. Ở Đức, đồ rơi thường được "trả" kiểu này!',
      'Someone lost a glove and a passer-by put it on the statue’s hand so it’s easy to spot. In Germany, lost things are often "returned" like this!',
    ),
    reward: { mood: 8 },
  },
  {
    id: 'blumenwiese',
    scene: 'germany',
    at: { x: 31.2, z: -6.2 },
    radius: 1.4,
    when: { hourBetween: [7, 20] },
    icon: '🌼',
    name: L('Bãi cúc dại', 'The daisy meadow', 'Die Gänseblümchenwiese'),
    hint: L('Ban ngày, một góc cỏ trong công viên nở đầy hoa.', 'By day, one patch of the park is full of flowers.'),
    story: L(
      'Một bãi cúc dại (Gänseblümchen) trắng muốt. Bạn ngồi kết một vòng hoa đội đầu, như hồi bé ở quê.',
      'A meadow of white daisies (Gänseblümchen). You sit and weave a flower crown, just like as a kid back home.',
    ),
    reward: { mood: 12, clothing: 'giftFlowerCrown' },
  },
  {
    id: 'sternschnuppe',
    scene: 'germany',
    at: { x: 25.0, z: -9.0 },
    radius: 5.0,
    when: { any: [{ hourBetween: [21, 24] }, { hourBetween: [0, 4] }] },
    icon: '🌠',
    name: L('Sao băng trên hồ', 'A shooting star over the pond', 'Sternschnuppe über dem Teich'),
    hint: L('Đêm muộn, ra hồ trong công viên mà ngắm trời.', 'Late at night, go and look at the sky over the park pond.'),
    story: L(
      'Một vệt sao băng vụt qua mặt hồ. Bạn kịp ước: "Mong cả nhà ở Hà Nội luôn khỏe." Ở Đức người ta nói: "Wünsch dir was!"',
      'A shooting star streaks over the pond. You make a wish: "May my family in Hà Nội stay well." Germans say: "Wünsch dir was!"',
    ),
    reward: { mood: 20 },
  },
  {
    id: 'flaschenpost',
    scene: 'germany',
    at: { x: -29.6, z: 0.2 },
    radius: 1.2,
    icon: '🍾',
    name: L('Thư trong chai', 'A message in a bottle', 'Flaschenpost'),
    hint: L('Đài phun nước phía tây có thứ gì đó trôi dập dềnh.', 'Something bobs in the fountain at the west end.'),
    story: L(
      'Một cái chai Pfand có lá thư bên trong: "Wer das liest, ist nicht allein. — Ai đọc được dòng này, bạn không cô đơn đâu." Hình như của một người nhập cư khác.',
      'A deposit bottle with a note inside: "Whoever reads this is not alone." It seems to be from another newcomer.',
    ),
    reward: { mood: 14, german: 10 },
  },
  {
    id: 'mieze',
    scene: 'germany',
    at: { x: -12.6, z: -3.9 },
    radius: 1.0,
    icon: '🐱',
    name: L('Mieze ở thùng rác', 'Mieze by the bins', 'Mieze bei den Tonnen'),
    hint: L('Cạnh mấy thùng rác phân loại có một "người" canh gác.', 'Someone guards the recycling bins.'),
    story: L(
      'Một cô mèo trắng tên Mieze (theo cái vòng cổ) canh thùng rác như thanh tra phân loại rác. Bạn bỏ chai nhựa vào đúng thùng vàng, Mieze gật gù hài lòng.',
      'A white cat called Mieze (says the collar) guards the bins like a recycling inspector. You put a plastic bottle in the yellow bin — Mieze approves.',
    ),
    reward: { mood: 8 },
  },
  {
    id: 'notizUni',
    scene: 'university',
    at: { x: -5.9, z: -3.4 },
    radius: 0.9,
    icon: '📝',
    name: L('Ghi chú của sinh viên Schulz', 'Student Schulz’s note', 'Schulz’ alter Zettel'),
    hint: L('Kệ sách cuối thư viện, ngăn trên cùng…', 'The last bookshelf in the library, top shelf…'),
    story: L(
      'Một tờ giấy ố vàng ghi năm 1992: "Ich schaffe das nicht… — Mình không làm nổi…" và bên dưới, nét chữ khác: "Doch. Schritt für Schritt." Ký tên: K. Schulz. Giáo sư cũng từng như bạn!',
      'A yellowed note from 1992: "I can’t do this…" and below, in another hand: "Yes you can. Step by step." Signed: K. Schulz. The professor was once like you!',
    ),
    reward: { mood: 12, german: 20 },
  },

  // --- 1.53 Đà Nẵng -------------------------------------------------------------------
  {
    id: 'khoaTinhYeu',
    scene: 'danang',
    at: { x: 15.2, z: -23 },
    radius: 1.3,
    icon: '🔒',
    name: L('Ổ khóa không chìa', 'The lock without a key'),
    hint: L('Giữa rừng ổ khóa trên Cầu Tình Yêu có một cái khác hẳn…', 'Among all the locks on the Love Bridge, one is different…'),
    story: L(
      'Một ổ khóa đồng cũ khắc hai chữ "Đợi anh – 1999". Kẹp bên dưới là mẩu giấy mới tinh: "Anh về rồi. 2024." Có những lời hứa mất 25 năm mới giữ được.',
      'An old brass lock engraved "Waiting for you – 1999". Tucked under it, a brand-new note: "I’m back. 2024." Some promises take 25 years to keep.',
    ),
    reward: { gems: 3 },
  },
  {
    id: 'binhMinhMyKhe',
    scene: 'danang',
    at: { x: 66, z: 9.5 },
    radius: 2.2,
    when: { hourBetween: [5, 7] },
    icon: '🌅',
    name: L('Bình minh Mỹ Khê', 'Sunrise at Mỹ Khê'),
    hint: L('Người Đà Nẵng ra biển lúc trời còn chưa sáng. Thử dậy sớm một hôm xem.', 'Đà Nẵng goes to the beach before dawn. Try getting up early.'),
    story: L(
      'Mặt trời nhô lên từ biển, cả trăm người đã tắm xong. Một nhóm cô chú tập dưỡng sinh kéo bạn vào hàng: "Hít vô… thở ra… Con đi Đức hả? Bên đó lạnh, tập cho khỏe!"',
      'The sun rises out of the sea and a hundred people have already swum. A group of seniors doing morning exercises pulls you into line: "Breathe in… breathe out… Going to Germany? It’s cold there, stay strong!"',
    ),
    reward: { gems: 3, money: 20_000 },
  },
  {
    id: 'mucKho',
    scene: 'danang',
    at: { x: -31, z: -45.4 },
    radius: 1.2,
    icon: '🦑',
    name: L('Gói mực của cô Sáu', 'Auntie Sáu’s dried squid'),
    hint: L('Ở góc chợ Hàn có một sạp chỉ bán cho người sắp đi xa.', 'In a corner of Hàn Market, one stall only sells to people leaving for far away.'),
    story: L(
      'Cô Sáu nghe bạn sắp sang Đức thì gói ngay một bịch mực rim, buộc ba vòng dây thun: "Mang theo, nhớ nhà thì xé một miếng. Ở bển không có đâu con!" Cô không lấy tiền.',
      'Auntie Sáu hears you are off to Germany and wraps a bag of sweet dried squid with three rubber bands: "Take it, chew a piece when you miss home. They don’t have this over there!" She won’t take money.',
    ),
    reward: { gems: 3 },
  },
  {
    id: 'suongBaNa',
    scene: 'danang',
    at: { x: 5.5, z: -206.4 },
    radius: 1.6,
    when: { hourBetween: [6, 10] },
    icon: '🌫️',
    name: L('Cầu trên mây', 'A bridge in the clouds'),
    hint: L('Buổi sáng trên đỉnh Bà Nà, mây đi qua cây cầu vàng…', 'Mornings on top of Bà Nà, clouds drift over the golden bridge…'),
    story: L(
      'Mây trôi ngang cầu, đôi bàn tay đá khổng lồ hiện ra rồi biến mất. Trong một phút cả cây cầu chỉ còn mình bạn, như đang đi trên trời. Không ai chụp được khoảnh khắc này — chỉ bạn nhớ.',
      'Clouds roll across the bridge, the giant stone hands appear and vanish. For one minute the bridge is yours alone, as if walking on the sky. Nobody can photograph this — only you will remember.',
    ),
    reward: { gems: 5 },
  },

  // --- 1.53 Sài Gòn -------------------------------------------------------------------
  {
    id: 'veSo',
    scene: 'saigon',
    at: { x: 8, z: -66 },
    radius: 1.3,
    icon: '🎫',
    name: L('Tờ vé số của bà Tư', 'Grandma Tư’s lottery ticket'),
    hint: L('Gần nhà thờ Đức Bà có bà cụ bán vé số đã 40 năm.', 'Near the Notre-Dame Cathedral, an old lady has sold lottery tickets for 40 years.'),
    story: L(
      'Bà Tư dúi cho bạn một tờ vé số: "Bà cho, lấy hên đi xa." Chiều xổ — trúng giải an ủi! Bà cười móm mém: "Thấy chưa, Sài Gòn thương người đi xa lắm."',
      'Grandma Tư presses a lottery ticket into your hand: "On me, for luck on the road." The draw comes in the afternoon — a consolation prize! She grins: "See? Sài Gòn loves people who leave."',
    ),
    reward: { gems: 3, money: 100_000 },
  },
  {
    id: 'banhTrangTron',
    scene: 'saigon',
    at: { x: 57.5, z: -67.5 },
    radius: 1.4,
    when: { hourBetween: [15, 22] },
    icon: '🥢',
    name: L('Bịch bánh tráng trộn', 'A bag of bánh tráng trộn'),
    hint: L('Chiều chiều quanh Hồ Con Rùa, sinh viên ngồi bệt ăn vặt…', 'In the afternoons round Turtle Lake, students sit on the kerb and snack…'),
    story: L(
      'Một nhóm sinh viên kéo bạn ngồi chung, chia bịch bánh tráng trộn: "Bạn học tiếng Đức hả? Dạy tụi mình câu gì đi!" Bạn dạy "Prost!", cả nhóm nâng ly trà tắc: "Prost!!"',
      'A group of students pull you down to share a bag of rice-paper salad: "You learn German? Teach us something!" You teach "Prost!" and they all raise their kumquat tea: "Prost!!"',
    ),
    reward: { gems: 3, german: 10 },
  },
  {
    id: 'ngheSiDuongPho',
    scene: 'saigon',
    at: { x: -4, z: 17 },
    radius: 2.0,
    when: { hourBetween: [19, 23] },
    icon: '🎸',
    name: L('Bài hát trên phố đi bộ', 'A song on the walking street'),
    hint: L('Tối tối trên phố đi bộ Nguyễn Huệ có người hát rong.', 'In the evenings someone sings on Nguyễn Huệ walking street.'),
    story: L(
      'Anh nghệ sĩ đường phố đang hát "Sài Gòn đẹp lắm". Thấy bạn đứng nghe lâu, anh đổi sang một bài tiếng Đức anh học trên YouTube — sai gần hết lời, nhưng cả phố vỗ tay.',
      'A street singer is playing "Sài Gòn đẹp lắm". Seeing you listen for a while, he switches to a German song he learnt on YouTube — almost every word wrong, but the whole street claps.',
    ),
    reward: { gems: 3 },
  },
  {
    id: 'thuyenGiay',
    scene: 'saigon',
    at: { x: 3.2, z: 64 },
    radius: 1.4,
    icon: '⛵',
    name: L('Chiếc thuyền giấy', 'The paper boat'),
    hint: L('Ở bến Bạch Đằng, có ai đó thả gì xuống sông…', 'At Bạch Đằng wharf, someone drops something into the river…'),
    story: L(
      'Một bé gái gấp thuyền giấy thả xuống sông Sài Gòn, bên trong viết "Ba ơi về sớm". Ba bé làm ở nước ngoài. Bé gấp thêm một chiếc đưa bạn: "Cho bạn nè, để nhà bạn cũng nhớ bạn."',
      'A little girl folds a paper boat and sets it on the Saigon river, inside: "Dad, come home soon". Her father works abroad. She folds one more for you: "For you, so your family remembers you too."',
    ),
    reward: { gems: 3 },
  },

  // --- 1.53 Berlin --------------------------------------------------------------------
  {
    id: 'ampelmann',
    scene: 'berlin',
    at: { x: -15.5, z: 26.6 },
    radius: 1.2,
    icon: '🚦',
    name: L('Ampelmännchen', 'The little traffic-light man', 'Das Ampelmännchen'),
    hint: L('Gần Checkpoint Charlie, người đèn giao thông đội mũ…', 'Near Checkpoint Charlie, the traffic-light man wears a hat…'),
    story: L(
      'Đèn đi bộ ở Đông Berlin có hình người đội mũ — "Ampelmännchen". Khi nước Đức thống nhất người ta suýt bỏ đi, dân Berlin phản đối nên giữ lại. Bà cụ chờ đèn cạnh bạn nói: "Có những thứ nhỏ mà là cả một thời."',
      'East Berlin’s pedestrian lights show a little man in a hat — the "Ampelmännchen". After reunification they almost replaced him, Berliners protested and he stayed. The old lady waiting beside you says: "Some small things are a whole era."',
    ),
    reward: { gems: 3, german: 10 },
  },
  {
    id: 'mauerStueck',
    scene: 'berlin',
    at: { x: 63, z: 17.6 },
    radius: 1.3,
    icon: '🧱',
    name: L('Chữ Việt trên Bức tường', 'Vietnamese words on the Wall'),
    hint: L('Đi tới cuối East Side Gallery, nhìn thật kỹ dưới chân tường.', 'Walk to the end of the East Side Gallery and look closely at the bottom of the wall.'),
    story: L(
      'Giữa hàng ngàn chữ ký, có một dòng sơn nhỏ: "Bố mẹ ơi, con tới Berlin rồi! – Hùng, 1988". Một người Việt khác từng đứng đúng chỗ này, xa nhà như bạn.',
      'Among thousands of signatures, one small painted line: "Mum, Dad, I made it to Berlin! – Hùng, 1988". Another Vietnamese stood right here once, as far from home as you.',
    ),
    reward: { gems: 5 },
  },
  {
    id: 'spaetiNacht',
    scene: 'berlin',
    at: { x: 53, z: -8.5 },
    radius: 1.6,
    when: { any: [{ hourBetween: [22, 24] }, { hourBetween: [0, 3] }] },
    icon: '🌙',
    name: L('Chú Hải ở Alex', 'Uncle Hải at Alex'),
    hint: L('Đêm khuya ở Alexanderplatz, có tiếng nói tiếng Việt…', 'Late at night at Alexanderplatz, someone speaks Vietnamese…'),
    story: L(
      'Chú Hải mở Späti cạnh quảng trường từ năm 1995. Nghe bạn nói tiếng Việt, chú cho ngay chai nước: "Chú cũng đi như con. Mệt thì ghé đây, có mì gói, có nước mắm."',
      'Uncle Hải has run the Späti by the square since 1995. Hearing you speak Vietnamese, he hands you a drink: "I came just like you. When you’re tired, drop by — there’s instant noodles and fish sauce."',
    ),
    reward: { gems: 3, money: 3 },
  },
  {
    id: 'buddyBaer',
    scene: 'berlin',
    at: { x: -26.5, z: 64.4 },
    radius: 1.3,
    icon: '🐻',
    name: L('Chú gấu Berlin', 'The Berlin bear', 'Der Buddy-Bär'),
    hint: L('Gần cổng voi Sở thú có một chú gấu đứng giơ tay…', 'Near the Zoo’s elephant gate, a bear stands with its arms raised…'),
    story: L(
      'Một chú gấu nhựa sơn đầy hình vẽ — "Buddy Bär", biểu tượng Berlin. Chú gấu này vẽ hoa sen và nón lá, do một họa sĩ Việt tặng. Bạn chụp hình gửi về nhà ngay.',
      'A plastic bear covered in paintings — a "Buddy Bär", Berlin’s symbol. This one has lotus flowers and a conical hat, a gift from a Vietnamese painter. You send a photo home right away.',
    ),
    reward: { gems: 3 },
  },

  // --- 1.53 Hamburg -------------------------------------------------------------------
  {
    id: 'moewe',
    scene: 'hamburg',
    at: { x: -29, z: 52.4 },
    radius: 1.4,
    icon: '🐦',
    name: L('Tên trộm có cánh', 'The winged thief', 'Der Möwendieb'),
    hint: L('Ở cầu tàu Landungsbrücken, coi chừng đồ ăn trên tay!', 'At the Landungsbrücken piers, watch the food in your hand!'),
    story: L(
      'Bạn vừa cắn một miếng Fischbrötchen thì "vụt!" — một con hải âu cướp mất nửa cái. Ông bán hàng cười lớn, đưa cái mới: "Willkommen in Hamburg! Lần sau giấu kỹ nghen."',
      'You take one bite of a Fischbrötchen and — whoosh! — a gull steals half of it. The seller laughs and hands you a new one: "Willkommen in Hamburg! Hide it better next time."',
    ),
    reward: { gems: 3 },
  },
  {
    id: 'hummel',
    scene: 'hamburg',
    at: { x: -2, z: -8.6 },
    radius: 1.3,
    icon: '💧',
    name: L('Hummel, Hummel!', 'Hummel, Hummel!'),
    hint: L('Ở Hamburg, hét "Hummel, Hummel!" thì người ta đáp gì? Hỏi quanh Tòa thị chính.', 'In Hamburg, if you shout "Hummel, Hummel!", what do people answer? Ask around City Hall.'),
    story: L(
      'Một ông già kể chuyện anh gánh nước Hummel ngày xưa bị trẻ con trêu "Hummel, Hummel!", anh cáu đáp "Mors, Mors!". Giờ đó là câu chào của dân Hamburg. Bạn thử hét — cả nhóm du khách đáp lại "Mors, Mors!"',
      'An old man tells of Hummel the water carrier, teased by kids shouting "Hummel, Hummel!" — he snapped back "Mors, Mors!". Now it’s Hamburg’s greeting. You try it — a group of tourists answers "Mors, Mors!"',
    ),
    reward: { gems: 3, german: 15 },
  },
  {
    id: 'fischmarktFrueh',
    scene: 'hamburg',
    at: { x: -63, z: 27.5 },
    radius: 1.6,
    when: { hourBetween: [5, 10] },
    icon: '🐟',
    name: L('Ông vua la hét chợ cá', 'The fish-market shouter'),
    hint: L('Chợ cá chỉ họp sáng sớm. Đến sớm sẽ nghe một giọng to nhất Hamburg.', 'The fish market is only on early mornings. Come early and hear the loudest voice in Hamburg.'),
    story: L(
      '"Noch’n Aal dazu!" — ông bán lươn hét to tới mức tiếng vang qua sông. Ông ném thêm vào túi bạn một con cá trích nữa, rồi một con nữa: "Für Vietnam!" Túi nặng trĩu mà rẻ bèo.',
      '"Noch\'n Aal dazu!" — the eel seller shouts so loud it echoes across the river. He tosses another herring into your bag, then one more: "Für Vietnam!" A heavy bag for next to nothing.',
    ),
    reward: { gems: 3, money: 2 },
  },
  {
    id: 'elbMuschel',
    scene: 'hamburg',
    at: { x: 59.5, z: 55.6 },
    radius: 1.4,
    icon: '🐚',
    name: L('Vỏ ốc trên bãi sông Elbe', 'A shell on the Elbe beach'),
    hint: L('Bãi cát bên sông Elbe — tàu container đi qua, có gì đó lấp lánh dưới cát.', 'The sandy Elbe beach — container ships pass, something glints in the sand.'),
    story: L(
      'Một chiếc tàu container khổng lồ chạy qua, sóng đánh vào bờ để lại một vỏ ốc. Trên thân tàu ghi "HAIPHONG" — từ cảng Hải Phòng tới đây. Hàng hóa đi xa như bạn vậy.',
      'A huge container ship passes, its wake leaves a shell on the shore. On its hull: "HAIPHONG" — all the way from Hải Phòng. Cargo travels as far as you do.',
    ),
    reward: { gems: 3 },
  },
]

export const getSecret = (id: string) => SECRETS.find((s) => s.id === id)
