/**
 * 1.47 Credits shown to PLAYERS (ui/CreditsPanel.tsx: Settings → "Ghi công & giấy phép", and the title screen).
 * CC-BY / CC-BY-SA need credit where players can see it, MIT needs its notice — so every asset or library that is not
 * our own goes here. Keep in sync with src/assets/CREDITS.md (the developer notes with file names and tools).
 * Title-safe: no imports (the title screen loads it).
 */

export type LicenseId = 'CC0' | 'CC-BY-3.0' | 'CC-BY-4.0' | 'CC-BY-SA-4.0' | 'MIT' | 'Apache-2.0' | 'zlib' | 'ISC' | 'OFL-1.1' | 'own'

export const LICENSES: Record<LicenseId, { name: string; url?: string }> = {
  CC0: { name: 'CC0 1.0 (public domain)', url: 'https://creativecommons.org/publicdomain/zero/1.0/' },
  'CC-BY-3.0': { name: 'CC BY 3.0', url: 'https://creativecommons.org/licenses/by/3.0/' },
  'CC-BY-4.0': { name: 'CC BY 4.0', url: 'https://creativecommons.org/licenses/by/4.0/' },
  'CC-BY-SA-4.0': { name: 'CC BY-SA 4.0', url: 'https://creativecommons.org/licenses/by-sa/4.0/' },
  MIT: { name: 'MIT', url: 'https://opensource.org/license/mit' },
  'Apache-2.0': { name: 'Apache 2.0', url: 'https://www.apache.org/licenses/LICENSE-2.0' },
  zlib: { name: 'zlib', url: 'https://opensource.org/license/zlib' },
  ISC: { name: 'ISC', url: 'https://opensource.org/license/isc-license-txt' },
  'OFL-1.1': { name: 'SIL Open Font License 1.1', url: 'https://openfontlicense.org' },
  own: { name: 'Pocket Leben' },
}

export interface CreditEntry {
  /** What it is in the game (Vietnamese). */
  what: string
  /** Author(s) and the name of the work / pack. */
  by: string
  source?: string
  license: LicenseId
  /** Copyright line (MIT / Apache / zlib / ISC notices). */
  copyright?: string
  /** What we changed (CC BY / BY-SA ask for it). */
  changes?: string
}

export interface CreditGroup {
  title: string
  entries: CreditEntry[]
}

export const CREDIT_GROUPS: CreditGroup[] = [
  {
    title: 'Mô hình 3D',
    entries: [
      {
        what: 'Nhà phố, đồ chợ, đèn, đài phun nước, đường phố, tòa nhà xa',
        by: 'Kenney — Modular Buildings, Fantasy Town Kit, City Kit (Roads), City Kit (Commercial)',
        source: 'https://kenney.nl',
        license: 'CC0',
        changes: 'Ghép thành nhà kiểu Hà Nội / München, sơn lại màu.',
      },
      {
        what: 'Ô tô trên phố (sedan, SUV, taxi, xe van, xe tải, cứu thương, xe rác…), tàu U-Bahn và đường ray',
        by: 'Kenney — Car Kit, Train Kit',
        source: 'https://kenney.nl/assets/car-kit',
        license: 'CC0',
        changes: 'Màu phẳng theo ô bảng màu, giảm tam giác bánh xe, sơn lại thân xe; tàu sơn màu U-Bahn München.',
      },
      {
        what: 'Xe buýt thành phố (Hà Nội, München)',
        by: 'Nick Ladd — "Montreal Bus" (poly.pizza)',
        source: 'https://poly.pizza/m/fFCCghvRImG',
        license: 'CC-BY-3.0',
        changes: 'Xoay thẳng trục, đổi màu sơn (đỏ – vàng kem ở Hà Nội, trắng – xanh ở München), che logo, giảm tam giác, thêm bảng số tuyến.',
      },
      {
        what: 'Nhà chờ xe buýt',
        by: 'Zsky — "Bus Stop" (poly.pizza)',
        source: 'https://poly.pizza/m/OWczicNWhO',
        license: 'CC-BY-3.0',
        changes: 'Thu nhỏ theo mét, đổi màu khung và kính theo thành phố, thêm bảng lộ trình.',
      },
      {
        what: 'Street Vendor Cart (Đà Nẵng, TP.HCM)',
        by: 'Alan Zimmerman — "Street Vendor Cart" (poly.pizza/m/f_LuAcP2_Yh)',
        source: 'https://poly.pizza/m/f_LuAcP2_Yh',
        license: 'CC-BY-3.0',
        changes: 'Đổi cỡ theo mét, texture thành màu phẳng, giảm tam giác, sơn lại màu trong game.',
      },
      {
        what: 'Yacht (Đà Nẵng, TP.HCM)',
        by: 'Alex Safayan — "Yacht" (poly.pizza/m/9znU2c-dTSR)',
        source: 'https://poly.pizza/m/9znU2c-dTSR',
        license: 'CC-BY-3.0',
        changes: 'Đổi cỡ theo mét, texture thành màu phẳng, giảm tam giác, sơn lại màu trong game.',
      },
      {
        what: 'Cathedral (Đà Nẵng, TP.HCM)',
        by: 'Bruno Oliveira — "Cathedral" (poly.pizza/m/fEJKTKNRAsN)',
        source: 'https://poly.pizza/m/fEJKTKNRAsN',
        license: 'CC-BY-3.0',
        changes: 'Đổi cỡ theo mét, texture thành màu phẳng, giảm tam giác, sơn lại màu trong game.',
      },
      {
        what: 'Lifeguard Tower (Đà Nẵng, TP.HCM)',
        by: 'Daniel Doran — "Lifeguard Tower" (poly.pizza/m/eTXK45QuLQT)',
        source: 'https://poly.pizza/m/eTXK45QuLQT',
        license: 'CC-BY-3.0',
        changes: 'Đổi cỡ theo mét, texture thành màu phẳng, giảm tam giác, sơn lại màu trong game.',
      },
      {
        what: 'hand (Đà Nẵng, TP.HCM)',
        by: 'Kelli Ray — "hand" (poly.pizza/m/5Y0KpTEVXli)',
        source: 'https://poly.pizza/m/5Y0KpTEVXli',
        license: 'CC-BY-3.0',
        changes: 'Đổi cỡ theo mét, texture thành màu phẳng, giảm tam giác, sơn lại màu trong game.',
      },
      {
        what: 'Pagoda, Pagoda, Pagoda, Dragon, Church, Ferris wheel, Airplane, Ski lift pole, Boat, Boat, Cruise liner, Sailboat, Palm tree, Umbrella and chairs, Beach umbrella, Beach chair, Life preserver, Skyscraper, Capuchin, Squirrel monkey, Elephant, Giraffe, Zebra, Lion, Turtle, Goldfish, Palace, Cinema, Hotel, Hostel, Hot air balloon, Flying seagull, Wood bridge (Đà Nẵng, TP.HCM)',
        by: 'Poly by Google — "Pagoda" (poly.pizza/m/eHOI2VgW1ol), "Pagoda" (poly.pizza/m/1zS7ucaAd4J), "Pagoda" (poly.pizza/m/d1M5ncMBUDi), "Dragon" (poly.pizza/m/aQ6YU1JK1wC), "Church" (poly.pizza/m/0Oe72PEPCK6), "Ferris wheel" (poly.pizza/m/1VmmK6Gus8f), "Airplane" (poly.pizza/m/0ZVPPr6X6gM), "Ski lift pole" (poly.pizza/m/1nMSE0mYj_C), "Boat" (poly.pizza/m/1ZuSXvhkRg_), "Boat" (poly.pizza/m/d2QPCNGeGp3), "Cruise liner" (poly.pizza/m/cPiY_8RZMHE), "Sailboat" (poly.pizza/m/7AOnch2wREC), "Palm tree" (poly.pizza/m/2RUnO1Yi99P), "Umbrella and chairs" (poly.pizza/m/8jd7pa_LdMY), "Beach umbrella" (poly.pizza/m/936irBEUnpu), "Beach chair" (poly.pizza/m/9TN4PyhWvz1), "Life preserver" (poly.pizza/m/7n1vrlFN0GH), "Skyscraper" (poly.pizza/m/5mOW8KZSHtU), "Capuchin" (poly.pizza/m/29hG1_J1Uiq), "Squirrel monkey" (poly.pizza/m/8J_6QDW6au1), "Elephant" (poly.pizza/m/a27MA0rXyyj), "Giraffe" (poly.pizza/m/80w8kwQU0QH), "Zebra" (poly.pizza/m/8Ut7mhb-aqK), "Lion" (poly.pizza/m/3XAJojWxSWz), "Turtle" (poly.pizza/m/2LCcq8vhqJ3), "Goldfish" (poly.pizza/m/3GPUntjwqCa), "Palace" (poly.pizza/m/3Xf6ko_eSAC), "Cinema" (poly.pizza/m/c-5balfj4bu), "Hotel" (poly.pizza/m/3ZMq1s7B76q), "Hostel" (poly.pizza/m/e0NvYcgQABj), "Hot air balloon" (poly.pizza/m/7Fej0Jd3_Di), "Flying seagull" (poly.pizza/m/6Tpj_vcWP3f), "Wood bridge" (poly.pizza/m/ccxRFIgIvIL)',
        source: 'https://poly.pizza/m/eHOI2VgW1ol',
        license: 'CC-BY-3.0',
        changes: 'Đổi cỡ theo mét, texture thành màu phẳng, giảm tam giác, sơn lại màu trong game.',
      },
      {
        what: 'Plant, Cruise Ship, Tank, Mountains, Rock Large, Rock, Rock, Rock, Heart, Bush with Flowers (Đà Nẵng, TP.HCM)',
        by: 'Quaternius — "Plant" (poly.pizza/m/n31PjUy6Ra), "Cruise Ship" (poly.pizza/m/yq9EKmEmfC), "Tank" (poly.pizza/m/cW3zvvkMOM), "Mountains" (poly.pizza/m/w9VBrh7Nz0), "Rock Large" (poly.pizza/m/d2VWOdthtR), "Rock" (poly.pizza/m/R2UjZAX3By), "Rock" (poly.pizza/m/34W5ymEePk), "Rock" (poly.pizza/m/b7gRkv0cEa), "Heart" (poly.pizza/m/1yCRUwFnwX), "Bush with Flowers" (poly.pizza/m/U1ymDy8tbY)',
        source: 'https://poly.pizza/m/n31PjUy6Ra',
        license: 'CC0',
        changes: 'Đổi cỡ theo mét, texture thành màu phẳng, giảm tam giác, sơn lại màu trong game.',
      },
      {
        what: 'Blue/White Beach Umbrella, Teal Chaise Lounge Chair (Đà Nẵng, TP.HCM)',
        by: 'S. Paul Michael — "Blue/White Beach Umbrella" (poly.pizza/m/1BLLDjRdxoa), "Teal Chaise Lounge Chair" (poly.pizza/m/7DzApo8dST5)',
        source: 'https://poly.pizza/m/1BLLDjRdxoa',
        license: 'CC-BY-3.0',
        changes: 'Đổi cỡ theo mét, texture thành màu phẳng, giảm tam giác, sơn lại màu trong game.',
      },
      {
        what: 'red lantern (Đà Nẵng, TP.HCM)',
        by: 'Sophie Kim — "red lantern" (poly.pizza/m/7PZhxLFiGc2)',
        source: 'https://poly.pizza/m/7PZhxLFiGc2',
        license: 'CC-BY-3.0',
        changes: 'Đổi cỡ theo mét, texture thành màu phẳng, giảm tam giác, sơn lại màu trong game.',
      },
      {
        what: 'SeaSide Villa (Đà Nẵng, TP.HCM)',
        by: 'Yogoshimo 2.0 — "SeaSide Villa" (poly.pizza/m/03rq-iA54uU)',
        source: 'https://poly.pizza/m/03rq-iA54uU',
        license: 'CC-BY-3.0',
        changes: 'Đổi cỡ theo mét, texture thành màu phẳng, giảm tam giác, sơn lại màu trong game.',
      },
      {
        what: 'Statue, Statue (Đà Nẵng, TP.HCM)',
        by: 'Zsky — "Statue" (poly.pizza/m/JXmywADgSk), "Statue" (poly.pizza/m/OoxOKtoXsO)',
        source: 'https://poly.pizza/m/JXmywADgSk',
        license: 'CC-BY-3.0',
        changes: 'Đổi cỡ theo mét, texture thành màu phẳng, giảm tam giác, sơn lại màu trong game.',
      },
      {
        what: 'Surfboard (Đà Nẵng, TP.HCM)',
        by: 'jeremy — "Surfboard" (poly.pizza/m/3js4cQ-O-p2)',
        source: 'https://poly.pizza/m/3js4cQ-O-p2',
        license: 'CC-BY-3.0',
        changes: 'Đổi cỡ theo mét, texture thành màu phẳng, giảm tam giác, sơn lại màu trong game.',
      },
      {
        what: 'Carnival Booth (Đà Nẵng, TP.HCM)',
        by: 'sirkitree — "Carnival Booth" (poly.pizza/m/4NizXJZsuO2)',
        source: 'https://poly.pizza/m/4NizXJZsuO2',
        license: 'CC-BY-3.0',
        changes: 'Đổi cỡ theo mét, texture thành màu phẳng, giảm tam giác, sơn lại màu trong game.',
      },
      {
        what: 'beach ball (Đà Nẵng, TP.HCM)',
        by: 'the_ normalgamer — "beach ball" (poly.pizza/m/4IwPTeOmq6c)',
        source: 'https://poly.pizza/m/4IwPTeOmq6c',
        license: 'CC-BY-3.0',
        changes: 'Đổi cỡ theo mét, texture thành màu phẳng, giảm tam giác, sơn lại màu trong game.',
      },
      {
        what: 'Storage Ship, Container Ship (Berlin, Hamburg)',
        by: 'Alex Safayan — „Storage Ship“ (poly.pizza/m/bzRjbJ74JCr), „Container Ship“ (poly.pizza/m/3AmDGcCu6Ll)',
        source: 'https://poly.pizza/m/bzRjbJ74JCr',
        license: 'CC-BY-3.0',
        changes: 'Đổi cỡ theo mét, texture thành màu phẳng, giảm tam giác, sơn lại màu trong game.',
      },
      {
        what: 'Greek Temple (Berlin, Hamburg)',
        by: 'Alexandre Thomas (Ashtom) — „Greek Temple“ (poly.pizza/m/cdMQnl19MB9)',
        source: 'https://poly.pizza/m/cdMQnl19MB9',
        license: 'CC-BY-3.0',
        changes: 'Đổi cỡ theo mét, texture thành màu phẳng, giảm tam giác, sơn lại màu trong game.',
      },
      {
        what: 'Hot dogs! Get your hot dogs! (Berlin, Hamburg)',
        by: 'Anonymous — „Hot dogs! Get your hot dogs!“ (poly.pizza/m/8n7WTYXqb2n)',
        source: 'https://poly.pizza/m/8n7WTYXqb2n',
        license: 'CC-BY-3.0',
        changes: 'Đổi cỡ theo mét, texture thành màu phẳng, giảm tam giác, sơn lại màu trong game.',
      },
      {
        what: 'Church (Berlin, Hamburg)',
        by: 'CreativeTrio — „Church“ (poly.pizza/m/GHzPfvoyzX)',
        source: 'https://poly.pizza/m/GHzPfvoyzX',
        license: 'CC0',
        changes: 'Đổi cỡ theo mét, texture thành màu phẳng, giảm tam giác, sơn lại màu trong game.',
      },
      {
        what: 'Big Top (Berlin, Hamburg)',
        by: 'Ian MacGillivray — „Big Top“ (poly.pizza/m/0TmXixFN81A)',
        source: 'https://poly.pizza/m/0TmXixFN81A',
        license: 'CC-BY-3.0',
        changes: 'Đổi cỡ theo mét, texture thành màu phẳng, giảm tam giác, sơn lại màu trong game.',
      },
      {
        what: 'Crane, Building Red, Greenhouse (Berlin, Hamburg)',
        by: 'J-Toastie — „Crane“ (poly.pizza/m/gCcpjaxFdv), „Building Red“ (poly.pizza/m/lbNz2dClar), „Greenhouse“ (poly.pizza/m/exys3emjr1)',
        source: 'https://poly.pizza/m/gCcpjaxFdv',
        license: 'CC-BY-3.0',
        changes: 'Đổi cỡ theo mét, texture thành màu phẳng, giảm tam giác, sơn lại màu trong game.',
      },
      {
        what: 'Arch (Berlin, Hamburg)',
        by: 'Kay Lousberg — „Arch“ (poly.pizza/m/uS8wgBVxOL)',
        source: 'https://poly.pizza/m/uS8wgBVxOL',
        license: 'CC0',
        changes: 'Đổi cỡ theo mét, texture thành màu phẳng, giảm tam giác, sơn lại màu trong game.',
      },
      {
        what: 'Light House (Berlin, Hamburg)',
        by: 'MaverickFX — „Light House“ (poly.pizza/m/KRebJXIRb8)',
        source: 'https://poly.pizza/m/KRebJXIRb8',
        license: 'CC0',
        changes: 'Đổi cỡ theo mét, texture thành màu phẳng, giảm tam giác, sơn lại màu trong game.',
      },
      {
        what: 'Crane (Berlin, Hamburg)',
        by: 'Max Hancock — „Crane“ (poly.pizza/m/aZFdGwasy60)',
        source: 'https://poly.pizza/m/aZFdGwasy60',
        license: 'CC-BY-3.0',
        changes: 'Đổi cỡ theo mét, texture thành màu phẳng, giảm tam giác, sơn lại màu trong game.',
      },
      {
        what: 'Radio tower, Bear, Bear, Lesser snow goose, Mallard duck, Car, Car, Caravan, Tugboat, Cruise ship, Wind turbine, Church, Submarine, Tram (Berlin, Hamburg)',
        by: 'Poly by Google — „Radio tower“ (poly.pizza/m/44JZ7nNNy_x), „Bear“ (poly.pizza/m/4knUstaaX5C), „Bear“ (poly.pizza/m/a4hZyH8vVph), „Lesser snow goose“ (poly.pizza/m/5d10ZQ9QzuS), „Mallard duck“ (poly.pizza/m/frSLi6b6Vid), „Car“ (poly.pizza/m/75h3mi6uHuC), „Car“ (poly.pizza/m/cvKjiD6ysLh), „Caravan“ (poly.pizza/m/77t77GQMubf), „Tugboat“ (poly.pizza/m/eEbXA8_6MeJ), „Cruise ship“ (poly.pizza/m/8dw7mnAVeVl), „Wind turbine“ (poly.pizza/m/8Tke6WIyZtg), „Church“ (poly.pizza/m/2-J0Y-8AQOG), „Submarine“ (poly.pizza/m/8PgPdFGg3MO), „Tram“ (poly.pizza/m/e9pQgEqPGir)',
        source: 'https://poly.pizza/m/44JZ7nNNy_x',
        license: 'CC-BY-3.0',
        changes: 'Đổi cỡ theo mét, texture thành màu phẳng, giảm tam giác, sơn lại màu trong game.',
      },
      {
        what: 'Column Round, Pedestal, Horse, Horse Statue, Shipping Container, Sail Ship, Geodesic Dome, Town Center Second Age (Berlin, Hamburg)',
        by: 'Quaternius — „Column Round“ (poly.pizza/m/n8ZvVFcJhl), „Pedestal“ (poly.pizza/m/VE1kTjVgJf), „Horse“ (poly.pizza/m/qvTrSG9pZF), „Horse Statue“ (poly.pizza/m/AK9CmjFnL6), „Shipping Container“ (poly.pizza/m/dQXRtm5GbO), „Sail Ship“ (poly.pizza/m/cIzO4MBPqI), „Geodesic Dome“ (poly.pizza/m/T7Ge6maWq4), „Town Center Second Age“ (poly.pizza/m/sPY1OPVCAX)',
        source: 'https://poly.pizza/m/n8ZvVFcJhl',
        license: 'CC0',
        changes: 'Đổi cỡ theo mét, texture thành màu phẳng, giảm tam giác, sơn lại màu trong game.',
      },
      {
        what: 'TugBoat (Berlin, Hamburg)',
        by: 'Some “Random” Person — „TugBoat“ (poly.pizza/m/0C28iix4FPm)',
        source: 'https://poly.pizza/m/0C28iix4FPm',
        license: 'CC-BY-3.0',
        changes: 'Đổi cỡ theo mét, texture thành màu phẳng, giảm tam giác, sơn lại màu trong game.',
      },
      {
        what: 'Cathedral (Berlin, Hamburg)',
        by: 'Yero Yeh — „Cathedral“ (poly.pizza/m/5V3U0irP_Nm)',
        source: 'https://poly.pizza/m/5V3U0irP_Nm',
        license: 'CC-BY-3.0',
        changes: 'Đổi cỡ theo mét, texture thành màu phẳng, giảm tam giác, sơn lại màu trong game.',
      },
      {
        what: 'AngelStatue, Gazebo (Berlin, Hamburg)',
        by: 'Zsky — „AngelStatue“ (poly.pizza/m/6v4CL0nKfT), „Gazebo“ (poly.pizza/m/G4avnYChAA)',
        source: 'https://poly.pizza/m/6v4CL0nKfT',
        license: 'CC-BY-3.0',
        changes: 'Đổi cỡ theo mét, texture thành màu phẳng, giảm tam giác, sơn lại màu trong game.',
      },
      {
        what: 'Bullet train, Seal (Berlin, Hamburg)',
        by: 'jeremy — „Bullet train“ (poly.pizza/m/b9NCKiXV0IZ), „Seal“ (poly.pizza/m/428MKgODp0H)',
        source: 'https://poly.pizza/m/b9NCKiXV0IZ',
        license: 'CC-BY-3.0',
        changes: 'Đổi cỡ theo mét, texture thành màu phẳng, giảm tam giác, sơn lại màu trong game.',
      },
      {
        what: "Vespa (xe để đi, 1.52)",
        by: "Jasmine Roberts — „Vespa“ (poly.pizza/m/blGLclvvdEM)",
        source: 'https://poly.pizza/m/blGLclvvdEM',
        license: 'CC-BY-3.0',
        changes: 'Đổi cỡ theo mét, texture thành màu phẳng, giảm tam giác, sơn lại được trong game.',
      },
      {
        what: "low poly scooter (xe để đi, 1.52)",
        by: "Thomas Saint Pierre (s1pierro) — „low poly scooter“ (poly.pizza/m/awXCP7LUcz6)",
        source: 'https://poly.pizza/m/awXCP7LUcz6',
        license: 'CC-BY-3.0',
        changes: 'Đổi cỡ theo mét, texture thành màu phẳng, giảm tam giác, sơn lại được trong game.',
      },
      {
        what: "Scooter, Motorcycle, Bicycle, Unicycle (xe để đi, 1.52)",
        by: "Poly by Google — „Scooter“ (poly.pizza/m/eHdEFPwUfCt), „Scooter“ (poly.pizza/m/9RqkkBOPNtd), „Motorcycle“ (poly.pizza/m/dse64pqMKAR), „Motorcycle“ (poly.pizza/m/5_MTCnqfUTr), „Motorcycle“ (poly.pizza/m/cFvmALDjMKw), „Bicycle“ (poly.pizza/m/19VoUuA2pcN), „Bicycle“ (poly.pizza/m/5pBoRkAPQk6), „Unicycle“ (poly.pizza/m/c4eT6ivB_Tm), „Tricycle“ (poly.pizza/m/6jsXF2JOqfp), „Hoverboard“ (poly.pizza/m/bc3IRfe17b1), „Convertible“ (poly.pizza/m/dggOiBLYyuR), „Truck“ (poly.pizza/m/36sY8cTSgKL), „Jeep“ (poly.pizza/m/bSUF7N6ZGmn), „Van“ (poly.pizza/m/akcsFuPMt3b), „Taxi“ (poly.pizza/m/2Me_E4PMM5J), „Tractor“ (poly.pizza/m/5TGoA5N14c5), „Car“ (poly.pizza/m/csi46jKTLGH), „Police Car“ (poly.pizza/m/edxXN7Fah1m), „Schoolbus“ (poly.pizza/m/8xacyNqdJ3t), „Car“ (poly.pizza/m/75h3mi6uHuC), „Car“ (poly.pizza/m/cvKjiD6ysLh)",
        source: 'https://poly.pizza/m/eHdEFPwUfCt',
        license: 'CC-BY-3.0',
        changes: 'Đổi cỡ theo mét, texture thành màu phẳng, giảm tam giác, sơn lại được trong game.',
      },
      {
        what: "Bike (xe để đi, 1.52)",
        by: "MiniPoly — „Bike“ (poly.pizza/m/DN6DCPopeH)",
        source: 'https://poly.pizza/m/DN6DCPopeH',
        license: 'CC-BY-3.0',
        changes: 'Đổi cỡ theo mét, texture thành màu phẳng, giảm tam giác, sơn lại được trong game.',
      },
      {
        what: "Military Motorbike, Bike, Jeep, Go Kart (xe để đi, 1.52)",
        by: "Zsky — „Military Motorbike“ (poly.pizza/m/9SwnIlPjNv), „Bike“ (poly.pizza/m/NHjJnFYYCc), „Jeep“ (poly.pizza/m/AcSdGGrgYP), „Go Kart“ (poly.pizza/m/MkByxZCSMA), „Truck“ (poly.pizza/m/EWp0hGvZPV)",
        source: 'https://poly.pizza/m/9SwnIlPjNv',
        license: 'CC-BY-3.0',
        changes: 'Đổi cỡ theo mét, texture thành màu phẳng, giảm tam giác, sơn lại được trong game.',
      },
      {
        what: "Motorcycle, Bicycle, Scooter, Van (xe để đi, 1.52)",
        by: "jeremy — „Motorcycle“ (poly.pizza/m/0lBe-ApqJs4), „Bicycle“ (poly.pizza/m/axc03j3xKfz), „Scooter“ (poly.pizza/m/aQ_Us04oiz1), „Van“ (poly.pizza/m/9hUUD2DWk1v)",
        source: 'https://poly.pizza/m/0lBe-ApqJs4',
        license: 'CC-BY-3.0',
        changes: 'Đổi cỡ theo mét, texture thành màu phẳng, giảm tam giác, sơn lại được trong game.',
      },
      {
        what: "Motorcycle, Suzuki SV650 (xe để đi, 1.52)",
        by: "Paul Spooner — „Motorcycle, Suzuki SV650“ (poly.pizza/m/1yfyze7uGxS)",
        source: 'https://poly.pizza/m/1yfyze7uGxS',
        license: 'CC-BY-3.0',
        changes: 'Đổi cỡ theo mét, texture thành màu phẳng, giảm tam giác, sơn lại được trong game.',
      },
      {
        what: "Cartoony Purple Motorcycle (xe để đi, 1.52)",
        by: "AliceCassie — „Cartoony Purple Motorcycle“ (poly.pizza/m/j20srJUjpB)",
        source: 'https://poly.pizza/m/j20srJUjpB',
        license: 'CC0',
        changes: 'Đổi cỡ theo mét, texture thành màu phẳng, giảm tam giác, sơn lại được trong game.',
      },
      {
        what: "Skateboard (xe để đi, 1.52)",
        by: "Kenney — „Skateboard“ (poly.pizza/m/TyiZbm5TNL)",
        source: 'https://poly.pizza/m/TyiZbm5TNL',
        license: 'CC0',
        changes: 'Đổi cỡ theo mét, texture thành màu phẳng, giảm tam giác, sơn lại được trong game.',
      },
      {
        what: "Long board (Skateboard) (xe để đi, 1.52)",
        by: "Alex Safayan — „Long board (Skateboard)“ (poly.pizza/m/9ARtBYmBKs-)",
        source: 'https://poly.pizza/m/9ARtBYmBKs-',
        license: 'CC-BY-3.0',
        changes: 'Đổi cỡ theo mét, texture thành màu phẳng, giảm tam giác, sơn lại được trong game.',
      },
      {
        what: "Complete Skateboard (xe để đi, 1.52)",
        by: "Thomas van iseghem (Superthomyboy) — „Complete Skateboard“ (poly.pizza/m/3C0mzQB3obs)",
        source: 'https://poly.pizza/m/3C0mzQB3obs',
        license: 'CC-BY-3.0',
        changes: 'Đổi cỡ theo mét, texture thành màu phẳng, giảm tam giác, sơn lại được trong game.',
      },
      {
        what: "CAR Model (xe để đi, 1.52)",
        by: "Ignition Labs — „CAR Model“ (poly.pizza/m/5zUWP5UsLg-)",
        source: 'https://poly.pizza/m/5zUWP5UsLg-',
        license: 'CC-BY-3.0',
        changes: 'Đổi cỡ theo mét, texture thành màu phẳng, giảm tam giác, sơn lại được trong game.',
      },
      {
        what: "Dodge Charger, Rolls Royce, DeLorean DMC-12 (xe để đi, 1.52)",
        by: "David Sirera — „Dodge Charger“ (poly.pizza/m/4b80hRVxqvv), „Rolls Royce“ (poly.pizza/m/3DtJTlxgO_U), „DeLorean DMC-12“ (poly.pizza/m/1uZKezeldGG)",
        source: 'https://poly.pizza/m/4b80hRVxqvv',
        license: 'CC-BY-3.0',
        changes: 'Đổi cỡ theo mét, texture thành màu phẳng, giảm tam giác, sơn lại được trong game.',
      },
      {
        what: "Toyota AE86 (xe để đi, 1.52)",
        by: "IvOfficial — „Toyota AE86“ (poly.pizza/m/ZEFWmOPSgh)",
        source: 'https://poly.pizza/m/ZEFWmOPSgh',
        license: 'CC-BY-3.0',
        changes: 'Đổi cỡ theo mét, texture thành màu phẳng, giảm tam giác, sơn lại được trong game.',
      },
      {
        what: "Ferrari F40, Generic Van (xe để đi, 1.52)",
        by: "PuKkBuMXDD — „Ferrari F40“ (poly.pizza/m/RTwim9bhNd), „Generic Van“ (poly.pizza/m/BbRojf2v3H)",
        source: 'https://poly.pizza/m/RTwim9bhNd',
        license: 'CC-BY-3.0',
        changes: 'Đổi cỡ theo mét, texture thành màu phẳng, giảm tam giác, sơn lại được trong game.',
      },
      {
        what: "Old Truck (xe để đi, 1.52)",
        by: "Don Carson — „Old Truck“ (poly.pizza/m/bkSACPrC0Ej)",
        source: 'https://poly.pizza/m/bkSACPrC0Ej',
        license: 'CC-BY-3.0',
        changes: 'Đổi cỡ theo mét, texture thành màu phẳng, giảm tam giác, sơn lại được trong game.',
      },
      {
        what: "Jeep (xe để đi, 1.52)",
        by: "Gilang Romadhan — „Jeep“ (poly.pizza/m/etWba3RYzmi)",
        source: 'https://poly.pizza/m/etWba3RYzmi',
        license: 'CC-BY-3.0',
        changes: 'Đổi cỡ theo mét, texture thành màu phẳng, giảm tam giác, sơn lại được trong game.',
      },
      {
        what: "Truck (xe để đi, 1.52)",
        by: "sugamo — „Truck“ (poly.pizza/m/fbDxapxkwY9)",
        source: 'https://poly.pizza/m/fbDxapxkwY9',
        license: 'CC-BY-3.0',
        changes: 'Đổi cỡ theo mét, texture thành màu phẳng, giảm tam giác, sơn lại được trong game.',
      },
      {
        what: "Pickup Truck (xe để đi, 1.52)",
        by: "Quaternius — „Pickup Truck“ (poly.pizza/m/qn4grQgHm8)",
        source: 'https://poly.pizza/m/qn4grQgHm8',
        license: 'CC0',
        changes: 'Đổi cỡ theo mét, texture thành màu phẳng, giảm tam giác, sơn lại được trong game.',
      },
      {
        what: "RV (xe để đi, 1.52)",
        by: "madtrollstudio — „RV“ (poly.pizza/m/zrqfTP5xNh)",
        source: 'https://poly.pizza/m/zrqfTP5xNh',
        license: 'CC-BY-3.0',
        changes: 'Đổi cỡ theo mét, texture thành màu phẳng, giảm tam giác, sơn lại được trong game.',
      },
      {
        what: "Racing car (xe để đi, 1.52)",
        by: "scaranto — „Racing car“ (poly.pizza/m/EMcTJiXibv)",
        source: 'https://poly.pizza/m/EMcTJiXibv',
        license: 'CC0',
        changes: 'Đổi cỡ theo mét, texture thành màu phẳng, giảm tam giác, sơn lại được trong game.',
      },
      {
        what: "Golf cart (xe để đi, 1.52)",
        by: "Eric Wilson — „Golf cart“ (poly.pizza/m/cHsYy--qKC0)",
        source: 'https://poly.pizza/m/cHsYy--qKC0',
        license: 'CC-BY-3.0',
        changes: 'Đổi cỡ theo mét, texture thành màu phẳng, giảm tam giác, sơn lại được trong game.',
      },
      {
        what: "Open Truck (xe để đi, 1.52)",
        by: "yang leo — „Open Truck“ (poly.pizza/m/a9BBXYUpw2g)",
        source: 'https://poly.pizza/m/a9BBXYUpw2g',
        license: 'CC-BY-3.0',
        changes: 'Đổi cỡ theo mét, texture thành màu phẳng, giảm tam giác, sơn lại được trong game.',
      },
      {
        what: "Fire Truck (xe để đi, 1.52)",
        by: "Ivan Klus — „Fire Truck“ (poly.pizza/m/7iHJ519SwxG)",
        source: 'https://poly.pizza/m/7iHJ519SwxG',
        license: 'CC-BY-3.0',
        changes: 'Đổi cỡ theo mét, texture thành màu phẳng, giảm tam giác, sơn lại được trong game.',
      },
      {
        what: "cartoon banana car (xe để đi, 1.52)",
        by: "Felipe Lujan-Bear — „cartoon banana car“ (poly.pizza/m/1RjuCX8gI9w)",
        source: 'https://poly.pizza/m/1RjuCX8gI9w',
        license: 'CC-BY-3.0',
        changes: 'Đổi cỡ theo mét, texture thành màu phẳng, giảm tam giác, sơn lại được trong game.',
      },
      {
        what: "Terrano (xe để đi, 1.52)",
        by: "Muhammad Reyhan — „Terrano“ (poly.pizza/m/fWGNi96ckzn)",
        source: 'https://poly.pizza/m/fWGNi96ckzn',
        license: 'CC-BY-3.0',
        changes: 'Đổi cỡ theo mét, texture thành màu phẳng, giảm tam giác, sơn lại được trong game.',
      },
      {
        what: 'Cột điện, điều hòa, hộp công tơ, két bia, ghế nhựa, bình ga, đèn, lư đồng, ghế gỗ, đèn lồng, trụ cứu hỏa…',
        by: 'Poly Haven — James Ray Cock và các tác giả trên polyhaven.com',
        source: 'https://polyhaven.com/models',
        license: 'CC0',
        changes: 'Texture ảnh đổi thành màu phẳng, giảm số tam giác.',
      },
      {
        what: 'Cây, hoa, chậu cây, nhà, đồ phố, nội thất, rau màu, xe ô tô, gà, chó',
        by: 'Quaternius — Ultimate Nature, Simple Nature, Ultimate House Interior, Ultimate Buildings, Modular Streets, Cars, Crops, Animals…',
        source: 'https://quaternius.com',
        license: 'CC0',
        changes: 'Giảm số tam giác, sơn lại màu, bỏ bớt hoạt ảnh.',
      },
      {
        what: 'Đồ bếp quán ăn, bồn nước, thùng rác, nhà nhỏ phía xa',
        by: 'Kay Lousberg (KayKit) — Restaurant Bits, City Builder Bits',
        source: 'https://kaylousberg.com',
        license: 'CC0',
        changes: 'Màu atlas đổi thành màu phẳng.',
      },
      {
        what: 'Con mèo',
        by: 'Vuena — Free Low-Poly Animals',
        source: 'https://github.com/Vuena/free-low-poly-animals-cc0',
        license: 'CC0',
        changes: 'Bỏ bớt hoạt ảnh, thu nhỏ texture.',
      },
      {
        what: 'Nhân vật chibi, mái đình, cửa chớp, ban công, mọi thứ còn lại',
        by: 'Pocket Leben — dựng bằng code, theo thiết kế chibi của chủ dự án',
        license: 'own',
      },
    ],
  },
  {
    title: 'Hình ảnh & icon',
    entries: [
      {
        what: 'Icon 3D (đồ ăn, xe, ba lô, điện thoại, bản đồ…)',
        by: 'Microsoft — Fluent Emoji',
        source: 'https://github.com/microsoft/fluentui-emoji',
        license: 'MIT',
        copyright: 'Copyright (c) Microsoft Corporation',
        changes: 'Thu nhỏ còn 128 px.',
      },
      {
        what: 'Icon giao diện nhỏ',
        by: 'Helena Zhang, Tobias Fried — Phosphor Icons',
        source: 'https://phosphoricons.com',
        license: 'MIT',
        copyright: 'Copyright (c) 2020 Phosphor Icons',
      },
      {
        what: 'Vân nhựa đường và bê tông trên mặt đất',
        by: 'ambientCG — Asphalt026A, Concrete034',
        source: 'https://ambientcg.com',
        license: 'CC0',
        changes: 'Chuyển sang ảnh xám 256 px.',
      },
      {
        what: 'Họa tiết vải, biển hiệu, màn hình tải, logo',
        by: 'Pocket Leben',
        license: 'own',
      },
    ],
  },
  {
    title: 'Âm thanh & nhạc',
    entries: [
      {
        what: 'Nhạc nền "Đi Đức — ngày nắng" và "Đi Đức — đêm mưa"',
        by: 'Chủ dự án Pocket Leben',
        license: 'own',
      },
      {
        what: 'Tiếng bấm, tiền xu, đóng dấu, cửa, chuông…',
        by: 'Kenney — Interface Sounds, RPG Audio, Impact Sounds',
        source: 'https://kenney.nl',
        license: 'CC0',
      },
      {
        what: 'Còi ô tô (và còi xe máy: cùng tiếng còi, nâng tông, bấm hai lần)',
        by: '15HPanska_Ruttner_Jan — "Car Horn" (Freesound 461679, Wikimedia Commons)',
        source: 'https://commons.wikimedia.org/wiki/File:Car_Horn.wav',
        license: 'CC0',
        changes: 'Cắt một tiếng còi, chuẩn hóa âm lượng; bản xe máy nâng tông ×1,6 và lặp hai lần.',
      },
      {
        what: 'Còi hơi xe buýt',
        by: 'Work With Sounds / Technical Museum of Slovenia — "WWS CityBusMANSG220horn"',
        source: 'https://commons.wikimedia.org/wiki/File:WWS_CityBusMANSG220horn.ogg',
        license: 'CC-BY-4.0',
        changes: 'Cắt 1,1 giây đầu, làm nhỏ dần cuối, chuẩn hóa âm lượng, đổi sang Ogg mono.',
      },
      {
        what: 'Chuông xe đạp',
        by: 'Soundscape_Leuphana — "Bicycle-bell-1"',
        source: 'https://commons.wikimedia.org/wiki/File:Bicycle-bell-1.wav',
        license: 'CC0',
        changes: 'Cắt 1,3 giây, chuẩn hóa âm lượng.',
      },
      {
        what: 'Chuông tàu điện (tram)',
        by: 'qubodup — "Bell-ring" (Freesound 168709)',
        source: 'https://commons.wikimedia.org/wiki/File:Bell-ring.flac',
        license: 'CC0',
        changes: 'Hạ tông, ghép hai tiếng chuông, chuẩn hóa âm lượng.',
      },
      {
        what: 'Tiếng rú ga ô tô',
        by: 'AndCars (YouTube) — "Nissan Juke - engine and exhaust sound" (Wikimedia Commons)',
        source: 'https://commons.wikimedia.org/wiki/File:Nissan_Juke_-_engine_and_exhaust_sound_(YouTube_m9Am72CCFuc).opus',
        license: 'CC-BY-3.0',
        changes: 'Cắt một lần nhấn ga 2,4 giây (20,3–22,7 s), làm to dần / nhỏ dần, chuẩn hóa âm lượng, đổi sang Ogg mono.',
      },
      {
        what: 'Mưa, chim, xe cộ và các âm thanh còn lại',
        by: 'Pocket Leben — tạo bằng code',
        license: 'own',
      },
    ],
  },
  {
    title: 'Phông chữ',
    entries: [
      { what: 'Nunito', by: 'Vernon Adams và cộng sự', source: 'https://fonts.google.com/specimen/Nunito', license: 'OFL-1.1' },
      { what: 'Baloo 2', by: 'Ek Type', source: 'https://fonts.google.com/specimen/Baloo+2', license: 'OFL-1.1' },
      { what: 'Be Vietnam Pro', by: 'Lâm Bảo, Tony Le, ViệtAnh Nguyễn', source: 'https://fonts.google.com/specimen/Be+Vietnam+Pro', license: 'OFL-1.1' },
      { what: 'Patrick Hand', by: 'Patrick Wagesreiter', source: 'https://fonts.google.com/specimen/Patrick+Hand', license: 'OFL-1.1' },
      { what: 'Barlow Condensed', by: 'Jeremy Tribby', source: 'https://fonts.google.com/specimen/Barlow+Condensed', license: 'OFL-1.1' },
      { what: 'Fraunces', by: 'Undercase Type', source: 'https://fonts.google.com/specimen/Fraunces', license: 'OFL-1.1' },
    ],
  },
  {
    title: 'Thư viện phần mềm',
    entries: [
      { what: 'React', by: 'Meta Platforms, Inc. and affiliates', source: 'https://react.dev', license: 'MIT', copyright: 'Copyright (c) Meta Platforms, Inc. and affiliates' },
      { what: 'three.js', by: 'three.js authors', source: 'https://threejs.org', license: 'MIT', copyright: 'Copyright © 2010-2026 three.js authors' },
      { what: 'React Three Fiber, drei, react-postprocessing, @react-three/rapier', by: 'Poimandres (react-spring)', source: 'https://pmnd.rs', license: 'MIT', copyright: 'Copyright (c) 2020 react-spring' },
      { what: 'zustand', by: 'Paul Henschel (Poimandres)', source: 'https://github.com/pmndrs/zustand', license: 'MIT', copyright: 'Copyright (c) 2019 Paul Henschel' },
      { what: 'Rapier (vật lý)', by: 'Dimforge', source: 'https://rapier.rs', license: 'Apache-2.0' },
      { what: 'postprocessing', by: 'Raoul van Rüschen', source: 'https://github.com/pmndrs/postprocessing', license: 'zlib', copyright: 'Copyright © 2015 Raoul van Rüschen' },
      { what: 'n8ao', by: 'N8python', source: 'https://github.com/N8python/n8ao', license: 'CC0' },
      { what: 'Motion', by: 'Motion (motion.dev)', source: 'https://motion.dev', license: 'MIT', copyright: 'Copyright (c) 2024 Motion B.V.' },
      { what: 'Radix UI (công tắc, thanh tab, chú thích)', by: 'WorkOS — Radix Primitives', source: 'https://www.radix-ui.com', license: 'MIT', copyright: 'Copyright (c) 2022 WorkOS' },
      { what: 'NumberFlow (số tiền chạy cuộn)', by: 'Maxwell Barvian', source: 'https://number-flow.barvian.me', license: 'MIT', copyright: 'Copyright (c) 2024 Maxwell Barvian' },
      { what: 'Sonner', by: 'Emil Kowalski', source: 'https://sonner.emilkowal.ski', license: 'MIT', copyright: 'Copyright (c) 2023 Emil Kowalski' },
      { what: 'canvas-confetti', by: 'Kiril Vatev', source: 'https://github.com/catdad/canvas-confetti', license: 'ISC', copyright: 'Copyright (c) 2020, Kiril Vatev' },
      { what: 'meshoptimizer (giản lược mô hình)', by: 'Arseny Kapoulkine', source: 'https://github.com/zeux/meshoptimizer', license: 'MIT', copyright: 'Copyright (c) 2016-2026 Arseny Kapoulkine' },
      { what: 'Tailwind CSS', by: 'Tailwind Labs, Inc.', source: 'https://tailwindcss.com', license: 'MIT', copyright: 'Copyright (c) Tailwind Labs, Inc.' },
    ],
  },
]

/** The MIT permission notice (shown once; each MIT entry carries its own copyright line). */
export const MIT_TEXT = `Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.`
