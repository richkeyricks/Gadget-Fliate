import { ItemCategory } from './types';

export type GiftPoolSourceMode =
  | 'direct_link'
  | 'direct_catalog'
  | 'category_wheel';

export interface CatalogItemDraft {
  id: string;
  tierLevel: number;
  itemCategory: ItemCategory;
  title: string;
  category: string;
  highlight: string;
  commissionLabel: string;
  promoLabel: string;
  customUrl: string;
  sourceMode: GiftPoolSourceMode;
}

interface CategoryModelBlueprint {
  category: ItemCategory;
  tierLevels: number[];
  officialStores: { name: string; storeUrl: string }[];
  baseModels: {
    brand: string;
    model: string;
    specs: string[];
    perk: string;
  }[];
  wheelThemes: {
    label: string;
    keywords: string[];
    promo: string;
    perk: string;
  }[];
}

const CATALOG_BLUEPRINTS: CategoryModelBlueprint[] = [
  {
    category: 'HP & Gadget',
    tierLevels: [1, 3, 5, 8],
    officialStores: [
      { name: 'Huawei Official Store', storeUrl: 'https://shopee.co.id/huawei.id' },
      { name: 'Xiaomi Official Store', storeUrl: 'https://shopee.co.id/xiaomi.official.id' },
      { name: 'Samsung Official Store', storeUrl: 'https://shopee.co.id/search?keyword=Samsung%20Official%20Store%20Indonesia&officialMall=true' },
      { name: 'POCO Official Store', storeUrl: 'https://shopee.co.id/search?keyword=POCO%20Official%20Store%20Indonesia&officialMall=true' },
      { name: 'Infinix Official Store', storeUrl: 'https://shopee.co.id/search?keyword=Infinix%20Official%20Store&officialMall=true' },
      { name: 'Anker Official Store', storeUrl: 'https://shopee.co.id/search?keyword=Anker%20Soundcore%20Official%20Store&officialMall=true' },
    ],
    baseModels: [
      { brand: 'Huawei', model: 'Pura 70 Pro 5G', specs: ['12/512GB', '16/512GB', '16GB/1TB'], perk: 'Kamera flagship super jernih & pengisian 100W' },
      { brand: 'Huawei', model: 'MatePad 11.5 PaperMatte', specs: ['8/256GB WiFi', '8/256GB + Keyboard', '12/256GB Stylus'], perk: 'Layar anti-silau nyaman untuk belajar & menggambar' },
      { brand: 'Huawei', model: 'Watch GT 4 AMOLED', specs: ['46mm Hitam', '41mm Emas', '46mm Hijau'], perk: 'Baterai tahan 14 hari & sensor olahraga akurat' },
      { brand: 'Huawei', model: 'FreeBuds Pro 3 ANC', specs: ['Silver Frost', 'Ceramic White', 'Green'], perk: 'Peredam bising jernih untuk musik & belajar' },
      { brand: 'Xiaomi', model: 'Redmi Note 13 Pro 5G', specs: ['8/256GB', '12/512GB', '8/256GB Putih'], perk: 'Kamera 200MP OIS & layar AMOLED 120Hz mulus' },
      { brand: 'Xiaomi', model: '14T Pro Leica Edition', specs: ['12/256GB', '12/512GB', '16/512GB'], perk: 'Lensa Leica tajam & prosesor kencang anti-lag' },
      { brand: 'Xiaomi', model: 'Pad 6 Snapdragon', specs: ['8/256GB Grey', '8/256GB Blue', '8/256GB + Pen'], perk: 'Tablet layar 144Hz mantap untuk game & sekolah' },
      { brand: 'Xiaomi', model: 'Redmi Watch 4 GPS', specs: ['Silver', 'Obsidian Black', 'Pastel Strap'], perk: 'Layar kotak lebar 1.97 inci & GPS bawaan' },
      { brand: 'Samsung', model: 'Galaxy A55 5G Resmi', specs: ['8/256GB Navy', '12/256GB Iceblue', '8/128GB Lilac'], perk: 'Bodi metal kokoh tahan air IP67 garansi SEIN' },
      { brand: 'Samsung', model: 'Galaxy S24 FE AI', specs: ['8/256GB Graphite', '8/512GB Blue', '8/256GB Mint'], perk: 'Fitur Galaxy AI lengkap & kamera telefoto' },
      { brand: 'Samsung', model: 'Galaxy Tab A9+ 5G', specs: ['8/128GB', '8/128GB WiFi', '8/128GB + BookCover'], perk: 'Speaker quad Dolby Atmos jernih untuk anak' },
      { brand: 'Samsung', model: 'Galaxy Buds FE ANC', specs: ['Graphite', 'White', 'Mystic Edition'], perk: 'TWS pas di telinga dengan ANC aktif & bass mantap' },
      { brand: 'POCO', model: 'X6 Pro 5G Dimensity', specs: ['12/512GB Kuning', '12/512GB Hitam', '12/512GB Abu'], perk: 'Skor AnTuTu tinggi untuk game berat rata kanan' },
      { brand: 'POCO', model: 'F6 Snapdragon 8s', specs: ['8/256GB', '12/512GB', '12/512GB Titanium'], perk: 'Layar CrystalRes 1.5K & pendingin LiquidCool' },
      { brand: 'Infinix', model: 'GT 20 Pro 5G Gaming', specs: ['8/256GB', '12/256GB Mecha', '12/256GB Silver'], perk: 'Chipset gaming khusus 120FPS & lampu LED RGB' },
      { brand: 'TECNO', model: 'POVA 6 Pro 6000mAh', specs: ['12/256GB Hijau', '12/256GB Abu', '12/256GB + Cooler'], perk: 'Baterai jumbo 6000mAh dengan fast charge 70W' },
      { brand: 'vivo', model: 'V40 5G ZEISS Portrait', specs: ['8/256GB', '12/256GB', '12/512GB'], perk: 'Aura Light ZEISS bikin foto malam makin estetik' },
      { brand: 'OPPO', model: 'Reno12 F 5G AI', specs: ['12/256GB Orange', '12/512GB Olive', '8/256GB'], perk: 'Tahan banting All-Round Armour & AI Eraser' },
      { brand: 'Soundcore', model: 'R50i NC TWS Bass', specs: ['Hitam', 'Biru', 'Putih'], perk: 'Case ada dudukan HP & bass punchy garansi resmi' },
      { brand: 'Baseus', model: 'Powerbank Bipow 20W', specs: ['10000mAh', '20000mAh', '20000mAh + Kabel'], perk: 'Pengisian cepat PD 20W aman dibawa ke kabin pesawat' },
    ],
    wheelThemes: [
      { label: 'Promo Kado Roda · HP Gaming 5G Ram Besar', keywords: ['HP Gaming 5G RAM 12GB', 'HP Gaming AMOLED 120Hz', 'Smartphone 5G Fast Charging'], promo: 'Diskon Flash · Garansi Resmi', perk: 'Pilihan HP kencang paling laris di Shopee Mall' },
      { label: 'Promo Kado Roda · Tablet Belajar & Gambar', keywords: ['Tablet Android Stylus Belajar', 'Tablet Layar Lebar Anak', 'Tablet IPS RAM 8GB'], promo: 'Bonus Case & Stylus', perk: 'Nyaman untuk tugas sekolah, baca komik & game' },
      { label: 'Promo Kado Roda · TWS & Earbuds ANC', keywords: ['TWS Bluetooth ANC Bass', 'Earbuds Gaming Low Latency', 'Headset Bluetooth Original'], promo: 'Voucher Toko 30%', perk: 'Suara jernih tanpa delay untuk musik dan game' },
      { label: 'Promo Kado Roda · Smartwatch Anti Air', keywords: ['Smartwatch AMOLED GPS Resmi', 'Jam Tangan Pintar Anak', 'Smartband Olahraga Tahan Air'], promo: 'Gratis Ongkir Instan', perk: 'Pantau langkah harian & notifikasi langsung' },
    ],
  },
  {
    category: 'Alat Gaming',
    tierLevels: [2, 4],
    officialStores: [
      { name: 'Logitech G Official Store', storeUrl: 'https://shopee.co.id/search?keyword=Logitech%20G%20Official%20Store&officialMall=true' },
      { name: 'Rexus Official Store', storeUrl: 'https://shopee.co.id/search?keyword=Rexus%20Official%20Store&officialMall=true' },
      { name: 'Fantech Official Store', storeUrl: 'https://shopee.co.id/search?keyword=Fantech%20Official%20Store&officialMall=true' },
      { name: 'Razer Official Store', storeUrl: 'https://shopee.co.id/search?keyword=Razer%20Official%20Store&officialMall=true' },
      { name: 'SteelSeries Official Store', storeUrl: 'https://shopee.co.id/search?keyword=SteelSeries%20Official%20Store&officialMall=true' },
      { name: 'PlayStation Official Mall', storeUrl: 'https://shopee.co.id/search?keyword=Sony%20PlayStation%20Official%20Store&officialMall=true' },
    ],
    baseModels: [
      { brand: 'Logitech G', model: 'G304 Lightspeed Wireless', specs: ['Black', 'White', 'Lilac Edition'], perk: 'Sensor HERO presisi tinggi & bebas kabel anti-delay' },
      { brand: 'Logitech G', model: 'G502 X Plus RGB Mouse', specs: ['Black', 'White', 'Bundle Mousepad'], perk: 'Switch hybrid optical-mechanical paling responsif' },
      { brand: 'Logitech G', model: 'G733 Lightspeed Headset', specs: ['Hitam RGB', 'Putih RGB', 'Biru'], perk: 'Super ringan 278g dengan mikrofon Blue VO!CE' },
      { brand: 'Rexus', model: 'Daxa Asteria Wireless Mouse', specs: ['Hitam', 'Putih', 'Mint'], perk: 'Sensor PAW3395 kelas turnamen & bobot ultra ringan' },
      { brand: 'Rexus', model: 'Legionnaire MX5.2 Keyboard', specs: ['Blue Switch', 'Red Switch', 'Brown Switch'], perk: 'Keyboard mekanikal RGB hot-swap tangguh' },
      { brand: 'Fantech', model: 'WGP14 Nova Gamepad', specs: ['Hitam', 'Putih', 'Transparent'], perk: 'Gamepad wireless kompatibel PC, Android & Switch' },
      { brand: 'Fantech', model: 'EOS Pro Hall-Effect Controller', specs: ['White', 'Black', 'Retro Edition'], perk: 'Analog Hall-Effect anti-drift tahan lama' },
      { brand: 'Fantech', model: 'MAXFIT67 Wireless Mechanical', specs: ['Space Grey', 'Milky White', 'Matcha'], perk: 'Layout 65% rapi dengan knob putar volume metal' },
      { brand: 'Razer', model: 'DeathAdder V3 Pro Wireless', specs: ['Black', 'White', 'Faker Edition'], perk: 'Mouse esports ergonomis 63 gram paling ringan' },
      { brand: 'Razer', model: 'BlackShark V2 X Headset', specs: ['Classic Black', 'Quartz Pink', 'White'], perk: 'Driver TriForce 50mm suara langkah musuh jelas' },
      { brand: 'VortexSeries', model: 'VX7 Pro Hotswap Keyboard', specs: ['Outemu Red', 'Gateron Yellow', 'Brown'], perk: 'Keyboard 75% gasket mount empuk untuk mengetik' },
      { brand: 'Ajazz', model: 'AK820 Pro TFT Screen', specs: ['Purple White', 'Grey Yellow', 'Cyan'], perk: 'Ada layar mini GIF custom & koneksi tri-mode' },
      { brand: 'GameSir', model: 'G8 Galileo Type-C Controller', specs: ['USB-C Mobile', 'Bluetooth X2s', 'Bundle Case'], perk: 'Ubah HP jadi konsol genggam tanpa lag' },
      { brand: '8BitDo', model: 'Ultimate 2C Wireless', specs: ['Mint', 'Peach', 'Purple'], perk: 'Trigger Hall-Effect & docking pengisi daya keren' },
      { brand: 'Sony', model: 'DualSense PS5 Controller', specs: ['White', 'Midnight Black', 'Cobalt Blue'], perk: 'Getaran Haptic Feedback terasa nyata di tangan' },
      { brand: 'HyperX', model: 'Cloud III Gaming Headset', specs: ['Black Red', 'Black', 'Wireless'], perk: 'Bantalan memory foam super empuk dipakai berjam-jam' },
      { brand: 'Press Play', model: 'Deskmat Gaming XXL Art', specs: ['90x40cm Hitam', '90x40cm Wave', '90x40cm Topo'], perk: 'Permukaan speed halus & jahitan tepi anti-rusak' },
      { brand: 'Noir', model: 'N2 Pro Wireless Keyboard', specs: ['Olive', 'Taro', 'Midnight'], perk: 'Desain lokal Indonesia elegan dengan knob aluminium' },
      { brand: 'Keychron', model: 'K2 V2 Hot-Swap Mechanical', specs: ['Red Switch', 'Brown Switch', 'Pro QMK'], perk: 'Dual mode Windows & Mac dengan baterai besar' },
      { brand: 'Flydigi', model: 'B7X Phone Cooler MagSafe', specs: ['18W Magnet', '27W Pro', 'B7 Clip'], perk: 'Pendingin HP es dingin biar FPS main game stabil' },
    ],
    wheelThemes: [
      { label: 'Promo Kado Roda · Mouse Gaming Wireless', keywords: ['Mouse Gaming Wireless PAW3395', 'Mouse RGB Ringan Original', 'Mouse Esports Official'], promo: 'Diskon 35% · Gaming Mall', perk: 'Aim lebih akurat dengan sensor gaming terbaru' },
      { label: 'Promo Kado Roda · Keyboard Mechanical RGB', keywords: ['Keyboard Mechanical 75% Hotswap', 'Keyboard Gasket Mount Wireless', 'Keyboard Gaming Switch Empuk'], promo: 'Gratis Keycaps Bonus', perk: 'Ketikan empuk & lampu RGB cantik di meja belajar' },
      { label: 'Promo Kado Roda · Gamepad & Stick HP/PC', keywords: ['Gamepad Hall Effect Anti Drift', 'Stick Bluetooth Android PC', 'Controller Wireless Konsol'], promo: 'Flash Sale · Mulai 100rb-an', perk: 'Main game balap & aksi makin seru pakai stik' },
      { label: 'Promo Kado Roda · Headset & Mic Gaming', keywords: ['Headset Gaming 7.1 Surround', 'Microphone Condenser USB RGB', 'Earphone Gaming Mic Jelas'], promo: 'Voucher Cashback Koin', perk: 'Komunikasi mabar jernih tanpa suara berisik' },
    ],
  },
  {
    category: 'TV & Hiburan',
    tierLevels: [9],
    officialStores: [
      { name: 'TCL Official Store', storeUrl: 'https://shopee.co.id/search?keyword=TCL%20Official%20Store%20Indonesia&officialMall=true' },
      { name: 'Coocaa Official Store', storeUrl: 'https://shopee.co.id/search?keyword=Coocaa%20Official%20Store&officialMall=true' },
      { name: 'Xiaomi TV Official', storeUrl: 'https://shopee.co.id/xiaomi.official.id' },
      { name: 'LG Official Store', storeUrl: 'https://shopee.co.id/search?keyword=LG%20Official%20Store%20Indonesia&officialMall=true' },
      { name: 'Sony Audio Official', storeUrl: 'https://shopee.co.id/search?keyword=Sony%20Audio%20Official%20Store&officialMall=true' },
      { name: 'JBL Official Store', storeUrl: 'https://shopee.co.id/search?keyword=JBL%20Official%20Store&officialMall=true' },
    ],
    baseModels: [
      { brand: 'TCL', model: 'Google TV 4K HDR P755', specs: ['43 Inch', '50 Inch', '55 Inch'], perk: 'Bezel tipis logam & gambar 4K UHD jernih' },
      { brand: 'TCL', model: 'QLED 4K Gaming TV C655', specs: ['43 Inch QLED', '55 Inch QLED', '65 Inch QLED'], perk: 'Warna QLED hidup & speaker ONKYO subwoofer' },
      { brand: 'Xiaomi', model: 'TV A Pro 4K QLED 2025', specs: ['43 Inch', '55 Inch', '65 Inch'], perk: 'Bingkai metal premium dengan Google TV mulus' },
      { brand: 'Xiaomi', model: 'TV Box S 2nd Gen 4K', specs: ['Global Resmi', 'Bundle HDMI', 'Bundle Air Mouse'], perk: 'Sulap TV biasa jadi Smart Google TV 4K seketika' },
      { brand: 'Coocaa', model: 'Smart Google TV 43S3U', specs: ['32 Inch HD', '43 Inch FHD', '50 Inch 4K'], perk: 'Harga bersahabat dengan layar Eye-Care nyaman' },
      { brand: 'Samsung', model: 'Crystal UHD DU7000', specs: ['43 Inch 4K', '50 Inch 4K', '55 Inch 4K'], perk: 'Prosesor Crystal 4K & dukungan aplikasi lengkap' },
      { brand: 'LG', model: 'Smart TV WebOS UT8050', specs: ['43 Inch 4K', '55 Inch 4K', '65 Inch 4K'], perk: 'Remote Magic Pointer unik & warna IPS natural' },
      { brand: 'Polytron', model: 'Smart Cinemax Google TV', specs: ['32 Inch Soundbar', '43 Inch Soundbar', '50 Inch 4K'], perk: 'Sudah termasuk speaker soundbar & garansi 5 tahun' },
      { brand: 'JBL', model: 'Bar 2.1 Deep Bass MK2', specs: ['Soundbar 300W', 'Flip 6 Portable', 'Charge 5'], perk: 'Bass menggelegar seperti menonton di bioskop' },
      { brand: 'Sony', model: 'WH-1000XM5 Noise Cancelling', specs: ['Black', 'Silver', 'Midnight Blue'], perk: 'Headphone peredam bising terbaik dengan LDAC' },
      { brand: 'Sony', model: 'HT-S20R 5.1ch Home Theater', specs: ['400W Dolby', 'HT-S100F', 'SRS-XE200'], perk: 'Speaker surround 5.1 asli untuk ruang keluarga' },
      { brand: 'Edifier', model: 'R1280DBs Bookshelf Speaker', specs: ['Wood Classic', 'Black Matte', 'White'], perk: 'Speaker meja kayu estetik Bluetooth + Optical' },
      { brand: 'Wanbo', model: 'Proyektor Mini Mozart 1', specs: ['900 ANSI Android', 'X5 Pro', 'T2 Max New'], perk: 'Nonton layar lebar 120 inci langsung di dinding kamar' },
      { brand: 'Epson', model: 'Proyektor Home Cinema CO-FH02', specs: ['Full HD 3000lm', 'EB-E500', 'Smart Android'], perk: 'Terang di ruangan bercahaya untuk presentasi & film' },
      { brand: 'Bardi', model: 'Smart IR Remote TV/AC', specs: ['Universal IR', 'IR + Temp', 'Bundle Smart Plug'], perk: 'Kendalikan TV dan AC dari HP kapan saja' },
      { brand: 'Google', model: 'Chromecast TV 4K Original', specs: ['4K HDR', 'HD Version', 'Bundle Ethernet'], perk: 'Streaming YouTube, Netflix & Disney+ super lancar' },
      { brand: 'Marshall', model: 'Emberton II Speaker Portable', specs: ['Black & Brass', 'Cream', 'Willen Mini'], perk: 'Desain klasik ikonik tahan air IP67 suara 360 derajat' },
      { brand: 'Anker', model: 'Soundcore Motion Boom Plus', specs: ['80W Outdoor', 'Motion 300', 'Flare 2'], perk: 'Speaker pesta bass keras & tahan cipratan air' },
      { brand: 'SHARP', model: 'Aquos Google TV 4K', specs: ['42 Inch', '50 Inch 4K', '60 Inch 4K'], perk: 'Panel Jepang tajam dengan perlindungan petir' },
      { brand: 'Ugreen', model: 'Kabel HDMI 2.1 8K Braided', specs: ['2 Meter', '3 Meter', '5 Meter'], perk: 'Bandwidth 48Gbps mulus untuk PS5, PC & Smart TV' },
    ],
    wheelThemes: [
      { label: 'Promo Kado Roda · Smart TV 4K Keluarga', keywords: ['Smart Google TV 43 Inch 4K', 'QLED TV 55 Inch Official', 'TV Digital Android Hemat'], promo: 'Gratis Ongkir Kargo + Bracket', perk: 'Nonton kartun & main konsol makin puas di ruang tamu' },
      { label: 'Promo Kado Roda · Soundbar & Speaker Bass', keywords: ['Soundbar Bluetooth Subwoofer', 'Speaker Portable Waterproof', 'Home Theater Dolby Murah'], promo: 'Diskon Elektronik Audio', perk: 'Audio jernih menggelegar untuk film dan musik' },
      { label: 'Promo Kado Roda · Proyektor Bioskop Kamar', keywords: ['Proyektor Mini Android WiFi', 'Smart Projector 1080p Auto Focus', 'Layar Proyektor Lipat'], promo: 'Paket Layar Gratis', perk: 'Ubah tembok kamar jadi layar bioskop raksasa' },
      { label: 'Promo Kado Roda · TV Box & Streaming Stick', keywords: ['Android TV Box 4K Resmi', 'Google TV Streamer Original', 'Kabel HDMI 2.1 4K 120Hz'], promo: 'Flash Sale Aksesoris TV', perk: 'Upgrade TV lama langsung bisa YouTube lancar' },
    ],
  },
  {
    category: 'PC & Komputer',
    tierLevels: [10],
    officialStores: [
      { name: 'ASUS Official Store', storeUrl: 'https://shopee.co.id/search?keyword=ASUS%20Official%20Store%20Indonesia&officialMall=true' },
      { name: 'Lenovo Official Store', storeUrl: 'https://shopee.co.id/search?keyword=Lenovo%20Official%20Store%20Indonesia&officialMall=true' },
      { name: 'Acer Official Store', storeUrl: 'https://shopee.co.id/search?keyword=Acer%20Official%20Store%20Indonesia&officialMall=true' },
      { name: 'MSI Official Store', storeUrl: 'https://shopee.co.id/search?keyword=MSI%20Official%20Store%20Indonesia&officialMall=true' },
      { name: 'AMD / EnterKomputer Mall', storeUrl: 'https://shopee.co.id/search?keyword=Enterkomputer%20PC%20Gaming%20Official&officialMall=true' },
      { name: 'Samsung Storage Official', storeUrl: 'https://shopee.co.id/search?keyword=Samsung%20SSD%20Official%20Store&officialMall=true' },
    ],
    baseModels: [
      { brand: 'ASUS', model: 'TUF Gaming A15 Ryzen 7', specs: ['RTX 4050 16GB', 'RTX 4060 16GB', 'RTX 3050 16GB'], perk: 'Laptop gaming standar militer tangguh & layar 144Hz' },
      { brand: 'ASUS', model: 'TUF Monitor VG249Q3A', specs: ['24" IPS 180Hz', '27" IPS 180Hz', '32" Curved'], perk: 'Warna sRGB akurat & response time 1ms mulus' },
      { brand: 'Lenovo', model: 'LOQ 15 Gaming AI Laptop', specs: ['i5 RTX 4050 16GB', 'Ryzen 7 RTX 4060', 'i5 RTX 3050'], perk: 'Pendinginan dual fan senyap cocok untuk pelajar & gamer' },
      { brand: 'Lenovo', model: 'IdeaPad Slim 5 OLED', specs: ['16GB/512GB', '16GB/1TB', 'Ryzen 7 OLED'], perk: 'Layar OLED super tajam ringan dibawa sekolah/kuliah' },
      { brand: 'Acer', model: 'Nitro V15 RTX Gaming', specs: ['i5 RTX 4050 16GB', 'i7 RTX 4060', 'Ryzen 5 16GB'], perk: 'Performa kencang harga paling ramah di kelasnya' },
      { brand: 'Acer', model: 'Nitro Monitor KG241Y', specs: ['24" 180Hz', '27" IPS 165Hz', '24" 100Hz'], perk: 'Frame tipis zero-frame untuk setup dual monitor' },
      { brand: 'MSI', model: 'Thin 15 RTX Gaming', specs: ['16/512GB RTX 3050', '16/512GB RTX 4050', '8/512GB'], perk: 'Laptop gaming tipis 1.86kg mudah masuk tas' },
      { brand: 'MSI', model: 'Monitor PRO MP251 IPS', specs: ['25" 100Hz EyeCare', '27" 100Hz', '24" Curved 180Hz'], perk: 'Layar bebas kedip menjaga kesehatan mata anak' },
      { brand: 'Rakitan', model: 'PC Gaming Fullset Ryzen 5', specs: ['16GB + RX6600', '16GB + RTX 4060', '32GB + Monitor'], perk: 'Siap pakai lengkap monitor 165Hz & kipas ARGB' },
      { brand: 'Koorui', model: '24E3 Gaming Monitor IPS', specs: ['24" 165Hz', '27" QHD 170Hz', '34" Ultrawide'], perk: 'Monitor esports terlaris dengan warna cerah' },
      { brand: 'Samsung', model: 'SSD 990 PRO NVMe M.2', specs: ['1TB Heatsink', '2TB Gen4', '1TB Standard'], perk: 'Kecepatan baca 7450MB/s loading game sekejap mata' },
      { brand: 'WD', model: 'Black SN770 NVMe SSD', specs: ['500GB', '1TB', '2TB'], perk: 'Storage gaming stabil dengan garansi resmi 5 tahun' },
      { brand: 'Corsair', model: 'Vengeance RGB DDR5 RAM', specs: ['32GB 6000MHz', '16GB 5600MHz', '32GB White'], perk: 'Lampu RGB sinkron & performa multitasking ngebut' },
      { brand: 'TP-Link', model: 'Archer AX55 WiFi 6 Router', specs: ['AX3000 Dual Band', 'AX1800', 'Deco X20 Mesh'], perk: 'Ping game online stabil walau dipakai sekeluarga' },
      { brand: 'Apple', model: 'MacBook Air M2 / M3 Resmi', specs: ['13" 16/256GB', '13" 16/512GB', '15" 16/512GB'], perk: 'Baterai 18 jam tanpa kipas & super ringan' },
      { brand: 'Logitech', model: 'MX Master 3S Ergonomic', specs: ['Graphite', 'Pale Grey', 'Mac Edition'], perk: 'Scroll roda magnetik senyap nyaman bekerja seharian' },
      { brand: 'OXIMUS', model: 'Monitor Arm Gas Spring', specs: ['Single 17-32"', 'Dual Arm Heavy', 'Laptop Tray'], perk: 'Meja komputer rapi & tinggi layar bisa diatur bebas' },
      { brand: 'Elgato', model: 'Stream Deck MK.2 Studio', specs: ['15 Tombol LCD', 'Mini 6 Tombol', 'Neo White'], perk: 'Kontrol OBS, rekaman video & shortcut dalam satu sentuhan' },
      { brand: 'Ugreen', model: 'USB-C Hub 10-in-1 4K', specs: ['HDMI + LAN', '6-in-1 HDMI', 'NVMe Enclosure'], perk: 'Tambah port HDMI, SD Card & LAN untuk semua laptop' },
      { brand: 'DeepCool', model: 'AK400 Digital CPU Cooler', specs: ['Black Display', 'White Display', 'Watercooler 240'], perk: 'Tampilan suhu prosesor digital langsung di pendingin' },
    ],
    wheelThemes: [
      { label: 'Promo Kado Roda · PC Gaming Fullset RGB', keywords: ['PC Gaming Fullset Ryzen RTX', 'CPU Rakitan Siap Pakai', 'Komputer Gaming Monitor'], promo: 'Gratis Rakit + Windows', perk: 'Langsung colok dan mainkan semua game favorit' },
      { label: 'Promo Kado Roda · Laptop Belajar & Gaming', keywords: ['Laptop Gaming RTX 16GB', 'Laptop Tipis OLED Sekolah', 'Notebook SSD Cepat Resmi'], promo: 'Bonus Tas & Mouse Resmi', perk: 'Kencang untuk tugas sekolah, editing & gaming' },
      { label: 'Promo Kado Roda · Monitor Gaming 165Hz', keywords: ['Monitor IPS 165Hz 180Hz', 'Monitor Lengkung Gaming 27', 'Bracket Monitor Gas Spring'], promo: 'Garansi Zero Dead Pixel', perk: 'Visual super halus tanpa patah-patah' },
      { label: 'Promo Kado Roda · SSD NVMe & Router WiFi 6', keywords: ['SSD NVMe 1TB Resmi', 'Router WiFi 6 Gaming', 'RAM PC Laptop DDR4 DDR5'], promo: 'Diskon Upgrade Komponen', perk: 'Hilangkan loading lama & koneksi lemot' },
    ],
  },
  {
    category: 'Elektronik Rumah',
    tierLevels: [6, 7, 11],
    officialStores: [
      { name: 'Philips Official Store', storeUrl: 'https://shopee.co.id/search?keyword=Philips%20Home%20Living%20Official&officialMall=true' },
      { name: 'Sharp Official Store', storeUrl: 'https://shopee.co.id/search?keyword=Sharp%20Official%20Store%20Indonesia&officialMall=true' },
      { name: 'Midea Official Store', storeUrl: 'https://shopee.co.id/search?keyword=Midea%20Official%20Store%20Indonesia&officialMall=true' },
      { name: 'Cosmos Official Store', storeUrl: 'https://shopee.co.id/search?keyword=Cosmos%20Official%20Store&officialMall=true' },
      { name: 'Dreame / Roborock Mall', storeUrl: 'https://shopee.co.id/search?keyword=Dreame%20Official%20Store&officialMall=true' },
      { name: 'Miyako Official Store', storeUrl: 'https://shopee.co.id/search?keyword=Miyako%20Official%20Store&officialMall=true' },
    ],
    baseModels: [
      { brand: 'Philips', model: 'Air Fryer Digital NA221', specs: ['4.2 Liter', '6.2 Liter Window', '3.5L Essential'], perk: 'Goreng renyah tanpa banyak minyak, hemat listrik' },
      { brand: 'Philips', model: 'Blender Kaca HR2221', specs: ['2L Crush Ice', '1.5L Chopper', 'Mini Portable'], perk: 'Motor 350W kuat menghaluskan es batu & jus' },
      { brand: 'Sharp', model: 'Kulkas 2 Pintu Inverter', specs: ['205L Glass', '256L Plasmacluster', '350L Side'], perk: 'Anti-bau & hemat tagihan listrik bulanan' },
      { brand: 'Sharp', model: 'Air Purifier Plasmacluster', specs: ['FP-J30Y', 'FP-J40Y Auto', 'Car Ionizer'], perk: 'Saring debu halus, alergi & virus di kamar anak' },
      { brand: 'Midea', model: 'AC Inverter 1/2 PK Low Watt', specs: ['0.5 PK R32', '1 PK Inverter', 'Portable AC 1PK'], perk: 'Cepat dingin dengan konsumsi watt rendah' },
      { brand: 'Midea', model: 'Mesin Cuci Front Loading', specs: ['7Kg Inverter', '8Kg Steam Care', '10Kg Combo'], perk: 'Cuci bersih pakai uap panas anti-bakteri' },
      { brand: 'Yong Ma', model: 'Digital Rice Cooker Low Carbo', specs: ['SMC8073 2L', 'SMC7047 Rose', 'Mini 0.7L'], perk: 'Panci Eco Ceramic anti-gores & nasi tetap pulen' },
      { brand: 'Cosmos', model: 'Smart Rice Cooker Harmond', specs: ['1.8L Anti-Gores', '2L Digital', 'Stand Fan Wadesta'], perk: 'Panci tahan sikat & awet bertahun-tahun' },
      { brand: 'Samono', model: 'Juicer Blender Portable USB', specs: ['6 Mata Pisau', 'Mini Chopper', 'Thermos Digital'], perk: 'Praktis bikin jus buah segar di mana saja' },
      { brand: 'Dreame', model: 'Robot Vacuum Pel L10s', specs: ['Auto Mop Clean', 'H12 Pro WetDry', 'V11 Cordless'], perk: 'Sapu dan pel lantai otomatis bersih mengkilap' },
      { brand: 'Tineco', model: 'Floor One S5 Wet Dry', specs: ['S5 Smart', 'iFloor 3 Breeze', 'S7 Pro'], perk: 'Sekali dorong langsung sedot kotoran & ngepel' },
      { brand: 'LG', model: 'Kulkas Side by Side ThinQ', specs: ['509L Matte', '635L InstaView', '225L Inverter'], perk: 'Bisa kontrol suhu dari HP & kompresor 10 tahun' },
      { brand: 'Samsung', model: 'Microwave Grill Digital', specs: ['23L Ceramic', '20L Solo', '30L AirFry'], perk: 'Hangatkan makanan cepat & mudah dibersihkan' },
      { brand: 'Oxone', model: 'Stand Mixer & Oven Listrik', specs: ['Oven 32L', 'Mixer 4.5L', 'Air Fryer Oven 18L'], perk: 'Cocok untuk hobi bikin kue bersama keluarga' },
      { brand: 'Modena', model: 'Dispenser Galon Bawah', specs: ['DD 7106L', 'Kompor Induksi', 'Water Heater'], perk: 'Tanpa angkat galon berat, ada kunci pengaman anak' },
      { brand: 'Bardi', model: 'Smart WiFi Lamp & CCTV', specs: ['Bulb RGBWW', 'CCTV PTZ Indoor', 'Smart Plug'], perk: 'Pantau rumah & atur warna lampu lewat aplikasi' },
      { brand: 'Xiaomi', model: 'Smart Standing Fan 2 Pro', specs: ['Baterai Portable', 'Tower Fan', 'Air Purifier 4'], perk: 'Angin alami lembut tanpa bising & bisa dicas' },
      { brand: 'Sekai', model: 'Kipas Angin Sirkulasi Meja', specs: ['12 Inch High', '16 Inch Wall', 'Exhaust Plafon'], perk: 'Hembusan kencang hemat daya untuk kamar tidur' },
      { brand: 'Karcher', model: 'Jet Cleaner & Vacuum Wet', specs: ['WD 2 Plus', 'K2 High Pressure', 'Steam Cleaner'], perk: 'Cuci motor, mobil & teras rumah jadi cepat' },
      { brand: 'Sanken', model: 'Dispenser Stainless Galon Bawah', specs: ['HWD-C520IC', 'Rice Cooker SS', 'Water Boiler'], perk: 'Tangki stainless higienis & hemat energi 20%' },
    ],
    wheelThemes: [
      { label: 'Promo Kado Roda · Air Fryer & Blender Dapur', keywords: ['Air Fryer Digital Official', 'Blender Kaca Penghancur Es', 'Juicer Portable USB'], promo: 'Diskon Ibu Hebat 40%', perk: 'Masak sehat praktis tanpa cipratan minyak' },
      { label: 'Promo Kado Roda · Rice Cooker Digital Hemat', keywords: ['Rice Cooker Digital Low Carbo', 'Magic Com Keramik Resmi', 'Mini Rice Cooker Travel'], promo: 'Potongan Langsung + Voucher', perk: 'Nasi hangat pulen sepanjang hari bebas lengket' },
      { label: 'Promo Kado Roda · Kulkas & Mesin Cuci Resmi', keywords: ['Kulkas 2 Pintu Inverter Resmi', 'Mesin Cuci Front Loading Hemat', 'AC Low Watt Inverter'], promo: 'Gratis Pengiriman Kargo', perk: 'Elektronik rumah besar bergaransi resmi pabrik' },
      { label: 'Promo Kado Roda · Vacuum & Smart Home Pintar', keywords: ['Robot Vacuum Pel Otomatis', 'CCTV WiFi Indoor Putar', 'Lampu Pintar RGB Rumah'], promo: 'Flash Sale Smart Home', perk: 'Rumah bersih & aman terkontrol dari smartphone' },
    ],
  },
];

function buildAll600Items(): {
  directCatalog300: CatalogItemDraft[];
  categoryWheel300: CatalogItemDraft[];
} {
  const directCatalog300: CatalogItemDraft[] = [];
  const categoryWheel300: CatalogItemDraft[] = [];

  const promoDirectLabels = [
    'Produk Unggulan · Harga Resmi',
    'Stok Resmi · Pengiriman Cepat',
    'Diskon Hari Ini · Shopee Mall',
    'Favorit Pembeli · Rating 4.9★',
    'Voucher Toko Aktif Sekarang',
  ];

  // 1. Generate exactly 300 Direct-Product-Model items (5 categories * 20 models * 3 variants = 300)
  for (const bp of CATALOG_BLUEPRINTS) {
    let modelIdx = 0;
    for (const model of bp.baseModels) {
      for (let specIdx = 0; specIdx < model.specs.length; specIdx++) {
        const spec = model.specs[specIdx];
        const tierLevel = bp.tierLevels[(modelIdx + specIdx) % bp.tierLevels.length];
        const fullTitle = `${model.brand} ${model.model} (${spec})`;
        const idNum = directCatalog300.length + 1;
        directCatalog300.push({
          id: `kat_${String(idNum).padStart(3, '0')}`,
          tierLevel,
          itemCategory: bp.category,
          title: fullTitle,
          category: `${bp.category} · Katalog Produk #${idNum}`,
          highlight: model.perk,
          commissionLabel: 'Kado Produk Spesifik',
          promoLabel: promoDirectLabels[(modelIdx + specIdx) % promoDirectLabels.length],
          customUrl: `https://shopee.co.id/search?keyword=${encodeURIComponent(
            `${model.brand} ${model.model} ${spec} Official`
          )}&officialMall=true&sortBy=sales`,
          sourceMode: 'direct_catalog',
        });
      }
      modelIdx++;
    }
  }

  // 2. Generate exactly 300 Category & Wheel Mystery items (5 categories * 60 variants = 300)
  const wheelBadges = [
    'Edisi Pagi',
    'Pilihan Terbaik',
    'Ekstra Koin',
    'Bundle Hemat',
    'Laris Manis',
  ];

  for (const bp of CATALOG_BLUEPRINTS) {
    for (let i = 0; i < 60; i++) {
      const idNum = categoryWheel300.length + 1;
      const tierLevel = bp.tierLevels[i % bp.tierLevels.length];

      // Mix Official Store landing pages (every 5th item) + randomized wheel/category themes
      if (i % 5 === 0) {
        const store = bp.officialStores[(i / 5) % bp.officialStores.length];
        const edition = wheelBadges[(Math.floor(i / 5) + i) % wheelBadges.length];
        categoryWheel300.push({
          id: `roda_${String(idNum).padStart(3, '0')}`,
          tierLevel,
          itemCategory: bp.category,
          title: `${store.name} · Etalase ${edition} #${Math.floor(i / 5) + 1}`,
          category: `${bp.category} · Toko Resmi`,
          highlight: `Masuk langsung ke toko resmi ${store.name} dengan garansi pabrik`,
          commissionLabel: 'Kado Toko & Roda',
          promoLabel: 'Official Store · Pasti Ori 100%',
          customUrl: store.storeUrl,
          sourceMode: 'category_wheel',
        });
      } else {
        const theme = bp.wheelThemes[i % bp.wheelThemes.length];
        const kw = theme.keywords[(i + Math.floor(i / 4)) % theme.keywords.length];
        const badge = wheelBadges[i % wheelBadges.length];
        categoryWheel300.push({
          id: `roda_${String(idNum).padStart(3, '0')}`,
          tierLevel,
          itemCategory: bp.category,
          title: `${kw} · ${badge} #${i + 1}`,
          category: `${bp.category} · Kado Roda Acak`,
          highlight: theme.perk,
          commissionLabel: 'Kado Kategori & Roda',
          promoLabel: theme.promo,
          customUrl: `https://shopee.co.id/search?keyword=${encodeURIComponent(
            `${kw} Official`
          )}&officialMall=true&sortBy=sales`,
          sourceMode: 'category_wheel',
        });
      }
    }
  }

  return { directCatalog300, categoryWheel300 };
}

const BUILT_600 = buildAll600Items();

export const DIRECT_CATALOG_300: CatalogItemDraft[] = BUILT_600.directCatalog300;
export const CATEGORY_WHEEL_300: CatalogItemDraft[] = BUILT_600.categoryWheel300;
export const MIXED_CATALOG_600: CatalogItemDraft[] = (() => {
  // Interleave 1-to-1 so direct catalog items and category/wheel gifts alternate naturally
  const interleaved: CatalogItemDraft[] = [];
  const maxLen = Math.max(DIRECT_CATALOG_300.length, CATEGORY_WHEEL_300.length);
  for (let i = 0; i < maxLen; i++) {
    if (DIRECT_CATALOG_300[i]) interleaved.push(DIRECT_CATALOG_300[i]);
    if (CATEGORY_WHEEL_300[i]) interleaved.push(CATEGORY_WHEEL_300[i]);
  }
  return interleaved;
})();
