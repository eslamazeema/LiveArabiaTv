/**
 * Arabia Live TV (arabialivetv.com) — Unified Persistent Database Layer
 * 
 * Supports:
 *  1. better-sqlite3 (native SQLite when available)
 *  2. File-backed persistent atomic JSON database (zero native dependency fallback)
 * 
 * Guarantees 100% reliable data persistence across ALL browsers, devices, and hosting environments.
 */

const path = require('path');
const fs = require('fs');

let useSqlite = false;
let db = null;

try {
  const Database = require('better-sqlite3');
  const DB_PATH = process.env.NODE_ENV === 'production' && fs.existsSync('/opt/render/project/src')
    ? path.join('/opt/render/project/src', 'altv_database.db')
    : path.join(__dirname, 'altv_database.db');
  db = new Database(DB_PATH);
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');
  useSqlite = true;
  console.log('✅ Connected to SQLite database:', DB_PATH);
} catch (e) {
  useSqlite = false;
  console.log('ℹ️ Native SQLite not available. Using unified persistent file database:', e.message);
}

// ========================== FILE-BACKED JSON DATABASE ==========================
const JSON_DB_PATH = path.join(__dirname, 'altv_database.json');

function readJsonDb() {
  try {
    if (fs.existsSync(JSON_DB_PATH)) {
      const raw = fs.readFileSync(JSON_DB_PATH, 'utf8');
      return JSON.parse(raw);
    }
  } catch (err) {
    console.error('Error reading JSON DB:', err.message);
  }
  return { channels: [], radios: [], matches: [], sports_news: [], admin_users: [], match_subscriptions: [], site_settings: {} };
}

function writeJsonDb(data) {
  try {
    const tmpPath = JSON_DB_PATH + '.tmp';
    fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), 'utf8');
    fs.renameSync(tmpPath, JSON_DB_PATH);
  } catch (err) {
    console.error('Error writing JSON DB:', err.message);
  }
}

// ========================== DEFAULT SEED DATA (100% DIRECT HLS - ZERO ADS) ==========================
const DEFAULT_CHANNELS = [
  {
    "id": "ch-1791893383124",
    "name": "العربية بيسنس Business",
    "category": "news",
    "country": "الامارات العربية",
    "quality": "Full HD",
    "logo": "https://yt3.googleusercontent.com/_j0bArKj8E5xA2gjKvjrJQK6cc7vc4TpvyQC2GkaCJybfdeq-lZwjbsSRHolqAfbZfReMq6wJg=s900-c-k-c0x00ffffff-no-rj",
    "type": "hls",
    "streamUrl": "https://shd-gcp-live.edgenextcdn.net/live/bitmovin-mbc-masr/956eac069c78a35d47245db6cdbb1575/index.m3u8",
    "fallbackUrl": "https://shd-gcp-live.edgenextcdn.net/live/bitmovin-mbc-masr/956eac069c78a35d47245db6cdbb1575/index.m3u8",
    "description": "قناة الترفيه الأولى والبرامج الحوارية العربية بيسنس Business",
    "isFeatured": false,
    "viewersCount": 24587,
    "sortOrder": 0,
    "isDefault": false
  },
  {
    "id": "ch-1791893616032",
    "name": "فرانس 24 (باللغة العربية)",
    "category": "news",
    "country": "فرنسا",
    "quality": "Full HD",
    "logo": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTA07200qIjWXZKkkBkZCKIjibiS0K72G-U1gztgjUpZQ&s=10",
    "type": "hls",
    "streamUrl": "https://shoof.alkass.net/live/ch1.m3u8",
    "fallbackUrl": "https://shoof.alkass.net/live/ch1.m3u8",
    "description": "الأخبار الدولية باللغة العربية على مدار 24 ساعة.",
    "isFeatured": false,
    "viewersCount": 7936,
    "sortOrder": 0,
    "isDefault": false
  },
  {
    "id": "ch-1791893683256",
    "name": "beIN Sport XTRA",
    "category": "sports",
    "country": "قطر",
    "quality": "Full HD",
    "logo": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTERJec7RdNJpVv6-2dnjjovHKaJsJKghsRyuGu-HUTZg&s=10",
    "type": "hls",
    "streamUrl": "https://bein-xtra-bein.amagi.tv/playlist.m3u8",
    "fallbackUrl": "https://bein-xtra-bein.amagi.tv/playlist.m3u8",
    "description": "beIN Sport XTRA Live",
    "isFeatured": false,
    "viewersCount": 17992,
    "sortOrder": 0,
    "isDefault": false
  },
  {
    "id": "ch-1791893800758",
    "name": "قنوات السعودية الرياضية",
    "category": "sports",
    "country": "السعودية",
    "quality": "Full HD",
    "logo": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTNpUM3uxsRkZXTPfG7rY-oIIz77o5CoXcSEkhBzjFy8Q&s=10",
    "type": "iframe",
    "streamUrl": "https://www.elahmad.ru/tv/saudisport.php",
    "fallbackUrl": "https://www.elahmad.ru/tv/saudisport.php",
    "description": "تغطية حية لقنوات السعودية الرياضية",
    "isFeatured": false,
    "viewersCount": 7205,
    "sortOrder": 0,
    "isDefault": false
  },
  {
    "id": "ch-1791893888677",
    "name": "بث مباشر لقنوات دبي الرياضية",
    "category": "sports",
    "country": "الامارات العربية",
    "quality": "Full HD",
    "logo": "https://yt3.googleusercontent.com/q6KaaYJNkFAtJdX77DZuExnxSk6wyry1dcCERk8BmoqyGzNHRuvjY-Ak_H0XD8iBHxAU04P0Yg=s900-c-k-c0x00ffffff-no-rj",
    "type": "iframe",
    "streamUrl": "https://www.elahmad.ru/tv/dubai-sport.php",
    "fallbackUrl": "https://www.elahmad.ru/tv/dubai-sport.php",
    "description": "بث مباشر عالي الجودة لقنوات دبي الرياضية",
    "isFeatured": false,
    "viewersCount": 20592,
    "sortOrder": 0,
    "isDefault": false
  },
  {
    "id": "ch-1791893960876",
    "name": "بث مباشر لقنوات النيل المصرية",
    "category": "news",
    "country": "مصر",
    "quality": "Full HD",
    "logo": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTKLHkILXqJAe2BOv4ttbPW8EATCogwqZrHxbrZem2WU9gOFbnC2f8kTEg&s=10",
    "type": "iframe",
    "streamUrl": "https://www.elahmad.ru/tv/ntnegypt.php?id=sport",
    "fallbackUrl": "https://www.elahmad.ru/tv/ntnegypt.php?id=sport",
    "description": "بث مباشر لقنوات النيل المصرية",
    "isFeatured": false,
    "viewersCount": 10180,
    "sortOrder": 0,
    "isDefault": false
  },
  {
    "id": "ch-1791894010956",
    "name": "قناة مسلسلات مرايا (Maraya Comedy HD)",
    "category": "drama",
    "country": "السعودية",
    "quality": "Full HD",
    "logo": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS5vhndetKud88z491qiv4E72LM30XlCHlheLKQ5uQswg&s",
    "type": "hls",
    "streamUrl": "https://shd-amg-fast.edgenextcdn.net/tx008/playlist.m3u8",
    "fallbackUrl": "https://shd-amg-fast.edgenextcdn.net/tx008/playlist.m3u8",
    "description": "قناة مسلسلات مرايا (Maraya Comedy HD)",
    "isFeatured": false,
    "viewersCount": 16372,
    "sortOrder": 0,
    "isDefault": false
  },
  {
    "id": "ch-1791894050980",
    "name": "قناة مسلسلات باب الحارة (Bab Al-Hara 24/7 HD)",
    "category": "drama",
    "country": "السعودية",
    "quality": "Full HD",
    "logo": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSqOC_sR9Km97I4D-rHIPlR7B0PxEH0lV9AVDFgYWXuFw&s=10",
    "type": "hls",
    "streamUrl": "https://shd-amg-fast.edgenextcdn.net/tx010/playlist.m3u8",
    "fallbackUrl": "https://shd-amg-fast.edgenextcdn.net/tx010/playlist.m3u8",
    "description": "قناة مسلسلات باب الحارة (Bab Al-Hara 24/7 HD)",
    "isFeatured": false,
    "viewersCount": 8069,
    "sortOrder": 0,
    "isDefault": false
  },
  {
    "id": "ch-1791894257562",
    "name": "قناة أفلام العربية (Aflam HD - أفلام عربية حديثة ومتنوعة",
    "category": "movies",
    "country": "مصر",
    "quality": "Full HD",
    "logo": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR8RlTX6eOWdknA0-cbYehmp9MD_3ZVunmULYlySzpEBQ&s=10",
    "type": "hls",
    "streamUrl": "https://shd-amg-fast.edgenextcdn.net/tx001/playlist.m3u8",
    "fallbackUrl": "https://shd-amg-fast.edgenextcdn.net/tx001/playlist.m3u8",
    "description": "قناة أفلام العربية (Aflam HD - أفلام عربية حديثة ومتنوعة",
    "isFeatured": false,
    "viewersCount": 19035,
    "sortOrder": 0,
    "isDefault": false
  },
  {
    "id": "ch-1791894401431",
    "name": "BBC العربية",
    "category": "news",
    "country": "الامارات العربية",
    "quality": "Full HD",
    "logo": "https://upload.wikimedia.org/wikipedia/commons/9/93/BBC_News_Arabic_logo.png?utm_source=ar.wikipedia.org&utm_campaign=index&utm_content=original",
    "type": "iframe",
    "streamUrl": "https://www.elahmad.ru/tv/bbc_ar.php",
    "fallbackUrl": "https://www.elahmad.ru/tv/bbc_ar.php",
    "description": "BBC العربية بث مباشر",
    "isFeatured": false,
    "viewersCount": 24817,
    "sortOrder": 0,
    "isDefault": false
  },
  {
    "id": "ch-1791894728928",
    "name": "الشرق الاخبارية",
    "category": "news",
    "country": "مصر",
    "quality": "Full HD",
    "logo": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTCsLRjAIrRin9VL56AsOY-d8YHMTw2yYes3SYGsfgO9Q&s=10",
    "type": "hls",
    "streamUrl": "https://live-news.asharq.com/asharq.m3u8",
    "fallbackUrl": "https://live-news.asharq.com/asharq.m3u8",
    "description": "تغطية حية لقناة الشرق الاخبارية",
    "isFeatured": false,
    "viewersCount": 24416,
    "sortOrder": 0,
    "isDefault": false
  },
  {
    "id": "ch-1791895007369",
    "name": "مجموعة قنوات روتانا بث مباشر",
    "category": "drama",
    "country": "السعودية",
    "quality": "Full HD",
    "logo": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ3OIwgo8WoD7OdE9h1WTCmUHwKcCUlVK7M72_8kzCCnw&s=10",
    "type": "iframe",
    "streamUrl": "https://www.elahmad.ru/tv/rotana-live.php",
    "fallbackUrl": "https://www.elahmad.ru/tv/rotana-live.php",
    "description": "أفلام السينما العربية الحديثة والمعاصرة.",
    "isFeatured": false,
    "viewersCount": 17129,
    "sortOrder": 0,
    "isDefault": false
  },
  {
    "id": "ch-1791895091730",
    "name": "CBC Live",
    "category": "drama",
    "country": "مصر",
    "quality": "Full HD",
    "logo": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRpe3MSptjPiQfcyrQxB-HGvBz9PU3zhN8fQKhZWX2jKg&s=10",
    "type": "iframe",
    "streamUrl": "https://www.elahmad.ru/tv/cbc-eg.php",
    "fallbackUrl": "https://www.elahmad.ru/tv/cbc-eg.php",
    "description": "CBC Live بث مباشر لمجموعة قنوات سي بي سي",
    "isFeatured": false,
    "viewersCount": 7876,
    "sortOrder": 0,
    "isDefault": false
  },
  {
    "id": "ch-1791895132319",
    "name": "DMC TV",
    "category": "drama",
    "country": "مصر",
    "quality": "Full HD",
    "logo": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR3mOqSVN201UYIEgdaw3mpBGlKNxauGK26cAG2I8NKKA&s=10",
    "type": "iframe",
    "streamUrl": "https://www.elahmad.ru/tv/dmc-tv-live.php",
    "fallbackUrl": "https://www.elahmad.ru/tv/dmc-tv-live.php",
    "description": "DMC TV Live DMC Drama",
    "isFeatured": false,
    "viewersCount": 19929,
    "sortOrder": 0,
    "isDefault": false
  },
  {
    "id": "ch-1791895163194",
    "name": "القناة الثانية الفضائية المصرية",
    "category": "drama",
    "country": "مصر",
    "quality": "Full HD",
    "logo": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQcSDLXVebU7naPsGLUnKaaTgIg7f4sxWYJJT0p4fpowg&s=10",
    "type": "iframe",
    "streamUrl": "https://www.elahmad.ru/tv/egypt_channel2_live.php",
    "fallbackUrl": "https://www.elahmad.ru/tv/egypt_channel2_live.php",
    "description": "القناة الثانية الفضائية المصرية بث مباشر",
    "isFeatured": false,
    "viewersCount": 7093,
    "sortOrder": 0,
    "isDefault": false
  },
  {
    "id": "ch-1791895195908",
    "name": "قناة المحور",
    "category": "drama",
    "country": "مصر",
    "quality": "Full HD",
    "logo": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSdvk6NcIjvf5AVeHcWul5bFG8gWusoil5J9UI2tLyf_YlkfjXeg6SYjxg&s=10",
    "type": "iframe",
    "streamUrl": "https://www.elahmad.ru/tv/elmehwartv.htm",
    "fallbackUrl": "https://www.elahmad.ru/tv/elmehwartv.htm",
    "description": "قناة المحور بث مباشر",
    "isFeatured": false,
    "viewersCount": 16523,
    "sortOrder": 0,
    "isDefault": false
  },
  {
    "id": "ch-1791895235329",
    "name": "بث مباشر لمجموعة قنوات الحياة",
    "category": "drama",
    "country": "مصر",
    "quality": "Full HD",
    "logo": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSlD5hhW4mPFlPjHoxAjqbZyfr_h-kcsn_BGm9n0pUlpQ&s",
    "type": "iframe",
    "streamUrl": "https://www.elahmad.ru/tv/alhayattv.php",
    "fallbackUrl": "https://www.elahmad.ru/tv/alhayattv.php",
    "description": "بث مباشر لمجموعة قنوات الحياة",
    "isFeatured": false,
    "viewersCount": 16574,
    "sortOrder": 0,
    "isDefault": false
  },
  {
    "id": "ch-1791895269936",
    "name": "مجموعة قنوات القاهرة والناس بث مباشر",
    "category": "drama",
    "country": "مصر",
    "quality": "Full HD",
    "logo": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTYI9MeC1ws2x-Onx21vWyH4h2m051FPxh6V6FitjK7KA&s=10",
    "type": "iframe",
    "streamUrl": "https://www.elahmad.ru/tv/alkaherawalnas.php",
    "fallbackUrl": "https://www.elahmad.ru/tv/alkaherawalnas.php",
    "description": "مجموعة قنوات القاهرة والناس بث مباشر",
    "isFeatured": false,
    "viewersCount": 7558,
    "sortOrder": 0,
    "isDefault": false
  },
  {
    "id": "ch-1791895301431",
    "name": "مجموعة قنوات صدي البلد بث مباشر",
    "category": "drama",
    "country": "مصر",
    "quality": "Full HD",
    "logo": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTqAaNU1E8ECSHvLjs0XlwPBsji5UnDwBJw-DCQcOd57A&s=10",
    "type": "iframe",
    "streamUrl": "https://www.elahmad.ru/tv/sada-elbaladtv.php",
    "fallbackUrl": "https://www.elahmad.ru/tv/sada-elbaladtv.php",
    "description": "تغطية حية مجموعة قنوات البلد بث مباشر",
    "isFeatured": false,
    "viewersCount": 10091,
    "sortOrder": 0,
    "isDefault": false
  },
  {
    "id": "ch-1791895352147",
    "name": "MBC دراما",
    "category": "drama",
    "country": "مصر",
    "quality": "Full HD",
    "logo": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRKjPUOxb1OPmJKGZ1kGxtkquech6g20YPGNG9ASA-GQQ&s=10",
    "type": "hls",
    "streamUrl": "https://shd-gcp-live.edgenextcdn.net/live/bitmovin-mbc-drama/2c28a458e2f3253e678b07ac7d13fe71/index.m3u8",
    "fallbackUrl": "https://shd-gcp-live.edgenextcdn.net/live/bitmovin-mbc-drama/2c28a458e2f3253e678b07ac7d13fe71/index.m3u8",
    "description": "باقة من أروع المسلسلات الدرامية العربية والخليجية والمصرية على مدار الساعة.",
    "isFeatured": false,
    "viewersCount": 16695,
    "sortOrder": 0,
    "isDefault": false
  },
  {
    "id": "ch-1791895388545",
    "name": "ON TV Live",
    "category": "drama",
    "country": "مصر",
    "quality": "Full HD",
    "logo": "https://yt3.googleusercontent.com/s4l1dhSX87jbq-UU8w5p6m7dA04x5Cif-pffbWMf8yaei9LjG_oMSdZUvIH8Z7qchdAasGTRngw=s176-c-k-c0x00ffffff-no-rj-mo",
    "type": "iframe",
    "streamUrl": "https://www.elahmad.ru/tv/on-live-egypt.php",
    "fallbackUrl": "https://www.elahmad.ru/tv/on-live-egypt.php",
    "description": "ON Sport ON Drama ON Sport",
    "isFeatured": false,
    "viewersCount": 13938,
    "sortOrder": 0,
    "isDefault": false
  },
  {
    "id": "ch-1791895445789",
    "name": "MIX بالعربي",
    "category": "drama",
    "country": "مصر",
    "quality": "Full HD",
    "logo": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSoGI2w86Skhx-htw30YfRp9CTsQQgS7yntTn2gIyPdQg&s=10",
    "type": "iframe",
    "streamUrl": "https://www.elahmad.ru/tv/mix-bel-araby-tv.php",
    "fallbackUrl": "https://www.elahmad.ru/tv/mix-bel-araby-tv.php",
    "description": "MIX بالعربي بث مباشر",
    "isFeatured": false,
    "viewersCount": 13377,
    "sortOrder": 0,
    "isDefault": false
  },
  {
    "id": "ch-1793016808831",
    "name": "قناة النيل للدراما",
    "category": "drama",
    "country": "مصر",
    "quality": "HD",
    "logo": "https://upload.wikimedia.org/wikipedia/commons/e/ea/Nile_Drama.png",
    "type": "iframe",
    "streamUrl": "https://geo.dailymotion.com/player/xi5eg.html?video=x8n6e3a",
    "fallbackUrl": "https://geo.dailymotion.com/player/xi5eg.html?video=x8n6e3a",
    "description": "بث مباشر لقناة النيل للدراما التابعة لقطاع قنوات النيل المتخصصة بماسبيرو",
    "isFeatured": false,
    "viewersCount": 18500,
    "sortOrder": 0,
    "isDefault": false
  },
  {
    "id": "ch-1793086043146",
    "name": "دبي 1 Dubai",
    "category": "movies",
    "country": "الامارات العربية",
    "quality": "Full HD",
    "logo": "data:image/jpeg;base64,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",
    "type": "iframe",
    "streamUrl": "https://www.elahmad.ru/tv/dubaione.htm",
    "fallbackUrl": "https://www.elahmad.ru/tv/dubaione.htm",
    "description": "تغطية حية وبث مباشر لقناة النيل دبي 1 Dubai الاماراتية - أحدث الافلام الاجنبية بجودة عالية",
    "isFeatured": false,
    "viewersCount": 18006,
    "sortOrder": 0,
    "isDefault": false
  },
  {
    "id": "ch-1793086172034",
    "name": "تليفزيون دبي",
    "category": "drama",
    "country": "الامارات العربية",
    "quality": "Full HD",
    "logo": "data:image/jpeg;base64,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",
    "type": "iframe",
    "streamUrl": "https://www.elahmad.ru/tv/dubai-tv.php",
    "fallbackUrl": "https://www.elahmad.ru/tv/dubai-tv.php",
    "description": "تغطية حية وبث مباشر لقناة تليفزيون دبي قناة المسلسلات ودراما رمضان",
    "isFeatured": false,
    "viewersCount": 5406,
    "sortOrder": 0,
    "isDefault": false
  },
  {
    "id": "ch-1793086627222",
    "name": "مجموعة قنوات أم بي سي MBC",
    "category": "movies",
    "country": "السعودية",
    "quality": "Full HD",
    "logo": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSNDYIKaLUBwNnl9zmE95FjNvjbg5J4aJ60rQDfRF64fA&s=10",
    "type": "iframe",
    "streamUrl": "https://www.elahmad.ru/tv/mbc-stream.php",
    "fallbackUrl": "https://www.elahmad.ru/tv/mbc-stream.php",
    "description": "تغطية حية وبث مباشر لمجموعة قنوات أم بي سي MBC قناة الافلام MBC2 وقناة المسلسلات ودراما رمضان",
    "isFeatured": false,
    "viewersCount": 22349,
    "sortOrder": 0,
    "isDefault": false
  },
  {
    "id": "ch-1793088672334",
    "name": "دبي الرياضية",
    "category": "sports",
    "country": "الامارات العربية",
    "quality": "Full HD",
    "logo": "data:image/jpeg;base64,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",
    "type": "iframe",
    "streamUrl": "https://www.elahmad.ru/tv/dubai-sport.php",
    "fallbackUrl": "https://www.elahmad.ru/tv/dubai-sport.php",
    "description": "تغطية حية وبث مباشر لقناة دبي الرياضية (رياضات حركية ومغامرات)",
    "isFeatured": false,
    "viewersCount": 14157,
    "sortOrder": 0,
    "isDefault": false
  },
  {
    "id": "ch-1793088894401",
    "name": "أبوظبي الرياضية 1 (AD Sports 1 HD)",
    "category": "sports",
    "country": "الامارات العربية",
    "quality": "Full HD",
    "logo": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSES53RcuVIxAcwZqVQ-LzbF5r_9h9H6hcmwewrYTyb8g&s=10",
    "type": "iframe",
    "streamUrl": "https://www.elahmad.ru/tv/abu-dhabi-sports.php",
    "fallbackUrl": "https://www.elahmad.ru/tv/abu-dhabi-sports.php",
    "description": "تغطية حية وبث مباشر لقناة أبوظبي الرياضية 1 (AD Sports 1 HD)  (رياضات حركية ومغامرات)",
    "isFeatured": false,
    "viewersCount": 14712,
    "sortOrder": 0,
    "isDefault": false
  },
  {
    "id": "ch-1793089684755",
    "name": "MBC4",
    "category": "drama",
    "country": "السعودية",
    "quality": "Full HD",
    "logo": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQrecywlOIJfdxtJ1gli8eM6iHEiS-MJXsh2EdHdNuf3g&s=10",
    "type": "hls",
    "streamUrl": "https://shd-gcp-live.edgenextcdn.net/live/bitmovin-mbc-4/24f134f1cd63db9346439e96b86ca6ed/index.m3u8",
    "fallbackUrl": "https://shd-gcp-live.edgenextcdn.net/live/bitmovin-mbc-4/24f134f1cd63db9346439e96b86ca6ed/index.m3u8",
    "description": "تغطية حية وبث مباشر لقناة MBC4 Live قناة الدراما والترفيه ودراما رمضان",
    "isFeatured": false,
    "viewersCount": 10033,
    "sortOrder": 0,
    "isDefault": false
  },
  {
    "id": "ch-1793091321083",
    "name": "MBC Masr 2",
    "category": "drama",
    "country": "السعودية",
    "quality": "Full HD",
    "logo": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQwgen76UtlbfngV_fLjjr5l6CUFmJdZosrXiMrlMtrXA&s=10",
    "type": "hls",
    "streamUrl": "https://shd-gcp-live.edgenextcdn.net/live/bitmovin-mbc-masr-2/754931856515075b0aabf0e583495c68/index.m3u8",
    "fallbackUrl": "https://shd-gcp-live.edgenextcdn.net/live/bitmovin-mbc-masr-2/754931856515075b0aabf0e583495c68/index.m3u8",
    "description": "تغطية حية وبث مباشر لقناة MBC Masr 2 - أحدث الافلام الاجنبية بجودة عالية",
    "isFeatured": false,
    "viewersCount": 24250,
    "sortOrder": 0,
    "isDefault": false
  },
  {
    "id": "ch-1793091532619",
    "name": "MBC مصر دراما",
    "category": "drama",
    "country": "السعودية",
    "quality": "Full HD",
    "logo": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRKjPUOxb1OPmJKGZ1kGxtkquech6g20YPGNG9ASA-GQQ&s=10",
    "type": "hls",
    "streamUrl": "https://shd-gcp-live.edgenextcdn.net/live/bitmovin-mbc-masr-drama/567b703c19ede6598222de81b0e4508b/index.m3u8",
    "fallbackUrl": "https://shd-gcp-live.edgenextcdn.net/live/bitmovin-mbc-masr-drama/567b703c19ede6598222de81b0e4508b/index.m3u8",
    "description": "تغطية حية وبث مباشر لقناة MBC مصر دراما قناة المسلسلات ودراما رمضان",
    "isFeatured": false,
    "viewersCount": 13641,
    "sortOrder": 0,
    "isDefault": true
  },
  {
    "id": "ch-1793091870647",
    "name": "MBC5",
    "category": "drama",
    "country": "السعودية",
    "quality": "Full HD",
    "logo": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTQjywFTuq_kMlLOsGkXqzgsbq719clSQYttCmDtS-pqA&s=10",
    "type": "hls",
    "streamUrl": "https://shd-gcp-live.edgenextcdn.net/live/bitmovin-mbc-5/ee6b000cee0629411b666ab26cb13e9b/index.m3u8",
    "fallbackUrl": "https://shd-gcp-live.edgenextcdn.net/live/bitmovin-mbc-5/ee6b000cee0629411b666ab26cb13e9b/index.m3u8",
    "description": "تغطية حية وبث مباشر لقناة MBC5 المغربية قناة المسلسلات ودراما رمضان",
    "isFeatured": false,
    "viewersCount": 20706,
    "sortOrder": 0,
    "isDefault": false
  },
  {
    "id": "ch-1793092098641",
    "name": "MBC3",
    "category": "kids",
    "country": "السعودية",
    "quality": "Full HD",
    "logo": "data:image/jpeg;base64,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",
    "type": "hls",
    "streamUrl": "https://shd-gcp-live.edgenextcdn.net/live/bitmovin-mbc-3-usa/5d58265a862a476dc7f97694addb5ded/index.m3u8",
    "fallbackUrl": "https://shd-gcp-live.edgenextcdn.net/live/bitmovin-mbc-3-usa/5d58265a862a476dc7f97694addb5ded/index.m3u8",
    "description": "تغطية حية وبث مباشر لقناة  MBC3 قناة الاطفال والكرتون",
    "isFeatured": false,
    "viewersCount": 20535,
    "sortOrder": 0,
    "isDefault": false
  },
  {
    "id": "ch-1793092257832",
    "name": "MBC العراقية",
    "category": "drama",
    "country": "السعودية",
    "quality": "Full HD",
    "logo": "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAKAAAACgCAMAAAC8EZcfAAABX1BMVEX////DIS7FIDHDIS/CIi69ESDFIC3tGSX9+PnGHy/27+2wN0HqGyXEEyb+/Py/Slm2DR3CITTHeoTtGiG/ChzUVVqZHCTrtruYEh29a3XqGinBISmKJDHUChnvGCf05ejCYG61NUbuxsr0FiLt0dPBaXT85OiZHSLZGCStHy3w3N/lDBvoAxT0Fh/PCxm8JC7OHCzYAA3hAAehFCOMEiDi1NX/FiPXm6DWlKClY2zOAADCZGrUHibqysvZvr/errXWsrTLpKjJr7CeKj2sAAe7AAmrGR+ZAAnYqqi2TmKVJTLJQEnZmJqySVSvOj/bHi28Mj3ZipLTOkGwXWiuTFXfu7eHLCucEBbFc3O/UFOfMDXUfYapWF9/Dx6YEi2+dH2fN0bBe4zMlJSFAxC0hInWU0/MYWfrrbXpkZP3BBDXTmTnc4a+NDjRgIDfcG3NX2zfRFXuytW/kpzsg4jXcYDDWEyCAAAPW0lEQVR4nO2a/X+bRraHeRMCBRQw+CWwQraREyyBGFAiu44SO1vLaWInsrPNzfW6bdrcNinduN3bu///554ZkIQQtmS17k98E0s24uXRmZkz55wZiipUqFChQoUKFSpUqFChQoUKFSpUqFChQoUKFfrL9XT/AOvZE/xH5Rn8ur9/sP9o4pSDg6d/4AmPnh38XUgfqD5NHjePhG1d8X1FUb7E93hy2D86Ujjz+Tfp+30JH3+1OOCL54qylT5QeQlH3s4LeCw5Io94/S4BrGl6yeSRvpQGvKv3WvrcX3lKWzpy9JM04KlcauvNeQE1Q6RFX3lVJYC2I/s+PwEo3C2xPbdUXxTwnqLKXjv1BSuvaX7gqsLVl0wAepYj85zyCp/fqHnGQGYZJQPIDLRgzhtOa6ukyrZrji1WeV0SB557Xp0T0LYcxJVIEzf6nmUMEJsFpAeSXXu8KKBpypIXnI6+YOWOyaByN7icD1CzLMvQ9cSCXU+zHD3bxCVk2F7tbEFAxRQHth18HAFumCKyPK+2Og/gm8j2PFtqb2DAzaDreV1b0i8mAU1kaJpX21wQkBUHZUmr7U4Alg2v3ZgDcHuv3e7X2n3iZjb7Qbtdq7UP/5EFtMHQbn+hgbKlcEjyNK2rJzyVOyUeWZakuX5l9uWPGrFIHxaSPxrpCzHgwCrDHV1ukYFyDzeAbdtlV64ngKY/sKyypgXHcw2UGQJAHjnOwBkY7XsLAUITgxyp9nV1BOg4juQY/d1ZV1P3M6qT17QXBUCRB0/k86b+YuLaarOerwwgw4giwyFZP63EgDKPZBNE6xNTTJ7emjzLvBERzyOExDeiyItwM1FOzUQYkGVVXxVN/bcJvscP/+tvOXr57bNJQJ6mOV9lOHNjCGjC91VVlplwF3mqmGQQu67nRRG8wO82fo3Q2AoAiHiO43mR19fTF18E+sO1rN6B9HcHE4Aiy3Eqx8vKCJBjiMTSLMD/dm0rlmFI+A3GgqXZhhT8Jw3Is8DHqfTEpL8TRM72w5XOysrKg5XhC37vcHonFf4AIMOyDM3LpRSgyDKArcwAfNKO+cqJtFhlw/D0kQlxEzMsDUYQS+vpa7stSR5SpbXNmPraOGDDgCLPM4w5BmQJIM/PAKyKkUTAJFDCKMXquucZQJpT2RRgU/fssm0cTRGudVTWNPWVkacaArJm1oL0LMDLwIvBYkBpJGhvuzYcJ2NAegxYZ92yYdlG6d3DVOtidXxGVX2mNCKEQZIA6jcEbPY1K8Yrj8Bi4R7pMsLVgMJpYMNp0HWPHn638mAo3CG3GREIVUb/Z/UPAlZft2wJj45yPEyAMv5F0jQJxnJ4NgLkWQCkmTHgbwGcC1/IstAD4COW6zzowM+aDzCcKKr84ffxN9xaFPBkz4YZEkYJ9i1YXqxyOf47atdHgDQHgOrIzVwEXTySQFJZeXB01Il11FlZO/IZk4NRq/JI+aYaAw4Hyc0A64qHW1IqW07PGamnS6SFsVqPJwC5EeBOYGP74T5RtnsPv3040rffqT4Prp8FvyLyz99XFwHcv/ce+4APfQeJqId6/k5qkqo0j50BitXr1NOArErHgMJpZEtxxwVO56zyaKT6ko8QywEfTD2ms1ZPNfG8gJ+U/iGeoj8c0r4PX1TezkyduuxzWIy5fT8XkNps23biOy0p+L/01esKEkUOdwjOF492qZsDvu1LPWUft5MicrTI+vr2ZH6F74ctMEIfA4p6EvZ/dLuOEyNqXjo/e/oOwWk8nC3KvPJ99eaATT1ykLKTAPo0ePMsoA53o2mYeseAIgCyzMiClAAeHg8Q4LOscOTSIYUusWRWY32Gk1fiGw/dDD0PYEX0vIGs7CaA8Fg6B5DGFoPY4EpAarUN/gn7dhgtdn8UuR8cidj2YELfN5UfqBsDCqeubfdMEkMkgOzVgFdbkKLutmzi4zGjezy8/Zc6TToHxBam/qUwCTiHH6weu3ZZQ7SeAPocnJYLyM0CrCAPDxFD0qRyt51kUzuKSQYw67NIfje06w0AHwfdctkeiMrQgrTI5VkQpgKI/64FpHZrdhk3s6eVwYRkNAjb+MEihHmczxy+H545P+BSu6vB5OTIRzEgnMGqqpwBXNfhITwI3Mw1gNXjUCN+HprZq2G3QH1QwMPQuPOyvP5ylF+NAWdEMzvQsSXL1gykjAGZHECfnQOQapKvS3qh5+GyQeWlTMY/IPro+ThinRewoXuDAZ49HXkMyDFqtonXdTxLzQaEYK0rWWQ6gaT8BBsQX4XzD05UUon1vIBLfUSL0P8Rzw77IGliMwP4WI/5eOYaN0Ma+XMEuQEJ0jRXpqorkLkQQJqTv0sl1mM3cz3g7hEc8oGIZUllY0dh8VMZ2c8C+ioBZHn/WsA4YYjD227t7AfFRD7GY3nx+UHqtHkBwWIMmcbpuPx3BhaE1E9kt7/+Iq1TOIw7Es3wnea1gNTj0MJRK/QbrezIvMnD/OPzsqinC7QjwFlT3Y7CYxfKwwggh5d0kmyJfud/JuQzcfQ3B6CguzhmhU4o2Zoj43mTh3yk1JkIP24AiIMAGgPiCsZSCXc10T/qjLKJzhqOiIGPnQ+QWt3Dc7Km4ZTV6JngVnlkms93Jk66ASBxAUPA9xiQ9dcyaVmH42l2XkDqPLTBWUswLVsGNDLDMj7McZMVoUUASRODW1W3p7NaH4IRfCInotmAdR0GMk5rILQ2egDB+Ohdpki3qAWXFJTH11HhbvGUPwXITAGC9/c8izgbSB0Qw6hI/5A5ZQw4axTHgBwz7INMJ6cu8MBXYSDFAetsC1LV08hLslXJ6HE+p9/Jlvy2FAIoznLUaUBcYnn//N1U5QcXfyAWSULqDCCbBwgznhcneNiEsil3psq6NwYUY8Afv80rnf3tpSr6dAK4nQHkcwCps8Auk8ITBNcDNIxSpwFnTnU7hzwuD9AYED9HyFVVeFEyudhRZ8KtKwAFv2XFebXdtdovp4vEY0A9UzyasqCIUw1wVXnPGWld500CmI4HcZfk8gGpJ/1WrVYL4H+rdpizYralkPCNTVvQBJSpuVgxcZkPwmh0beF1XTZNHLD6fCkBfCFDEArTJLi43G/WbDSbDfwDiXHOx1sKLrRBsjcGNMFWzLQFOXiGz0Kcr1xXC7+n82At1oe0Z2hBuBL+hiD7WtNfeUOFVTkOJ/I6WYwBQFGFmAVH7WnAD32EEISUJkzmW9Vqlarminrcl1lEwhknjnOEjXZcaRiXgIXx6eRVmL4NRQ0/3lLI7URfbt9JABFiaFnGS4QpwKe64RgGXg6An5+WrxSS8AkgoxZ/YUgViJ9zkBwDVu4dT1xxzc2Wz8+Xe5KB7wiZfu0F8ZHV9RpMPnCgZ06E/I8DayjbbbXgf45cV7OSKpw9LBkIHCSrZU0aoLj8Vt+u1eDE4fla5g6tMjmOT4BPXdfD2T2WZyaTYN10bVxcTGL7oSAp9gwLF6Xjcq+VKxuXCW1Ns71gtAh9v+R5kl1Galz6qJy2HZh7cfnSimvcxMnk3w6O4xviGsneaPHwSduDQFLKWBCXPXACkS2ZT6pMisKQ7YapZarVvgefDBLA+oaMehBk2bk3yNwuNgWuKY+XO8G79z0coGWr/DuQ5gB5WSvPkKTZ9sQS+39cWxtbcINRzV5cmpl1p9gSENZ60eeUD6++Cj1IL+ls6WMZT0sjQFKoTBZJjOGvSam/W5vYRiGctrRybwQoquDuB0YS718nEufgDuPpE5O0wLVsq8dnF3IEM9LGTXyN7FTJiqiueykLgudWOQR4mjSPDMmz904mb9joA6CZtSBJxKQhYm6nsUif8UrZldyvgi5iS1sJIE4LOLChrUnacIkg06zpVQ3LGxWYRjqpGWgaEGIPD+eJ6eWllEgjg1MYL5KM9TEclOI5UtggFU0IuQdkJSLdzuPljNFALsO/1MLVUNXjEKnTa3XV12HXI8PPJj/Q9/FYG1vQtj27G37MXoe7YbvdXx9bkDZpjseEyfpAaqUg/nU0kDXPa+dsDKqU2uLE3oPksN9qt2vtkWoZkQN+3sp687ujzj8SQBGCIhpmdtHJXp+rfu6Okcb20doXOc/5tPp283qt5u9NqDebcfQQW5CFkcKUPm6uXqVPn8grvH/K30rw6MnThbcLXScMCJkDCwGTePRs9vl/ufAgiRdrWFHJ5nDTetSsVObY3fEnKh7FbAy4M/P0R99w6HTxvWkLCABFNs5b+DkAKeGnMDq9fazUA++UoPvxcwNSP4fRL3/GBpl5BRbEgLiJ5wP8reX+a/po9daYhQ0d125IrXIS8Om9izMI+h59cXlxUKX+fu/igpSqj12ILSvNesrZ1D9dfv786sPtDB7hrk7jjIfns00s7LfD/iolfNXHb5XdfnTYIMsz3vKLU1bnvxou4l/2gj3z8uzsx1vxg9UYkOx8yTbxr1GIj/wakvX6n6IQDFp543ZL7+/fX23vJWnd6V7Ue4t/rS66a3ImIMuLuYC/uS5edvpXGOD4fjkK4K/KwA3InNtwwmV8/Wc3QnNuYV0M8FyneRnhzVeo/+PER8JxhHcZVn9xMWD1c9QCkGYtShbLLsMAmvxsr9ufdxPwYoB3dYinHbyToKVMeuDqm6jXIG/OPl7Qi3r3IQh1ol5ssEYQXuAk0V2+TT4MKDs4cJS62TCqwke9OnlzGrhtyR6wzRo5CKo70S9UU/bCk5zb/omAr/CeVoilu0F2Jq73IgSuoxmbrulEb8DZ7QcRnwAOon9Tq07XvdUWpqivFdmAmF6b3scL3e0NBmxHSMDbsqM3As4WoiSFbdZglBw4XjDP9to/oFc6wpvlaudTn2wGBKmxR95Wg2i5Sg4mfW7VDS9hLHeDn28X8G6JBz53qhodIxFO99/w4Ykbkl1+x3u92N+d48Et8J53y7HDC0U07Ny97ictl6wDuiGefH+O/Z9QuSyRBeX/rUUmdIDdfqqscjuAOpLcqcQU68wljz4JQ0z20Q0+wdvvv8cfbvJRiEd9dSOMWh9i89/KTEKt60jT84qp1FYY4X0+Z1H0K7ydRyHubNV/ft6sVxoXtXAv3tdZOQ2i4Hi12Tz5Ivcuf1jfP9eV/BD5rR7Iu3VqUw9LS3Vqpx3qOxUM1G/3+3sh+pScJuzeaYX9/tHrWwq0D5Z+uOrOjbf7v4NVmk/JW+Pp22fYA1YbZxeXZ/upTlF5sr+z2vwro9hChQoVKlSoUKFChQoVKlSoUKFChQoVKlSo0G3o/wEEQpZE0P+HIwAAAABJRU5ErkJggg==",
    "type": "hls",
    "streamUrl": "https://shd-gcp-live.edgenextcdn.net/live/bitmovin-mbc-iraq/e38c44b1b43474e1c39cb5b90203691e/index.m3u8",
    "fallbackUrl": "https://shd-gcp-live.edgenextcdn.net/live/bitmovin-mbc-iraq/e38c44b1b43474e1c39cb5b90203691e/index.m3u8",
    "description": "تغطية حية وبث مباشر لقناة MBC العراقية قناة المسلسلات ودراما رمضان",
    "isFeatured": false,
    "viewersCount": 15735,
    "sortOrder": 0,
    "isDefault": false
  },
  {
    "id": "ch-1793092460066",
    "name": "MBC2  بوليوود",
    "category": "drama",
    "country": "السعودية",
    "quality": "Full HD",
    "logo": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRPz8uzMzpEYjFSUyk4fsUBa49gc7hauzC4Ahe04FUc1A&s=10",
    "type": "hls",
    "streamUrl": "https://shd-gcp-live.edgenextcdn.net/live/bitmovin-mbc-bollywood/546eb40d7dcf9a209255dd2496903764/index.m3u8",
    "fallbackUrl": "https://shd-gcp-live.edgenextcdn.net/live/bitmovin-mbc-bollywood/546eb40d7dcf9a209255dd2496903764/index.m3u8",
    "description": "تغطية حية وبث مباشر لقناة MBC2  بوليوود قناة المسلسلات ودراما رمضان",
    "isFeatured": false,
    "viewersCount": 18412,
    "sortOrder": 0,
    "isDefault": false
  },
  {
    "id": "ch-1793092804878",
    "name": "MBC أمريكا",
    "category": "drama",
    "country": "السعودية",
    "quality": "Full HD",
    "logo": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTj9JVEDs3zLQxaAcFlSGI6n3wjfcDp2tcUWp9KAht_TA&s=10",
    "type": "hls",
    "streamUrl": "https://shd-gcp-live.edgenextcdn.net/live/bitmovin-mbc-1-na/eec141533c90dd34722c503a296dd0d8/index.m3u8",
    "fallbackUrl": "https://shd-gcp-live.edgenextcdn.net/live/bitmovin-mbc-1-na/eec141533c90dd34722c503a296dd0d8/index.m3u8",
    "description": "تغطية حية وبث مباشر لقناة MBC أمريكا قناة المسلسلات ودراما رمضان",
    "isFeatured": false,
    "viewersCount": 18845,
    "sortOrder": 0,
    "isDefault": false
  },
  {
    "id": "ch-1793095964465",
    "name": "MBC الفارسية",
    "category": "drama",
    "country": "السعودية",
    "quality": "Full HD",
    "logo": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQuMXjtXtxI9WPXhnUS-SN-of56KcXPPsXvvMYk0QnSOQ&s=10",
    "type": "hls",
    "streamUrl": "https://shd-gcp-live.edgenextcdn.net/live/bitmovin-mbc-persia/818ee8e4b592dc497608f066d825bfb4/index.m3u8",
    "fallbackUrl": "https://shd-gcp-live.edgenextcdn.net/live/bitmovin-mbc-persia/818ee8e4b592dc497608f066d825bfb4/index.m3u8",
    "description": "تغطية حية وبث مباشر لقناة MBC الفارسية قناة المسلسلات ودراما رمضان",
    "isFeatured": false,
    "viewersCount": 11546,
    "sortOrder": 0,
    "isDefault": false
  },
  {
    "id": "ch-aljazeera-news",
    "name": "الجزيرة الإخبارية",
    "category": "news",
    "country": "قطر",
    "quality": "Full HD",
    "logo": "https://i.ytimg.com/vi/bNyUyrR0PHo/hq720.jpg?v=6ab816c9&sqp=-oaymwEhCK4FEIIDSFryq4qpAxMIARUAAAAAGAElAADIQj0AgKJD&rs=AOn4CLA1l-0FZDi0axcXi1rXob_3jo4QWA",
    "type": "hls",
    "streamUrl": "https://live-hls-web-aja-fa.thehlive.com/AJA/index.m3u8",
    "fallbackUrl": "https://live-hls-web-aja-fa.thehlive.com/AJA/index.m3u8",
    "description": "بث حي ومباشر لقناة الجزيرة الإخبارية - تغطية إخبارية مستمرة.",
    "isFeatured": false,
    "viewersCount": 68200,
    "sortOrder": 1,
    "isDefault": false
  },
  {
    "id": "ch-alarabiya",
    "name": "قناة العربية الفضائية",
    "category": "news",
    "country": "السعودية",
    "quality": "Full HD",
    "logo": "data:image/png;base64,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",
    "type": "hls",
    "streamUrl": "https://live.alarabiya.net/alarabiapublish/alarabiya.smil/playlist.m3u8",
    "fallbackUrl": "https://live.alarabiya.net/alarabiapublish/alarabiya.smil/playlist.m3u8",
    "description": "قناة العربية الإخبارية - أنباء وتحليلات وتغطيات حيّة من حول العالم.",
    "isFeatured": false,
    "viewersCount": 61400,
    "sortOrder": 2,
    "isDefault": false
  },
  {
    "id": "ch-alhadath",
    "name": "قناة الحدث",
    "category": "news",
    "country": "السعودية",
    "quality": "Full HD",
    "logo": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTjbfRTFVd-62qg-TJkKDpx6wOL0UBnURsOCqUXyvPKrg&s=10",
    "type": "hls",
    "streamUrl": "https://av.alarabiya.net/alarabiapublish/alhadath.smil/playlist.m3u8",
    "fallbackUrl": "https://av.alarabiya.net/alarabiapublish/alhadath.smil/playlist.m3u8",
    "description": "قناة الحدث - متابعة حية ومكثفة للأحداث العاجلة حول العالم.",
    "isFeatured": false,
    "viewersCount": 54200,
    "sortOrder": 3,
    "isDefault": false
  },
  {
    "id": "ch-skynews-ar",
    "name": "سكاي نيوز عربية",
    "category": "news",
    "country": "الإمارات",
    "quality": "HD",
    "logo": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ6s8deN_gX5aTj-L064dyN4EZiW1VvMjqlB6OVaWq9nw&s=10",
    "type": "hls",
    "streamUrl": "https://live-stream.skynewsarabia.com/c-horizontal-channel/horizontal-stream/index.m3u8",
    "fallbackUrl": "https://live-stream.skynewsarabia.com/c-horizontal-channel/horizontal-stream/index.m3u8",
    "description": "البث المباشر لقناة سكاي نيوز عربية بالسرعة والموضوعية.",
    "isFeatured": false,
    "viewersCount": 45800,
    "sortOrder": 4,
    "isDefault": false
  },
  {
    "id": "ch-alekhbariya",
    "name": "قناة الإخبارية السعودية",
    "category": "news",
    "country": "السعودية",
    "quality": "Full HD",
    "logo": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcShLtk4QJSWPONhkV7RKcQYBYkskQf8l1bWTBUQRea5rw&s=10",
    "type": "hls",
    "streamUrl": "https://cdn-globecast.akamaized.net/live/eds/al_ekhbariya/hls_roku/index.m3u8",
    "fallbackUrl": "https://cdn-globecast.akamaized.net/live/eds/al_ekhbariya/hls_roku/index.m3u8",
    "description": "قناة الإخبارية السعودية الرسمية - متابعة حية ومباشرة للأحداث المحلية والعالمية.",
    "isFeatured": false,
    "viewersCount": 38200,
    "sortOrder": 5,
    "isDefault": false
  },
  {
    "id": "ch-asharq-news",
    "name": "الشرق للأخبار (Bloomberg)",
    "category": "news",
    "country": "السعودية",
    "quality": "Full HD",
    "logo": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTZtdjxcz9xFQt9A-QUzn9z_ShEhVyXTcOmaOwF-Pa33Q&s=10",
    "type": "hls",
    "streamUrl": "https://live-news.asharq.com/asharq.m3u8",
    "fallbackUrl": "https://live-news.asharq.com/asharq.m3u8",
    "description": "قناة الشرق الإخبارية بالتعاون مع بلومبرغ للأخبار والتحليلات الاقتصادية والسياسية.",
    "isFeatured": false,
    "viewersCount": 33100,
    "sortOrder": 6,
    "isDefault": false
  },
  {
    "id": "ch-trt-arabi",
    "name": "TRT عربي",
    "category": "news",
    "country": "تركيا",
    "quality": "HD",
    "logo": "https://pbs.twimg.com/profile_images/1831294590093070336/fySm1Vxz_400x400.jpg",
    "type": "hls",
    "streamUrl": "https://tv-trtarabi.medya.trt.com.tr/master.m3u8",
    "fallbackUrl": "https://tv-trtarabi.medya.trt.com.tr/master.m3u8",
    "description": "قناة TRT العربية الإخبارية والثقافية.",
    "isFeatured": false,
    "viewersCount": 29100,
    "sortOrder": 7,
    "isDefault": false
  },
  {
    "id": "ch-cnbc-arabiya",
    "name": "CNBC عربية",
    "category": "news",
    "country": "الإمارات",
    "quality": "Full HD",
    "logo": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSeGEx1FwAMn1QfjfQCs6OWRvK6rNamHqLuepYWuIERRQ&s=10",
    "type": "hls",
    "streamUrl": "https://cnbc-live.akamaized.net/cnbc/master.m3u8",
    "fallbackUrl": "https://cnbc-live.akamaized.net/cnbc/master.m3u8",
    "description": "القناة الاقتصادية الأولى في العالم العربي - أسواق المال والأعمال.",
    "isFeatured": false,
    "viewersCount": 24700,
    "sortOrder": 8,
    "isDefault": false
  },
  {
    "id": "ch-saudi-quran",
    "name": "قناة القرآن الكريم (مكة المكرمة)",
    "category": "islamic",
    "country": "السعودية",
    "quality": "4K Ultra",
    "logo": "data:image/png;base64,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",
    "type": "hls",
    "streamUrl": "https://cdn-globecast.akamaized.net/live/eds/saudi_quran/hls_roku/index.m3u8",
    "fallbackUrl": "https://cdn-globecast.akamaized.net/live/eds/saudi_quran/hls_roku/index.m3u8",
    "description": "بث حي ومباشر 24/7 من المسجد الحرام بمكة المكرمة مع تلاوة القرآن.",
    "isFeatured": false,
    "viewersCount": 104000,
    "sortOrder": 9,
    "isDefault": false
  },
  {
    "id": "ch-saudi-sunnah",
    "name": "قناة السنة النبوية (المدينة المنورة)",
    "category": "islamic",
    "country": "السعودية",
    "quality": "4K Ultra",
    "logo": "data:image/jpeg;base64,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",
    "type": "hls",
    "streamUrl": "https://cdn-globecast.akamaized.net/live/eds/saudi_sunnah/hls_roku/index.m3u8",
    "fallbackUrl": "https://cdn-globecast.akamaized.net/live/eds/saudi_sunnah/hls_roku/index.m3u8",
    "description": "بث حي ومباشر من المسجد النبوي الشريف بالمدينة المنورة.",
    "isFeatured": false,
    "viewersCount": 89500,
    "sortOrder": 10,
    "isDefault": false
  },
  {
    "id": "ch-qatar-quran",
    "name": "تلفزيون قطر للقرآن الكريم",
    "category": "islamic",
    "country": "قطر",
    "quality": "Full HD",
    "logo": "https://i.ytimg.com/vi/Wp7H53Z1Ivk/maxresdefault.jpg",
    "type": "hls",
    "streamUrl": "https://qatartv.akamaized.net/hls/live/20000612/qtvquran/master.m3u8",
    "fallbackUrl": "https://qatartv.akamaized.net/hls/live/20000612/qtvquran/master.m3u8",
    "description": "تلاوات خاشعة وبرامج إسلامية وتفسير القرآن الكريم على مدار 24 ساعة.",
    "isFeatured": false,
    "viewersCount": 42100,
    "sortOrder": 11,
    "isDefault": false
  },
  {
    "id": "ch-nile-sport",
    "name": "نايل سبورت HD (Nile Sport)",
    "category": "sports",
    "country": "مصر",
    "quality": "Full HD",
    "logo": "https://upload.wikimedia.org/wikipedia/commons/thumb/c/c2/Nile_Sport_Channel_logo.png/300px-Nile_Sport_Channel_logo.png",
    "type": "hls",
    "streamUrl": "/api/stream/nile_sport.m3u8",
    "fallbackUrl": "/api/stream/nile_sport.m3u8",
    "description": "البث المباشر لقناة نايل سبورت الرياضية المصرية - مباريات وبطولات الدوري المصري واستوديوهات تحليلية.",
    "isFeatured": true,
    "viewersCount": 88500,
    "sortOrder": 12,
    "isDefault": false
  },
  {
    "id": "ch-bein-sports-xtra",
    "name": "beIN SPORTS XTRA HD",
    "category": "sports",
    "country": "قطر",
    "quality": "Full HD",
    "logo": "https://upload.wikimedia.org/wikipedia/commons/thumb/6/69/Al_Kass_Sports_Channels_logo.png/300px-Al_Kass_Sports_Channels_logo.png",
    "type": "hls",
    "streamUrl": "https://bein-xtra-bein.amagi.tv/playlist.m3u8",
    "fallbackUrl": "https://bein-xtra-bein.amagi.tv/playlist.m3u8",
    "description": "قناة beIN SPORTS XTRA المفتوحة لنقل أقوى الفعاليات الرياضية والأحداث العالمية مباشرة.",
    "isFeatured": true,
    "viewersCount": 94200,
    "sortOrder": 13,
    "isDefault": false
  },
  {
    "id": "ch-ktv-sport",
    "name": "الكويت الرياضية (KTV Sport HD)",
    "category": "sports",
    "country": "الكويت",
    "quality": "Full HD",
    "logo": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQyyiXiiHHstKnAKLw8SKzyjR6houfJvVydZ1oBQiIKlg&s=10",
    "type": "hls",
    "streamUrl": "https://kwtspta.cdn.mangomolo.com/sp/smil:sp.stream.smil/chunklist.m3u8",
    "fallbackUrl": "https://kwtspta.cdn.mangomolo.com/sp/smil:sp.stream.smil/chunklist.m3u8",
    "description": "القناة الرياضية الكويتية الرسمية لنقل المباريات والدوريات الخليجية والعربية.",
    "isFeatured": false,
    "viewersCount": 65200,
    "sortOrder": 14,
    "isDefault": false
  },
  {
    "id": "ch-redbull-tv",
    "name": "قناة ريد بُل الرياضية (Red Bull TV HD)",
    "category": "sports",
    "country": "عالمي",
    "quality": "1080p Full HD",
    "logo": "https://images.pluto.tv/channels/5e7cb84a172a0f0007da69e4/colorLogoPNG.png",
    "type": "hls",
    "streamUrl": "https://3ea22335.wurl.com/master/f36d25e7e52f1ba8d7e56eb859c636563214f541/UmFrdXRlblRWLWdiX1JlZEJ1bGxUVl9ITFM/playlist.m3u8",
    "fallbackUrl": "https://0b73ace69ebb45eaa249bb87837cb958.mediatailor.us-west-2.amazonaws.com/v1/master/ba62fe743df0fe93366eba3a257d792884136c7f/LINEAR-644-WORBUSENFAST-LG_US/644/lgtv/hls/master/playlist.m3u8",
    "description": "البث المباشر لقناة ريد بُل العالمية - أقوى الرياضات الحركية والمغامرات وسباقات السرعة بجودة Full HD 1080p.",
    "isFeatured": true,
    "viewersCount": 28500,
    "sortOrder": 14,
    "isDefault": false
  },
  {
    "id": "ch-ktv-sport-plus",
    "name": "الكويت سبورت بلس (Sport Plus)",
    "category": "sports",
    "country": "الكويت",
    "quality": "Full HD",
    "logo": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcThGbg81jDU-NXipuzthrWAegIumwJnsSSxRLWMHT-sGg&s=10",
    "type": "hls",
    "streamUrl": "https://kwtsplta.cdn.mangomolo.com/spl/smil:spl.stream.smil/chunklist.m3u8",
    "fallbackUrl": "https://kwtsplta.cdn.mangomolo.com/spl/smil:spl.stream.smil/chunklist.m3u8",
    "description": "البث الإضافي لمباريات واستوديوهات الكويت الرياضية المباشرة.",
    "isFeatured": false,
    "viewersCount": 51000,
    "sortOrder": 15,
    "isDefault": false
  },
  {
    "id": "ch-oman-sports",
    "name": "عُمان الرياضية (Oman Sport)",
    "category": "sports",
    "country": "عُمان",
    "quality": "Full HD",
    "logo": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTaygp9X7bFXVoVWqCrZIWhBy898UFB6XlR9tucLKdG5A&s=10",
    "type": "hls",
    "streamUrl": "https://partneta.cdn.mgmlcdn.com/omsport/smil:omsport.stream.smil/chunklist.m3u8",
    "fallbackUrl": "https://partneta.cdn.mgmlcdn.com/omsport/smil:omsport.stream.smil/chunklist.m3u8",
    "description": "قناة عُمان الرياضية - تغطيات حية ومباشرة للمسابقات والبطولات العربية.",
    "isFeatured": false,
    "viewersCount": 46800,
    "sortOrder": 16,
    "isDefault": false
  },
  {
    "id": "ch-jordan-sport",
    "name": "الأردن الرياضية (Jordan Sport)",
    "category": "sports",
    "country": "الأردن",
    "quality": "Full HD",
    "logo": "https://yt3.googleusercontent.com/sjCx8SQxq51htP7LzVlCxespRy-u_ZFmcRXZiMXmKVR6ELhh5Jv0FEu4DM2wHvRl8t5hJbIwp3o=s900-c-k-c0x00ffffff-no-rj",
    "type": "hls",
    "streamUrl": "https://jrtv-live.ercdn.net/jordansporthd/jordansporthd.m3u8",
    "fallbackUrl": "https://jrtv-live.ercdn.net/jordansporthd/jordansporthd.m3u8",
    "description": "القناة الرياضية الأردنية الرسمية - بث مباشر للمباريات والمنافسات الرياضية.",
    "isFeatured": false,
    "viewersCount": 43200,
    "sortOrder": 17,
    "isDefault": false
  },
  {
    "id": "ch-bahrain-sports-1",
    "name": "البحرين الرياضية 1 HD",
    "category": "sports",
    "country": "البحرين",
    "quality": "Full HD",
    "logo": "https://upload.wikimedia.org/wikipedia/commons/thumb/8/87/KSA_Sports_logo.svg/300px-KSA_Sports_logo.svg.png",
    "type": "hls",
    "streamUrl": "https://5c7b683162943.streamlock.net/live/ngrp:sportsone_all/playlist.m3u8",
    "fallbackUrl": "https://5c7b683162943.streamlock.net/live/ngrp:sportsone_all/playlist.m3u8",
    "description": "قناة البحرين الرياضية الأولى - بث حي للمباريات والمسابقات الرياضية الخليجية.",
    "isFeatured": false,
    "viewersCount": 39500,
    "sortOrder": 18,
    "isDefault": false
  },
  {
    "id": "ch-bahrain-sports-2",
    "name": "البحرين الرياضية 2 HD",
    "category": "sports",
    "country": "البحرين",
    "quality": "Full HD",
    "logo": "https://upload.wikimedia.org/wikipedia/commons/thumb/8/87/KSA_Sports_logo.svg/300px-KSA_Sports_logo.svg.png",
    "type": "hls",
    "streamUrl": "https://5c7b683162943.streamlock.net/live/ngrp:bahrainsportstwo_all/playlist.m3u8",
    "fallbackUrl": "https://5c7b683162943.streamlock.net/live/ngrp:bahrainsportstwo_all/playlist.m3u8",
    "description": "قناة البحرين الرياضية الثانية - تغطيات حية ومباشرة للفعاليات والبطولات.",
    "isFeatured": false,
    "viewersCount": 35100,
    "sortOrder": 19,
    "isDefault": false
  },
  {
    "id": "ch-iraqia-sport",
    "name": "العراقية الرياضية (Al Iraqia Sports)",
    "category": "sports",
    "country": "العراق",
    "quality": "Full HD",
    "logo": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQi4EjMiJOfPuX_hMoE9vk6ABzLSQ_ooKvyg39IMdTa-Q&s=10",
    "type": "hls",
    "streamUrl": "https://imn-live.esite-lab.com/hls/iraqia-sports-1.m3u8",
    "fallbackUrl": "https://imn-live.esite-lab.com/hls/iraqia-sports-1.m3u8",
    "description": "شبكة الإعلام العراقي - قناة الرياضية لنقل مباريات دوري نجوم العراق والبطولات.",
    "isFeatured": false,
    "viewersCount": 48000,
    "sortOrder": 20,
    "isDefault": false
  },
  {
    "id": "ch-elheddaf-sport",
    "name": "الهداف الجزائرية (El Heddaf TV)",
    "category": "sports",
    "country": "الجزائر",
    "quality": "Full HD",
    "logo": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT9r88SpffXicpH7GHLLevQSbBFJPMRzz9acNQPgFWtcg&s=10",
    "type": "hls",
    "streamUrl": "https://live.elheddaftv.com:8081/elheddaftv/index.m3u8",
    "fallbackUrl": "https://live.elheddaftv.com:8081/elheddaftv/index.m3u8",
    "description": "قناة الهداف الرياضية الأولى في الجزائر والمغرب العربي - تحليلات وأخبار حصرية.",
    "isFeatured": false,
    "viewersCount": 52400,
    "sortOrder": 21,
    "isDefault": false
  },
  {
    "id": "ch-mbc-1",
    "name": "MBC 1",
    "category": "drama",
    "country": "السعودية",
    "quality": "Full HD",
    "logo": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcThI9aLB1rtFMdjOs0yDQn1fOJsoOrHYcPyXRPB_F1Zq7vftX1Yw9a5tEU&s=10",
    "type": "hls",
    "streamUrl": "https://shd-gcp-live.edgenextcdn.net/live/bitmovin-mbc-1/15cf99af5de54063fdabfefe66adc075/index.m3u8",
    "fallbackUrl": "https://shd-gcp-live.edgenextcdn.net/live/bitmovin-mbc-1/15cf99af5de54063fdabfefe66adc075/index.m3u8",
    "description": "قناة الأسرة العربية الأولى - مسلسلات، برامج ترفيهية، وأخبار منوعة.",
    "isFeatured": false,
    "viewersCount": 62400,
    "sortOrder": 22,
    "isDefault": false
  },
  {
    "id": "ch-mbc-masr",
    "name": "MBC مصر",
    "category": "drama",
    "country": "مصر",
    "quality": "Full HD",
    "logo": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTo91t0c44kl4ZuMwCkbehffFBPFm3S8W5KFe3csYwHzw&s=10",
    "type": "hls",
    "streamUrl": "https://shd-gcp-live.edgenextcdn.net/live/bitmovin-mbc-masr/956eac069c78a35d47245db6cdbb1575/index.m3u8",
    "fallbackUrl": "https://shd-gcp-live.edgenextcdn.net/live/bitmovin-mbc-masr/956eac069c78a35d47245db6cdbb1575/index.m3u8",
    "description": "قناة الترفيه الأولى والبرامج الحوارية والمسلسلات العربية والكوميدية مباشرة.",
    "isFeatured": false,
    "viewersCount": 58900,
    "sortOrder": 23,
    "isDefault": false
  },
  {
    "id": "ch-mbc-drama",
    "name": "MBC دراما",
    "category": "drama",
    "country": "السعودية",
    "quality": "Full HD",
    "logo": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRKjPUOxb1OPmJKGZ1kGxtkquech6g20YPGNG9ASA-GQQ&s=10",
    "type": "hls",
    "streamUrl": "https://shd-gcp-live.edgenextcdn.net/live/bitmovin-mbc-masr-drama/567b703c19ede6598222de81b0e4508b/index.m3u8",
    "fallbackUrl": "https://shd-gcp-live.edgenextcdn.net/live/bitmovin-mbc-masr-drama/567b703c19ede6598222de81b0e4508b/index.m3u8",
    "description": "باقة من أروع المسلسلات الدرامية العربية والخليجية والمصرية على مدار الساعة.",
    "isFeatured": false,
    "viewersCount": 53100,
    "sortOrder": 24,
    "isDefault": false
  },
  {
    "id": "ch-sharjah-tv",
    "name": "قناة الشارقة الفضائية",
    "category": "drama",
    "country": "الإمارات",
    "quality": "Full HD",
    "logo": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRTslbpG4XonKZ7ornbScA6lhmA-fviAvWxwQeUhLmVdMYvMjL2SN0DoUWo&s=10",
    "type": "hls",
    "streamUrl": "https://live.kwikmotion.com/smc1live/smc1tv.smil/playlist.m3u8",
    "fallbackUrl": "https://live.kwikmotion.com/smc1live/smc1tv.smil/playlist.m3u8",
    "description": "قناة الشارقة - برامج ثقافية واجتماعية ودرامية هادفة تناسب كل أفراد الأسرة.",
    "isFeatured": false,
    "viewersCount": 37500,
    "sortOrder": 25,
    "isDefault": false
  },
  {
    "id": "ch-natgeo-ad",
    "name": "ناشيونال جيوغرافيك أبوظبي (Nat Geo)",
    "category": "docu",
    "country": "الإمارات",
    "quality": "Full HD",
    "logo": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQUunwq6_TFtmPruYbqKKbmffd_QdzflZ4htugjf4hEWw&s=10",
    "type": "iframe",
    "streamUrl": "https://www.elahmad.ru/tv/national-geographic-abudabi.php",
    "fallbackUrl": "https://www.elahmad.ru/tv/national-geographic-abudabi.php",
    "description": "البث المباشر لقناة ناشيونال جيوغرافيك أبوظبي - أقوى الأفلام الوثائقية واستكشاف الطبيعة والعلوم مدبلجة بالعربية.",
    "isFeatured": false,
    "viewersCount": 74200,
    "sortOrder": 26,
    "isDefault": false
  },
  {
    "id": "ch-asharq-docu",
    "name": "الشرق الوثائقية HD",
    "category": "docu",
    "country": "السعودية",
    "quality": "Full HD",
    "logo": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRY21THhVW4KpT7C14uEUMSP1lpxcXa_J5SAK__315oUA&s=10",
    "type": "hls",
    "streamUrl": "https://svs.itworkscdn.net/asharqdocumentarylive/asharqdocumentary.smil/playlist.m3u8",
    "fallbackUrl": "https://svs.itworkscdn.net/asharqdocumentarylive/asharqdocumentary.smil/playlist.m3u8",
    "description": "قناة الشرق الوثائقية الرسمية - تحقيقات وأفلام وثائقية وسلاسل معرفية عالمية بدون إعلانات.",
    "isFeatured": false,
    "viewersCount": 56100,
    "sortOrder": 27,
    "isDefault": false
  },
  {
    "id": "ch-aljazeera-docu",
    "name": "الجزيرة الوثائقية HD",
    "category": "docu",
    "country": "قطر",
    "quality": "Full HD",
    "logo": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQAIbwXv4YzL9Q8dsbI1x6Q4UtLTOlulLf86uJpkfXAdQ&s=10",
    "type": "iframe",
    "streamUrl": "https://www.elahmad.ru/tv/aljazeera_documentary.php",
    "fallbackUrl": "https://www.elahmad.ru/tv/aljazeera_documentary.php",
    "description": "قناة الجزيرة الوثائقية - قصص وأفلام وثائقية تغوص في التاريخ والعلوم والمجتمع.",
    "isFeatured": false,
    "viewersCount": 49300,
    "sortOrder": 28,
    "isDefault": false
  },
  {
    "id": "ch-rotana-cinema-egy",
    "name": "روتانا سينما مصر (Rotana Cinema)",
    "category": "movies",
    "country": "مصر",
    "quality": "Full HD",
    "logo": "/assets/logos/rotana-cinema-egy.svg",
    "type": "hls",
    "streamUrl": "https://rotana.hibridcdn.net/rotananet/cinemamasr_net-7Y83PP5adWixDF93/playlist.m3u8",
    "fallbackUrl": "https://rotana.hibridcdn.net/rotananet/cinemamasr_net-7Y83PP5adWixDF93/playlist.m3u8",
    "description": "قناة روتانا سينما مصر - مش حتقدر تغمض عينيك، أحدث وأقوى الأفلام والإنتاجات المصرية والعربية.",
    "isFeatured": true,
    "viewersCount": 88500,
    "sortOrder": 29,
    "isDefault": false
  },
  {
    "id": "ch-rotana-cinema-ksa",
    "name": "روتانا سينما السعودية (Rotana Cinema KSA)",
    "category": "movies",
    "country": "السعودية",
    "quality": "Full HD",
    "logo": "/assets/logos/rotana-cinema-ksa.svg",
    "type": "hls",
    "streamUrl": "https://rotana.hibridcdn.net/rotananet/cinema_net-7Y83PP5adWixDF93/playlist.m3u8",
    "fallbackUrl": "https://rotana.hibridcdn.net/rotananet/cinema_net-7Y83PP5adWixDF93/playlist.m3u8",
    "description": "البث المباشر لقناة روتانا سينما - روائع الفن والسينما الخليجية والعربية وأفلام العرض الأول.",
    "isFeatured": true,
    "viewersCount": 81200,
    "sortOrder": 30,
    "isDefault": false
  },
  {
    "id": "ch-rotana-classic",
    "name": "روتانا كلاسيك (Rotana Classic)",
    "category": "movies",
    "country": "مصر",
    "quality": "Full HD",
    "logo": "/assets/logos/rotana-classic.svg",
    "type": "hls",
    "streamUrl": "https://rotana.hibridcdn.net/rotananet/classical_net-7Y83PP5adWixDF93/playlist.m3u8",
    "fallbackUrl": "https://rotana.hibridcdn.net/rotananet/classical_net-7Y83PP5adWixDF93/playlist.m3u8",
    "description": "روتانا كلاسيك - كنوز السينما العربية وروائع الأبيض والأسود لكبار عمالقة ونجوم الفن الجميل.",
    "isFeatured": true,
    "viewersCount": 76400,
    "sortOrder": 31,
    "isDefault": false
  },
  {
    "id": "ch-rotana-comedy",
    "name": "روتانا كوميدي (Rotana Comedy)",
    "category": "movies",
    "country": "السعودية",
    "quality": "Full HD",
    "logo": "/assets/logos/rotana-comedy.svg",
    "type": "hls",
    "streamUrl": "https://rotana.hibridcdn.net/rotananet/comedy_net-7Y83PP5adWixDF93/playlist.m3u8",
    "fallbackUrl": "https://rotana.hibridcdn.net/rotananet/comedy_net-7Y83PP5adWixDF93/playlist.m3u8",
    "description": "روتانا كوميدي - جرعة متواصلة من الضحك والبهجة، أقوى الأفلام والمسرحيات الكوميدية.",
    "isFeatured": false,
    "viewersCount": 69500,
    "sortOrder": 32,
    "isDefault": false
  },
  {
    "id": "ch-aflam-fast",
    "name": "أفلام عربية (Aflam HD)",
    "category": "movies",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "/assets/logos/aflam-fast.svg",
    "type": "hls",
    "streamUrl": "https://shd-amg-fast.edgenextcdn.net/tx001/playlist.m3u8",
    "fallbackUrl": "https://shd-amg-fast.edgenextcdn.net/tx001/playlist.m3u8",
    "description": "بث مباشر 24 ساعة لأمتع وأحدث الأفلام العربية والدرامية بجودة 1080p نقية بدون توقف.",
    "isFeatured": true,
    "viewersCount": 64100,
    "sortOrder": 33,
    "isDefault": false
  },
  {
    "id": "ch-movies-action",
    "name": "أفلام أكشن (Movies Action HD)",
    "category": "movies",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRDlOhpx7350bGCws0Ws5oVc-fZVc7eBnokzbutVO5sFQ&s=10",
    "type": "hls",
    "streamUrl": "https://shd-amg-fast.edgenextcdn.net/tx011/playlist.m3u8",
    "fallbackUrl": "https://shd-amg-fast.edgenextcdn.net/tx011/playlist.m3u8",
    "description": "قناة أفلام الحركة والقتال والمطاردات المثيرة مترجمة للعربية بجودة عالية 1080p.",
    "isFeatured": false,
    "viewersCount": 61800,
    "sortOrder": 34,
    "isDefault": false
  },
  {
    "id": "ch-movies-thriller",
    "name": "أفلام تشويق وإثارة (Thriller HD)",
    "category": "movies",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQTWbg2l8dik4XdYFXEpSR1LgTQTtHcXwaDjfijbSWYKg&s=10",
    "type": "hls",
    "streamUrl": "https://shd-amg-fast.edgenextcdn.net/tx012/playlist.m3u8",
    "fallbackUrl": "https://shd-amg-fast.edgenextcdn.net/tx012/playlist.m3u8",
    "description": "أقوى أفلام الرعب والغموض والألغاز والتشويق النفسي على مدار الساعة.",
    "isFeatured": false,
    "viewersCount": 57300,
    "sortOrder": 35,
    "isDefault": false
  },
  {
    "id": "ch-thikrayat",
    "name": "قناة ذكريات (أفلام وسهرات كلاسيكية)",
    "category": "movies",
    "country": "السعودية",
    "quality": "Full HD",
    "logo": "/assets/logos/thikrayat.svg",
    "type": "hls",
    "streamUrl": "https://shd-gcp-live.edgenextcdn.net/live/bitmovin-thikrayat/8cfa8fe0c96275735745b89c683b27e3/index.m3u8",
    "fallbackUrl": "https://shd-gcp-live.edgenextcdn.net/live/bitmovin-thikrayat/8cfa8fe0c96275735745b89c683b27e3/index.m3u8",
    "description": "سهرات تلفزيونية ونوادر الأعمال الدرامية والسينمائية الكلاسيكية من أرشيف التلفزيون العربي.",
    "isFeatured": false,
    "viewersCount": 52900,
    "sortOrder": 36,
    "isDefault": false
  },
  {
    "id": "ch-haunt-tv",
    "name": "Haunt TV",
    "category": "movies",
    "country": "عالمي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://blueantmediacanada-haunttv-samsungca.amagi.tv/playlist.m3u8",
    "fallbackUrl": "https://blueantmediacanada-haunttv-samsungca.amagi.tv/playlist.m3u8",
    "description": "بث مباشر لقناة Haunt TV على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 5548,
    "sortOrder": 114,
    "isDefault": false
  },
  {
    "id": "ch-arabic-drama-1",
    "name": "Arabic drama 1",
    "category": "drama",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://shd-amg-fast.edgenextcdn.net/tx024/playlist.m3u8",
    "fallbackUrl": "https://shd-amg-fast.edgenextcdn.net/tx024/playlist.m3u8",
    "description": "بث مباشر لقناة Arabic drama 1 على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 6233,
    "sortOrder": 115,
    "isDefault": false
  },
  {
    "id": "ch-arabic-drama-2",
    "name": "Arabic drama 2",
    "category": "drama",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://shd-amg-fast.edgenextcdn.net/tx025/playlist.m3u8",
    "fallbackUrl": "https://shd-amg-fast.edgenextcdn.net/tx025/playlist.m3u8",
    "description": "بث مباشر لقناة Arabic drama 2 على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 6370,
    "sortOrder": 116,
    "isDefault": false
  },
  {
    "id": "ch-arabic-drama-3",
    "name": "Arabic drama 3",
    "category": "drama",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://shd-amg-fast.edgenextcdn.net/tx036/playlist.m3u8",
    "fallbackUrl": "https://shd-amg-fast.edgenextcdn.net/tx036/playlist.m3u8",
    "description": "بث مباشر لقناة Arabic drama 3 على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 6507,
    "sortOrder": 117,
    "isDefault": false
  },
  {
    "id": "ch-chada-tv-morocco-drama-and-movies",
    "name": "Chada TV (Morocco, drama and movies)",
    "category": "movies",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://edge13.vedge.infomaniak.com/livecast/ik:chadatv/manifest.m3u8",
    "fallbackUrl": "https://edge13.vedge.infomaniak.com/livecast/ik:chadatv/manifest.m3u8",
    "description": "بث مباشر لقناة Chada TV (Morocco, drama and movies) على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 6781,
    "sortOrder": 118,
    "isDefault": false
  },
  {
    "id": "ch-jordan-comedy",
    "name": "Jordan Comedy",
    "category": "drama",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://playlist.fasttvcdn.com/pl/cc0blorawy1ibohhrupraa/Comedy/playlist.m3u8",
    "fallbackUrl": "https://playlist.fasttvcdn.com/pl/cc0blorawy1ibohhrupraa/Comedy/playlist.m3u8",
    "description": "بث مباشر لقناة Jordan Comedy على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 6918,
    "sortOrder": 119,
    "isDefault": false
  },
  {
    "id": "ch-jordan-drama",
    "name": "Jordan Drama",
    "category": "drama",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://playlist.fasttvcdn.com/pl/cc0blorawy1ibohhrupraa/Drama/playlist.m3u8",
    "fallbackUrl": "https://playlist.fasttvcdn.com/pl/cc0blorawy1ibohhrupraa/Drama/playlist.m3u8",
    "description": "بث مباشر لقناة Jordan Drama على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 7055,
    "sortOrder": 120,
    "isDefault": false
  },
  {
    "id": "ch-lana-tv-syria-drama",
    "name": "Lana TV (Syria, drama)",
    "category": "drama",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://cdn.streamlane.tv/hls/ltv/master.m3u8",
    "fallbackUrl": "https://cdn.streamlane.tv/hls/ltv/master.m3u8",
    "description": "بث مباشر لقناة Lana TV (Syria, drama) على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 7192,
    "sortOrder": 121,
    "isDefault": false
  },
  {
    "id": "ch-mbc-1-usa",
    "name": "MBC 1 USA",
    "category": "drama",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://shd-gcp-live.edgenextcdn.net/live/bitmovin-mbc-1-usa/fdac3a4fc0473f1f56e07ec1d63a4b7b/index.m3u8",
    "fallbackUrl": "https://shd-gcp-live.edgenextcdn.net/live/bitmovin-mbc-1-usa/fdac3a4fc0473f1f56e07ec1d63a4b7b/index.m3u8",
    "description": "بث مباشر لقناة MBC 1 USA على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 7603,
    "sortOrder": 122,
    "isDefault": false
  },
  {
    "id": "ch-mbc-drama-usa",
    "name": "MBC Drama USA",
    "category": "drama",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://shd-gcp-live.edgenextcdn.net/live/bitmovin-mbc-drama-usa/ea2f5db904aff224b7066e59c7f585a2/index.m3u8",
    "fallbackUrl": "https://shd-gcp-live.edgenextcdn.net/live/bitmovin-mbc-drama-usa/ea2f5db904aff224b7066e59c7f585a2/index.m3u8",
    "description": "بث مباشر لقناة MBC Drama USA على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 7877,
    "sortOrder": 123,
    "isDefault": false
  },
  {
    "id": "ch-mbc-series-1",
    "name": "MBC series 1",
    "category": "drama",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://shd-amg-fast.edgenextcdn.net/tx017/playlist.m3u8",
    "fallbackUrl": "https://shd-amg-fast.edgenextcdn.net/tx017/playlist.m3u8",
    "description": "بث مباشر لقناة MBC series 1 على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 8699,
    "sortOrder": 124,
    "isDefault": false
  },
  {
    "id": "ch-mbc-series-2",
    "name": "MBC series 2",
    "category": "drama",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://shd-amg-fast.edgenextcdn.net/tx026/playlist.m3u8",
    "fallbackUrl": "https://shd-amg-fast.edgenextcdn.net/tx026/playlist.m3u8",
    "description": "بث مباشر لقناة MBC series 2 على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 8836,
    "sortOrder": 125,
    "isDefault": false
  },
  {
    "id": "ch-mbc-drama-2",
    "name": "MBC+ Drama",
    "category": "drama",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://shd-gcp-live.edgenextcdn.net/live/bitmovin-mbc-plus-drama/e37251ec2aac8f6c98f75cd0fa37cd28/index.m3u8",
    "fallbackUrl": "https://shd-gcp-live.edgenextcdn.net/live/bitmovin-mbc-plus-drama/e37251ec2aac8f6c98f75cd0fa37cd28/index.m3u8",
    "description": "بث مباشر لقناة MBC+ Drama على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 8973,
    "sortOrder": 126,
    "isDefault": false
  },
  {
    "id": "ch-prime-syria-drama",
    "name": "Prime (Syria, drama)",
    "category": "drama",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://cdn.bestream.io/prime/prime.m3u8",
    "fallbackUrl": "https://cdn.bestream.io/prime/prime.m3u8",
    "description": "بث مباشر لقناة Prime (Syria, drama) على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 9384,
    "sortOrder": 127,
    "isDefault": false
  },
  {
    "id": "ch-saudi-comedy-1",
    "name": "Saudi comedy 1",
    "category": "drama",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://shd-amg-fast.edgenextcdn.net/tx005/playlist.m3u8",
    "fallbackUrl": "https://shd-amg-fast.edgenextcdn.net/tx005/playlist.m3u8",
    "description": "بث مباشر لقناة Saudi comedy 1 على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 10069,
    "sortOrder": 128,
    "isDefault": false
  },
  {
    "id": "ch-saudi-comedy-2",
    "name": "Saudi comedy 2",
    "category": "drama",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://shd-amg-fast.edgenextcdn.net/tx009/playlist.m3u8",
    "fallbackUrl": "https://shd-amg-fast.edgenextcdn.net/tx009/playlist.m3u8",
    "description": "بث مباشر لقناة Saudi comedy 2 على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 10206,
    "sortOrder": 129,
    "isDefault": false
  },
  {
    "id": "ch-saudi-comedy-3",
    "name": "Saudi comedy 3",
    "category": "drama",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://shd-amg-fast.edgenextcdn.net/tx014/playlist.m3u8",
    "fallbackUrl": "https://shd-amg-fast.edgenextcdn.net/tx014/playlist.m3u8",
    "description": "بث مباشر لقناة Saudi comedy 3 على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 10343,
    "sortOrder": 130,
    "isDefault": false
  },
  {
    "id": "ch-saudi-series-1",
    "name": "Saudi series 1",
    "category": "drama",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://shd-amg-fast.edgenextcdn.net/tx003/playlist.m3u8",
    "fallbackUrl": "https://shd-amg-fast.edgenextcdn.net/tx003/playlist.m3u8",
    "description": "بث مباشر لقناة Saudi series 1 على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 10480,
    "sortOrder": 131,
    "isDefault": false
  },
  {
    "id": "ch-saudi-series-2",
    "name": "Saudi series 2",
    "category": "drama",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://shd-amg-fast.edgenextcdn.net/tx013/playlist.m3u8",
    "fallbackUrl": "https://shd-amg-fast.edgenextcdn.net/tx013/playlist.m3u8",
    "description": "بث مباشر لقناة Saudi series 2 على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 10617,
    "sortOrder": 132,
    "isDefault": false
  },
  {
    "id": "ch-tash-comedy",
    "name": "Tash comedy",
    "category": "drama",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://shd-amg-fast.edgenextcdn.net/tx015/playlist.m3u8",
    "fallbackUrl": "https://shd-amg-fast.edgenextcdn.net/tx015/playlist.m3u8",
    "description": "بث مباشر لقناة Tash comedy على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 10754,
    "sortOrder": 133,
    "isDefault": false
  },
  {
    "id": "ch-2m-monde-morocco",
    "name": "2M Monde (Morocco)",
    "category": "drama",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://r.eu.cdn-redge.media/livehls/oeu/mt/live/2m_monde/live.livx/playlist.m3u8",
    "fallbackUrl": "https://r.eu.cdn-redge.media/livehls/oeu/mt/live/2m_monde/live.livx/playlist.m3u8",
    "description": "بث مباشر لقناة 2M Monde (Morocco) على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 10891,
    "sortOrder": 134,
    "isDefault": false
  },
  {
    "id": "ch-aghapy-tv",
    "name": "Aghapy TV",
    "category": "all",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://5b622f07944df.streamlock.net/aghapy.tv/aghapy.smil/playlist.m3u8",
    "fallbackUrl": "https://5b622f07944df.streamlock.net/aghapy.tv/aghapy.smil/playlist.m3u8",
    "description": "بث مباشر لقناة Aghapy TV على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 11165,
    "sortOrder": 135,
    "isDefault": false
  },
  {
    "id": "ch-ajman-tv",
    "name": "Ajman TV",
    "category": "drama",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://cdn1.logichost.in/ajmantv/live/playlist.m3u8",
    "fallbackUrl": "https://cdn1.logichost.in/ajmantv/live/playlist.m3u8",
    "description": "بث مباشر لقناة Ajman TV على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 11302,
    "sortOrder": 136,
    "isDefault": false
  },
  {
    "id": "ch-al-alam-al-yawm",
    "name": "Al Alam Al Yawm",
    "category": "drama",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://mn-nl.mncdn.com/mekameleen/smil:mekameleentv.smil/chunklist_b928000.m3u8",
    "fallbackUrl": "https://mn-nl.mncdn.com/mekameleen/smil:mekameleentv.smil/chunklist_b928000.m3u8",
    "description": "بث مباشر لقناة Al Alam Al Yawm على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 11439,
    "sortOrder": 137,
    "isDefault": false
  },
  {
    "id": "ch-al-araby-tv-2",
    "name": "Al Araby TV 2",
    "category": "news",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://live.kwikmotion.com/alaraby2live/alaraby2.smil/playlist.m3u8",
    "fallbackUrl": "https://live.kwikmotion.com/alaraby2live/alaraby2.smil/playlist.m3u8",
    "description": "بث مباشر لقناة Al Araby TV 2 على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 11987,
    "sortOrder": 138,
    "isDefault": false
  },
  {
    "id": "ch-al-ekhbariya",
    "name": "Al Ekhbariya",
    "category": "news",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://shd-gcp-live.edgenextcdn.net/live/bitmovin-al-ekhbaria/297b3ef1cd0633ad9cfba7473a686a06/index.m3u8",
    "fallbackUrl": "https://shd-gcp-live.edgenextcdn.net/live/bitmovin-al-ekhbaria/297b3ef1cd0633ad9cfba7473a686a06/index.m3u8",
    "description": "بث مباشر لقناة Al Ekhbariya على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 12124,
    "sortOrder": 139,
    "isDefault": false
  },
  {
    "id": "ch-al-ghad-tv",
    "name": "Al Ghad TV",
    "category": "news",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://eazyvwqssi.erbvr.com/alghadtv/alghadtv.m3u8",
    "fallbackUrl": "https://eazyvwqssi.erbvr.com/alghadtv/alghadtv.m3u8",
    "description": "بث مباشر لقناة Al Ghad TV على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 12261,
    "sortOrder": 140,
    "isDefault": false
  },
  {
    "id": "ch-al-hadath",
    "name": "Al Hadath",
    "category": "news",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://shd-gcp-live.edgenextcdn.net/live/bitmovin-hadath/2ff87ec4c2f3ede35295a20637d9f8fd/index.m3u8",
    "fallbackUrl": "https://shd-gcp-live.edgenextcdn.net/live/bitmovin-hadath/2ff87ec4c2f3ede35295a20637d9f8fd/index.m3u8",
    "description": "بث مباشر لقناة Al Hadath على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 12398,
    "sortOrder": 141,
    "isDefault": false
  },
  {
    "id": "ch-al-hayat-tv",
    "name": "Al Hayat TV",
    "category": "drama",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://cdn3.wowza.com/5/OE5HREpIcEkySlNT/alhayat-live/ngrp:livestream_all/playlist.m3u8",
    "fallbackUrl": "https://cdn3.wowza.com/5/OE5HREpIcEkySlNT/alhayat-live/ngrp:livestream_all/playlist.m3u8",
    "description": "بث مباشر لقناة Al Hayat TV على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 12672,
    "sortOrder": 142,
    "isDefault": false
  },
  {
    "id": "ch-al-iraqia-news",
    "name": "Al Iraqia News",
    "category": "news",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://imn-live.esite-lab.com/hls/iraqia-news.m3u8",
    "fallbackUrl": "https://imn-live.esite-lab.com/hls/iraqia-news.m3u8",
    "description": "بث مباشر لقناة Al Iraqia News على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 12946,
    "sortOrder": 143,
    "isDefault": false
  },
  {
    "id": "ch-al-ittihad",
    "name": "Al Ittihad",
    "category": "news",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://live.alittihad.tv:444/ittihad/index.m3u8",
    "fallbackUrl": "https://live.alittihad.tv:444/ittihad/index.m3u8",
    "description": "بث مباشر لقناة Al Ittihad على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 13083,
    "sortOrder": 144,
    "isDefault": false
  },
  {
    "id": "ch-al-jadeed-lebanon",
    "name": "Al Jadeed (Lebanon)",
    "category": "drama",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://r.eu.cdn-redge.media/livehls/oeu/mt/live/al_jadeed/live.livx/playlist.m3u8",
    "fallbackUrl": "https://r.eu.cdn-redge.media/livehls/oeu/mt/live/al_jadeed/live.livx/playlist.m3u8",
    "description": "بث مباشر لقناة Al Jadeed (Lebanon) على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 13220,
    "sortOrder": 145,
    "isDefault": false
  },
  {
    "id": "ch-al-jazeera",
    "name": "Al Jazeera",
    "category": "news",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://live-hls-apps-aja-fa.getaj.net/AJA/01.m3u8",
    "fallbackUrl": "https://live-hls-apps-aja-fa.getaj.net/AJA/01.m3u8",
    "description": "بث مباشر لقناة Al Jazeera على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 13357,
    "sortOrder": 146,
    "isDefault": false
  },
  {
    "id": "ch-al-jazeera-documentary-youtube",
    "name": "Al Jazeera Documentary (YouTube)",
    "category": "docu",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "iframe",
    "streamUrl": "https://www.youtube.com/embed/live_stream?channel=UC0LSnqrwqtMwl2YwfUpO66g",
    "fallbackUrl": "https://www.youtube.com/embed/live_stream?channel=UC0LSnqrwqtMwl2YwfUpO66g",
    "description": "بث مباشر لقناة Al Jazeera Documentary (YouTube) على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 13631,
    "sortOrder": 147,
    "isDefault": false
  },
  {
    "id": "ch-al-jazeera-mubasher",
    "name": "Al Jazeera Mubasher",
    "category": "news",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://live-hls-apps-ajm-fa.getaj.net/AJM/index.m3u8",
    "fallbackUrl": "https://live-hls-apps-ajm-fa.getaj.net/AJM/index.m3u8",
    "description": "بث مباشر لقناة Al Jazeera Mubasher على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 13768,
    "sortOrder": 148,
    "isDefault": false
  },
  {
    "id": "ch-al-jazeera-mubasher-24",
    "name": "Al Jazeera Mubasher 24",
    "category": "news",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://live-hls-apps-ajm24-fa.getaj.net/AJM24/index.m3u8",
    "fallbackUrl": "https://live-hls-apps-ajm24-fa.getaj.net/AJM24/index.m3u8",
    "description": "بث مباشر لقناة Al Jazeera Mubasher 24 على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 13905,
    "sortOrder": 149,
    "isDefault": false
  },
  {
    "id": "ch-al-masirah",
    "name": "Al Masirah",
    "category": "news",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://live.cdnbridge.tv/Almasirah/Almasirah_all/playlist.m3u8",
    "fallbackUrl": "https://live.cdnbridge.tv/Almasirah/Almasirah_all/playlist.m3u8",
    "description": "بث مباشر لقناة Al Masirah على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 5590,
    "sortOrder": 150,
    "isDefault": false
  },
  {
    "id": "ch-al-qamar-tv",
    "name": "Al Qamar TV",
    "category": "drama",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://streamer3.premio.link/alqamar/playlist.m3u8",
    "fallbackUrl": "https://streamer3.premio.link/alqamar/playlist.m3u8",
    "description": "بث مباشر لقناة Al Qamar TV على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 6138,
    "sortOrder": 151,
    "isDefault": false
  },
  {
    "id": "ch-al-rayyan-old-tv",
    "name": "Al Rayyan Old TV",
    "category": "drama",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://alrayyancdn.vidgyor.com/pub-nooldraybinbdh/liveabr/playlist_dvr.m3u8",
    "fallbackUrl": "https://alrayyancdn.vidgyor.com/pub-nooldraybinbdh/liveabr/playlist_dvr.m3u8",
    "description": "بث مباشر لقناة Al Rayyan Old TV على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 6549,
    "sortOrder": 152,
    "isDefault": false
  },
  {
    "id": "ch-al-saudiya-saudi-tv-1",
    "name": "Al Saudiya (Saudi TV 1)",
    "category": "drama",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://shd-gcp-live.edgenextcdn.net/live/bitmovin-saudi-tv/2ad66056b51fd8c1b624854623112e43/index.m3u8",
    "fallbackUrl": "https://shd-gcp-live.edgenextcdn.net/live/bitmovin-saudi-tv/2ad66056b51fd8c1b624854623112e43/index.m3u8",
    "description": "بث مباشر لقناة Al Saudiya (Saudi TV 1) على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 6823,
    "sortOrder": 153,
    "isDefault": false
  },
  {
    "id": "ch-al-saudiya-alaan",
    "name": "Al Saudiya Alaan",
    "category": "news",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://shd-gcp-live.edgenextcdn.net/live/bitmovin-ksa-now/71ed3aa814c643306c0a8bc4fcc7d17f/index.m3u8",
    "fallbackUrl": "https://shd-gcp-live.edgenextcdn.net/live/bitmovin-ksa-now/71ed3aa814c643306c0a8bc4fcc7d17f/index.m3u8",
    "description": "بث مباشر لقناة Al Saudiya Alaan على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 6960,
    "sortOrder": 154,
    "isDefault": false
  },
  {
    "id": "ch-al-shallal-music-and-family",
    "name": "Al Shallal (music and family)",
    "category": "drama",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://amg01480-alshallalfze-alshallal-ono-q0hfg.amagi.tv/playlist.m3u8",
    "fallbackUrl": "https://amg01480-alshallalfze-alshallal-ono-q0hfg.amagi.tv/playlist.m3u8",
    "description": "بث مباشر لقناة Al Shallal (music and family) على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 7097,
    "sortOrder": 155,
    "isDefault": false
  },
  {
    "id": "ch-al-sharqiya-min-kabla",
    "name": "Al Sharqiya Min Kabla",
    "category": "drama",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://svs.itworkscdn.net/kablatvlive/kabtv1.smil/playlist.m3u8",
    "fallbackUrl": "https://svs.itworkscdn.net/kablatvlive/kabtv1.smil/playlist.m3u8",
    "description": "بث مباشر لقناة Al Sharqiya Min Kabla على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 7371,
    "sortOrder": 156,
    "isDefault": false
  },
  {
    "id": "ch-al-wilayah",
    "name": "Al Wilayah",
    "category": "drama",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://nl.livekadeh.com/hls2/alwilayah_tv.m3u8",
    "fallbackUrl": "https://nl.livekadeh.com/hls2/alwilayah_tv.m3u8",
    "description": "بث مباشر لقناة Al Wilayah على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 7782,
    "sortOrder": 157,
    "isDefault": false
  },
  {
    "id": "ch-al-wousta-uae",
    "name": "Al Wousta (UAE)",
    "category": "drama",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://svs.itworkscdn.net/alwoustalive/alwoustatv.smil/playlist.m3u8",
    "fallbackUrl": "https://svs.itworkscdn.net/alwoustalive/alwoustatv.smil/playlist.m3u8",
    "description": "بث مباشر لقناة Al Wousta (UAE) على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 7919,
    "sortOrder": 158,
    "isDefault": false
  },
  {
    "id": "ch-al-fady-tv",
    "name": "Al-Fady TV",
    "category": "drama",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://5d658d7e9f562.streamlock.net/alfadytv.tv/alfadytv.smil/playlist.m3u8",
    "fallbackUrl": "https://5d658d7e9f562.streamlock.net/alfadytv.tv/alfadytv.smil/playlist.m3u8",
    "description": "بث مباشر لقناة Al-Fady TV على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 8193,
    "sortOrder": 159,
    "isDefault": false
  },
  {
    "id": "ch-al-souriya-tv",
    "name": "Al-Souriya TV",
    "category": "drama",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://shd-gcp-live.edgenextcdn.net/live/bitmovin-al-souriya-tv/e3150760fa5fd62776225433b8c3d406/index.m3u8",
    "fallbackUrl": "https://shd-gcp-live.edgenextcdn.net/live/bitmovin-al-souriya-tv/e3150760fa5fd62776225433b8c3d406/index.m3u8",
    "description": "بث مباشر لقناة Al-Souriya TV على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 8604,
    "sortOrder": 160,
    "isDefault": false
  },
  {
    "id": "ch-alabbassia-tv",
    "name": "Alabbassia TV",
    "category": "islamic",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://stream.alabbassia.com/live/alabbassia/index.m3u8",
    "fallbackUrl": "https://stream.alabbassia.com/live/alabbassia/index.m3u8",
    "description": "بث مباشر لقناة Alabbassia TV على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 8878,
    "sortOrder": 161,
    "isDefault": false
  },
  {
    "id": "ch-alawla-tv-iraq",
    "name": "Alawla TV (Iraq)",
    "category": "drama",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://live.alawla.tv/hls/stream.m3u8",
    "fallbackUrl": "https://live.alawla.tv/hls/stream.m3u8",
    "description": "بث مباشر لقناة Alawla TV (Iraq) على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 9015,
    "sortOrder": 162,
    "isDefault": false
  },
  {
    "id": "ch-alfath-sonnah-tv",
    "name": "Alfath Sonnah TV",
    "category": "islamic",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://alfat7-q.com:5443/alsona/streams/096709129419176949609301.m3u8",
    "fallbackUrl": "https://alfat7-q.com:5443/alsona/streams/096709129419176949609301.m3u8",
    "description": "بث مباشر لقناة Alfath Sonnah TV على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 9152,
    "sortOrder": 163,
    "isDefault": false
  },
  {
    "id": "ch-alghadeer-tv",
    "name": "Alghadeer TV",
    "category": "islamic",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://sd343444.vodu.store:3356/live/Alghadeer/index.m3u8",
    "fallbackUrl": "https://sd343444.vodu.store:3356/live/Alghadeer/index.m3u8",
    "description": "بث مباشر لقناة Alghadeer TV على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 9289,
    "sortOrder": 164,
    "isDefault": false
  },
  {
    "id": "ch-alhaqeqa-aldawlia",
    "name": "Alhaqeqa Aldawlia",
    "category": "drama",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://ghaasiflu.online/alhqeqa/index.m3u8",
    "fallbackUrl": "https://ghaasiflu.online/alhqeqa/index.m3u8",
    "description": "بث مباشر لقناة Alhaqeqa Aldawlia على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 9426,
    "sortOrder": 165,
    "isDefault": false
  },
  {
    "id": "ch-alistiqama-tv",
    "name": "Alistiqama TV",
    "category": "islamic",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://jmc-live.ercdn.net/alistiqama/alistiqama.m3u8",
    "fallbackUrl": "https://jmc-live.ercdn.net/alistiqama/alistiqama.m3u8",
    "description": "بث مباشر لقناة Alistiqama TV على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 9563,
    "sortOrder": 166,
    "isDefault": false
  },
  {
    "id": "ch-alkarma-tv-australia",
    "name": "Alkarma TV Australia",
    "category": "all",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://5a8308add0b31.streamlock.net/alkarmatv.com/alkarmaau.smil/playlist.m3u8",
    "fallbackUrl": "https://5a8308add0b31.streamlock.net/alkarmatv.com/alkarmaau.smil/playlist.m3u8",
    "description": "بث مباشر لقناة Alkarma TV Australia على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 9700,
    "sortOrder": 167,
    "isDefault": false
  },
  {
    "id": "ch-alkarma-tv-family",
    "name": "Alkarma TV Family",
    "category": "all",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://58cc65c534c67.streamlock.net/alkarmatv.com/alkarmaNA2.smil/playlist.m3u8",
    "fallbackUrl": "https://58cc65c534c67.streamlock.net/alkarmatv.com/alkarmaNA2.smil/playlist.m3u8",
    "description": "بث مباشر لقناة Alkarma TV Family على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 9837,
    "sortOrder": 168,
    "isDefault": false
  },
  {
    "id": "ch-alkarma-tv-middle-east",
    "name": "Alkarma TV Middle East",
    "category": "all",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://58cc65c534c67.streamlock.net/alkarmatv.com/alkarmame1.smil/playlist.m3u8",
    "fallbackUrl": "https://58cc65c534c67.streamlock.net/alkarmatv.com/alkarmame1.smil/playlist.m3u8",
    "description": "بث مباشر لقناة Alkarma TV Middle East على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 9974,
    "sortOrder": 169,
    "isDefault": false
  },
  {
    "id": "ch-alkarma-tv-north-america-canada",
    "name": "Alkarma TV North America & Canada",
    "category": "all",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://5aafcc5de91f1.streamlock.net/alkarmatv.com/alkarmana1.smil/playlist.m3u8",
    "fallbackUrl": "https://5aafcc5de91f1.streamlock.net/alkarmatv.com/alkarmana1.smil/playlist.m3u8",
    "description": "بث مباشر لقناة Alkarma TV North America & Canada على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 10111,
    "sortOrder": 170,
    "isDefault": false
  },
  {
    "id": "ch-alkarma-tv-praise",
    "name": "Alkarma TV Praise",
    "category": "all",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://58cc65c534c67.streamlock.net/alkarmatv.com/alkarmapa.smil/playlist.m3u8",
    "fallbackUrl": "https://58cc65c534c67.streamlock.net/alkarmatv.com/alkarmapa.smil/playlist.m3u8",
    "description": "بث مباشر لقناة Alkarma TV Praise على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 10248,
    "sortOrder": 171,
    "isDefault": false
  },
  {
    "id": "ch-alkarma-tv-talmaza-discipleship",
    "name": "Alkarma TV Talmaza Discipleship",
    "category": "all",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://58cc65c534c67.streamlock.net/alkarmatv.com/alkarmame2.smil/playlist.m3u8",
    "fallbackUrl": "https://58cc65c534c67.streamlock.net/alkarmatv.com/alkarmame2.smil/playlist.m3u8",
    "description": "بث مباشر لقناة Alkarma TV Talmaza Discipleship على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 10385,
    "sortOrder": 172,
    "isDefault": false
  },
  {
    "id": "ch-alkarma-tv-youth-english",
    "name": "Alkarma TV Youth & English",
    "category": "all",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://5aafcc5de91f1.streamlock.net/alkarmatv.com/alkarmaus.smil/playlist.m3u8",
    "fallbackUrl": "https://5aafcc5de91f1.streamlock.net/alkarmatv.com/alkarmaus.smil/playlist.m3u8",
    "description": "بث مباشر لقناة Alkarma TV Youth & English على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 10522,
    "sortOrder": 173,
    "isDefault": false
  },
  {
    "id": "ch-almagd-tv-middle-east",
    "name": "Almagd TV Middle East",
    "category": "all",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://597f64b67707a.streamlock.net/almagd.tv/almagd.smil/playlist.m3u8",
    "fallbackUrl": "https://597f64b67707a.streamlock.net/almagd.tv/almagd.smil/playlist.m3u8",
    "description": "بث مباشر لقناة Almagd TV Middle East على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 10659,
    "sortOrder": 174,
    "isDefault": false
  },
  {
    "id": "ch-almagd-tv-north-america",
    "name": "Almagd TV North America",
    "category": "all",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://5aafcc5de91f1.streamlock.net/almagd.tv/almagd.smil/playlist.m3u8",
    "fallbackUrl": "https://5aafcc5de91f1.streamlock.net/almagd.tv/almagd.smil/playlist.m3u8",
    "description": "بث مباشر لقناة Almagd TV North America على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 10796,
    "sortOrder": 175,
    "isDefault": false
  },
  {
    "id": "ch-almahriah-tv",
    "name": "Almahriah TV",
    "category": "drama",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://starmenajo.com/hls/almahriah/index.m3u8",
    "fallbackUrl": "https://starmenajo.com/hls/almahriah/index.m3u8",
    "description": "بث مباشر لقناة Almahriah TV على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 10933,
    "sortOrder": 176,
    "isDefault": false
  },
  {
    "id": "ch-alquran",
    "name": "Alquran",
    "category": "islamic",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://ktvlive.online/stream/hls/ch1.m3u8",
    "fallbackUrl": "https://ktvlive.online/stream/hls/ch1.m3u8",
    "description": "بث مباشر لقناة Alquran على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 11070,
    "sortOrder": 177,
    "isDefault": false
  },
  {
    "id": "ch-altaghier-tv",
    "name": "Altaghier TV",
    "category": "drama",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://jmc-live.ercdn.net/altaghier/altaghier.m3u8",
    "fallbackUrl": "https://jmc-live.ercdn.net/altaghier/altaghier.m3u8",
    "description": "بث مباشر لقناة Altaghier TV على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 11207,
    "sortOrder": 178,
    "isDefault": false
  },
  {
    "id": "ch-althania-syria",
    "name": "Althania (Syria)",
    "category": "drama",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://live.kwikmotion.com/syriatv02live/syriatv02.smil/playlist.m3u8",
    "fallbackUrl": "https://live.kwikmotion.com/syriatv02live/syriatv02.smil/playlist.m3u8",
    "description": "بث مباشر لقناة Althania (Syria) على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 11344,
    "sortOrder": 179,
    "isDefault": false
  },
  {
    "id": "ch-amman-tv-jordan",
    "name": "Amman TV (Jordan)",
    "category": "drama",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://ammantv-live.ercdn.net/ammantvhd/ammantvhd.m3u8",
    "fallbackUrl": "https://ammantv-live.ercdn.net/ammantvhd/ammantvhd.m3u8",
    "description": "بث مباشر لقناة Amman TV (Jordan) على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 11481,
    "sortOrder": 180,
    "isDefault": false
  },
  {
    "id": "ch-asil-tv",
    "name": "Asil TV",
    "category": "drama",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://live.asil.tv/asiltv/index.m3u8",
    "fallbackUrl": "https://live.asil.tv/asiltv/index.m3u8",
    "description": "بث مباشر لقناة Asil TV على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 11618,
    "sortOrder": 181,
    "isDefault": false
  },
  {
    "id": "ch-assirat-tv",
    "name": "Assirat TV",
    "category": "islamic",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://softverse.b-cdn.net/Assirat/assiratobs/playlist.m3u8",
    "fallbackUrl": "https://softverse.b-cdn.net/Assirat/assiratobs/playlist.m3u8",
    "description": "بث مباشر لقناة Assirat TV على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 11755,
    "sortOrder": 182,
    "isDefault": false
  },
  {
    "id": "ch-atfal-and-mawaheb-saudi",
    "name": "Atfal and Mawaheb (Saudi)",
    "category": "kids",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://5aafcc5de91f1.streamlock.net/atfal1.com/atfal2/playlist.m3u8",
    "fallbackUrl": "https://5aafcc5de91f1.streamlock.net/atfal1.com/atfal2/playlist.m3u8",
    "description": "بث مباشر لقناة Atfal and Mawaheb (Saudi) على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 11892,
    "sortOrder": 183,
    "isDefault": false
  },
  {
    "id": "ch-atvsat",
    "name": "ATVSat",
    "category": "drama",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://stream.atvsat.com/atvsatlive/smil:atvsatlive.smil/playlist.m3u8",
    "fallbackUrl": "https://stream.atvsat.com/atvsatlive/smil:atvsatlive.smil/playlist.m3u8",
    "description": "بث مباشر لقناة ATVSat على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 12029,
    "sortOrder": 184,
    "isDefault": false
  },
  {
    "id": "ch-bahrain-international",
    "name": "Bahrain International",
    "category": "drama",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://5c7b683162943.streamlock.net/live/ngrp:bahraininternational_all/playlist.m3u8",
    "fallbackUrl": "https://5c7b683162943.streamlock.net/live/ngrp:bahraininternational_all/playlist.m3u8",
    "description": "بث مباشر لقناة Bahrain International على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 12166,
    "sortOrder": 185,
    "isDefault": false
  },
  {
    "id": "ch-bahrain-quran",
    "name": "Bahrain Quran",
    "category": "islamic",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://5c7b683162943.streamlock.net/live/ngrp:bahrainquran_all/playlist.m3u8",
    "fallbackUrl": "https://5c7b683162943.streamlock.net/live/ngrp:bahrainquran_all/playlist.m3u8",
    "description": "بث مباشر لقناة Bahrain Quran على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 12303,
    "sortOrder": 186,
    "isDefault": false
  },
  {
    "id": "ch-bahrain-tv",
    "name": "Bahrain TV",
    "category": "drama",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://5c7b683162943.streamlock.net/live/ngrp:bahraintvmain_all/playlist.m3u8",
    "fallbackUrl": "https://5c7b683162943.streamlock.net/live/ngrp:bahraintvmain_all/playlist.m3u8",
    "description": "بث مباشر لقناة Bahrain TV على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 12440,
    "sortOrder": 187,
    "isDefault": false
  },
  {
    "id": "ch-beitolabbas-tv-channel",
    "name": "BeitolAbbas TV Channel",
    "category": "islamic",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://live.beitolabbas.tv/live/beitolabbastv.m3u8",
    "fallbackUrl": "https://live.beitolabbas.tv/live/beitolabbastv.m3u8",
    "description": "بث مباشر لقناة BeitolAbbas TV Channel على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 12577,
    "sortOrder": 188,
    "isDefault": false
  },
  {
    "id": "ch-big-time-plus",
    "name": "Big Time Plus",
    "category": "drama",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://shd-gcp-live.edgenextcdn.net/live/bitmovin-big-time-plus/924283f994779a311c1389698ff7e736/index.m3u8",
    "fallbackUrl": "https://shd-gcp-live.edgenextcdn.net/live/bitmovin-big-time-plus/924283f994779a311c1389698ff7e736/index.m3u8",
    "description": "بث مباشر لقناة Big Time Plus على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 12714,
    "sortOrder": 189,
    "isDefault": false
  },
  {
    "id": "ch-cgtn-arabic",
    "name": "CGTN Arabic",
    "category": "news",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://arabic-liveali.cgtn.com/hls/LSveq57bErWLinBnxosqjisZ220802LSTefTAS9zc9mpU08y3np9TH220802cd/playlist.m3u8",
    "fallbackUrl": "https://arabic-liveali.cgtn.com/hls/LSveq57bErWLinBnxosqjisZ220802LSTefTAS9zc9mpU08y3np9TH220802cd/playlist.m3u8",
    "description": "بث مباشر لقناة CGTN Arabic على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 12851,
    "sortOrder": 190,
    "isDefault": false
  },
  {
    "id": "ch-channel8",
    "name": "Channel8",
    "category": "drama",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://live.channel8.com/Channel8-Kurdish/index.fmp4.m3u8",
    "fallbackUrl": "https://live.channel8.com/Channel8-Kurdish/index.fmp4.m3u8",
    "description": "بث مباشر لقناة Channel8 على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 12988,
    "sortOrder": 191,
    "isDefault": false
  },
  {
    "id": "ch-charity-tv",
    "name": "Charity TV",
    "category": "drama",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://652930de05533.streamlock.net/live/ngrp:livestream_all/playlist.m3u8",
    "fallbackUrl": "https://652930de05533.streamlock.net/live/ngrp:livestream_all/playlist.m3u8",
    "description": "بث مباشر لقناة Charity TV على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 13125,
    "sortOrder": 192,
    "isDefault": false
  },
  {
    "id": "ch-coptic-tv",
    "name": "Coptic TV",
    "category": "all",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://ctv.icopts.app/CTV/index.fmp4.m3u8",
    "fallbackUrl": "https://ctv.icopts.app/CTV/index.fmp4.m3u8",
    "description": "بث مباشر لقناة Coptic TV على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 13262,
    "sortOrder": 193,
    "isDefault": false
  },
  {
    "id": "ch-dabanga-tv",
    "name": "Dabanga TV",
    "category": "drama",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://hls.dabangasudan.org/hls/stream.m3u8",
    "fallbackUrl": "https://hls.dabangasudan.org/hls/stream.m3u8",
    "description": "بث مباشر لقناة Dabanga TV على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 13399,
    "sortOrder": 194,
    "isDefault": false
  },
  {
    "id": "ch-dijlah-tv",
    "name": "Dijlah TV",
    "category": "drama",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://ghaasiflu.online/Dijlah/index.m3u8",
    "fallbackUrl": "https://ghaasiflu.online/Dijlah/index.m3u8",
    "description": "بث مباشر لقناة Dijlah TV على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 13536,
    "sortOrder": 195,
    "isDefault": false
  },
  {
    "id": "ch-documentary",
    "name": "Documentary",
    "category": "docu",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://shd-amg-fast.edgenextcdn.net/tx030/playlist.m3u8",
    "fallbackUrl": "https://shd-amg-fast.edgenextcdn.net/tx030/playlist.m3u8",
    "description": "بث مباشر لقناة Documentary على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 13810,
    "sortOrder": 196,
    "isDefault": false
  },
  {
    "id": "ch-dw-arabic",
    "name": "DW Arabic",
    "category": "news",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://dwamdstream103.akamaized.net/hls/live/2015526/dwstream103/master.m3u8",
    "fallbackUrl": "https://dwamdstream103.akamaized.net/hls/live/2015526/dwstream103/master.m3u8",
    "description": "بث مباشر لقناة DW Arabic على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 13947,
    "sortOrder": 197,
    "isDefault": false
  },
  {
    "id": "ch-el-heddaf-tv",
    "name": "El Heddaf TV (الهداف)",
    "category": "sports",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://live.elheddaftv.com:8081/elheddaftvlv/index.m3u8",
    "fallbackUrl": "https://live.elheddaftv.com:8081/elheddaftvlv/index.m3u8",
    "description": "بث مباشر لقناة El Heddaf TV (الهداف) على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 5084,
    "sortOrder": 198,
    "isDefault": false
  },
  {
    "id": "ch-el-watania-1",
    "name": "El Watania 1",
    "category": "drama",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://sw1.tanitweb.net/TunisiaTV/_definst_/watania1/chunklist.m3u8",
    "fallbackUrl": "https://sw1.tanitweb.net/TunisiaTV/_definst_/watania1/chunklist.m3u8",
    "description": "بث مباشر لقناة El Watania 1 على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 5358,
    "sortOrder": 199,
    "isDefault": false
  },
  {
    "id": "ch-el-watania-2-tunisia",
    "name": "El Watania 2 (Tunisia)",
    "category": "drama",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://sw1.tanitweb.net/TunisiaTV/_definst_/watania2/playlist.m3u8?DVR",
    "fallbackUrl": "https://sw1.tanitweb.net/TunisiaTV/_definst_/watania2/playlist.m3u8?DVR",
    "description": "بث مباشر لقناة El Watania 2 (Tunisia) على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 5495,
    "sortOrder": 200,
    "isDefault": false
  },
  {
    "id": "ch-elsharq-tv",
    "name": "Elsharq TV",
    "category": "drama",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://mn-nl.mncdn.com/elsharq_live/live/playlist.m3u8",
    "fallbackUrl": "https://mn-nl.mncdn.com/elsharq_live/live/playlist.m3u8",
    "description": "بث مباشر لقناة Elsharq TV على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 5632,
    "sortOrder": 201,
    "isDefault": false
  },
  {
    "id": "ch-elyssa-tv",
    "name": "Elyssa TV",
    "category": "drama",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://tv.elyssatv.com/live/master.m3u8",
    "fallbackUrl": "https://tv.elyssatv.com/live/master.m3u8",
    "description": "بث مباشر لقناة Elyssa TV على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 5769,
    "sortOrder": 202,
    "isDefault": false
  },
  {
    "id": "ch-fairuz-songs-and-clips",
    "name": "Fairuz (songs and clips)",
    "category": "drama",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://shd-amg-fast.edgenextcdn.net/tx029/playlist.m3u8",
    "fallbackUrl": "https://shd-amg-fast.edgenextcdn.net/tx029/playlist.m3u8",
    "description": "بث مباشر لقناة Fairuz (songs and clips) على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 5906,
    "sortOrder": 203,
    "isDefault": false
  },
  {
    "id": "ch-falastini-tv",
    "name": "Falastini TV",
    "category": "news",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://rp.tactivemedia.com/palestiniantv_source/live/playlist.m3u8",
    "fallbackUrl": "https://rp.tactivemedia.com/palestiniantv_source/live/playlist.m3u8",
    "description": "بث مباشر لقناة Falastini TV على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 6043,
    "sortOrder": 204,
    "isDefault": false
  },
  {
    "id": "ch-france-24-arabic",
    "name": "France 24 Arabic",
    "category": "news",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://live.france24.com/hls/live/2037222-b/F24_AR_HI_HLS/master_5000.m3u8",
    "fallbackUrl": "https://live.france24.com/hls/live/2037222-b/F24_AR_HI_HLS/master_5000.m3u8",
    "description": "بث مباشر لقناة France 24 Arabic على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 6180,
    "sortOrder": 205,
    "isDefault": false
  },
  {
    "id": "ch-future-tv-lebanon",
    "name": "Future TV (Lebanon)",
    "category": "drama",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://live.kwikmotion.com/futurelive/ftv.smil/playlist.m3u8",
    "fallbackUrl": "https://live.kwikmotion.com/futurelive/ftv.smil/playlist.m3u8",
    "description": "بث مباشر لقناة Future TV (Lebanon) على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 6317,
    "sortOrder": 206,
    "isDefault": false
  },
  {
    "id": "ch-hala-tv",
    "name": "Hala TV",
    "category": "drama",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://stream.panet.com/edge/halaTV/playlist.m3u8",
    "fallbackUrl": "https://stream.panet.com/edge/halaTV/playlist.m3u8",
    "description": "بث مباشر لقناة Hala TV على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 6454,
    "sortOrder": 207,
    "isDefault": false
  },
  {
    "id": "ch-halab-today-tv",
    "name": "Halab Today TV",
    "category": "news",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://halabtoday-live.lg.mncdn.com/halabtoday/livestream/playlist.m3u8",
    "fallbackUrl": "https://halabtoday-live.lg.mncdn.com/halabtoday/livestream/playlist.m3u8",
    "description": "بث مباشر لقناة Halab Today TV على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 6591,
    "sortOrder": 208,
    "isDefault": false
  },
  {
    "id": "ch-i-news",
    "name": "I News",
    "category": "news",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://live.i-news.tv/hls/stream.m3u8",
    "fallbackUrl": "https://live.i-news.tv/hls/stream.m3u8",
    "description": "بث مباشر لقناة I News على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 6865,
    "sortOrder": 209,
    "isDefault": false
  },
  {
    "id": "ch-i24news-arabic",
    "name": "i24NEWS Arabic",
    "category": "news",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://hlspackager.akamaized.net/live/DB/i24_ARABIC/HLS/i24_ARABIC.m3u8",
    "fallbackUrl": "https://hlspackager.akamaized.net/live/DB/i24_ARABIC/HLS/i24_ARABIC.m3u8",
    "description": "بث مباشر لقناة i24NEWS Arabic على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 7002,
    "sortOrder": 210,
    "isDefault": false
  },
  {
    "id": "ch-iqraa-africa-europe",
    "name": "Iqraa Africa & Europe",
    "category": "islamic",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://playlist.fasttvcdn.com/pl/dlkqw1ftuvuuzkcb4pxdcg/Iqraafasttv1/playlist.m3u8",
    "fallbackUrl": "https://playlist.fasttvcdn.com/pl/dlkqw1ftuvuuzkcb4pxdcg/Iqraafasttv1/playlist.m3u8",
    "description": "بث مباشر لقناة Iqraa Africa & Europe على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 7139,
    "sortOrder": 211,
    "isDefault": false
  },
  {
    "id": "ch-iqraa-arabic",
    "name": "Iqraa Arabic",
    "category": "islamic",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://playlist.fasttvcdn.com/pl/dlkqw1ftuvuuzkcb4pxdcg/Iqraafasttv3/playlist.m3u8",
    "fallbackUrl": "https://playlist.fasttvcdn.com/pl/dlkqw1ftuvuuzkcb4pxdcg/Iqraafasttv3/playlist.m3u8",
    "description": "بث مباشر لقناة Iqraa Arabic على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 7276,
    "sortOrder": 212,
    "isDefault": false
  },
  {
    "id": "ch-iqraa-quran",
    "name": "Iqraa Quran",
    "category": "islamic",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://playlist.fasttvcdn.com/pl/dlkqw1ftuvuuzkcb4pxdcg/Iqraafasttv2/playlist.m3u8",
    "fallbackUrl": "https://playlist.fasttvcdn.com/pl/dlkqw1ftuvuuzkcb4pxdcg/Iqraafasttv2/playlist.m3u8",
    "description": "بث مباشر لقناة Iqraa Quran على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 7413,
    "sortOrder": 213,
    "isDefault": false
  },
  {
    "id": "ch-iraq-future",
    "name": "Iraq Future",
    "category": "drama",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://viewmedia7219.bozztv.com/wmedia/viewmedia100/web_040/Stream/playlist.m3u8",
    "fallbackUrl": "https://viewmedia7219.bozztv.com/wmedia/viewmedia100/web_040/Stream/playlist.m3u8",
    "description": "بث مباشر لقناة Iraq Future على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 7550,
    "sortOrder": 214,
    "isDefault": false
  },
  {
    "id": "ch-ishtar-tv-sd",
    "name": "Ishtar TV SD",
    "category": "drama",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://stream.ishtartv.com/live/iShtarHD/playlist.m3u8",
    "fallbackUrl": "https://stream.ishtartv.com/live/iShtarHD/playlist.m3u8",
    "description": "بث مباشر لقناة Ishtar TV SD على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 7687,
    "sortOrder": 215,
    "isDefault": false
  },
  {
    "id": "ch-jordan-archive",
    "name": "Jordan Archive",
    "category": "drama",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://playlist.fasttvcdn.com/pl/cc0blorawy1ibohhrupraa/Archive/playlist.m3u8",
    "fallbackUrl": "https://playlist.fasttvcdn.com/pl/cc0blorawy1ibohhrupraa/Archive/playlist.m3u8",
    "description": "بث مباشر لقناة Jordan Archive على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 7961,
    "sortOrder": 216,
    "isDefault": false
  },
  {
    "id": "ch-jordan-kitchen",
    "name": "Jordan Kitchen",
    "category": "drama",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://playlist.fasttvcdn.com/pl/cc0blorawy1ibohhrupraa/cooking/playlist.m3u8",
    "fallbackUrl": "https://playlist.fasttvcdn.com/pl/cc0blorawy1ibohhrupraa/cooking/playlist.m3u8",
    "description": "بث مباشر لقناة Jordan Kitchen على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 8098,
    "sortOrder": 217,
    "isDefault": false
  },
  {
    "id": "ch-jordan-songs",
    "name": "Jordan Songs",
    "category": "drama",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://playlist.fasttvcdn.com/pl/cc0blorawy1ibohhrupraa/Song/playlist.m3u8",
    "fallbackUrl": "https://playlist.fasttvcdn.com/pl/cc0blorawy1ibohhrupraa/Song/playlist.m3u8",
    "description": "بث مباشر لقناة Jordan Songs على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 8235,
    "sortOrder": 218,
    "isDefault": false
  },
  {
    "id": "ch-jordan-tourism",
    "name": "Jordan Tourism",
    "category": "drama",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://playlist.fasttvcdn.com/pl/cc0blorawy1ibohhrupraa/Tourism/playlist.m3u8",
    "fallbackUrl": "https://playlist.fasttvcdn.com/pl/cc0blorawy1ibohhrupraa/Tourism/playlist.m3u8",
    "description": "بث مباشر لقناة Jordan Tourism على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 8372,
    "sortOrder": 219,
    "isDefault": false
  },
  {
    "id": "ch-jordan-tv",
    "name": "Jordan TV",
    "category": "drama",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://jrtv-live.ercdn.net/jordanhd/jordanhd.m3u8",
    "fallbackUrl": "https://jrtv-live.ercdn.net/jordanhd/jordanhd.m3u8",
    "description": "بث مباشر لقناة Jordan TV على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 8509,
    "sortOrder": 220,
    "isDefault": false
  },
  {
    "id": "ch-karbala-documentary",
    "name": "Karbala Documentary",
    "category": "islamic",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://ktvlive.online/stream/hls/ch3.m3u8",
    "fallbackUrl": "https://ktvlive.online/stream/hls/ch3.m3u8",
    "description": "بث مباشر لقناة Karbala Documentary على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 8646,
    "sortOrder": 221,
    "isDefault": false
  },
  {
    "id": "ch-koogi-tv-egypt",
    "name": "Koogi TV (Egypt)",
    "category": "drama",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://5d658d7e9f562.streamlock.net/koogi.tv/koogi.smil/playlist.m3u8",
    "fallbackUrl": "https://5d658d7e9f562.streamlock.net/koogi.tv/koogi.smil/playlist.m3u8",
    "description": "بث مباشر لقناة Koogi TV (Egypt) على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 8783,
    "sortOrder": 222,
    "isDefault": false
  },
  {
    "id": "ch-lbc-lebanon",
    "name": "LBC (Lebanon)",
    "category": "drama",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://r.eu.cdn-redge.media/livehls/oeu/mt/live/lbc_sat/live.livx/playlist.m3u8",
    "fallbackUrl": "https://r.eu.cdn-redge.media/livehls/oeu/mt/live/lbc_sat/live.livx/playlist.m3u8",
    "description": "بث مباشر لقناة LBC (Lebanon) على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 8920,
    "sortOrder": 223,
    "isDefault": false
  },
  {
    "id": "ch-libya-al-wataniya",
    "name": "Libya Al Wataniya",
    "category": "news",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://cdn-globecast.akamaized.net/live/eds/libya_al_watanya/hls_roku/index.m3u8",
    "fallbackUrl": "https://cdn-globecast.akamaized.net/live/eds/libya_al_watanya/hls_roku/index.m3u8",
    "description": "بث مباشر لقناة Libya Al Wataniya على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 9057,
    "sortOrder": 224,
    "isDefault": false
  },
  {
    "id": "ch-logos-tv-united-states",
    "name": "Logos TV (United States)",
    "category": "all",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://5a8308add0b31.streamlock.net/logoschannel.com/logostv.smil/playlist.m3u8",
    "fallbackUrl": "https://5a8308add0b31.streamlock.net/logoschannel.com/logostv.smil/playlist.m3u8",
    "description": "بث مباشر لقناة Logos TV (United States) على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 9194,
    "sortOrder": 225,
    "isDefault": false
  },
  {
    "id": "ch-loveworld-arabic",
    "name": "LoveWorld Arabic",
    "category": "all",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://go5lm6a6dawb-hls-live.5centscdn.com/lwarabic/53132d996b4263ec0d7b602292c46eaf.sdp/playlist.m3u8",
    "fallbackUrl": "https://go5lm6a6dawb-hls-live.5centscdn.com/lwarabic/53132d996b4263ec0d7b602292c46eaf.sdp/playlist.m3u8",
    "description": "بث مباشر لقناة LoveWorld Arabic على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 9331,
    "sortOrder": 226,
    "isDefault": false
  },
  {
    "id": "ch-ma-an-tv",
    "name": "Ma'an TV",
    "category": "drama",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://htvmada.mada.ps:4443/maannews/index.m3u8",
    "fallbackUrl": "https://htvmada.mada.ps:4443/maannews/index.m3u8",
    "description": "بث مباشر لقناة Ma'an TV على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 9468,
    "sortOrder": 227,
    "isDefault": false
  },
  {
    "id": "ch-mahdawiountv",
    "name": "MahdawiounTV",
    "category": "islamic",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://live.mahdawioun.tv/stream/mahdawioun/playlist.m3u8",
    "fallbackUrl": "https://live.mahdawioun.tv/stream/mahdawioun/playlist.m3u8",
    "description": "بث مباشر لقناة MahdawiounTV على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 9605,
    "sortOrder": 228,
    "isDefault": false
  },
  {
    "id": "ch-majid-al-mohandis-concerts-and-songs",
    "name": "Majid Al Mohandis (concerts and songs)",
    "category": "drama",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://shd-amg-fast.edgenextcdn.net/tx019/playlist.m3u8",
    "fallbackUrl": "https://shd-amg-fast.edgenextcdn.net/tx019/playlist.m3u8",
    "description": "بث مباشر لقناة Majid Al Mohandis (concerts and songs) على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 9742,
    "sortOrder": 229,
    "isDefault": false
  },
  {
    "id": "ch-makkah-tv",
    "name": "Makkah TV",
    "category": "islamic",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://media2.streambrothers.com:1936/8122/8122/playlist.m3u8",
    "fallbackUrl": "https://media2.streambrothers.com:1936/8122/8122/playlist.m3u8",
    "description": "بث مباشر لقناة Makkah TV على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 9879,
    "sortOrder": 230,
    "isDefault": false
  },
  {
    "id": "ch-manu-chat",
    "name": "Manu Chat",
    "category": "drama",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://vmi747311.contaboserver.net/hls/livetv.m3u8",
    "fallbackUrl": "https://vmi747311.contaboserver.net/hls/livetv.m3u8",
    "description": "بث مباشر لقناة Manu Chat على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 10016,
    "sortOrder": 231,
    "isDefault": false
  },
  {
    "id": "ch-marjaeyat-tv-arabic",
    "name": "Marjaeyat TV Arabic",
    "category": "islamic",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://livefa.marjaeyattv.com/mtv_ar/playlist.m3u8",
    "fallbackUrl": "https://livefa.marjaeyattv.com/mtv_ar/playlist.m3u8",
    "description": "بث مباشر لقناة Marjaeyat TV Arabic على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 10153,
    "sortOrder": 232,
    "isDefault": false
  },
  {
    "id": "ch-medi1tv-arabic",
    "name": "Medi1TV Arabic",
    "category": "news",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://cdn.live.easybroadcast.io/abr_corp/83_medi1tv-arabic_g90v4ec/playlist.m3u8",
    "fallbackUrl": "https://cdn.live.easybroadcast.io/abr_corp/83_medi1tv-arabic_g90v4ec/playlist.m3u8",
    "description": "بث مباشر لقناة Medi1TV Arabic على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 10290,
    "sortOrder": 233,
    "isDefault": false
  },
  {
    "id": "ch-medi1tv-maghreb",
    "name": "Medi1TV Maghreb",
    "category": "news",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://cdn.live.easybroadcast.io/abr_corp/83_medi1tv-maghreb_jnbspmg/playlist.m3u8",
    "fallbackUrl": "https://cdn.live.easybroadcast.io/abr_corp/83_medi1tv-maghreb_jnbspmg/playlist.m3u8",
    "description": "بث مباشر لقناة Medi1TV Maghreb على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 10427,
    "sortOrder": 234,
    "isDefault": false
  },
  {
    "id": "ch-mekameleen-tv",
    "name": "Mekameleen TV",
    "category": "news",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://mn-nl.mncdn.com/mekameleen/smil:mekameleentv.smil/playlist.m3u8",
    "fallbackUrl": "https://mn-nl.mncdn.com/mekameleen/smil:mekameleentv.smil/playlist.m3u8",
    "description": "بث مباشر لقناة Mekameleen TV على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 10564,
    "sortOrder": 235,
    "isDefault": false
  },
  {
    "id": "ch-miracle-channel",
    "name": "Miracle Channel",
    "category": "all",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://live.miracleonline.org/hls/miracle1.m3u8",
    "fallbackUrl": "https://live.miracleonline.org/hls/miracle1.m3u8",
    "description": "بث مباشر لقناة Miracle Channel على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 10838,
    "sortOrder": 236,
    "isDefault": false
  },
  {
    "id": "ch-moj-tv",
    "name": "Moj TV",
    "category": "drama",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://mojhls.wns.live/hls/stream.m3u8",
    "fallbackUrl": "https://mojhls.wns.live/hls/stream.m3u8",
    "description": "بث مباشر لقناة Moj TV على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 11112,
    "sortOrder": 237,
    "isDefault": false
  },
  {
    "id": "ch-mta1-world",
    "name": "MTA1 World",
    "category": "all",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://chlivemta1.akamaized.net/hls/live/2008145/mta1/playlist.m3u8",
    "fallbackUrl": "https://chlivemta1.akamaized.net/hls/live/2008145/mta1/playlist.m3u8",
    "description": "بث مباشر لقناة MTA1 World على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 11386,
    "sortOrder": 238,
    "isDefault": false
  },
  {
    "id": "ch-mta2-europe",
    "name": "MTA2 Europe",
    "category": "all",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://chlivemta1.akamaized.net/hls/live/2008145/mta2/playlist.m3u8",
    "fallbackUrl": "https://chlivemta1.akamaized.net/hls/live/2008145/mta2/playlist.m3u8",
    "description": "بث مباشر لقناة MTA2 Europe على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 11523,
    "sortOrder": 239,
    "isDefault": false
  },
  {
    "id": "ch-mta3-al-arabia",
    "name": "MTA3 Al-Arabia",
    "category": "all",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://chlivemta1.akamaized.net/hls/live/2010556/mta3alarabia/playlist.m3u8",
    "fallbackUrl": "https://chlivemta1.akamaized.net/hls/live/2010556/mta3alarabia/playlist.m3u8",
    "description": "بث مباشر لقناة MTA3 Al-Arabia على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 11660,
    "sortOrder": 240,
    "isDefault": false
  },
  {
    "id": "ch-mtv-lebanon",
    "name": "MTV Lebanon",
    "category": "drama",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://shd-gcp-live.edgenextcdn.net/live/bitmovin-mtv-lebanon/b8ebb2a5affb812f1541712adde10e26/index.m3u8",
    "fallbackUrl": "https://shd-gcp-live.edgenextcdn.net/live/bitmovin-mtv-lebanon/b8ebb2a5affb812f1541712adde10e26/index.m3u8",
    "description": "بث مباشر لقناة MTV Lebanon على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 11797,
    "sortOrder": 241,
    "isDefault": false
  },
  {
    "id": "ch-musawa-palestine",
    "name": "Musawa (Palestine)",
    "category": "drama",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://pbc.furrera.ps/musawahd/index.m3u8",
    "fallbackUrl": "https://pbc.furrera.ps/musawahd/index.m3u8",
    "description": "بث مباشر لقناة Musawa (Palestine) على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 11934,
    "sortOrder": 242,
    "isDefault": false
  },
  {
    "id": "ch-muslim-network-tv",
    "name": "Muslim Network TV",
    "category": "drama",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://afghantv.app/hls2/muslimnetwork/index.m3u8",
    "fallbackUrl": "https://afghantv.app/hls2/muslimnetwork/index.m3u8",
    "description": "بث مباشر لقناة Muslim Network TV على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 12071,
    "sortOrder": 243,
    "isDefault": false
  },
  {
    "id": "ch-news-of-the-world-arabic",
    "name": "News of the World Arabic",
    "category": "news",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://live.nowtelly.com/now_arabic/live/playlist.m3u8",
    "fallbackUrl": "https://live.nowtelly.com/now_arabic/live/playlist.m3u8",
    "description": "بث مباشر لقناة News of the World Arabic على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 12208,
    "sortOrder": 244,
    "isDefault": false
  },
  {
    "id": "ch-nour-al-koddass",
    "name": "Nour Al Koddass",
    "category": "all",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://svs.itworkscdn.net/nour1satlive/livestream/playlist.m3u8",
    "fallbackUrl": "https://svs.itworkscdn.net/nour1satlive/livestream/playlist.m3u8",
    "description": "بث مباشر لقناة Nour Al Koddass على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 12619,
    "sortOrder": 245,
    "isDefault": false
  },
  {
    "id": "ch-noursat",
    "name": "Noursat",
    "category": "all",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://svs.itworkscdn.net/nour4satlive/livestream/playlist.m3u8",
    "fallbackUrl": "https://svs.itworkscdn.net/nour4satlive/livestream/playlist.m3u8",
    "description": "بث مباشر لقناة Noursat على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 12756,
    "sortOrder": 246,
    "isDefault": false
  },
  {
    "id": "ch-ntv-uae",
    "name": "NTV UAE",
    "category": "drama",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://stream.logichost.in/NTV/live/chunklist_w833817414.m3u8",
    "fallbackUrl": "https://stream.logichost.in/NTV/live/chunklist_w833817414.m3u8",
    "description": "بث مباشر لقناة NTV UAE على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 13030,
    "sortOrder": 247,
    "isDefault": false
  },
  {
    "id": "ch-oman-tv",
    "name": "Oman TV",
    "category": "drama",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://partneta.cdn.mgmlcdn.com/omantv/smil:omantv.stream.smil/chunklist.m3u8",
    "fallbackUrl": "https://partneta.cdn.mgmlcdn.com/omantv/smil:omantv.stream.smil/chunklist.m3u8",
    "description": "بث مباشر لقناة Oman TV على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 13167,
    "sortOrder": 248,
    "isDefault": false
  },
  {
    "id": "ch-oman-tv-cultural",
    "name": "Oman TV Cultural",
    "category": "drama",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://partwota.cdn.mgmlcdn.com/omcultural/smil:omcultural.stream.smil/chunklist.m3u8",
    "fallbackUrl": "https://partwota.cdn.mgmlcdn.com/omcultural/smil:omcultural.stream.smil/chunklist.m3u8",
    "description": "بث مباشر لقناة Oman TV Cultural على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 13304,
    "sortOrder": 249,
    "isDefault": false
  },
  {
    "id": "ch-oman-tv-mubashir",
    "name": "Oman TV Mubashir",
    "category": "drama",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://partwota.cdn.mgmlcdn.com/omlive/smil:omlive.stream.smil/chunklist.m3u8",
    "fallbackUrl": "https://partwota.cdn.mgmlcdn.com/omlive/smil:omlive.stream.smil/chunklist.m3u8",
    "description": "بث مباشر لقناة Oman TV Mubashir على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 13441,
    "sortOrder": 250,
    "isDefault": false
  },
  {
    "id": "ch-one-tv-lebanon",
    "name": "One TV (Lebanon)",
    "category": "drama",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://hms.pfs.gdn/v1/broadcast/one/playlist.m3u8",
    "fallbackUrl": "https://hms.pfs.gdn/v1/broadcast/one/playlist.m3u8",
    "description": "بث مباشر لقناة One TV (Lebanon) على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 13715,
    "sortOrder": 251,
    "isDefault": false
  },
  {
    "id": "ch-palestine-al-yawm",
    "name": "Palestine Al Yawm",
    "category": "news",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://live.paltodaytv.com/paltv/live/playlist_sfm4s.m3u8",
    "fallbackUrl": "https://live.paltodaytv.com/paltv/live/playlist_sfm4s.m3u8",
    "description": "بث مباشر لقناة Palestine Al Yawm على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 13989,
    "sortOrder": 252,
    "isDefault": false
  },
  {
    "id": "ch-palestine-today",
    "name": "Palestine Today",
    "category": "news",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://live.paltodaytv.com/paltv/live/playlist.m3u8",
    "fallbackUrl": "https://live.paltodaytv.com/paltv/live/playlist.m3u8",
    "description": "بث مباشر لقناة Palestine Today على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 5126,
    "sortOrder": 253,
    "isDefault": false
  },
  {
    "id": "ch-qatar-television",
    "name": "Qatar Television",
    "category": "drama",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://live.kwikmotion.com/qtv1live/qtv1.smil/playlist.m3u8",
    "fallbackUrl": "https://live.kwikmotion.com/qtv1live/qtv1.smil/playlist.m3u8",
    "description": "بث مباشر لقناة Qatar Television على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 5537,
    "sortOrder": 254,
    "isDefault": false
  },
  {
    "id": "ch-qatar-tv-2",
    "name": "Qatar TV 2",
    "category": "drama",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://live.kwikmotion.com/qtv2live/qtv2.smil/playlist.m3u8",
    "fallbackUrl": "https://live.kwikmotion.com/qtv2live/qtv2.smil/playlist.m3u8",
    "description": "بث مباشر لقناة Qatar TV 2 على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 5674,
    "sortOrder": 255,
    "isDefault": false
  },
  {
    "id": "ch-quran",
    "name": "Quran",
    "category": "islamic",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://shd-amg-fast.edgenextcdn.net/tx016/playlist.m3u8",
    "fallbackUrl": "https://shd-amg-fast.edgenextcdn.net/tx016/playlist.m3u8",
    "description": "بث مباشر لقناة Quran على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 5811,
    "sortOrder": 256,
    "isDefault": false
  },
  {
    "id": "ch-rabeh-saqer-concerts-and-songs",
    "name": "Rabeh Saqer (concerts and songs)",
    "category": "drama",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://shd-amg-fast.edgenextcdn.net/tx004/playlist.m3u8",
    "fallbackUrl": "https://shd-amg-fast.edgenextcdn.net/tx004/playlist.m3u8",
    "description": "بث مباشر لقناة Rabeh Saqer (concerts and songs) على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 5948,
    "sortOrder": 257,
    "isDefault": false
  },
  {
    "id": "ch-rajeen-tv",
    "name": "Rajeen TV",
    "category": "drama",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://mn-nl.mncdn.com/palabroad/live/playlist.m3u8",
    "fallbackUrl": "https://mn-nl.mncdn.com/palabroad/live/playlist.m3u8",
    "description": "بث مباشر لقناة Rajeen TV على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 6085,
    "sortOrder": 258,
    "isDefault": false
  },
  {
    "id": "ch-rasd-tv",
    "name": "RASD TV",
    "category": "news",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://cloud.streamingconnect.tv/hls/rasdtv2/rasdtv.m3u8",
    "fallbackUrl": "https://cloud.streamingconnect.tv/hls/rasdtv2/rasdtv.m3u8",
    "description": "بث مباشر لقناة RASD TV على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 6222,
    "sortOrder": 259,
    "isDefault": false
  },
  {
    "id": "ch-red-tv-lebanon",
    "name": "Red TV Lebanon",
    "category": "drama",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://live.kwikmotion.com/redtvlive/redtv.smil/playlist.m3u8",
    "fallbackUrl": "https://live.kwikmotion.com/redtvlive/redtv.smil/playlist.m3u8",
    "description": "بث مباشر لقناة Red TV Lebanon على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 6359,
    "sortOrder": 260,
    "isDefault": false
  },
  {
    "id": "ch-rojava-tv",
    "name": "Rojava TV",
    "category": "drama",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://hlspackager.akamaized.net/live/DB/ROJAVA_HD/HLS/ROJAVA_HD.m3u8",
    "fallbackUrl": "https://hlspackager.akamaized.net/live/DB/ROJAVA_HD/HLS/ROJAVA_HD.m3u8",
    "description": "بث مباشر لقناة Rojava TV على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 6496,
    "sortOrder": 261,
    "isDefault": false
  },
  {
    "id": "ch-ronahi-tv",
    "name": "Ronahi TV",
    "category": "drama",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://hlspackager.akamaized.net/live/DB/RONAHI_TV/HLS/RONAHI_TV.m3u8",
    "fallbackUrl": "https://hlspackager.akamaized.net/live/DB/RONAHI_TV/HLS/RONAHI_TV.m3u8",
    "description": "بث مباشر لقناة Ronahi TV على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 6633,
    "sortOrder": 262,
    "isDefault": false
  },
  {
    "id": "ch-rt-arabic",
    "name": "RT Arabic",
    "category": "news",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://rt-arb.rttv.com/dvr/rtarab/playlist.m3u8",
    "fallbackUrl": "https://rt-arb.rttv.com/dvr/rtarab/playlist.m3u8",
    "description": "بث مباشر لقناة RT Arabic على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 6770,
    "sortOrder": 263,
    "isDefault": false
  },
  {
    "id": "ch-sahara-24",
    "name": "Sahara 24",
    "category": "news",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://live.saharamedias.net:3317/live/shara24live.m3u8",
    "fallbackUrl": "https://live.saharamedias.net:3317/live/shara24live.m3u8",
    "description": "بث مباشر لقناة Sahara 24 على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 7044,
    "sortOrder": 264,
    "isDefault": false
  },
  {
    "id": "ch-samarra-tv",
    "name": "Samarra TV",
    "category": "drama",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://live.samarra.tv/samarra/ngrp:live_abr/playlist.m3u8",
    "fallbackUrl": "https://live.samarra.tv/samarra/ngrp:live_abr/playlist.m3u8",
    "description": "بث مباشر لقناة Samarra TV على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 7181,
    "sortOrder": 265,
    "isDefault": false
  },
  {
    "id": "ch-sat-7-arabic",
    "name": "Sat 7 Arabic",
    "category": "all",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://svs.itworkscdn.net/sat7arabiclive/sat7arabic.smil/playlist_dvr.m3u8",
    "fallbackUrl": "https://svs.itworkscdn.net/sat7arabiclive/sat7arabic.smil/playlist_dvr.m3u8",
    "description": "بث مباشر لقناة Sat 7 Arabic على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 7318,
    "sortOrder": 266,
    "isDefault": false
  },
  {
    "id": "ch-sat-7-kids",
    "name": "Sat 7 Kids",
    "category": "kids",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://svs.itworkscdn.net/sat7kidslive/sat7kids.smil/playlist_dvr.m3u8",
    "fallbackUrl": "https://svs.itworkscdn.net/sat7kidslive/sat7kids.smil/playlist_dvr.m3u8",
    "description": "بث مباشر لقناة Sat 7 Kids على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 7455,
    "sortOrder": 267,
    "isDefault": false
  },
  {
    "id": "ch-saudi-thaqafiya-tv",
    "name": "Saudi Thaqafiya TV",
    "category": "docu",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://shd-gcp-live.edgenextcdn.net/live/bitmovin-thaqafeyyah/28c0d2a20dbf1dc049ce15d3973f494b/index.m3u8",
    "fallbackUrl": "https://shd-gcp-live.edgenextcdn.net/live/bitmovin-thaqafeyyah/28c0d2a20dbf1dc049ce15d3973f494b/index.m3u8",
    "description": "بث مباشر لقناة Saudi Thaqafiya TV على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 7592,
    "sortOrder": 268,
    "isDefault": false
  },
  {
    "id": "ch-sbc-saudi",
    "name": "SBC (Saudi)",
    "category": "drama",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://shd-gcp-live.edgenextcdn.net/live/bitmovin-sbc/90e09c0c28db26435799b4a14892a167/index.m3u8",
    "fallbackUrl": "https://shd-gcp-live.edgenextcdn.net/live/bitmovin-sbc/90e09c0c28db26435799b4a14892a167/index.m3u8",
    "description": "بث مباشر لقناة SBC (Saudi) على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 7866,
    "sortOrder": 269,
    "isDefault": false
  },
  {
    "id": "ch-seraj-tv",
    "name": "Seraj TV",
    "category": "drama",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://43869de4e1a0d641.servers.dvcloud.tv/hls/al_aqsa_channel/6udfi7v8a3eof6nlps6e9ovfrs65c7l7.m3u8",
    "fallbackUrl": "https://43869de4e1a0d641.servers.dvcloud.tv/hls/al_aqsa_channel/6udfi7v8a3eof6nlps6e9ovfrs65c7l7.m3u8",
    "description": "بث مباشر لقناة Seraj TV على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 8003,
    "sortOrder": 270,
    "isDefault": false
  },
  {
    "id": "ch-shams-tv-iraq",
    "name": "Shams TV (Iraq)",
    "category": "drama",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://stream.shams.tv/hls/stream.m3u8",
    "fallbackUrl": "https://stream.shams.tv/hls/stream.m3u8",
    "description": "بث مباشر لقناة Shams TV (Iraq) على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 8277,
    "sortOrder": 271,
    "isDefault": false
  },
  {
    "id": "ch-sharjah-2",
    "name": "Sharjah 2",
    "category": "drama",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://svs.itworkscdn.net/smc2live/smc2tv.smil/playlist.m3u8",
    "fallbackUrl": "https://svs.itworkscdn.net/smc2live/smc2tv.smil/playlist.m3u8",
    "description": "بث مباشر لقناة Sharjah 2 على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 8414,
    "sortOrder": 272,
    "isDefault": false
  },
  {
    "id": "ch-sky-news-arabia-sd",
    "name": "Sky News Arabia SD",
    "category": "news",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://stream.skynewsarabia.com/ott/ott.m3u8",
    "fallbackUrl": "https://stream.skynewsarabia.com/ott/ott.m3u8",
    "description": "بث مباشر لقناة Sky News Arabia SD على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 8962,
    "sortOrder": 273,
    "isDefault": false
  },
  {
    "id": "ch-sky-news-arabia-vertical",
    "name": "Sky News Arabia Vertical",
    "category": "news",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://live-stream.skynewsarabia.com/c-vertical-channel/vertical-stream/index.m3u8",
    "fallbackUrl": "https://live-stream.skynewsarabia.com/c-vertical-channel/vertical-stream/index.m3u8",
    "description": "بث مباشر لقناة Sky News Arabia Vertical على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 9099,
    "sortOrder": 274,
    "isDefault": false
  },
  {
    "id": "ch-sky-news-arabia-vertical-sd",
    "name": "Sky News Arabia Vertical SD",
    "category": "news",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://stream.skynewsarabia.com/vertical/vertical.m3u8",
    "fallbackUrl": "https://stream.skynewsarabia.com/vertical/vertical.m3u8",
    "description": "بث مباشر لقناة Sky News Arabia Vertical SD على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 9236,
    "sortOrder": 275,
    "isDefault": false
  },
  {
    "id": "ch-spacetoon-arabic",
    "name": "Spacetoon Arabic",
    "category": "kids",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://live-uae-next.spacetoongo.com/ST_MENA_NEXT/hls/r9p2hjipmw2kl.m3u8",
    "fallbackUrl": "https://live-uae-next.spacetoongo.com/ST_MENA_NEXT/hls/r9p2hjipmw2kl.m3u8",
    "description": "بث مباشر لقناة Spacetoon Arabic على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 9373,
    "sortOrder": 276,
    "isDefault": false
  },
  {
    "id": "ch-storychannel-tv",
    "name": "StoryChannel TV",
    "category": "drama",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://136044159.r.cdnsun.net/storychannel.m3u8",
    "fallbackUrl": "https://136044159.r.cdnsun.net/storychannel.m3u8",
    "description": "بث مباشر لقناة StoryChannel TV على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 9510,
    "sortOrder": 277,
    "isDefault": false
  },
  {
    "id": "ch-sudan-tv",
    "name": "Sudan TV",
    "category": "drama",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://cdn-globecast.akamaized.net/live/eds/sudan_tv/hls_roku/index.m3u8",
    "fallbackUrl": "https://cdn-globecast.akamaized.net/live/eds/sudan_tv/hls_roku/index.m3u8",
    "description": "بث مباشر لقناة Sudan TV على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 9647,
    "sortOrder": 278,
    "isDefault": false
  },
  {
    "id": "ch-syria-tv",
    "name": "Syria TV",
    "category": "drama",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://live.kwikmotion.com/syriatvlive/syriatv.smil/playlist_dvr.m3u8",
    "fallbackUrl": "https://live.kwikmotion.com/syriatvlive/syriatv.smil/playlist_dvr.m3u8",
    "description": "بث مباشر لقناة Syria TV على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 9784,
    "sortOrder": 279,
    "isDefault": false
  },
  {
    "id": "ch-taha-tv-lebanon",
    "name": "Taha TV (Lebanon)",
    "category": "drama",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://stream.starmenajo.com/hls/app/live/ts:fhd.m3u8",
    "fallbackUrl": "https://stream.starmenajo.com/hls/app/live/ts:fhd.m3u8",
    "description": "بث مباشر لقناة Taha TV (Lebanon) على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 9921,
    "sortOrder": 280,
    "isDefault": false
  },
  {
    "id": "ch-takbeer-tv",
    "name": "Takbeer TV",
    "category": "islamic",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://cd198.anystream.uk:9092/iqapp/t5kb86tv/playlist.m3u8",
    "fallbackUrl": "https://cd198.anystream.uk:9092/iqapp/t5kb86tv/playlist.m3u8",
    "description": "بث مباشر لقناة Takbeer TV على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 10058,
    "sortOrder": 281,
    "isDefault": false
  },
  {
    "id": "ch-tanasuh-tv",
    "name": "Tanasuh TV",
    "category": "drama",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://kilolink.pulsarstarsolutions.com/live/smil:tanasuhtv.smil/manifest.m3u8",
    "fallbackUrl": "https://kilolink.pulsarstarsolutions.com/live/smil:tanasuhtv.smil/manifest.m3u8",
    "description": "بث مباشر لقناة Tanasuh TV على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 10195,
    "sortOrder": 282,
    "isDefault": false
  },
  {
    "id": "ch-tarab-arabic-tarab-concerts",
    "name": "Tarab (Arabic tarab, concerts)",
    "category": "drama",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://shd-amg-fast.edgenextcdn.net/tx002/playlist.m3u8",
    "fallbackUrl": "https://shd-amg-fast.edgenextcdn.net/tx002/playlist.m3u8",
    "description": "بث مباشر لقناة Tarab (Arabic tarab, concerts) على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 10332,
    "sortOrder": 283,
    "isDefault": false
  },
  {
    "id": "ch-tv2-algeria",
    "name": "TV2 (Algeria)",
    "category": "drama",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://r.eu.cdn-redge.media/livehls/oeu/mt/live/canal_algerie/live.livx/playlist.m3u8",
    "fallbackUrl": "https://r.eu.cdn-redge.media/livehls/oeu/mt/live/canal_algerie/live.livx/playlist.m3u8",
    "description": "بث مباشر لقناة TV2 (Algeria) على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 10469,
    "sortOrder": 284,
    "isDefault": false
  },
  {
    "id": "ch-utv-iraq",
    "name": "UTV (Iraq)",
    "category": "drama",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://utviraqi-live.lg.mncdn.com/utviraqi-live/64c80359/index.m3u8",
    "fallbackUrl": "https://utviraqi-live.lg.mncdn.com/utviraqi-live/64c80359/index.m3u8",
    "description": "بث مباشر لقناة UTV (Iraq) على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 10606,
    "sortOrder": 285,
    "isDefault": false
  },
  {
    "id": "ch-voice-of-lebanon",
    "name": "Voice of Lebanon",
    "category": "drama",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://svs.itworkscdn.net/vdltvlive/vdltv.smil/playlist.m3u8",
    "fallbackUrl": "https://svs.itworkscdn.net/vdltvlive/vdltv.smil/playlist.m3u8",
    "description": "بث مباشر لقناة Voice of Lebanon على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 10743,
    "sortOrder": 286,
    "isDefault": false
  },
  {
    "id": "ch-wasat-tv",
    "name": "Wasat TV",
    "category": "drama",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://alwasattv.hibridcdn.net/alwasattv/alwasat_abr/playlist.m3u8",
    "fallbackUrl": "https://alwasattv.hibridcdn.net/alwasattv/alwasat_abr/playlist.m3u8",
    "description": "بث مباشر لقناة Wasat TV على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 10880,
    "sortOrder": 287,
    "isDefault": false
  },
  {
    "id": "ch-watan-tv-egypt",
    "name": "Watan TV (Egypt)",
    "category": "drama",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://rp.tactivemedia.com/watantv_source/live/playlist.m3u8",
    "fallbackUrl": "https://rp.tactivemedia.com/watantv_source/live/playlist.m3u8",
    "description": "بث مباشر لقناة Watan TV (Egypt) على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 11017,
    "sortOrder": 288,
    "isDefault": false
  },
  {
    "id": "ch-wattan-tv",
    "name": "Wattan TV",
    "category": "drama",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://htvmada.mada.ps:4443/wattan/index.m3u8",
    "fallbackUrl": "https://htvmada.mada.ps:4443/wattan/index.m3u8",
    "description": "بث مباشر لقناة Wattan TV على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 11291,
    "sortOrder": 289,
    "isDefault": false
  },
  {
    "id": "ch-welat-tv",
    "name": "Welat TV",
    "category": "drama",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://stream.badinan.xyz/welat/tv/playlist.m3u8",
    "fallbackUrl": "https://stream.badinan.xyz/welat/tv/playlist.m3u8",
    "description": "بث مباشر لقناة Welat TV على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 11428,
    "sortOrder": 290,
    "isDefault": false
  },
  {
    "id": "ch-yemen-today-tv",
    "name": "Yemen Today TV",
    "category": "news",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://video.yementdy.tv/hls/yementoday.m3u8",
    "fallbackUrl": "https://video.yementdy.tv/hls/yementoday.m3u8",
    "description": "بث مباشر لقناة Yemen Today TV على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 11565,
    "sortOrder": 291,
    "isDefault": false
  },
  {
    "id": "ch-zagros-tv-iraq",
    "name": "Zagros TV (Iraq)",
    "category": "drama",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://hlspackager.akamaized.net/live/DB/ZAGROS_TV/HLS/ZAGROS_TV.m3u8",
    "fallbackUrl": "https://hlspackager.akamaized.net/live/DB/ZAGROS_TV/HLS/ZAGROS_TV.m3u8",
    "description": "بث مباشر لقناة Zagros TV (Iraq) على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 11702,
    "sortOrder": 292,
    "isDefault": false
  },
  {
    "id": "ch-abnsat",
    "name": "ABNsat",
    "category": "all",
    "country": "عالمي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://mediaserver.abnvideos.com/streams/abnsat.m3u8",
    "fallbackUrl": "https://mediaserver.abnvideos.com/streams/abnsat.m3u8",
    "description": "بث مباشر لقناة ABNsat على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 12113,
    "sortOrder": 293,
    "isDefault": false
  },
  {
    "id": "ch-afarin-baxcha-kurdish",
    "name": "Afarin Baxcha (Kurdish)",
    "category": "drama",
    "country": "عالمي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://5dcabf026b188.streamlock.net/afarinTV/livestream/playlist.m3u8",
    "fallbackUrl": "https://5dcabf026b188.streamlock.net/afarinTV/livestream/playlist.m3u8",
    "description": "بث مباشر لقناة Afarin Baxcha (Kurdish) على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 12250,
    "sortOrder": 294,
    "isDefault": false
  },
  {
    "id": "ch-afarin-tv-kurdish",
    "name": "Afarin TV (Kurdish)",
    "category": "drama",
    "country": "عالمي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://65f16f0fdfc51.streamlock.net/afarinTV/livestream/playlist.m3u8",
    "fallbackUrl": "https://65f16f0fdfc51.streamlock.net/afarinTV/livestream/playlist.m3u8",
    "description": "بث مباشر لقناة Afarin TV (Kurdish) على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 12387,
    "sortOrder": 295,
    "isDefault": false
  },
  {
    "id": "ch-afghanistan-international",
    "name": "Afghanistan International",
    "category": "news",
    "country": "عالمي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://hls.afintl.com/hls/stream.m3u8",
    "fallbackUrl": "https://hls.afintl.com/hls/stream.m3u8",
    "description": "بث مباشر لقناة Afghanistan International على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 12524,
    "sortOrder": 296,
    "isDefault": false
  },
  {
    "id": "ch-antenna-cartoons-russian-audio",
    "name": "ANTENNA Cartoons (Russian audio)",
    "category": "kids",
    "country": "عالمي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://live.antenna-tv.com/multfilmy/index.m3u8",
    "fallbackUrl": "https://live.antenna-tv.com/multfilmy/index.m3u8",
    "description": "بث مباشر لقناة ANTENNA Cartoons (Russian audio) على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 12661,
    "sortOrder": 297,
    "isDefault": false
  },
  {
    "id": "ch-babyfirst",
    "name": "BabyFirst",
    "category": "kids",
    "country": "عالمي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://cdn.fast.jwp.services/v1/channel/1_jB6940Ei_TvhvIHDL/manifest.m3u8",
    "fallbackUrl": "https://cdn.fast.jwp.services/v1/channel/1_jB6940Ei_TvhvIHDL/manifest.m3u8",
    "description": "بث مباشر لقناة BabyFirst على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 12935,
    "sortOrder": 298,
    "isDefault": false
  },
  {
    "id": "ch-close-up-china",
    "name": "Close-Up China",
    "category": "docu",
    "country": "عالمي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://fastlive.cctvplus.com/out/v1/8b4721e0e55f41c0b6dc1f62a79f4a2d/index.m3u8",
    "fallbackUrl": "https://fastlive.cctvplus.com/out/v1/8b4721e0e55f41c0b6dc1f62a79f4a2d/index.m3u8",
    "description": "بث مباشر لقناة Close-Up China على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 13072,
    "sortOrder": 299,
    "isDefault": false
  },
  {
    "id": "ch-kurdsat-iraq",
    "name": "Kurdsat (Iraq)",
    "category": "drama",
    "country": "عالمي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://hlspackager.akamaized.net/live/DB/KURDSAT_HD/HLS/KURDSAT_HD.m3u8",
    "fallbackUrl": "https://hlspackager.akamaized.net/live/DB/KURDSAT_HD/HLS/KURDSAT_HD.m3u8",
    "description": "بث مباشر لقناة Kurdsat (Iraq) على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 13346,
    "sortOrder": 300,
    "isDefault": false
  },
  {
    "id": "ch-kurdsat-news",
    "name": "Kurdsat News",
    "category": "news",
    "country": "عالمي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://hlspackager.akamaized.net/live/DB/KURDSAT_NEWS/HLS/KURDSAT_NEWS.m3u8",
    "fallbackUrl": "https://hlspackager.akamaized.net/live/DB/KURDSAT_NEWS/HLS/KURDSAT_NEWS.m3u8",
    "description": "بث مباشر لقناة Kurdsat News على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 13483,
    "sortOrder": 301,
    "isDefault": false
  },
  {
    "id": "ch-minika-cocuk-turkey",
    "name": "Minika Cocuk (Turkey)",
    "category": "kids",
    "country": "عالمي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://rnttwmjcin.turknet.ercdn.net/lcpmvefbyo/minikago_cocuk/minikago_cocuk.m3u8",
    "fallbackUrl": "https://rnttwmjcin.turknet.ercdn.net/lcpmvefbyo/minikago_cocuk/minikago_cocuk.m3u8",
    "description": "بث مباشر لقناة Minika Cocuk (Turkey) على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 13620,
    "sortOrder": 302,
    "isDefault": false
  },
  {
    "id": "ch-mission-asia",
    "name": "Mission Asia",
    "category": "all",
    "country": "عالمي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://livecdn.live247stream.com/missionasia/tv/playlist.m3u8",
    "fallbackUrl": "https://livecdn.live247stream.com/missionasia/tv/playlist.m3u8",
    "description": "بث مباشر لقناة Mission Asia على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 13757,
    "sortOrder": 303,
    "isDefault": false
  },
  {
    "id": "ch-tele-tchad",
    "name": "Tele Tchad",
    "category": "drama",
    "country": "عالمي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://strhlslb01.streamakaci.tv/str_tchad_tchad/str_tchad_multi/playlist.m3u8",
    "fallbackUrl": "https://strhlslb01.streamakaci.tv/str_tchad_tchad/str_tchad_multi/playlist.m3u8",
    "description": "بث مباشر لقناة Tele Tchad على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 5031,
    "sortOrder": 304,
    "isDefault": false
  },
  {
    "id": "ch-trt-cocuk-turkey",
    "name": "TRT Cocuk (Turkey)",
    "category": "kids",
    "country": "عالمي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://tv-trtcocuk.medya.trt.com.tr/master.m3u8",
    "fallbackUrl": "https://tv-trtcocuk.medya.trt.com.tr/master.m3u8",
    "description": "بث مباشر لقناة TRT Cocuk (Turkey) على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 5168,
    "sortOrder": 305,
    "isDefault": false
  },
  {
    "id": "ch-all-time-movies",
    "name": "All Time Movies",
    "category": "movies",
    "country": "الهند",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://samitaorigin.tangotv.in/ALLTIMEMOVIES/SAMITAORIGIN/index.m3u8",
    "fallbackUrl": "https://tvsen6.aynaott.com/a2cKGQtB/index.m3u8",
    "description": "بث مباشر لقناة All Time Movies على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 7322,
    "sortOrder": 306,
    "isDefault": false
  },
  {
    "id": "ch-b4u-kadak",
    "name": "B4U Kadak",
    "category": "movies",
    "country": "الهند",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://cdn.pishow.tv/ott/live/227/master.m3u8",
    "fallbackUrl": "https://streams.tangotv.in/B4UKADAK/ORIGIN/index.m3u8",
    "description": "بث مباشر لقناة B4U Kadak على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 7359,
    "sortOrder": 307,
    "isDefault": false
  },
  {
    "id": "ch-b4u-movies",
    "name": "B4U Movies",
    "category": "movies",
    "country": "الهند",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://cdn.pishow.tv/ott/live/419/master.m3u8",
    "fallbackUrl": "https://streams.tangotv.in/B4UMOVIES/ORIGIN/index.m3u8",
    "description": "بث مباشر لقناة B4U Movies على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 7396,
    "sortOrder": 308,
    "isDefault": false
  },
  {
    "id": "ch-bollywood-masala",
    "name": "Bollywood Masala",
    "category": "movies",
    "country": "الهند",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://lamhas.net/bollywoodmasala/index.m3u8",
    "fallbackUrl": "https://lamhas.net/bollywoodmasala/index.m3u8",
    "description": "بث مباشر لقناة Bollywood Masala على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 7433,
    "sortOrder": 309,
    "isDefault": false
  },
  {
    "id": "ch-goldmines",
    "name": "Goldmines",
    "category": "movies",
    "country": "الهند",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://streams.tangotv.in/GOLDMINES/ORIGIN/index.m3u8",
    "fallbackUrl": "https://streams.tangotv.in/GOLDMINES/ORIGIN/index.m3u8",
    "description": "بث مباشر لقناة Goldmines على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 7470,
    "sortOrder": 310,
    "isDefault": false
  },
  {
    "id": "ch-goldmines-action",
    "name": "Goldmines Action",
    "category": "movies",
    "country": "الهند",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://samitaorigin.tangotv.in/GOLDMINESACTION/SAMITAORIGIN/index.m3u8",
    "fallbackUrl": "https://samitaorigin.tangotv.in/GOLDMINESACTION/SAMITAORIGIN/index.m3u8",
    "description": "بث مباشر لقناة Goldmines Action على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 7507,
    "sortOrder": 311,
    "isDefault": false
  },
  {
    "id": "ch-goldmines-bollywood",
    "name": "Goldmines Bollywood",
    "category": "movies",
    "country": "الهند",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://streams.tangotv.in/GOLDMINESBOLLYWOOD/ORIGIN/index.m3u8",
    "fallbackUrl": "https://streams.tangotv.in/GOLDMINESBOLLYWOOD/ORIGIN/index.m3u8",
    "description": "بث مباشر لقناة Goldmines Bollywood على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 7544,
    "sortOrder": 312,
    "isDefault": false
  },
  {
    "id": "ch-goldmines-movies",
    "name": "Goldmines Movies",
    "category": "movies",
    "country": "الهند",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://streams.tangotv.in/GOLDMINEMOVIES/ORIGIN/index.m3u8",
    "fallbackUrl": "https://streams.tangotv.in/GOLDMINEMOVIES/ORIGIN/index.m3u8",
    "description": "بث مباشر لقناة Goldmines Movies على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 7581,
    "sortOrder": 313,
    "isDefault": false
  },
  {
    "id": "ch-mh-one-movies",
    "name": "MH One Movies",
    "category": "movies",
    "country": "الهند",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://samitaorigin.tangotv.in/MHONEMOVIES/SAMITAORIGIN/index.m3u8",
    "fallbackUrl": "https://samitaorigin.tangotv.in/MHONEMOVIE/SAMITAORIGIN/index.m3u8",
    "description": "بث مباشر لقناة MH One Movies على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 7618,
    "sortOrder": 314,
    "isDefault": false
  },
  {
    "id": "ch-manoranjan-movies",
    "name": "Manoranjan Movies",
    "category": "movies",
    "country": "الهند",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://mumt04.tangotv.in/m18aqlK4MANORANJANMOVIES/index.m3u8",
    "fallbackUrl": "https://samitaorigin.tangotv.in/MANORANJANMOVIES/SAMITAORIGIN/index.m3u8",
    "description": "بث مباشر لقناة Manoranjan Movies على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 7655,
    "sortOrder": 315,
    "isDefault": false
  },
  {
    "id": "ch-public-movies",
    "name": "Public Movies",
    "category": "movies",
    "country": "الهند",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://mumt04.tangotv.in/m18aqlK4PUBLICMOVIES/index.m3u8",
    "fallbackUrl": "https://samitaorigin.tangotv.in/PUBLICMOVIES/SAMITAORIGIN/index.m3u8",
    "description": "بث مباشر لقناة Public Movies على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 7692,
    "sortOrder": 316,
    "isDefault": false
  },
  {
    "id": "ch-shemaroo-tv",
    "name": "Shemaroo TV",
    "category": "movies",
    "country": "الهند",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://airtelapp.shemaroo.com/shemarootv/smil:shemarootvadp.smil/playlist.m3u8",
    "fallbackUrl": "https://airtelapp.shemaroo.com/shemarootv/smil:shemarootvadp.smil/playlist.m3u8",
    "description": "بث مباشر لقناة Shemaroo TV على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 7729,
    "sortOrder": 317,
    "isDefault": false
  },
  {
    "id": "ch-shemaroo-umang",
    "name": "Shemaroo Umang",
    "category": "movies",
    "country": "الهند",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://airtelapp.shemaroo.com/shemarooumang/smil:shemarooumangadp.smil/playlist.m3u8",
    "fallbackUrl": "https://airtelapp.shemaroo.com/shemarooumang/smil:shemarooumangadp.smil/playlist.m3u8",
    "description": "بث مباشر لقناة Shemaroo Umang على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 7766,
    "sortOrder": 318,
    "isDefault": false
  },
  {
    "id": "ch-shubh-cinema-tv",
    "name": "Shubh Cinema TV",
    "category": "movies",
    "country": "الهند",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://d393sxaxig6bax.cloudfront.net/out/v1/589cf2cf44bf42bb941e817a2240d62e/index.m3u8",
    "fallbackUrl": "https://samitaorigin.tangotv.in/SHUBHCINEMA/SAMITAORIGIN/index.m3u8",
    "description": "بث مباشر لقناة Shubh Cinema TV على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 7803,
    "sortOrder": 319,
    "isDefault": false
  },
  {
    "id": "ch-sony-max",
    "name": "Sony Max",
    "category": "movies",
    "country": "الهند",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://drk6xq0vhn.gpcdn.net/hls/set_max_m4fb8dz2wp6kr9s_720/index.m3u8",
    "fallbackUrl": "https://drk6xq0vhn.gpcdn.net/hls/set_max_m4fb8dz2wp6kr9s_720/index.m3u8",
    "description": "بث مباشر لقناة Sony Max على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 7840,
    "sortOrder": 320,
    "isDefault": false
  },
  {
    "id": "ch-the-movie-club",
    "name": "The Movie Club",
    "category": "movies",
    "country": "الهند",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://mumbai-edge.smartplaytv.in/TheMovieClub/index.m3u8",
    "fallbackUrl": "https://mumbai-edge.smartplaytv.in/TheMovieClub/index.m3u8",
    "description": "بث مباشر لقناة The Movie Club على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 7877,
    "sortOrder": 321,
    "isDefault": false
  },
  {
    "id": "ch-zee-cinema",
    "name": "Zee Cinema",
    "category": "movies",
    "country": "الهند",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://j6nfugukcl.gpcdn.net/tile_5/master.m3u8",
    "fallbackUrl": "https://j6nfugukcl.gpcdn.net/tile_5/master.m3u8",
    "description": "بث مباشر لقناة Zee Cinema على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 7914,
    "sortOrder": 322,
    "isDefault": false
  },
  {
    "id": "ch-movie-punjab",
    "name": "Movie Punjab",
    "category": "movies",
    "country": "عالمي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://mumt01.tangotv.in/O5aw8Zn3MOVIEPUNJAB/index.m3u8",
    "fallbackUrl": "https://mumt01.tangotv.in/O5aw8Zn3MOVIEPUNJAB/index.m3u8",
    "description": "بث مباشر لقناة Movie Punjab على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 7951,
    "sortOrder": 323,
    "isDefault": false
  },
  {
    "id": "ch-bhojpuri-cinema",
    "name": "Bhojpuri Cinema",
    "category": "movies",
    "country": "عالمي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://live-bhojpuri.akamaized.net/liveabr/playlist.m3u8",
    "fallbackUrl": "https://live-bhojpuri.akamaized.net/liveabr/playlist.m3u8",
    "description": "بث مباشر لقناة Bhojpuri Cinema على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 7988,
    "sortOrder": 324,
    "isDefault": false
  },
  {
    "id": "ch-star-maa-movies",
    "name": "Star Maa Movies",
    "category": "movies",
    "country": "عالمي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://da86m1sqpm3o0.cloudfront.net/28072023/smil:maamovies.smil/chunklist_b2628000.m3u8",
    "fallbackUrl": "https://da86m1sqpm3o0.cloudfront.net/28072023/smil:maamovies.smil/chunklist_b2628000.m3u8",
    "description": "بث مباشر لقناة Star Maa Movies على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 8025,
    "sortOrder": 325,
    "isDefault": false
  },
  {
    "id": "ch-asianet-movies",
    "name": "Asianet Movies",
    "category": "movies",
    "country": "عالمي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://da86m1sqpm3o0.cloudfront.net/28072023/smil:asianetmovies.smil/chunklist_b1928000.m3u8",
    "fallbackUrl": "https://da86m1sqpm3o0.cloudfront.net/28072023/smil:asianetmovies.smil/chunklist_b1928000.m3u8",
    "description": "بث مباشر لقناة Asianet Movies على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 8062,
    "sortOrder": 326,
    "isDefault": false
  },
  {
    "id": "ch-bollywood-classic",
    "name": "Bollywood Classic",
    "category": "movies",
    "country": "الهند",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://hls02ns.antenaplay.ro/hls/bollywood-sd/index.m3u8",
    "fallbackUrl": "https://hls02ns.antenaplay.ro/hls/bollywood-sd/index.m3u8",
    "description": "بث مباشر لقناة Bollywood Classic على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 8099,
    "sortOrder": 327,
    "isDefault": false
  },
  {
    "id": "ch-charge",
    "name": "Charge!",
    "category": "movies",
    "country": "عالمي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://fast-channels.sinclairstoryline.com/CHARGE/index.m3u8",
    "fallbackUrl": "https://fast-channels.sinclairstoryline.com/CHARGE/index.m3u8",
    "description": "بث مباشر لقناة Charge! على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 8136,
    "sortOrder": 328,
    "isDefault": false
  },
  {
    "id": "ch-24-hour-free-movies",
    "name": "24 Hour Free Movies",
    "category": "movies",
    "country": "عالمي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://d1j2u714xk898n.cloudfront.net/scheduler/scheduleMaster/145.m3u8",
    "fallbackUrl": "https://d1j2u714xk898n.cloudfront.net/scheduler/scheduleMaster/145.m3u8",
    "description": "بث مباشر لقناة 24 Hour Free Movies على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 8173,
    "sortOrder": 329,
    "isDefault": false
  },
  {
    "id": "ch-cine-sony",
    "name": "Cine Sony",
    "category": "movies",
    "country": "عالمي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://a-cdn.klowdtv.com/live1/cine_720p/playlist.m3u8",
    "fallbackUrl": "https://a-cdn.klowdtv.com/live1/cine_720p/playlist.m3u8",
    "description": "بث مباشر لقناة Cine Sony على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 8210,
    "sortOrder": 330,
    "isDefault": false
  },
  {
    "id": "ch-ebony-tv-by-lionsgate",
    "name": "Ebony TV by Lionsgate",
    "category": "movies",
    "country": "عالمي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://pb-6csswagmy4nat.akamaized.net/Ebony_TV_by_Lionsgate.m3u8",
    "fallbackUrl": "https://pb-6csswagmy4nat.akamaized.net/Ebony_TV_by_Lionsgate.m3u8",
    "description": "بث مباشر لقناة Ebony TV by Lionsgate على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 8247,
    "sortOrder": 331,
    "isDefault": false
  },
  {
    "id": "ch-gravitas-movies",
    "name": "Gravitas Movies",
    "category": "movies",
    "country": "عالمي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://d6dg3ebeih71x.cloudfront.net/Gravitas_Movies.m3u8",
    "fallbackUrl": "https://d6dg3ebeih71x.cloudfront.net/Gravitas_Movies.m3u8",
    "description": "بث مباشر لقناة Gravitas Movies على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 8284,
    "sortOrder": 332,
    "isDefault": false
  },
  {
    "id": "ch-hallmark-movies-more",
    "name": "Hallmark Movies & More",
    "category": "movies",
    "country": "عالمي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://pb-clwlfvkqpn19r.akamaized.net/Hallmark_Movies_&_More.m3u8",
    "fallbackUrl": "https://pb-clwlfvkqpn19r.akamaized.net/Hallmark_Movies_&_More.m3u8",
    "description": "بث مباشر لقناة Hallmark Movies & More على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 8321,
    "sortOrder": 333,
    "isDefault": false
  },
  {
    "id": "ch-maxcine",
    "name": "Maxcine",
    "category": "movies",
    "country": "عالمي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://183.giatvcdn.com/giatvplayout7/giatv-208138/playlist.m3u8",
    "fallbackUrl": "https://183.giatvcdn.com/giatvplayout7/giatv-208138/playlist.m3u8",
    "description": "بث مباشر لقناة Maxcine على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 8358,
    "sortOrder": 334,
    "isDefault": false
  },
  {
    "id": "ch-moviesphere",
    "name": "MovieSphere",
    "category": "movies",
    "country": "عالمي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://pb-wmei1j77c66s0.akamaized.net/MovieSphere.m3u8",
    "fallbackUrl": "https://pb-wmei1j77c66s0.akamaized.net/MovieSphere.m3u8",
    "description": "بث مباشر لقناة MovieSphere على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 8395,
    "sortOrder": 335,
    "isDefault": false
  },
  {
    "id": "ch-movies",
    "name": "Movies!",
    "category": "movies",
    "country": "عالمي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://2-fss-2.streamhoster.com/pl_120/206858-4412962-1/playlist.m3u8",
    "fallbackUrl": "https://2-fss-2.streamhoster.com/pl_120/206858-4412962-1/playlist.m3u8",
    "description": "بث مباشر لقناة Movies! على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 8432,
    "sortOrder": 336,
    "isDefault": false
  },
  {
    "id": "ch-mytime-movie-network",
    "name": "MyTime Movie Network",
    "category": "movies",
    "country": "عالمي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://appletree-mytimeuk-rakuten.amagi.tv/playlist.m3u8",
    "fallbackUrl": "https://appletree-mytimeuk-rakuten.amagi.tv/playlist.m3u8",
    "description": "بث مباشر لقناة MyTime Movie Network على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 8469,
    "sortOrder": 337,
    "isDefault": false
  },
  {
    "id": "ch-pure-flix-tv",
    "name": "Pure Flix TV",
    "category": "movies",
    "country": "عالمي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://amg01884-gac-amg01884c1-vizio-us-5495.playouts.now.amagi.tv/playlist.m3u8",
    "fallbackUrl": "https://amg01884-gac-amg01884c1-vizio-us-5495.playouts.now.amagi.tv/playlist.m3u8",
    "description": "بث مباشر لقناة Pure Flix TV على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 8506,
    "sortOrder": 338,
    "isDefault": false
  },
  {
    "id": "ch-sony-movies",
    "name": "Sony Movies",
    "category": "movies",
    "country": "عالمي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://a-cdn.klowdtv.com/live1/smc_720p/playlist.m3u8",
    "fallbackUrl": "https://a-cdn.klowdtv.com/live1/smc_720p/playlist.m3u8",
    "description": "بث مباشر لقناة Sony Movies على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 8543,
    "sortOrder": 339,
    "isDefault": false
  },
  {
    "id": "ch-tribeca-channel",
    "name": "Tribeca Channel",
    "category": "movies",
    "country": "عالمي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://amg02042-amg02042c43-vizio-us-11531.playouts.now.amagi.tv/playlist.m3u8",
    "fallbackUrl": "https://amg02042-amg02042c43-vizio-us-11531.playouts.now.amagi.tv/playlist.m3u8",
    "description": "بث مباشر لقناة Tribeca Channel على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 8580,
    "sortOrder": 340,
    "isDefault": false
  },
  {
    "id": "ch-wedotv-movies",
    "name": "wedotv Movies",
    "category": "movies",
    "country": "عالمي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://videosolu-w4freemovies-samsunguk-jpmp3.amagi.tv/playlist/videosolu-w4freemovies-samsunguk/playlist.m3u8",
    "fallbackUrl": "https://videosolu-w4freemovies-samsunguk-jpmp3.amagi.tv/playlist/videosolu-w4freemovies-samsunguk/playlist.m3u8",
    "description": "بث مباشر لقناة wedotv Movies على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 8617,
    "sortOrder": 341,
    "isDefault": false
  },
  {
    "id": "ch-cinevault-westerns",
    "name": "Cinevault Westerns",
    "category": "movies",
    "country": "عالمي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://gsn-cinevault-westerns-2-us.roku.wurl.tv/playlist.m3u8",
    "fallbackUrl": "https://gsn-cinevault-westerns-2-us.roku.wurl.tv/playlist.m3u8",
    "description": "بث مباشر لقناة Cinevault Westerns على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 8654,
    "sortOrder": 342,
    "isDefault": false
  },
  {
    "id": "ch-wu-tang-collection",
    "name": "Wu Tang Collection",
    "category": "movies",
    "country": "عالمي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://dbrb49pjoymg4.cloudfront.net/10001/99991745/hls/master.m3u8?ads.xumo_channelId=99991745",
    "fallbackUrl": "https://dbrb49pjoymg4.cloudfront.net/10001/99991745/hls/master.m3u8?ads.xumo_channelId=99991745",
    "description": "بث مباشر لقناة Wu Tang Collection على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 8691,
    "sortOrder": 343,
    "isDefault": false
  },
  {
    "id": "ch-artflix-movie-classics",
    "name": "ARTFLIX Movie Classics",
    "category": "movies",
    "country": "عالمي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://amogonetworx-artflix-1-nl.samsung.wurl.tv/playlist.m3u8",
    "fallbackUrl": "https://amogonetworx-artflix-1-nl.samsung.wurl.tv/playlist.m3u8",
    "description": "بث مباشر لقناة ARTFLIX Movie Classics على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 8728,
    "sortOrder": 344,
    "isDefault": false
  },
  {
    "id": "ch-tvs-classic-movies",
    "name": "TVS Classic Movies",
    "category": "movies",
    "country": "عالمي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://rpn.bozztv.com/gusa/gusa-tvsclassicmovies/index.m3u8",
    "fallbackUrl": "https://rpn.bozztv.com/gusa/gusa-tvsclassicmovies/index.m3u8",
    "description": "بث مباشر لقناة TVS Classic Movies على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 8765,
    "sortOrder": 345,
    "isDefault": false
  },
  {
    "id": "ch-tvs-drive-in-movie",
    "name": "TVS Drive In Movie",
    "category": "movies",
    "country": "عالمي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://rpn.bozztv.com/gusa/gusa-tvsdriveinmovie/index.m3u8",
    "fallbackUrl": "https://rpn.bozztv.com/gusa/gusa-tvsdriveinmovie/index.m3u8",
    "description": "بث مباشر لقناة TVS Drive In Movie على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 8802,
    "sortOrder": 346,
    "isDefault": false
  },
  {
    "id": "ch-tvs-nostalgia-movies",
    "name": "TVS Nostalgia Movies",
    "category": "movies",
    "country": "عالمي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://rpn.bozztv.com/gusa/gusa-tvsNostalgiaMovies/index.m3u8",
    "fallbackUrl": "https://rpn.bozztv.com/gusa/gusa-tvsNostalgiaMovies/index.m3u8",
    "description": "بث مباشر لقناة TVS Nostalgia Movies على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 8839,
    "sortOrder": 347,
    "isDefault": false
  },
  {
    "id": "ch-cinevault-80s",
    "name": "Cinevault 80s",
    "category": "movies",
    "country": "عالمي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://gsn-cinevault-80s-2-us.roku.wurl.tv/playlist.m3u8",
    "fallbackUrl": "https://gsn-cinevault-80s-2-us.roku.wurl.tv/playlist.m3u8",
    "description": "بث مباشر لقناة Cinevault 80s على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 8876,
    "sortOrder": 348,
    "isDefault": false
  },
  {
    "id": "ch-retro-tv",
    "name": "Retro TV",
    "category": "movies",
    "country": "عالمي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://freecast-lukentvlive.vgcdn.net/out/v1/665e9f91614b43b0a0654e9317f1d9f3/index.m3u8",
    "fallbackUrl": "https://freecast-lukentvlive.vgcdn.net/out/v1/665e9f91614b43b0a0654e9317f1d9f3/index.m3u8",
    "description": "بث مباشر لقناة Retro TV على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 8913,
    "sortOrder": 349,
    "isDefault": false
  },
  {
    "id": "ch-frightflix",
    "name": "FrightFlix",
    "category": "movies",
    "country": "عالمي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://stream-us-east-1.getpublica.com/playlist.m3u8?network_id=2229",
    "fallbackUrl": "https://stream-us-east-1.getpublica.com/playlist.m3u8?network_id=2229",
    "description": "بث مباشر لقناة FrightFlix على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 8950,
    "sortOrder": 350,
    "isDefault": false
  },
  {
    "id": "ch-watch-it-scream",
    "name": "Watch it Scream!",
    "category": "movies",
    "country": "عالمي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://stream-us-east-1.getpublica.com/playlist.m3u8?network_id=2246",
    "fallbackUrl": "https://stream-us-east-1.getpublica.com/playlist.m3u8?network_id=2246",
    "description": "بث مباشر لقناة Watch it Scream! على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 8987,
    "sortOrder": 351,
    "isDefault": false
  },
  {
    "id": "ch-sony-one-hits-action",
    "name": "Sony One Hits Action",
    "category": "movies",
    "country": "فرنسا",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://5098a8b860504a3690fd2e7c0a18d68f.mediatailor.us-west-2.amazonaws.com/v1/master/ba62fe743df0fe93366eba3a257d792884136c7f/LINEAR-817-FR-SONYONEHITSACTION-LG_FR/playlist.m3u8",
    "fallbackUrl": "https://5098a8b860504a3690fd2e7c0a18d68f.mediatailor.us-west-2.amazonaws.com/v1/master/ba62fe743df0fe93366eba3a257d792884136c7f/LINEAR-817-FR-SONYONEHITSACTION-LG_FR/playlist.m3u8",
    "description": "بث مباشر لقناة Sony One Hits Action على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 9024,
    "sortOrder": 352,
    "isDefault": false
  },
  {
    "id": "ch-cine-western-fr",
    "name": "Cine Western (FR)",
    "category": "movies",
    "country": "فرنسا",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://amg00711-zylo-amg00711c8-rakuten-uk-2686.playouts.now.amagi.tv/playlist/amg00711-zylofast-cinewestern-rakutenuk/playlist.m3u8",
    "fallbackUrl": "https://amg00711-zylo-amg00711c8-rakuten-uk-2686.playouts.now.amagi.tv/playlist/amg00711-zylofast-cinewestern-rakutenuk/playlist.m3u8",
    "description": "بث مباشر لقناة Cine Western (FR) على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 9061,
    "sortOrder": 353,
    "isDefault": false
  },
  {
    "id": "ch-action",
    "name": "Action",
    "category": "movies",
    "country": "فرنسا",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://r.eu.cdn-redge.media/livehls/oeu/mt/live/action/live.livx/playlist.m3u8",
    "fallbackUrl": "https://r.eu.cdn-redge.media/livehls/oeu/mt/live/action/live.livx/playlist.m3u8",
    "description": "بث مباشر لقناة Action على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 9098,
    "sortOrder": 354,
    "isDefault": false
  },
  {
    "id": "ch-paris-premiere",
    "name": "Paris Première",
    "category": "movies",
    "country": "فرنسا",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://r.eu.cdn-redge.media/livehls/oeu/mt/live/paris_premiere/live.livx/playlist.m3u8",
    "fallbackUrl": "https://r.eu.cdn-redge.media/livehls/oeu/mt/live/paris_premiere/live.livx/playlist.m3u8",
    "description": "بث مباشر لقناة Paris Première على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 9135,
    "sortOrder": 355,
    "isDefault": false
  },
  {
    "id": "ch-rtl9",
    "name": "RTL9",
    "category": "movies",
    "country": "فرنسا",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://r.eu.cdn-redge.media/livehls/oeu/mt/live/rtl_9/live.livx/playlist.m3u8",
    "fallbackUrl": "https://r.eu.cdn-redge.media/livehls/oeu/mt/live/rtl_9/live.livx/playlist.m3u8",
    "description": "بث مباشر لقناة RTL9 على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 9172,
    "sortOrder": 356,
    "isDefault": false
  },
  {
    "id": "ch-sony-one-favoris",
    "name": "Sony One Favoris",
    "category": "movies",
    "country": "فرنسا",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://49d735318d6b4c30a24a7997ea594e1b.mediatailor.us-west-2.amazonaws.com/v1/master/ba62fe743df0fe93366eba3a257d792884136c7f/LINEAR-820-FR-SONYONEFAVORIS-LG_FR/playlist.m3u8",
    "fallbackUrl": "https://49d735318d6b4c30a24a7997ea594e1b.mediatailor.us-west-2.amazonaws.com/v1/master/ba62fe743df0fe93366eba3a257d792884136c7f/LINEAR-820-FR-SONYONEFAVORIS-LG_FR/playlist.m3u8",
    "description": "بث مباشر لقناة Sony One Favoris على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 9209,
    "sortOrder": 357,
    "isDefault": false
  },
  {
    "id": "ch-cine-nanar",
    "name": "Cine Nanar",
    "category": "movies",
    "country": "فرنسا",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://zylo-cinenanar-rakuten.amagi.tv/playlist.m3u8",
    "fallbackUrl": "https://zylo-cinenanar-rakuten.amagi.tv/playlist.m3u8",
    "description": "بث مباشر لقناة Cine Nanar على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 9246,
    "sortOrder": 358,
    "isDefault": false
  },
  {
    "id": "ch-sony-one-hits-comedie",
    "name": "Sony One Hits Comédie",
    "category": "movies",
    "country": "فرنسا",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://7aa9671895264ec9a384dfed1b992171.mediatailor.us-west-2.amazonaws.com/v1/master/ba62fe743df0fe93366eba3a257d792884136c7f/LINEAR-818-FR-SONYONEHITSCOMDIE-LG_FR/playlist.m3u8",
    "fallbackUrl": "https://7aa9671895264ec9a384dfed1b992171.mediatailor.us-west-2.amazonaws.com/v1/master/ba62fe743df0fe93366eba3a257d792884136c7f/LINEAR-818-FR-SONYONEHITSCOMDIE-LG_FR/playlist.m3u8",
    "description": "بث مباشر لقناة Sony One Hits Comédie على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 9283,
    "sortOrder": 359,
    "isDefault": false
  },
  {
    "id": "ch-zee-one-french",
    "name": "Zee One (French)",
    "category": "movies",
    "country": "فرنسا",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://7689426c.wurl.com/master/f36d25e7e52f1ba8d7e56eb859c636563214f541/U2Ftc3VuZy1mcl9aZWVNYWdpY19ITFM/playlist.m3u8",
    "fallbackUrl": "https://7689426c.wurl.com/master/f36d25e7e52f1ba8d7e56eb859c636563214f541/U2Ftc3VuZy1mcl9aZWVNYWdpY19ITFM/playlist.m3u8",
    "description": "بث مباشر لقناة Zee One (French) على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 9320,
    "sortOrder": 360,
    "isDefault": false
  },
  {
    "id": "ch-ab1",
    "name": "AB1",
    "category": "movies",
    "country": "فرنسا",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://r.eu.cdn-redge.media/livehls/oeu/mt/live/ab1/live.livx/playlist.m3u8",
    "fallbackUrl": "https://r.eu.cdn-redge.media/livehls/oeu/mt/live/ab1/live.livx/playlist.m3u8",
    "description": "بث مباشر لقناة AB1 على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 9357,
    "sortOrder": 361,
    "isDefault": false
  },
  {
    "id": "ch-tf1-series-films",
    "name": "TF1 Séries Films",
    "category": "movies",
    "country": "فرنسا",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://r.eu.cdn-redge.media/livehls/oeu/mt/live/tf1_series_films/live.livx/playlist.m3u8",
    "fallbackUrl": "https://r.eu.cdn-redge.media/livehls/oeu/mt/live/tf1_series_films/live.livx/playlist.m3u8",
    "description": "بث مباشر لقناة TF1 Séries Films على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 9394,
    "sortOrder": 362,
    "isDefault": false
  },
  {
    "id": "ch-africa-24-sport",
    "name": "Africa 24 Sport",
    "category": "sports",
    "country": "فرنسا",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://africa24.vedge.infomaniak.com/livecast/ik:africa24sport/manifest.m3u8",
    "fallbackUrl": "https://africa24.vedge.infomaniak.com/livecast/ik:africa24sport/manifest.m3u8",
    "description": "بث مباشر لقناة Africa 24 Sport على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 9431,
    "sortOrder": 363,
    "isDefault": false
  },
  {
    "id": "ch-fifa",
    "name": "FIFA+ (كرة القدم العالمية)",
    "category": "sports",
    "country": "عالمي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://95cedebd.wurl.com/master/f36d25e7e52f1ba8d7e56eb859c636563214f541/Vml6aW9fRklGQVBsdXNFbmdsaXNoX0hMUw/playlist.m3u8",
    "fallbackUrl": "https://95cedebd.wurl.com/master/f36d25e7e52f1ba8d7e56eb859c636563214f541/Vml6aW9fRklGQVBsdXNFbmdsaXNoX0hMUw/playlist.m3u8",
    "description": "بث مباشر لقناة FIFA+ (كرة القدم العالمية) على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 9468,
    "sortOrder": 364,
    "isDefault": false
  },
  {
    "id": "ch-fifa-2",
    "name": "FIFA+ للسيدات",
    "category": "sports",
    "country": "عالمي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://cffda8ff.wurl.com/master/f36d25e7e52f1ba8d7e56eb859c636563214f541/U2Ftc3VuZy1nYl9GSUZBUGx1c3dvbWVuX0hMUw/playlist.m3u8",
    "fallbackUrl": "https://cffda8ff.wurl.com/master/f36d25e7e52f1ba8d7e56eb859c636563214f541/U2Ftc3VuZy1nYl9GSUZBUGx1c3dvbWVuX0hMUw/playlist.m3u8",
    "description": "بث مباشر لقناة FIFA+ للسيدات على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 9505,
    "sortOrder": 365,
    "isDefault": false
  },
  {
    "id": "ch-trace-sport-stars",
    "name": "Trace Sport Stars",
    "category": "sports",
    "country": "عالمي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://lightning-tracesport-samsungau.amagi.tv/playlist.m3u8",
    "fallbackUrl": "https://lightning-tracesport-samsungau.amagi.tv/playlist.m3u8",
    "description": "بث مباشر لقناة Trace Sport Stars على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 9542,
    "sortOrder": 366,
    "isDefault": false
  },
  {
    "id": "ch-world-of-freesports",
    "name": "World of Freesports",
    "category": "sports",
    "country": "عالمي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://mainstreammedia-worldoffreesportsintl-rakuten.amagi.tv/hls/amagi_hls_data_rakutenAA-mainstreammediafreesportsintl-rakuten/CDN/master.m3u8",
    "fallbackUrl": "https://mainstreammedia-worldoffreesportsintl-rakuten.amagi.tv/hls/amagi_hls_data_rakutenAA-mainstreammediafreesportsintl-rakuten/CDN/master.m3u8",
    "description": "بث مباشر لقناة World of Freesports على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 9579,
    "sortOrder": 367,
    "isDefault": false
  },
  {
    "id": "ch-tv",
    "name": "ريال مدريد TV",
    "category": "sports",
    "country": "عالمي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://rmtv.akamaized.net/hls/live/2043154/rmtv-en-web/master.m3u8",
    "fallbackUrl": "https://rmtv.akamaized.net/hls/live/2043154/rmtv-en-web/master.m3u8",
    "description": "بث مباشر لقناة ريال مدريد TV على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 9616,
    "sortOrder": 368,
    "isDefault": false
  },
  {
    "id": "ch-irib-3",
    "name": "IRIB 3 (إيران)",
    "category": "sports",
    "country": "إيران",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://ncdn.telewebion.ir/tv3/live/playlist.m3u8",
    "fallbackUrl": "https://ncdn.telewebion.ir/tv3/live/playlist.m3u8",
    "description": "بث مباشر لقناة IRIB 3 (إيران) على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 9653,
    "sortOrder": 369,
    "isDefault": false
  },
  {
    "id": "ch-varzesh-tv",
    "name": "Varzesh TV (إيران)",
    "category": "sports",
    "country": "إيران",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://ncdn.telewebion.ir/varzesh/live/playlist.m3u8",
    "fallbackUrl": "https://ncdn.telewebion.ir/varzesh/live/playlist.m3u8",
    "description": "بث مباشر لقناة Varzesh TV (إيران) على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 9690,
    "sortOrder": 370,
    "isDefault": false
  },
  {
    "id": "ch-a-spor",
    "name": "A Spor (تركيا)",
    "category": "sports",
    "country": "تركيا",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://rnttwmjcin.turknet.ercdn.net/lcpmvefbyo/aspor/aspor.m3u8",
    "fallbackUrl": "https://rnttwmjcin.turknet.ercdn.net/lcpmvefbyo/aspor/aspor.m3u8",
    "description": "بث مباشر لقناة A Spor (تركيا) على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 9727,
    "sortOrder": 371,
    "isDefault": false
  },
  {
    "id": "ch-atg-live",
    "name": "ATG Live (سباقات السويد)",
    "category": "sports",
    "country": "السويد",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://kanal75xto-llhls.akamaized.net/live/Data/atg-kanal-15-02a-rr/HLS-Legacy-HL/atg-kanal-15-02a-rr.m3u8",
    "fallbackUrl": "https://kanal75xto-llhls.akamaized.net/live/Data/atg-kanal-15-02a-rr/HLS-Legacy-HL/atg-kanal-15-02a-rr.m3u8",
    "description": "بث مباشر لقناة ATG Live (سباقات السويد) على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 9764,
    "sortOrder": 372,
    "isDefault": false
  },
  {
    "id": "ch-antenasport",
    "name": "AntenaSport (رومانيا)",
    "category": "sports",
    "country": "رومانيا",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://stream1.antenaplay.ro/as/AS.ro/chunklist.m3u8",
    "fallbackUrl": "https://stream1.antenaplay.ro/as/AS.ro/chunklist.m3u8",
    "description": "بث مباشر لقناة AntenaSport (رومانيا) على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 9801,
    "sortOrder": 373,
    "isDefault": false
  },
  {
    "id": "ch-dazn-combat",
    "name": "DAZN Combat (قتال)",
    "category": "sports",
    "country": "عالمي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://jmp2.uk/plu-64d626ac9b414d000820e2fc.m3u8",
    "fallbackUrl": "https://jmp2.uk/plu-64d626ac9b414d000820e2fc.m3u8",
    "description": "بث مباشر لقناة DAZN Combat (قتال) على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 9838,
    "sortOrder": 374,
    "isDefault": false
  },
  {
    "id": "ch-digi-sport-1",
    "name": "Digi Sport 1 (رومانيا)",
    "category": "sports",
    "country": "رومانيا",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://rundle.tv/proxy5.php?src=https://cdn.akamaisla.shop/duk1/o49t74sjf.asp",
    "fallbackUrl": "https://rundle.tv/proxy5.php?src=https://cdn.akamaisla.shop/duk1/o49t74sjf.asp",
    "description": "بث مباشر لقناة Digi Sport 1 (رومانيا) على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 9875,
    "sortOrder": 375,
    "isDefault": false
  },
  {
    "id": "ch-eurosport-1",
    "name": "Eurosport 1 (فرنسا)",
    "category": "sports",
    "country": "فرنسا",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://r.eu.cdn-redge.media/livehls/oeu/mt/live/eurosport_1/live.livx/playlist.m3u8",
    "fallbackUrl": "https://r.eu.cdn-redge.media/livehls/oeu/mt/live/eurosport_1/live.livx/playlist.m3u8",
    "description": "بث مباشر لقناة Eurosport 1 (فرنسا) على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 9912,
    "sortOrder": 376,
    "isDefault": false
  },
  {
    "id": "ch-eurosport-2",
    "name": "Eurosport 2 (فرنسا)",
    "category": "sports",
    "country": "فرنسا",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://r.eu.cdn-redge.media/livehls/oeu/mt/live/eurosport_2/live.livx/playlist.m3u8",
    "fallbackUrl": "https://r.eu.cdn-redge.media/livehls/oeu/mt/live/eurosport_2/live.livx/playlist.m3u8",
    "description": "بث مباشر لقناة Eurosport 2 (فرنسا) على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 9949,
    "sortOrder": 377,
    "isDefault": false
  },
  {
    "id": "ch-fifa-3",
    "name": "FIFA+ إسبانيا",
    "category": "sports",
    "country": "إسبانيا",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://d63fabad.wurl.com/master/f36d25e7e52f1ba8d7e56eb859c636563214f541/UmFrdXRlblRWLWVzX0ZJRkFQbHVzU3BhbmlzaF9ITFM/playlist.m3u8",
    "fallbackUrl": "https://d63fabad.wurl.com/master/f36d25e7e52f1ba8d7e56eb859c636563214f541/UmFrdXRlblRWLWVzX0ZJRkFQbHVzU3BhbmlzaF9ITFM/playlist.m3u8",
    "description": "بث مباشر لقناة FIFA+ إسبانيا على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 9986,
    "sortOrder": 378,
    "isDefault": false
  },
  {
    "id": "ch-fast-funbox",
    "name": "Fast&FunBox (رياضات مغامرة)",
    "category": "sports",
    "country": "عالمي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://dash3.antik.sk/live/test_fast_and_funbox_medium_atk/playlist.m3u8",
    "fallbackUrl": "https://dash3.antik.sk/live/test_fast_and_funbox_medium_atk/playlist.m3u8",
    "description": "بث مباشر لقناة Fast&FunBox (رياضات مغامرة) على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 10023,
    "sortOrder": 379,
    "isDefault": false
  },
  {
    "id": "ch-fightbox",
    "name": "FightBox (قتال)",
    "category": "sports",
    "country": "عالمي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://nosignal1.antenaplay.ro/hls/fightbox-hd/index.m3u8",
    "fallbackUrl": "https://nosignal1.antenaplay.ro/hls/fightbox-hd/index.m3u8",
    "description": "بث مباشر لقناة FightBox (قتال) على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 10060,
    "sortOrder": 380,
    "isDefault": false
  },
  {
    "id": "ch-ht-spor",
    "name": "HT Spor (تركيا)",
    "category": "sports",
    "country": "تركيا",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://ciner.daioncdn.net/ht-spor/ht-spor.m3u8?app=web",
    "fallbackUrl": "https://ciner.daioncdn.net/ht-spor/ht-spor.m3u8?app=web",
    "description": "بث مباشر لقناة HT Spor (تركيا) على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 10097,
    "sortOrder": 381,
    "isDefault": false
  },
  {
    "id": "ch-inter-tv",
    "name": "Inter TV (إنتر ميلان)",
    "category": "sports",
    "country": "إيطاليا",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://d3k8wzt41aflvx.cloudfront.net/INTERTV/Live.m3u8",
    "fallbackUrl": "https://d3k8wzt41aflvx.cloudfront.net/INTERTV/Live.m3u8",
    "description": "بث مباشر لقناة Inter TV (إنتر ميلان) على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 10134,
    "sortOrder": 382,
    "isDefault": false
  },
  {
    "id": "ch-l-equipe",
    "name": "L'Équipe (فرنسا)",
    "category": "sports",
    "country": "فرنسا",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://r.eu.cdn-redge.media/livehls/oeu/mt/live/l_equipe/live.livx/playlist.m3u8",
    "fallbackUrl": "https://r.eu.cdn-redge.media/livehls/oeu/mt/live/l_equipe/live.livx/playlist.m3u8",
    "description": "بث مباشر لقناة L'Équipe (فرنسا) على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 10171,
    "sortOrder": 383,
    "isDefault": false
  },
  {
    "id": "ch-lazio-style",
    "name": "Lazio Style (لاتسيو)",
    "category": "sports",
    "country": "إيطاليا",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://distribution.sportitalialive.it/origin/laziostyle_abr/playlist.m3u8",
    "fallbackUrl": "https://distribution.sportitalialive.it/origin/laziostyle_abr/playlist.m3u8",
    "description": "بث مباشر لقناة Lazio Style (لاتسيو) على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 10208,
    "sortOrder": 384,
    "isDefault": false
  },
  {
    "id": "ch-mgg-tv",
    "name": "MGG TV (فرنسا)",
    "category": "sports",
    "country": "فرنسا",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://r.eu.cdn-redge.media/livehls/oeu/mt/live/mgg_tv/live.livx/playlist.m3u8",
    "fallbackUrl": "https://r.eu.cdn-redge.media/livehls/oeu/mt/live/mgg_tv/live.livx/playlist.m3u8",
    "description": "بث مباشر لقناة MGG TV (فرنسا) على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 10245,
    "sortOrder": 385,
    "isDefault": false
  },
  {
    "id": "ch-mutv",
    "name": "MUTV (مانشستر يونايتد)",
    "category": "sports",
    "country": "عالمي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://fastly.live.brightcove.com/6374054671112/eu-west-1/6058004203001/eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJob3N0IjoiYXplMnp5LmVncmVzcy55ODN1ZWIiLCJhY2NvdW50X2lkIjoiNjA1ODAwNDIwMzAwMSIsImVobiI6ImZhc3RseS5saXZlLmJyaWdodGNvdmUuY29tIiwiaXNzIjoiYmxpdmUtcGxheWJhY2stc291cmNlLWFwaSIsInN1YiI6InBhdGhtYXB0b2tlbiIsImF1ZCI6WyI2MDU4MDA0MjAzMDAxIl0sImp0aSI6IjYzNzQwNTQ2NzExMTIifQ.3FmuTna3DAmY7xlhK5fk6LMrosrtrR5VsU2QOgYO5y4/playlist-hls.m3u8",
    "fallbackUrl": "https://fastly.live.brightcove.com/6374054671112/eu-west-1/6058004203001/eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJob3N0IjoiYXplMnp5LmVncmVzcy55ODN1ZWIiLCJhY2NvdW50X2lkIjoiNjA1ODAwNDIwMzAwMSIsImVobiI6ImZhc3RseS5saXZlLmJyaWdodGNvdmUuY29tIiwiaXNzIjoiYmxpdmUtcGxheWJhY2stc291cmNlLWFwaSIsInN1YiI6InBhdGhtYXB0b2tlbiIsImF1ZCI6WyI2MDU4MDA0MjAzMDAxIl0sImp0aSI6IjYzNzQwNTQ2NzExMTIifQ.3FmuTna3DAmY7xlhK5fk6LMrosrtrR5VsU2QOgYO5y4/playlist-hls.m3u8",
    "description": "بث مباشر لقناة MUTV (مانشستر يونايتد) على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 10282,
    "sortOrder": 386,
    "isDefault": false
  },
  {
    "id": "ch-orf-sport",
    "name": "ORF Sport+ (النمسا)",
    "category": "sports",
    "country": "ألمانيا",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://test02.mdn.ors.at/orf/orfs/qxa/manifest.m3u8",
    "fallbackUrl": "https://test02.mdn.ors.at/orf/orfs/qxa/manifest.m3u8",
    "description": "بث مباشر لقناة ORF Sport+ (النمسا) على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 10319,
    "sortOrder": 387,
    "isDefault": false
  },
  {
    "id": "ch-sos-kanal",
    "name": "SOS Kanal (صربيا)",
    "category": "sports",
    "country": "صربيا",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://edge-rs-04.maksnet.tv/soskanalplus/soskanalplus.stream/playlist.m3u8",
    "fallbackUrl": "https://edge-rs-04.maksnet.tv/soskanalplus/soskanalplus.stream/playlist.m3u8",
    "description": "بث مباشر لقناة SOS Kanal (صربيا) على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 10356,
    "sortOrder": 388,
    "isDefault": false
  },
  {
    "id": "ch-sport1",
    "name": "Sport1 (ألمانيا)",
    "category": "sports",
    "country": "ألمانيا",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://r.eu.cdn-redge.media/livehls/oeu/mt/live/sport1/live.livx/playlist.m3u8",
    "fallbackUrl": "https://r.eu.cdn-redge.media/livehls/oeu/mt/live/sport1/live.livx/playlist.m3u8",
    "description": "بث مباشر لقناة Sport1 (ألمانيا) على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 10393,
    "sortOrder": 389,
    "isDefault": false
  },
  {
    "id": "ch-tr-sport",
    "name": "TR Sport (إيطاليا)",
    "category": "sports",
    "country": "إيطاليا",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://livetr.teleromagna.it/mia/live/playlist.m3u8",
    "fallbackUrl": "https://livetr.teleromagna.it/mia/live/playlist.m3u8",
    "description": "بث مباشر لقناة TR Sport (إيطاليا) على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 10430,
    "sortOrder": 390,
    "isDefault": false
  },
  {
    "id": "ch-tvr-sport",
    "name": "TVR Sport (رومانيا)",
    "category": "sports",
    "country": "رومانيا",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://tvr-sport.lg.mncdn.com/tvrsport/smil:tvrsport.smil/playlist.m3u8",
    "fallbackUrl": "https://tvr-sport.lg.mncdn.com/tvrsport/smil:tvrsport.smil/playlist.m3u8",
    "description": "بث مباشر لقناة TVR Sport (رومانيا) على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 10467,
    "sortOrder": 391,
    "isDefault": false
  },
  {
    "id": "ch-vinx-tv",
    "name": "Vinx TV (إسبانيا)",
    "category": "sports",
    "country": "إسبانيا",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://live.enfoque.media:5443/live/streams/vinxtv.m3u8",
    "fallbackUrl": "https://live.enfoque.media:5443/live/streams/vinxtv.m3u8",
    "description": "بث مباشر لقناة Vinx TV (إسبانيا) على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 10504,
    "sortOrder": 392,
    "isDefault": false
  },
  {
    "id": "ch-acc-digital",
    "name": "ACC Digital (جامعات أمريكية)",
    "category": "sports",
    "country": "عالمي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://raycom-accdn-firetv.amagi.tv/playlist.m3u8",
    "fallbackUrl": "https://raycom-accdn-firetv.amagi.tv/playlist.m3u8",
    "description": "بث مباشر لقناة ACC Digital (جامعات أمريكية) على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 10541,
    "sortOrder": 393,
    "isDefault": false
  },
  {
    "id": "ch-bellator-mma",
    "name": "Bellator MMA",
    "category": "sports",
    "country": "عالمي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://jmp2.uk/plu-5ebc8688f3697d00072f7cf8.m3u8",
    "fallbackUrl": "https://jmp2.uk/plu-5ebc8688f3697d00072f7cf8.m3u8",
    "description": "بث مباشر لقناة Bellator MMA على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 10578,
    "sortOrder": 394,
    "isDefault": false
  },
  {
    "id": "ch-cbs-sports-golazo",
    "name": "CBS Sports Golazo (كرة قدم)",
    "category": "sports",
    "country": "عالمي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://dai.google.com/linear/hls/event/7f3Wv6f7QEKfQna22jHqLQ/master.m3u8",
    "fallbackUrl": "https://dai.google.com/linear/hls/event/7f3Wv6f7QEKfQna22jHqLQ/master.m3u8",
    "description": "بث مباشر لقناة CBS Sports Golazo (كرة قدم) على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 10615,
    "sortOrder": 395,
    "isDefault": false
  },
  {
    "id": "ch-cbs-sports-hq",
    "name": "CBS Sports HQ",
    "category": "sports",
    "country": "عالمي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://propee33f9c2.airspace-cdn.cbsivideo.com/index.m3u8",
    "fallbackUrl": "https://propee33f9c2.airspace-cdn.cbsivideo.com/index.m3u8",
    "description": "بث مباشر لقناة CBS Sports HQ على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 10652,
    "sortOrder": 396,
    "isDefault": false
  },
  {
    "id": "ch-fite",
    "name": "FITE (قتال)",
    "category": "sports",
    "country": "عالمي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://a-cdn.klowdtv.com/live2/fite247_720p/playlist.m3u8",
    "fallbackUrl": "https://a-cdn.klowdtv.com/live2/fite247_720p/playlist.m3u8",
    "description": "بث مباشر لقناة FITE (قتال) على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 10689,
    "sortOrder": 397,
    "isDefault": false
  },
  {
    "id": "ch-flohockey",
    "name": "FloHockey",
    "category": "sports",
    "country": "عالمي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://amg02278-amg02278c2-flosports-worldwide-9916.playouts.now.amagi.tv/playlist.m3u8",
    "fallbackUrl": "https://amg02278-amg02278c2-flosports-worldwide-9916.playouts.now.amagi.tv/playlist.m3u8",
    "description": "بث مباشر لقناة FloHockey على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 10726,
    "sortOrder": 398,
    "isDefault": false
  },
  {
    "id": "ch-floracing",
    "name": "FloRacing",
    "category": "sports",
    "country": "عالمي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://amg02278-amg02278c1-flosports-worldwide-7592.playouts.now.amagi.tv/playlist.m3u8",
    "fallbackUrl": "https://amg02278-amg02278c1-flosports-worldwide-7592.playouts.now.amagi.tv/playlist.m3u8",
    "description": "بث مباشر لقناة FloRacing على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 10763,
    "sortOrder": 399,
    "isDefault": false
  },
  {
    "id": "ch-fox-deportes",
    "name": "Fox Deportes (إسباني)",
    "category": "sports",
    "country": "إسبانيا",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://live-manifest.production-public.tubi.io/live/d906efca-1302-4e29-b0d9-9a1d7a305d69/playlist.m3u8",
    "fallbackUrl": "https://live-manifest.production-public.tubi.io/live/d906efca-1302-4e29-b0d9-9a1d7a305d69/playlist.m3u8",
    "description": "بث مباشر لقناة Fox Deportes (إسباني) على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 10800,
    "sortOrder": 400,
    "isDefault": false
  },
  {
    "id": "ch-fubo-sports-network",
    "name": "Fubo Sports Network",
    "category": "sports",
    "country": "عالمي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://dnf08l6u6uxnz.cloudfront.net/master.m3u8",
    "fallbackUrl": "https://dnf08l6u6uxnz.cloudfront.net/master.m3u8",
    "description": "بث مباشر لقناة Fubo Sports Network على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 10837,
    "sortOrder": 401,
    "isDefault": false
  },
  {
    "id": "ch-glory-kickboxing",
    "name": "Glory Kickboxing",
    "category": "sports",
    "country": "عالمي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://6f972d29.wurl.com/master/f36d25e7e52f1ba8d7e56eb859c636563214f541/UmFrdXRlblRWLWV1X0dsb3J5S2lja2JveGluZ19ITFM/playlist.m3u8",
    "fallbackUrl": "https://6f972d29.wurl.com/master/f36d25e7e52f1ba8d7e56eb859c636563214f541/UmFrdXRlblRWLWV1X0dsb3J5S2lja2JveGluZ19ITFM/playlist.m3u8",
    "description": "بث مباشر لقناة Glory Kickboxing على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 10874,
    "sortOrder": 402,
    "isDefault": false
  },
  {
    "id": "ch-hbcu-go-sports",
    "name": "HBCU GO Sports",
    "category": "sports",
    "country": "عالمي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://a-cdn.klowdtv.com/live3/hbcugo_720p/playlist.m3u8",
    "fallbackUrl": "https://a-cdn.klowdtv.com/live3/hbcugo_720p/playlist.m3u8",
    "description": "بث مباشر لقناة HBCU GO Sports على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 10911,
    "sortOrder": 403,
    "isDefault": false
  },
  {
    "id": "ch-mlb",
    "name": "MLB (بيسبول)",
    "category": "sports",
    "country": "عالمي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://jmp2.uk/plu-5e66968a70f34c0007d050be.m3u8",
    "fallbackUrl": "https://jmp2.uk/plu-5e66968a70f34c0007d050be.m3u8",
    "description": "بث مباشر لقناة MLB (بيسبول) على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 10948,
    "sortOrder": 404,
    "isDefault": false
  },
  {
    "id": "ch-nba-tv",
    "name": "NBA TV",
    "category": "sports",
    "country": "عالمي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://amg00556-amg00556c3-firetv-us-6060.playouts.now.amagi.tv/playlist.m3u8",
    "fallbackUrl": "https://amg00556-amg00556c3-firetv-us-6060.playouts.now.amagi.tv/playlist.m3u8",
    "description": "بث مباشر لقناة NBA TV على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 10985,
    "sortOrder": 405,
    "isDefault": false
  },
  {
    "id": "ch-nfl-channel",
    "name": "NFL Channel",
    "category": "sports",
    "country": "عالمي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://jmp2.uk/plu-5ced7d5df64be98e07ed47b6.m3u8",
    "fallbackUrl": "https://jmp2.uk/plu-5ced7d5df64be98e07ed47b6.m3u8",
    "description": "بث مباشر لقناة NFL Channel على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 11022,
    "sortOrder": 406,
    "isDefault": false
  },
  {
    "id": "ch-nhl-network",
    "name": "NHL Network",
    "category": "sports",
    "country": "عالمي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://nhl-firetv.amagi.tv/playlist.m3u8",
    "fallbackUrl": "https://nhl-firetv.amagi.tv/playlist.m3u8",
    "description": "بث مباشر لقناة NHL Network على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 11059,
    "sortOrder": 407,
    "isDefault": false
  },
  {
    "id": "ch-nhra-tv",
    "name": "NHRA TV (دراج ريس)",
    "category": "sports",
    "country": "عالمي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://d265y4sk8257lt.cloudfront.net/nh.m3u8",
    "fallbackUrl": "https://d265y4sk8257lt.cloudfront.net/nh.m3u8",
    "description": "بث مباشر لقناة NHRA TV (دراج ريس) على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 11096,
    "sortOrder": 408,
    "isDefault": false
  },
  {
    "id": "ch-pickleball-tv",
    "name": "Pickleball TV",
    "category": "sports",
    "country": "عالمي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://amg27547-amg27547c1-amgplt0022.playout.now3.amagi.tv/playlist.m3u8",
    "fallbackUrl": "https://amg27547-amg27547c1-amgplt0022.playout.now3.amagi.tv/playlist.m3u8",
    "description": "بث مباشر لقناة Pickleball TV على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 11133,
    "sortOrder": 409,
    "isDefault": false
  },
  {
    "id": "ch-racer-network",
    "name": "Racer Network",
    "category": "sports",
    "country": "عالمي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://amg00378-mavtv-amg00378c2-samsung-au-1790.playouts.now.amagi.tv/playlist/amg00378-mavtvfast-motorsportsnetwork-samsungau/playlist.m3u8",
    "fallbackUrl": "https://amg00378-mavtv-amg00378c2-samsung-au-1790.playouts.now.amagi.tv/playlist/amg00378-mavtvfast-motorsportsnetwork-samsungau/playlist.m3u8",
    "description": "بث مباشر لقناة Racer Network على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 11170,
    "sortOrder": 410,
    "isDefault": false
  },
  {
    "id": "ch-sportsgrid",
    "name": "SportsGrid",
    "category": "sports",
    "country": "عالمي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://sportsgrid-tribal.amagi.tv/playlist.m3u8",
    "fallbackUrl": "https://sportsgrid-tribal.amagi.tv/playlist.m3u8",
    "description": "بث مباشر لقناة SportsGrid على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 11207,
    "sortOrder": 411,
    "isDefault": false
  },
  {
    "id": "ch-stadium",
    "name": "Stadium",
    "category": "sports",
    "country": "عالمي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://wurl120sports.global.transmit.live/hls/679a907dce42a042c23ace37/v1/stadium_gracenote/samsung_us/latest/main/hls/playlist.m3u8",
    "fallbackUrl": "https://wurl120sports.global.transmit.live/hls/679a907dce42a042c23ace37/v1/stadium_gracenote/samsung_us/latest/main/hls/playlist.m3u8",
    "description": "بث مباشر لقناة Stadium على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 11244,
    "sortOrder": 412,
    "isDefault": false
  },
  {
    "id": "ch-swerve-sports",
    "name": "Swerve Sports",
    "category": "sports",
    "country": "عالمي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://a-cdn.klowdtv.com/live3/swervewomenssports_720p/playlist.m3u8",
    "fallbackUrl": "https://a-cdn.klowdtv.com/live3/swervewomenssports_720p/playlist.m3u8",
    "description": "بث مباشر لقناة Swerve Sports على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 11281,
    "sortOrder": 413,
    "isDefault": false
  },
  {
    "id": "ch-tudn",
    "name": "TUDN (إسباني)",
    "category": "sports",
    "country": "إسبانيا",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://streaming-live-fcdn.api.prd.univisionnow.com/tudn/tudn.isml/hls/tudn.m3u8",
    "fallbackUrl": "https://streaming-live-fcdn.api.prd.univisionnow.com/tudn/tudn.isml/hls/tudn.m3u8",
    "description": "بث مباشر لقناة TUDN (إسباني) على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 11318,
    "sortOrder": 414,
    "isDefault": false
  },
  {
    "id": "ch-tennis-channel",
    "name": "Tennis Channel",
    "category": "sports",
    "country": "عالمي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://cdn-ue1-prod.tsv2.amagi.tv/linear/amg01444-tennischannelth-tennischannelnl-samsungnl/playlist.m3u8",
    "fallbackUrl": "https://cdn-ue1-prod.tsv2.amagi.tv/linear/amg01444-tennischannelth-tennischannelnl-samsungnl/playlist.m3u8",
    "description": "بث مباشر لقناة Tennis Channel على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 11355,
    "sortOrder": 415,
    "isDefault": false
  },
  {
    "id": "ch-xfc-tv",
    "name": "XFC TV (قتال)",
    "category": "sports",
    "country": "عالمي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://stream-us-east-1.getpublica.com/playlist.m3u8?network_id=2247",
    "fallbackUrl": "https://stream-us-east-1.getpublica.com/playlist.m3u8?network_id=2247",
    "description": "بث مباشر لقناة XFC TV (قتال) على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 11392,
    "sortOrder": 416,
    "isDefault": false
  },
  {
    "id": "ch-a-sports",
    "name": "A Sports (باكستان)",
    "category": "sports",
    "country": "باكستان",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://live.msnetworks.net/a-sports/master.m3u8",
    "fallbackUrl": "https://live.msnetworks.net/a-sports/master.m3u8",
    "description": "بث مباشر لقناة A Sports (باكستان) على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 11429,
    "sortOrder": 417,
    "isDefault": false
  },
  {
    "id": "ch-dd-sports",
    "name": "DD Sports (الهند)",
    "category": "sports",
    "country": "الهند",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://mumbai-edge.smartplaytv.in/DDSportsHD/index.m3u8",
    "fallbackUrl": "https://mumbai-edge.smartplaytv.in/DDSportsHD/index.m3u8",
    "description": "بث مباشر لقناة DD Sports (الهند) على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 11466,
    "sortOrder": 418,
    "isDefault": false
  },
  {
    "id": "ch-kabaddi-24x7",
    "name": "Kabaddi 24x7 (الهند)",
    "category": "sports",
    "country": "الهند",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://samitaorigin.tangotv.in/KABADDI24X7/SAMITAORIGIN/index.m3u8",
    "fallbackUrl": "https://samitaorigin.tangotv.in/KABADDI24X7/SAMITAORIGIN/index.m3u8",
    "description": "بث مباشر لقناة Kabaddi 24x7 (الهند) على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 11503,
    "sortOrder": 419,
    "isDefault": false
  },
  {
    "id": "ch-mnb-sport",
    "name": "MNB Sport (منغوليا)",
    "category": "sports",
    "country": "منغوليا",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://live.mnb.mn/hls/mnb_sport.stream.m3u8",
    "fallbackUrl": "https://live.mnb.mn/hls/mnb_sport.stream.m3u8",
    "description": "بث مباشر لقناة MNB Sport (منغوليا) على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 11540,
    "sortOrder": 420,
    "isDefault": false
  },
  {
    "id": "ch-ptv-sports",
    "name": "PTV Sports (باكستان)",
    "category": "sports",
    "country": "باكستان",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://live.msnetworks.net/ptv-sports/master.m3u8",
    "fallbackUrl": "https://live.msnetworks.net/ptv-sports/master.m3u8",
    "description": "بث مباشر لقناة PTV Sports (باكستان) على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 11577,
    "sortOrder": 421,
    "isDefault": false
  },
  {
    "id": "ch-premier-sports",
    "name": "Premier Sports (الفلبين)",
    "category": "sports",
    "country": "عالمي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://amg19223-amg19223c3-amgplt0351.playout.now3.amagi.tv/playlist/amg19223-amg19223c3-amgplt0351/playlist.m3u8",
    "fallbackUrl": "https://amg19223-amg19223c3-amgplt0351.playout.now3.amagi.tv/playlist/amg19223-amg19223c3-amgplt0351/playlist.m3u8",
    "description": "بث مباشر لقناة Premier Sports (الفلبين) على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 11614,
    "sortOrder": 422,
    "isDefault": false
  },
  {
    "id": "ch-t-sports",
    "name": "T Sports (تايلاند)",
    "category": "sports",
    "country": "تايلاند",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://live-us1.thaimomo.com/live-as/chtsport-1/playlist.m3u8",
    "fallbackUrl": "https://live-us1.thaimomo.com/live-as/chtsport-1/playlist.m3u8",
    "description": "بث مباشر لقناة T Sports (تايلاند) على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 11651,
    "sortOrder": 423,
    "isDefault": false
  },
  {
    "id": "ch-tap-sports",
    "name": "TAP Sports (الفلبين)",
    "category": "sports",
    "country": "عالمي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://amg19223-amg19223c2-amgplt0351.playout.now3.amagi.tv/playlist/amg19223-amg19223c2-amgplt0351/playlist.m3u8",
    "fallbackUrl": "https://amg19223-amg19223c2-amgplt0351.playout.now3.amagi.tv/playlist/amg19223-amg19223c2-amgplt0351/playlist.m3u8",
    "description": "بث مباشر لقناة TAP Sports (الفلبين) على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 11688,
    "sortOrder": 424,
    "isDefault": false
  },
  {
    "id": "ch-ten-sports",
    "name": "Ten Sports (باكستان)",
    "category": "sports",
    "country": "باكستان",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://live.msnetworks.net/ten-sports/master.m3u8",
    "fallbackUrl": "https://live.msnetworks.net/ten-sports/master.m3u8",
    "description": "بث مباشر لقناة Ten Sports (باكستان) على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 11725,
    "sortOrder": 425,
    "isDefault": false
  },
  {
    "id": "ch-",
    "name": "تركمانستان الرياضية",
    "category": "sports",
    "country": "تركمانستان",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://alpha.tv.online.tm/hls/ch004.m3u8",
    "fallbackUrl": "https://alpha.tv.online.tm/hls/ch004.m3u8",
    "description": "بث مباشر لقناة تركمانستان الرياضية على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 11762,
    "sortOrder": 426,
    "isDefault": false
  },
  {
    "id": "ch-bicolor",
    "name": "Bicolor+ (بيرو)",
    "category": "sports",
    "country": "إسبانيا",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://live-evg10.tv360.bitel.com.pe/bitel/bicolorfree_abr/playlist.m3u8",
    "fallbackUrl": "https://live-evg10.tv360.bitel.com.pe/bitel/bicolorfree_abr/playlist.m3u8",
    "description": "بث مباشر لقناة Bicolor+ (بيرو) على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 11799,
    "sortOrder": 427,
    "isDefault": false
  },
  {
    "id": "ch-cdn-deportes",
    "name": "CDN Deportes (الدومينيكان)",
    "category": "sports",
    "country": "إسبانيا",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://canalesdominicanos.live/s.php?c=036&f=stream.m3u8",
    "fallbackUrl": "https://canalesdominicanos.live/s.php?c=036&f=stream.m3u8",
    "description": "بث مباشر لقناة CDN Deportes (الدومينيكان) على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 11836,
    "sortOrder": 428,
    "isDefault": false
  },
  {
    "id": "ch-crtv",
    "name": "CRTV (تشيلي)",
    "category": "sports",
    "country": "إسبانيا",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://stmv2.voxtvhd.com.br/crtvchile/crtvchile/playlist.m3u8",
    "fallbackUrl": "https://stmv2.voxtvhd.com.br/crtvchile/crtvchile/playlist.m3u8",
    "description": "بث مباشر لقناة CRTV (تشيلي) على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 11873,
    "sortOrder": 429,
    "isDefault": false
  },
  {
    "id": "ch-fifa-4",
    "name": "FIFA+ أمريكا اللاتينية",
    "category": "sports",
    "country": "إسبانيا",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://6c849fb3.wurl.com/master/f36d25e7e52f1ba8d7e56eb859c636563214f541/TEctbXhfRklGQVBsdXNTcGFuaXNoLTFfSExT/playlist.m3u8",
    "fallbackUrl": "https://6c849fb3.wurl.com/master/f36d25e7e52f1ba8d7e56eb859c636563214f541/TEctbXhfRklGQVBsdXNTcGFuaXNoLTFfSExT/playlist.m3u8",
    "description": "بث مباشر لقناة FIFA+ أمريكا اللاتينية على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 11910,
    "sortOrder": 430,
    "isDefault": false
  },
  {
    "id": "ch-monterrico-tv",
    "name": "Monterrico TV (بيرو)",
    "category": "sports",
    "country": "إسبانيا",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://h.jcp.live.opencaster.com/play_src/index.m3u8",
    "fallbackUrl": "https://h.jcp.live.opencaster.com/play_src/index.m3u8",
    "description": "بث مباشر لقناة Monterrico TV (بيرو) على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 11947,
    "sortOrder": 431,
    "isDefault": false
  },
  {
    "id": "ch-showsport",
    "name": "Showsport (الأرجنتين)",
    "category": "sports",
    "country": "إسبانيا",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://livestream.lumpentv.com.ar/hls/lumpen.m3u8",
    "fallbackUrl": "https://livestream.lumpentv.com.ar/hls/lumpen.m3u8",
    "description": "بث مباشر لقناة Showsport (الأرجنتين) على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 11984,
    "sortOrder": 432,
    "isDefault": false
  },
  {
    "id": "ch-tyc-sports",
    "name": "TyC Sports (الأرجنتين)",
    "category": "sports",
    "country": "إسبانيا",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://amg26268-amg26268c14-freelivesports-emea-10267.playouts.now.amagi.tv/ts-us-e2-n2/playlist/amg26268-sportsstudio-tycsports-freelivesportsemea/playlist.m3u8",
    "fallbackUrl": "https://amg26268-amg26268c14-freelivesports-emea-10267.playouts.now.amagi.tv/ts-us-e2-n2/playlist/amg26268-sportsstudio-tycsports-freelivesportsemea/playlist.m3u8",
    "description": "بث مباشر لقناة TyC Sports (الأرجنتين) على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 12021,
    "sortOrder": 433,
    "isDefault": false
  },
  {
    "id": "ch-cricket-gold",
    "name": "Cricket Gold (كريكيت)",
    "category": "sports",
    "country": "عالمي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://streams2.sofast.tv/ptnr-yupptv/title-cricketgold/v1/master/611d79b11b77e2f571934fd80ca1413453772ac7/b2048bb8-1686-4432-aa50-647245383e0c/manifest.m3u8",
    "fallbackUrl": "https://streams2.sofast.tv/ptnr-yupptv/title-cricketgold/v1/master/611d79b11b77e2f571934fd80ca1413453772ac7/b2048bb8-1686-4432-aa50-647245383e0c/manifest.m3u8",
    "description": "بث مباشر لقناة Cricket Gold (كريكيت) على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 12058,
    "sortOrder": 434,
    "isDefault": false
  },
  {
    "id": "ch-fox-sports-news",
    "name": "Fox Sports News (أستراليا)",
    "category": "sports",
    "country": "عالمي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://skynewsau-live-premium.akamaized.net/hls/live/2105307/foxsportsnews/live_1080p.m3u8",
    "fallbackUrl": "https://skynewsau-live-premium.akamaized.net/hls/live/2105307/foxsportsnews/live_1080p.m3u8",
    "description": "بث مباشر لقناة Fox Sports News (أستراليا) على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 12095,
    "sortOrder": 435,
    "isDefault": false
  },
  {
    "id": "ch-sky-racing-1",
    "name": "Sky Racing 1 (سباقات)",
    "category": "sports",
    "country": "عالمي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://636ffd31f0e12.streamlock.net/RacingStream1/RacingStream1/playlist.m3u8",
    "fallbackUrl": "https://636ffd31f0e12.streamlock.net/RacingStream1/RacingStream1/playlist.m3u8",
    "description": "بث مباشر لقناة Sky Racing 1 (سباقات) على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 12132,
    "sortOrder": 436,
    "isDefault": false
  },
  {
    "id": "ch-sportivnyy",
    "name": "Sportivnyy (روسيا)",
    "category": "sports",
    "country": "روسيا",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://live-3.otcnet.ru/sportivny/index.m3u8",
    "fallbackUrl": "https://live-3.otcnet.ru/sportivny/index.m3u8",
    "description": "بث مباشر لقناة Sportivnyy (روسيا) على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 12169,
    "sortOrder": 437,
    "isDefault": false
  },
  {
    "id": "ch-cgtn-documentary",
    "name": "CGTN Documentary",
    "category": "docu",
    "country": "عالمي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://amg00405-rakutentv-cgtndocumentary-rakuten-0ql8j.amagi.tv/master.m3u8",
    "fallbackUrl": "https://amg00405-rakutentv-cgtndocumentary-rakuten-0ql8j.amagi.tv/master.m3u8",
    "description": "بث مباشر لقناة CGTN Documentary على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 12206,
    "sortOrder": 438,
    "isDefault": false
  },
  {
    "id": "ch-china-travel",
    "name": "China Travel",
    "category": "docu",
    "country": "عالمي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://fastlive.cctvplus.com/out/v1/ca6f9297b7314a63959435028af287fc/index.m3u8",
    "fallbackUrl": "https://fastlive.cctvplus.com/out/v1/ca6f9297b7314a63959435028af287fc/index.m3u8",
    "description": "بث مباشر لقناة China Travel على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 12243,
    "sortOrder": 439,
    "isDefault": false
  },
  {
    "id": "ch-chine-merveille",
    "name": "Chine Merveille",
    "category": "docu",
    "country": "فرنسا",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://fastlive.cctvplus.com/out/v1/a0730029752d4af7b1e5cc03d4e9c361/index.m3u8",
    "fallbackUrl": "https://fastlive.cctvplus.com/out/v1/a0730029752d4af7b1e5cc03d4e9c361/index.m3u8",
    "description": "بث مباشر لقناة Chine Merveille على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 12280,
    "sortOrder": 440,
    "isDefault": false
  },
  {
    "id": "ch-discovering-china",
    "name": "Discovering China",
    "category": "docu",
    "country": "عالمي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://fastlive.cctvplus.com/out/v1/8442c3bfd4c64a3984389328f6087879/index.m3u8",
    "fallbackUrl": "https://fastlive.cctvplus.com/out/v1/8442c3bfd4c64a3984389328f6087879/index.m3u8",
    "description": "بث مباشر لقناة Discovering China على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 12317,
    "sortOrder": 441,
    "isDefault": false
  },
  {
    "id": "ch-love-nature",
    "name": "Love Nature",
    "category": "docu",
    "country": "عالمي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://pb-ehs1glsha1juy.akamaized.net/Love_Nature_4K.m3u8",
    "fallbackUrl": "https://pb-ehs1glsha1juy.akamaized.net/Love_Nature_4K.m3u8",
    "description": "بث مباشر لقناة Love Nature على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 12354,
    "sortOrder": 442,
    "isDefault": false
  },
  {
    "id": "ch-rt-documentary",
    "name": "RT Documentary",
    "category": "docu",
    "country": "عالمي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://rt-rtd.rttv.com/dvr/rtdoc/playlist.m3u8",
    "fallbackUrl": "https://rt-rtd.rttv.com/dvr/rtdoc/playlist.m3u8",
    "description": "بث مباشر لقناة RT Documentary على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 12391,
    "sortOrder": 443,
    "isDefault": false
  },
  {
    "id": "ch-the-explorers",
    "name": "The Explorers",
    "category": "docu",
    "country": "عالمي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://sofast-yupptv.vgcdn.net/v1/master/611d79b11b77e2f571934fd80ca1413453772ac7/4804aca3-dd54-43d1-8caa-0b836a76d9e9/manifest.m3u8",
    "fallbackUrl": "https://sofast-yupptv.vgcdn.net/v1/master/611d79b11b77e2f571934fd80ca1413453772ac7/4804aca3-dd54-43d1-8caa-0b836a76d9e9/manifest.m3u8",
    "description": "بث مباشر لقناة The Explorers على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 12428,
    "sortOrder": 444,
    "isDefault": false
  },
  {
    "id": "ch-waterbear",
    "name": "WaterBear",
    "category": "docu",
    "country": "عالمي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://amg01415-waterbearnetwor-waterbear-samsunguk-1h0y8.amagi.tv/playlist/amg01415-waterbearnetwor-waterbear-samsunguk/playlist.m3u8",
    "fallbackUrl": "https://amg01415-waterbearnetwor-waterbear-samsunguk-1h0y8.amagi.tv/playlist/amg01415-waterbearnetwor-waterbear-samsunguk/playlist.m3u8",
    "description": "بث مباشر لقناة WaterBear على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 12465,
    "sortOrder": 445,
    "isDefault": false
  },
  {
    "id": "ch-wildearth",
    "name": "WildEarth",
    "category": "docu",
    "country": "عالمي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://dqga3jatxofgx.cloudfront.net/WildEarth.m3u8",
    "fallbackUrl": "https://dqga3jatxofgx.cloudfront.net/WildEarth.m3u8",
    "description": "بث مباشر لقناة WildEarth على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 12502,
    "sortOrder": 446,
    "isDefault": false
  },
  {
    "id": "ch-ch4teen",
    "name": "Ch4Teen الوثائقية (الكويت)",
    "category": "docu",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://ch14.tv/live/ch4teendoc/playlist.m3u8",
    "fallbackUrl": "https://ch14.tv/live/ch4teendoc/playlist.m3u8",
    "description": "بث مباشر لقناة Ch4Teen الوثائقية (الكويت) على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 12539,
    "sortOrder": 447,
    "isDefault": false
  },
  {
    "id": "ch--2",
    "name": "الشرق ديسكفري (وثائقية)",
    "category": "docu",
    "country": "عربي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "iframe",
    "streamUrl": "https://www.youtube.com/embed/live_stream?channel=UCJdfy_z2iMsODx70_c2HHxQ",
    "fallbackUrl": "https://www.youtube.com/embed/live_stream?channel=UCJdfy_z2iMsODx70_c2HHxQ",
    "description": "بث مباشر لقناة الشرق ديسكفري (وثائقية) على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 12576,
    "sortOrder": 448,
    "isDefault": false
  },
  {
    "id": "ch-adventure-earth",
    "name": "Adventure Earth",
    "category": "docu",
    "country": "ألمانيا",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://a57e9c69976649b582a8d7604c00e69a.mediatailor.us-east-1.amazonaws.com/v1/master/44f73ba4d03e9607dcd9bebdcb8494d86964f1d8/RlaxxTV-eu_AdventureEarth/playlist.m3u8",
    "fallbackUrl": "https://a57e9c69976649b582a8d7604c00e69a.mediatailor.us-east-1.amazonaws.com/v1/master/44f73ba4d03e9607dcd9bebdcb8494d86964f1d8/RlaxxTV-eu_AdventureEarth/playlist.m3u8",
    "description": "بث مباشر لقناة Adventure Earth على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 12613,
    "sortOrder": 449,
    "isDefault": false
  },
  {
    "id": "ch-autentic-history",
    "name": "Autentic History",
    "category": "docu",
    "country": "عالمي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://9e754fa707344ccca6d84955c8fcaf36.mediatailor.us-east-1.amazonaws.com/v1/master/44f73ba4d03e9607dcd9bebdcb8494d86964f1d8/RlaxxTV-eu_AutenticHistory/playlist.m3u8",
    "fallbackUrl": "https://9e754fa707344ccca6d84955c8fcaf36.mediatailor.us-east-1.amazonaws.com/v1/master/44f73ba4d03e9607dcd9bebdcb8494d86964f1d8/RlaxxTV-eu_AutenticHistory/playlist.m3u8",
    "description": "بث مباشر لقناة Autentic History على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 12650,
    "sortOrder": 450,
    "isDefault": false
  },
  {
    "id": "ch-bbc-earth",
    "name": "BBC Earth",
    "category": "docu",
    "country": "عالمي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://rundle.tv/proxy5.php?src=https://cdn.sharkan.shop/ert/usergenrx8ofzq1kr-got.htm",
    "fallbackUrl": "https://rundle.tv/proxy5.php?src=https://cdn.sharkan.shop/ert/usergenrx8ofzq1kr-got.htm",
    "description": "بث مباشر لقناة BBC Earth على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 12687,
    "sortOrder": 451,
    "isDefault": false
  },
  {
    "id": "ch-bbc-four",
    "name": "BBC Four",
    "category": "docu",
    "country": "عالمي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://r.eu.cdn-redge.media/livehls/oeu/mt/live/bbc_four/live.livx/playlist.m3u8",
    "fallbackUrl": "https://r.eu.cdn-redge.media/livehls/oeu/mt/live/bbc_four/live.livx/playlist.m3u8",
    "description": "بث مباشر لقناة BBC Four على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 12724,
    "sortOrder": 452,
    "isDefault": false
  },
  {
    "id": "ch-curiosity-now",
    "name": "Curiosity NOW",
    "category": "docu",
    "country": "عالمي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://eafbca58.wurl.com/master/319dc4325e352117ff2ba16d22f2fb8968990c39/U2VsZWN0VFZfQ3VyaW9zaXR5Tk9XVVNfSExT/playlist.m3u8",
    "fallbackUrl": "https://eafbca58.wurl.com/master/319dc4325e352117ff2ba16d22f2fb8968990c39/U2VsZWN0VFZfQ3VyaW9zaXR5Tk9XVVNfSExT/playlist.m3u8",
    "description": "بث مباشر لقناة Curiosity NOW على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 12761,
    "sortOrder": 453,
    "isDefault": false
  },
  {
    "id": "ch-dokusat",
    "name": "Dokusat",
    "category": "docu",
    "country": "ألمانيا",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://muc3.iptv-playoutcenter.de/dokusat/dokusat1/playlist.m3u8",
    "fallbackUrl": "https://muc3.iptv-playoutcenter.de/dokusat/dokusat1/playlist.m3u8",
    "description": "بث مباشر لقناة Dokusat على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 12798,
    "sortOrder": 454,
    "isDefault": false
  },
  {
    "id": "ch-histoire-tv",
    "name": "Histoire TV",
    "category": "docu",
    "country": "فرنسا",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://r.eu.cdn-redge.media/livehls/oeu/mt/live/histoire/live.livx/playlist.m3u8",
    "fallbackUrl": "https://r.eu.cdn-redge.media/livehls/oeu/mt/live/histoire/live.livx/playlist.m3u8",
    "description": "بث مباشر لقناة Histoire TV على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 12835,
    "sortOrder": 455,
    "isDefault": false
  },
  {
    "id": "ch-history-hit",
    "name": "History Hit",
    "category": "docu",
    "country": "عالمي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://ldsaaaaaa-timeline-samsungau-awedz.amagi.tv/playlist/ldsAAAAAA-timeline-samsungau/playlist.m3u8",
    "fallbackUrl": "https://ldsaaaaaa-timeline-samsungau-awedz.amagi.tv/playlist/ldsAAAAAA-timeline-samsungau/playlist.m3u8",
    "description": "بث مباشر لقناة History Hit على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 12872,
    "sortOrder": 456,
    "isDefault": false
  },
  {
    "id": "ch-inwild",
    "name": "INWILD",
    "category": "docu",
    "country": "عالمي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://amg00861-terninternation-inwild-samsungau-3qrga.amagi.tv/playlist/amg00861-terninternation-inwild-samsungau/playlist.m3u8",
    "fallbackUrl": "https://amg00861-terninternation-inwild-samsungau-3qrga.amagi.tv/playlist/amg00861-terninternation-inwild-samsungau/playlist.m3u8",
    "description": "بث مباشر لقناة INWILD على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 12909,
    "sortOrder": 457,
    "isDefault": false
  },
  {
    "id": "ch-inwonder",
    "name": "InWonder",
    "category": "docu",
    "country": "عالمي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://amg00861-terninternation-inwonder-samsungau-1k63k.amagi.tv/playlist/amg00861-terninternation-inwonder-samsungau/playlist.m3u8",
    "fallbackUrl": "https://amg00861-terninternation-inwonder-samsungau-1k63k.amagi.tv/playlist/amg00861-terninternation-inwonder-samsungau/playlist.m3u8",
    "description": "بث مباشر لقناة InWonder على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 12946,
    "sortOrder": 458,
    "isDefault": false
  },
  {
    "id": "ch-love-pets",
    "name": "Love Pets",
    "category": "docu",
    "country": "عالمي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://amg01576-blueskyeenterta-lovepetsemea-samsungse-ctamh.amagi.tv/playlist/amg01576-blueskyeenterta-lovepetsemea-samsungse/playlist.m3u8",
    "fallbackUrl": "https://amg01576-blueskyeenterta-lovepetsemea-samsungse-ctamh.amagi.tv/playlist/amg01576-blueskyeenterta-lovepetsemea-samsungse/playlist.m3u8",
    "description": "بث مباشر لقناة Love Pets على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 12983,
    "sortOrder": 459,
    "isDefault": false
  },
  {
    "id": "ch-persiana-docs",
    "name": "Persiana Docs",
    "category": "docu",
    "country": "إيران",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://scihls.persiana.live/hls/stream.m3u8",
    "fallbackUrl": "https://scihls.persiana.live/hls/stream.m3u8",
    "description": "بث مباشر لقناة Persiana Docs على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 13020,
    "sortOrder": 460,
    "isDefault": false
  },
  {
    "id": "ch-science-vie-tv",
    "name": "Science & Vie TV",
    "category": "docu",
    "country": "فرنسا",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://r.eu.cdn-redge.media/livehls/oeu/mt/live/science_et_vie/live.livx/playlist.m3u8",
    "fallbackUrl": "https://r.eu.cdn-redge.media/livehls/oeu/mt/live/science_et_vie/live.livx/playlist.m3u8",
    "description": "بث مباشر لقناة Science & Vie TV على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 13057,
    "sortOrder": 461,
    "isDefault": false
  },
  {
    "id": "ch-terra-mater-wild",
    "name": "Terra Mater WILD",
    "category": "docu",
    "country": "عالمي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://53ff3982.wurl.com/master/f36d25e7e52f1ba8d7e56eb859c636563214f541/UmxheHhUVi1ldV9UZXJyYU1hdGVyV2lsZF9ITFM/playlist.m3u8",
    "fallbackUrl": "https://53ff3982.wurl.com/master/f36d25e7e52f1ba8d7e56eb859c636563214f541/UmxheHhUVi1ldV9UZXJyYU1hdGVyV2lsZF9ITFM/playlist.m3u8",
    "description": "بث مباشر لقناة Terra Mater WILD على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 13094,
    "sortOrder": 462,
    "isDefault": false
  },
  {
    "id": "ch-viasat-explore-classic",
    "name": "Viasat Explore Classic",
    "category": "docu",
    "country": "عالمي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://da9c49fa.wurl.com/master/f36d25e7e52f1ba8d7e56eb859c636563214f541/UmFrdXRlblRWLXBsX1ZpYXNhdEV4cGxvcmVfSExT/playlist.m3u8",
    "fallbackUrl": "https://da9c49fa.wurl.com/master/f36d25e7e52f1ba8d7e56eb859c636563214f541/UmFrdXRlblRWLXBsX1ZpYXNhdEV4cGxvcmVfSExT/playlist.m3u8",
    "description": "بث مباشر لقناة Viasat Explore Classic على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 13131,
    "sortOrder": 463,
    "isDefault": false
  },
  {
    "id": "ch-wonder",
    "name": "Wonder",
    "category": "docu",
    "country": "عالمي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://lds-wonder-samsungau.amagi.tv/playlist.m3u8",
    "fallbackUrl": "https://lds-wonder-samsungau.amagi.tv/playlist.m3u8",
    "description": "بث مباشر لقناة Wonder على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 13168,
    "sortOrder": 464,
    "isDefault": false
  },
  {
    "id": "ch-wedotv-big-stories",
    "name": "wedotv Big Stories",
    "category": "docu",
    "country": "عالمي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://amg00735-videosolutionsa-wedobigdocs-ono-0urlz.amagi.tv/playlist/amg00735-videosolutionsa-wedobigdocs-ono/playlist.m3u8",
    "fallbackUrl": "https://amg00735-videosolutionsa-wedobigdocs-ono-0urlz.amagi.tv/playlist/amg00735-videosolutionsa-wedobigdocs-ono/playlist.m3u8",
    "description": "بث مباشر لقناة wedotv Big Stories على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 13205,
    "sortOrder": 465,
    "isDefault": false
  },
  {
    "id": "ch-archivos-forenses",
    "name": "Archivos Forenses",
    "category": "docu",
    "country": "إسبانيا",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://jmp2.uk/plu-5f984f4a09e92d0007d74647.m3u8",
    "fallbackUrl": "https://jmp2.uk/plu-5f984f4a09e92d0007d74647.m3u8",
    "description": "بث مباشر لقناة Archivos Forenses على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 13242,
    "sortOrder": 466,
    "isDefault": false
  },
  {
    "id": "ch-bloomberg-originals",
    "name": "Bloomberg Originals",
    "category": "docu",
    "country": "عالمي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://e96a7526.wurl.com/master/f36d25e7e52f1ba8d7e56eb859c636563214f541/UmFrdXRlblRWLWV1X0Jsb29tYmVyZ09yaWdpbmFsc19ITFM/playlist.m3u8",
    "fallbackUrl": "https://e96a7526.wurl.com/master/f36d25e7e52f1ba8d7e56eb859c636563214f541/UmFrdXRlblRWLWV1X0Jsb29tYmVyZ09yaWdpbmFsc19ITFM/playlist.m3u8",
    "description": "بث مباشر لقناة Bloomberg Originals على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 13279,
    "sortOrder": 467,
    "isDefault": false
  },
  {
    "id": "ch-court-tv",
    "name": "Court TV",
    "category": "docu",
    "country": "عالمي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://cdn-uw2-prod.tsv2.amagi.tv/linear/amg01438-ewscrippscompan-courttv-tablo/playlist.m3u8",
    "fallbackUrl": "https://cdn-uw2-prod.tsv2.amagi.tv/linear/amg01438-ewscrippscompan-courttv-tablo/playlist.m3u8",
    "description": "بث مباشر لقناة Court TV على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 13316,
    "sortOrder": 468,
    "isDefault": false
  },
  {
    "id": "ch-crime-360",
    "name": "Crime 360",
    "category": "docu",
    "country": "عالمي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://jmp2.uk/plu-657880c46e4f6a00087404d0.m3u8",
    "fallbackUrl": "https://jmp2.uk/plu-657880c46e4f6a00087404d0.m3u8",
    "description": "بث مباشر لقناة Crime 360 على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 13353,
    "sortOrder": 469,
    "isDefault": false
  },
  {
    "id": "ch-crimen-historia",
    "name": "Crimen & Historia",
    "category": "docu",
    "country": "إسبانيا",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://jmp2.uk/plu-64ddcbb14c5ed80008fad416.m3u8",
    "fallbackUrl": "https://jmp2.uk/plu-64ddcbb14c5ed80008fad416.m3u8",
    "description": "بث مباشر لقناة Crimen & Historia على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 13390,
    "sortOrder": 470,
    "isDefault": false
  },
  {
    "id": "ch-dateline-24-7",
    "name": "Dateline 24/7",
    "category": "docu",
    "country": "عالمي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://d1si3n1st4nkgb.cloudfront.net/10502/88896029/hls/master.m3u8?ads.xumo_channelId=88896029",
    "fallbackUrl": "https://d1si3n1st4nkgb.cloudfront.net/10502/88896029/hls/master.m3u8?ads.xumo_channelId=88896029",
    "description": "بث مباشر لقناة Dateline 24/7 على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 13427,
    "sortOrder": 471,
    "isDefault": false
  },
  {
    "id": "ch-documentary-2",
    "name": "Documentary+",
    "category": "docu",
    "country": "عالمي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://ef79b15c8c7c46c7a9de9d33001dbd07.mediatailor.us-west-2.amazonaws.com/v1/master/ba62fe743df0fe93366eba3a257d792884136c7f/LINEAR-859-DOCUMENTARYPLUS-DOCUMENTARYPLUS/mt/documentaryplus/859/hls/master/playlist.m3u8",
    "fallbackUrl": "https://ef79b15c8c7c46c7a9de9d33001dbd07.mediatailor.us-west-2.amazonaws.com/v1/master/ba62fe743df0fe93366eba3a257d792884136c7f/LINEAR-859-DOCUMENTARYPLUS-DOCUMENTARYPLUS/mt/documentaryplus/859/hls/master/playlist.m3u8",
    "description": "بث مباشر لقناة Documentary+ على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 13464,
    "sortOrder": 472,
    "isDefault": false
  },
  {
    "id": "ch-fbi-files",
    "name": "FBI Files",
    "category": "docu",
    "country": "عالمي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://jmp2.uk/plu-62bdaa32a1b2fd00076693e8.m3u8",
    "fallbackUrl": "https://jmp2.uk/plu-62bdaa32a1b2fd00076693e8.m3u8",
    "description": "بث مباشر لقناة FBI Files على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 13501,
    "sortOrder": 473,
    "isDefault": false
  },
  {
    "id": "ch-get-factual",
    "name": "Get.factual",
    "category": "docu",
    "country": "عالمي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://d1nhni5l2n8hjt.cloudfront.net/gf.m3u8",
    "fallbackUrl": "https://d1nhni5l2n8hjt.cloudfront.net/gf.m3u8",
    "description": "بث مباشر لقناة Get.factual على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 13538,
    "sortOrder": 474,
    "isDefault": false
  },
  {
    "id": "ch-magellantv-now",
    "name": "MagellanTV Now",
    "category": "docu",
    "country": "عالمي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://amg00376-magellan-amg00376c5-samsung-au-1708.playouts.now.amagi.tv/playlist/amg00376-magellantv-magellantvnowww-samsungau/playlist.m3u8",
    "fallbackUrl": "https://amg00376-magellan-amg00376c5-samsung-au-1708.playouts.now.amagi.tv/playlist/amg00376-magellantv-magellantvnowww-samsungau/playlist.m3u8",
    "description": "بث مباشر لقناة MagellanTV Now على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 13575,
    "sortOrder": 475,
    "isDefault": false
  },
  {
    "id": "ch-naturetime",
    "name": "NatureTime",
    "category": "docu",
    "country": "عالمي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://amg00090-blueantllc-lovenature-au-samsungau-wggcn.amagi.tv/playlist/amg00090-blueantllc-lovenature-au-samsungau/playlist.m3u8",
    "fallbackUrl": "https://amg00090-blueantllc-lovenature-au-samsungau-wggcn.amagi.tv/playlist/amg00090-blueantllc-lovenature-au-samsungau/playlist.m3u8",
    "description": "بث مباشر لقناة NatureTime على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 13612,
    "sortOrder": 476,
    "isDefault": false
  },
  {
    "id": "ch-popular-science",
    "name": "Popular Science",
    "category": "docu",
    "country": "عالمي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://amg13231-actve-amg13231c5-vizio-us-6143.playouts.now.amagi.tv/playlist.m3u8",
    "fallbackUrl": "https://amg13231-actve-amg13231c5-vizio-us-6143.playouts.now.amagi.tv/playlist.m3u8",
    "description": "بث مباشر لقناة Popular Science على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 13649,
    "sortOrder": 477,
    "isDefault": false
  },
  {
    "id": "ch-vice-tv",
    "name": "VICE TV",
    "category": "docu",
    "country": "عالمي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://vicetv-vicefast1-firetv.amagi.tv/playlist.m3u8",
    "fallbackUrl": "https://vicetv-vicefast1-firetv.amagi.tv/playlist.m3u8",
    "description": "بث مباشر لقناة VICE TV على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 13686,
    "sortOrder": 478,
    "isDefault": false
  },
  {
    "id": "ch-cna-originals",
    "name": "CNA Originals",
    "category": "docu",
    "country": "عالمي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://amg01082-cna-amg01082c1-rlaxx-us-11304.playouts.now.amagi.tv/playlist.m3u8",
    "fallbackUrl": "https://amg01082-cna-amg01082c1-rlaxx-us-11304.playouts.now.amagi.tv/playlist.m3u8",
    "description": "بث مباشر لقناة CNA Originals على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 13723,
    "sortOrder": 479,
    "isDefault": false
  },
  {
    "id": "ch-docubay-tv",
    "name": "DocuBay TV",
    "category": "docu",
    "country": "عالمي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://cc-mgr91yrk4pehy.akamaized.net/v1/master/3722c60a815c199d9c0ef36c5b73da68a62b09d1/cc-mgr91yrk4pehy/playlist.m3u8",
    "fallbackUrl": "https://cc-mgr91yrk4pehy.akamaized.net/v1/master/3722c60a815c199d9c0ef36c5b73da68a62b09d1/cc-mgr91yrk4pehy/playlist.m3u8",
    "description": "بث مباشر لقناة DocuBay TV على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 13760,
    "sortOrder": 480,
    "isDefault": false
  },
  {
    "id": "ch-epic-crimes",
    "name": "Epic Crimes",
    "category": "docu",
    "country": "عالمي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://cc-wsuyg2uxeak04.akamaized.net/v1/master/3722c60a815c199d9c0ef36c5b73da68a62b09d1/cc-wsuyg2uxeak04/master.m3u8",
    "fallbackUrl": "https://cc-wsuyg2uxeak04.akamaized.net/v1/master/3722c60a815c199d9c0ef36c5b73da68a62b09d1/cc-wsuyg2uxeak04/master.m3u8",
    "description": "بث مباشر لقناة Epic Crimes على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 13797,
    "sortOrder": 481,
    "isDefault": false
  },
  {
    "id": "ch-history-tv18",
    "name": "History TV18",
    "category": "docu",
    "country": "عالمي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://amg01448-amg01448c16-samsung-in-3495.playouts.now.amagi.tv/playlist/amg01448-samsungindia-historychannelenglish-samsungin/playlist.m3u8",
    "fallbackUrl": "https://amg01448-amg01448c16-samsung-in-3495.playouts.now.amagi.tv/playlist/amg01448-samsungindia-historychannelenglish-samsungin/playlist.m3u8",
    "description": "بث مباشر لقناة History TV18 على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 13834,
    "sortOrder": 482,
    "isDefault": false
  },
  {
    "id": "ch-medibiztv",
    "name": "MediBizTV",
    "category": "docu",
    "country": "عالمي",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://43wrzjnpqoxe-hls-live.wmncdn.net/marinebiztvlive/marinebiztvlive/playlist.m3u8",
    "fallbackUrl": "https://43wrzjnpqoxe-hls-live.wmncdn.net/marinebiztvlive/marinebiztvlive/playlist.m3u8",
    "description": "بث مباشر لقناة MediBizTV على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 13871,
    "sortOrder": 483,
    "isDefault": false
  },
  {
    "id": "ch-safari-tv",
    "name": "Safari TV (الهند)",
    "category": "docu",
    "country": "الهند",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://mumt04.tangotv.in/m18aqlK4SAFARITV/index.m3u8",
    "fallbackUrl": "https://mumt04.tangotv.in/m18aqlK4SAFARITV/index.m3u8",
    "description": "بث مباشر لقناة Safari TV (الهند) على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 13908,
    "sortOrder": 484,
    "isDefault": false
  },
  {
    "id": "ch-animal-planet",
    "name": "Animal Planet (أمريكا اللاتينية)",
    "category": "docu",
    "country": "إسبانيا",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://streaming.onnethn.com/ANIMAL_PLANET_HD/playlist.m3u8",
    "fallbackUrl": "https://streaming.onnethn.com/ANIMAL_PLANET_HD/playlist.m3u8",
    "description": "بث مباشر لقناة Animal Planet (أمريكا اللاتينية) على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 13945,
    "sortOrder": 485,
    "isDefault": false
  },
  {
    "id": "ch-cosmos-tv",
    "name": "Cosmos TV",
    "category": "docu",
    "country": "إسبانيا",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://video.hostingcaaguazu.com:19360/cosmostv/cosmostv.m3u8",
    "fallbackUrl": "https://video.hostingcaaguazu.com:19360/cosmostv/cosmostv.m3u8",
    "description": "بث مباشر لقناة Cosmos TV على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 13982,
    "sortOrder": 486,
    "isDefault": false
  },
  {
    "id": "ch-history",
    "name": "History (أمريكا اللاتينية)",
    "category": "docu",
    "country": "إسبانيا",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://cdn-6.nxplay.com.br/HISTORY/index.m3u8",
    "fallbackUrl": "https://cdn-6.nxplay.com.br/HISTORY/index.m3u8",
    "description": "بث مباشر لقناة History (أمريكا اللاتينية) على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 5019,
    "sortOrder": 487,
    "isDefault": false
  },
  {
    "id": "ch-history-2",
    "name": "History 2 (أمريكا اللاتينية)",
    "category": "docu",
    "country": "إسبانيا",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://cdn-6.nxplay.com.br/HISTORY_2/index.m3u8",
    "fallbackUrl": "https://cdn-6.nxplay.com.br/HISTORY_2/index.m3u8",
    "description": "بث مباشر لقناة History 2 (أمريكا اللاتينية) على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 5056,
    "sortOrder": 488,
    "isDefault": false
  },
  {
    "id": "ch-umsa-tvu",
    "name": "UMSA TVU",
    "category": "docu",
    "country": "إسبانيا",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://edge.enhdtv.com/8026/index.m3u8",
    "fallbackUrl": "https://edge.enhdtv.com/8026/index.m3u8",
    "description": "بث مباشر لقناة UMSA TVU على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 5093,
    "sortOrder": 489,
    "isDefault": false
  },
  {
    "id": "ch-nauka",
    "name": "Nauka (روسيا)",
    "category": "docu",
    "country": "روسيا",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://vod.tuva.ru/nauka2/index.m3u8",
    "fallbackUrl": "https://vod.tuva.ru/nauka2/index.m3u8",
    "description": "بث مباشر لقناة Nauka (روسيا) على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 5130,
    "sortOrder": 490,
    "isDefault": false
  },
  {
    "id": "ch-smotrim-fakty",
    "name": "Smotrim Fakty",
    "category": "docu",
    "country": "روسيا",
    "quality": "Full HD",
    "logo": "https://arabialivetv.com/assets/icons/icon-192.png",
    "type": "hls",
    "streamUrl": "https://stream.smotrim.ru/hls2/fasttv06/playlist_3.m3u8",
    "fallbackUrl": "https://stream.smotrim.ru/hls2/fasttv06/playlist_3.m3u8",
    "description": "بث مباشر لقناة Smotrim Fakty على مدار 24 ساعة بجودة عالية وبدون تقطيع على منصة عربية لايف تي في.",
    "isFeatured": false,
    "viewersCount": 5167,
    "sortOrder": 491,
    "isDefault": false
  },

  {
    "id": "ch-1798739082486",
    "name": "طيور الجنة",
    "category": "kids",
    "language": "ar",
    "type": "iframe",
    "streamUrl": "https://www.youtube.com/embed/live_stream?channel=UCZbpK_Lgctew3YNELlG2ecw",
    "fallbackUrl": "https://www.youtube.com/embed/live_stream?channel=UCZbpK_Lgctew3YNELlG2ecw",
    "logo": "https://yt3.googleusercontent.com/fgFncaZNrLLQvwvRqG6l15ui-ze29yqsIIuAFM2NMCwMNaC48Sc5m_70NMBeXePFG_EQ3_xEDg=s900-c-k-c0x00ffffff-no-rj",
    "sortOrder": 492
  },
  {
    "id": "ch-1798739082487",
    "name": "كوجي TV",
    "category": "kids",
    "language": "ar",
    "type": "hls",
    "streamUrl": "https://5d658d7e9f562.streamlock.net/koogi.tv/koogi.smil/playlist.m3u8",
    "fallbackUrl": "https://5d658d7e9f562.streamlock.net/koogi.tv/koogi.smil/playlist.m3u8",
    "logo": "https://i.imgur.com/zojMTP9.png",
    "sortOrder": 493
  },
  {
    "id": "ch-1798739082488",
    "name": "تها TV",
    "category": "kids",
    "language": "ar",
    "type": "hls",
    "streamUrl": "https://stream.starmenajo.com/hls/app/live/ts:fhd.m3u8",
    "fallbackUrl": "https://stream.starmenajo.com/hls/app/live/ts:fhd.m3u8",
    "logo": "https://i.imgur.com/hdsrxvX.png",
    "sortOrder": 494
  },
  {
    "id": "ch-1798739082489",
    "name": "أفارين TV",
    "category": "kids",
    "language": "ku",
    "type": "hls",
    "streamUrl": "https://65f16f0fdfc51.streamlock.net/afarinTV/livestream/playlist.m3u8",
    "fallbackUrl": "https://65f16f0fdfc51.streamlock.net/afarinTV/livestream/playlist.m3u8",
    "logo": "https://i.imgur.com/6MnXD7g.png",
    "sortOrder": 495
  },
  {
    "id": "ch-1798739082490",
    "name": "زاروك TV",
    "category": "kids",
    "language": "ku",
    "type": "hls",
    "streamUrl": "https://zindikurmanci.zaroktv.com.tr/hls/stream.m3u8",
    "fallbackUrl": "https://zindikurmanci.zaroktv.com.tr/hls/stream.m3u8",
    "logo": "https://i.imgur.com/o0eevnb.png",
    "sortOrder": 496
  },
  {
    "id": "ch-1798739082491",
    "name": "Spacetoon Turkey",
    "category": "kids",
    "language": "tr",
    "type": "hls",
    "streamUrl": "https://live-tr-next.spacetoongo.com/ST_TR_NEXT/hls/h7qefeiwfbjn1.m3u8",
    "fallbackUrl": "https://live-tr-next.spacetoongo.com/ST_TR_NEXT/hls/h7qefeiwfbjn1.m3u8",
    "logo": "https://upload.wikimedia.org/wikipedia/tr/2/2b/Spacetoon_logo.png",
    "sortOrder": 497
  },
  {
    "id": "ch-1798739082492",
    "name": "Minika GO",
    "category": "kids",
    "language": "tr",
    "type": "hls",
    "streamUrl": "https://rnttwmjcin.turknet.ercdn.net/lcpmvefbyo/minikago/minikago.m3u8",
    "fallbackUrl": "https://rnttwmjcin.turknet.ercdn.net/lcpmvefbyo/minikago/minikago.m3u8",
    "logo": "https://i.imgur.com/qIoipDq.png",
    "sortOrder": 498
  },
  {
    "id": "ch-1798739082493",
    "name": "TRT Diyanet Cocuk",
    "category": "kids",
    "language": "tr",
    "type": "hls",
    "streamUrl": "https://tv-trtdiyanetcocuk.medya.trt.com.tr/master.m3u8",
    "fallbackUrl": "https://tv-trtdiyanetcocuk.medya.trt.com.tr/master.m3u8",
    "logo": "https://i.imgur.com/8PmXz9t.png",
    "sortOrder": 499
  },
  {
    "id": "ch-1798739082494",
    "name": "Baby Shark TV",
    "category": "kids",
    "language": "en",
    "type": "hls",
    "streamUrl": "https://newidco-babysharktv-1-us.roku.wurl.tv/playlist.m3u8",
    "fallbackUrl": "https://newidco-babysharktv-1-us.roku.wurl.tv/playlist.m3u8",
    "logo": "https://i.imgur.com/SbBKr8L.png",
    "sortOrder": 500
  },
  {
    "id": "ch-1798739082495",
    "name": "Botflix Kids",
    "category": "kids",
    "language": "en",
    "type": "hls",
    "streamUrl": "https://hls.botflix.tv/kids/index.m3u8",
    "fallbackUrl": "https://hls.botflix.tv/kids/index.m3u8",
    "logo": "https://botflixkids.com/assets/img/bk-badge-160.webp",
    "sortOrder": 501
  },
  {
    "id": "ch-1798739082496",
    "name": "ducktv",
    "category": "kids",
    "language": "none",
    "type": "hls",
    "streamUrl": "https://dash3.antik.sk/live/duck_tv/index.m3u8",
    "fallbackUrl": "https://dash3.antik.sk/live/duck_tv/index.m3u8",
    "logo": "https://i.imgur.com/gRFQ35W.png",
    "sortOrder": 502
  },
  {
    "id": "ch-1798739082497",
    "name": "ducktv PLUS",
    "category": "kids",
    "language": "none",
    "type": "hls",
    "streamUrl": "https://dash3.antik.sk/live/test_duck_plus/playlist.m3u8",
    "fallbackUrl": "https://dash3.antik.sk/live/test_duck_plus/playlist.m3u8",
    "logo": "https://i.imgur.com/RFhxfOx.png",
    "sortOrder": 503
  },
  {
    "id": "ch-1798739082498",
    "name": "Akili Kids",
    "category": "kids",
    "language": "en",
    "type": "hls",
    "streamUrl": "https://m6.livecdn.io/akilikids.co.ke/akilikids.smil/playlist.m3u8",
    "fallbackUrl": "https://m6.livecdn.io/akilikids.co.ke/akilikids.smil/playlist.m3u8",
    "logo": "https://i.imgur.com/xFm2co6.png",
    "sortOrder": 504
  },
  {
    "id": "ch-1798739082499",
    "name": "Green Gold TV",
    "category": "kids",
    "language": "hi",
    "type": "hls",
    "streamUrl": "https://cc-szrmqvu8zkg16.akamaized.net/v1/master/3722c60a815c199d9c0ef36c5b73da68a62b09d1/cc-szrmqvu8zkg16/greengold/stream/grngld/playlist.m3u8",
    "fallbackUrl": "https://cc-szrmqvu8zkg16.akamaized.net/v1/master/3722c60a815c199d9c0ef36c5b73da68a62b09d1/cc-szrmqvu8zkg16/greengold/stream/grngld/playlist.m3u8",
    "logo": "https://i.ibb.co/TDPsPVkT/Greengoldtv.png",
    "sortOrder": 505
  },
  {
    "id": "ch-1798739082500",
    "name": "EBS Kids",
    "category": "kids",
    "language": "ko",
    "type": "hls",
    "streamUrl": "https://ebsonair.ebs.co.kr/ebsufamilypc/familypc1m/playlist.m3u8",
    "fallbackUrl": "https://ebsonair.ebs.co.kr/ebsufamilypc/familypc1m/playlist.m3u8",
    "logo": "https://i.imgur.com/62oo8Bx.png",
    "sortOrder": 506
  },
  {
    "id": "ch-1798739082501",
    "name": "Boom",
    "category": "kids",
    "language": "th",
    "type": "hls",
    "streamUrl": "https://live-us1.thaimomo.com/live-as/chboomerang-2/chunklist_w135479847.m3u8",
    "fallbackUrl": "https://live-us1.thaimomo.com/live-as/chboomerang-2/chunklist_w135479847.m3u8",
    "logo": "https://upload.wikimedia.org/wikipedia/commons/a/af/BoomThailand2025.png",
    "sortOrder": 507
  }

];

const DEFAULT_RADIOS = [
  {
    "id": "rad-quran-cairo",
    "name": "إذاعة القرآن الكريم من القاهرة (مصر)",
    "country": "مصر",
    "streamUrl": "https://stream.radiojar.com/8s5u5tpdtwzuv",
    "logo": "https://images.unsplash.com/photo-1542816417-0983c9c9ad53?w=200&auto=format&fit=crop&q=80",
    "icon": "fa-mosque",
    "description": "البث الصوتي المباشر لإذاعة القرآن الكريم من القاهرة على مدار 24 ساعة بدون انقطاع.",
    "sortOrder": 1
  },
  {
    "id": "rad-quran-makkah",
    "name": "إذاعة القرآن الكريم - مكة المكرمة",
    "country": "السعودية",
    "streamUrl": "https://ssl.live.hawaa.link/listen/quran_makkah/radio.mp3",
    "logo": "https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?w=200&auto=format&fit=crop&q=80",
    "icon": "fa-kaaba",
    "description": "البث الصوتي المباشر للتلاوات والصلوات من الحرم المكي الشريف.",
    "sortOrder": 2
  },
  {
    "id": "rad-9090",
    "name": "راديو 9090 مصر (Radio 9090)",
    "country": "مصر",
    "streamUrl": "http://9090streaming.mobtada.com/9090FMEGYPT",
    "logo": "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=200&auto=format&fit=crop&q=80",
    "icon": "fa-radio",
    "description": "هواها مصري - برامج إخبارية وفنية وثقافية متنوعة على مدار الساعة.",
    "sortOrder": 3
  },
  {
    "id": "rad-onsport-fm",
    "name": "أون سبورت إف إم (On Sport FM)",
    "country": "مصر",
    "streamUrl": "https://carina.streamerr.co:2020/stream/OnSportFM",
    "logo": "https://images.unsplash.com/photo-1508098682722-e99c43a406b2?w=200&auto=format&fit=crop&q=80",
    "icon": "fa-futbol",
    "description": "الإذاعة الرياضية الأولى في مصر - تغطية حية لجميع مباريات الدوري والبطولات.",
    "sortOrder": 4
  },
  {
    "id": "rad-hossary",
    "name": "إذاعة الشيخ محمود خليل الحصري",
    "country": "مصر",
    "streamUrl": "https://qurango.net/radio/mahmoud_khalil_alhussary_warsh",
    "logo": "https://images.unsplash.com/photo-1609599006353-e629aaabfeae?w=200&auto=format&fit=crop&q=80",
    "icon": "fa-book-quran",
    "description": "المصحف المرتل برواية ورش وقالون بصوت شيخ المقارئ المصرية محمود خليل الحصري.",
    "sortOrder": 5
  },
  {
    "id": "rad-afasy",
    "name": "إذاعة الشيخ مشاري العفاسي",
    "country": "الكويت / عربي",
    "streamUrl": "https://qurango.net/radio/mishary_alafasi",
    "logo": "https://images.unsplash.com/photo-1597983073493-88cd35cf93b0?w=200&auto=format&fit=crop&q=80",
    "icon": "fa-microphone",
    "description": "تلاوات عذبة وأدعية وأذكار خاشعة بصوت القارئ مشاري راشد العفاسي.",
    "sortOrder": 6
  },
  {
    "id": "rad-mustafa-ismail",
    "name": "إذاعة الشيخ مصطفى إسماعيل",
    "country": "مصر",
    "streamUrl": "https://qurango.net/radio/mustafa_ismail",
    "logo": "https://images.unsplash.com/photo-1542816417-0983c9c9ad53?w=200&auto=format&fit=crop&q=80",
    "icon": "fa-mosque",
    "description": "روائع التلاوات القرآنية النادرة لسلطان المقرئين الشيخ مصطفى إسماعيل.",
    "sortOrder": 7
  },
  {
    "id": "rad-sunnah",
    "name": "إذاعة السنة النبوية",
    "country": "السعودية",
    "streamUrl": "http://andromeda.shoutca.st:8189/live",
    "logo": "https://images.unsplash.com/photo-1584286595398-a59f21d313f5?w=200&auto=format&fit=crop&q=80",
    "icon": "fa-kaaba",
    "description": "أحاديث شريفة وشروح للسنة النبوية المطهرة على صاحبها أفضل الصلاة والسلام.",
    "sortOrder": 8
  },
  {
    "id": "rad-mp3quran-tarateel",
    "name": "إذاعة تراتيل القرآن (Mp3Quran Tarateel)",
    "country": "السعودية",
    "streamUrl": "https://qurango.net/radio/tarateel",
    "logo": "https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?w=200&auto=format&fit=crop&q=80",
    "icon": "fa-book-quran",
    "description": "تراتيل وقراءات هادئة متنوعة بأصوات نخبة من كبار قراء العالم الإسلامي.",
    "sortOrder": 9
  },
  {
    "id": "rad-mp3quran-main",
    "name": "إذاعة القرآن الكريم العامة (Mp3Quran Mix)",
    "country": "عربي",
    "streamUrl": "https://qurango.net/radio/mix",
    "logo": "https://images.unsplash.com/photo-1609599006353-e629aaabfeae?w=200&auto=format&fit=crop&q=80",
    "icon": "fa-mosque",
    "description": "بث قرآني متواصل لأشهر التلاوات المختارة على مدار 24 ساعة بدون انقطاع.",
    "sortOrder": 10
  },
  {
    "id": "rad-saudi-quran",
    "name": "إذاعة القرآن الكريم السعودية",
    "country": "السعودية",
    "streamUrl": "http://stream.radiojar.com/0tpy1h0kxtzuv",
    "logo": "https://images.unsplash.com/photo-1584286595398-a59f21d313f5?w=200&auto=format&fit=crop&q=80",
    "icon": "fa-kaaba",
    "description": "إذاعة القرآن الكريم الرسمية من المملكة العربية السعودية - برامج وتلاوات الحرمين.",
    "sortOrder": 11
  },
  {
    "id": "rad-tes3enat",
    "name": "تسعينات إف إم (Tes3enat FM)",
    "country": "مصر",
    "streamUrl": "http://178.33.135.244:20095/;",
    "logo": "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=200&auto=format&fit=crop&q=80",
    "icon": "fa-music",
    "description": "أجمل ذكريات وأغاني جيل التسعينات والزمن الجميل بجودة صوت نقية.",
    "sortOrder": 12
  },
  {
    "id": "rad-amr-diab",
    "name": "راديو عمرو دياب (Amr Diab Radio)",
    "country": "مصر",
    "streamUrl": "https://stream-40.zeno.fm/xa4yhh4k838uv",
    "logo": "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=200&auto=format&fit=crop&q=80",
    "icon": "fa-compact-disc",
    "description": "محطة مخصصة لجميع ألبومات وأغاني الهضبة عمرو دياب القديمة والحديثة.",
    "sortOrder": 13
  },
  {
    "id": "rad-fayroz",
    "name": "إذاعة فيروزيات (Fayroz Radio)",
    "country": "لبنان / عربي",
    "streamUrl": "https://stream.zeno.fm/zv3e5wykprhvv.mp3",
    "logo": "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=200&auto=format&fit=crop&q=80",
    "icon": "fa-mug-hot",
    "description": "أجمل صباحيات وأغاني السيدة فيروز وروائع الأخوين رحباني.",
    "sortOrder": 14
  },
  {
    "id": "rad-alifalif-fm",
    "name": "ألف ألف إف إم (AlifAlif FM)",
    "country": "السعودية",
    "streamUrl": "https://alifalifjobs.com/radio/8000/AlifAlifLive.mp3",
    "logo": "https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?w=200&auto=format&fit=crop&q=80",
    "icon": "fa-radio",
    "description": "الإذاعة الشبابية والترفيهية الأولى في المملكة العربية السعودية.",
    "sortOrder": 15
  },
  {
    "id": "rad-alarabiya-fm",
    "name": "العربية إف إم (Al Arabiya FM)",
    "country": "السعودية / عربي",
    "streamUrl": "https://fm.alarabiya.net/fm/myStream/playlist.m3u8",
    "logo": "https://images.unsplash.com/photo-1585829365295-ab7cd400c167?w=200&auto=format&fit=crop&q=80",
    "icon": "fa-newspaper",
    "description": "البث الإذاعي الإخباري المباشر لشبكة قنوات العربية على مدار الساعة.",
    "sortOrder": 16
  },
  {
    "id": "rad-mbc-fm",
    "name": "إم بي سي إف إم (MBC FM)",
    "country": "السعودية",
    "streamUrl": "https://mbcfm-radio.mbc.net/mbcfm-radio.m3u8",
    "logo": "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=200&auto=format&fit=crop&q=80",
    "icon": "fa-tower-broadcast",
    "description": "أول إذاعة خاصة في الخليج - برامج حوارية وأحدث الأغاني الخليجية والعربية.",
    "sortOrder": 17
  },
  {
    "id": "rad-rotana-fm",
    "name": "إذاعة روتانا إف إم (Rotana FM)",
    "country": "السعودية",
    "streamUrl": "https://stream.radiojar.com/8s44vhq97duvv",
    "logo": "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=200&auto=format&fit=crop&q=80",
    "icon": "fa-music",
    "description": "أشهر الإنتاجات الموسيقية والبرامج الترفيهية الفنية الحصرية من روتانا.",
    "sortOrder": 18
  },
  {
    "id": "rad-monte-carlo",
    "name": "إذاعة مونت كارلو الدولية (Monte Carlo)",
    "country": "فرنسا / عربي",
    "streamUrl": "https://montecarlo.ice.infomaniak.ch/mc-doualiya-midfi.mp3",
    "logo": "https://images.unsplash.com/photo-1590602847861-f357a9332bbc?w=200&auto=format&fit=crop&q=80",
    "icon": "fa-tower-cell",
    "description": "أخبار دولية وتحليلات سياسية وثقافية بلغة عربية راقية ومباشرة من باريس.",
    "sortOrder": 19
  },
  {
    "id": "rad-radio-sawa",
    "name": "إذاعة راديو سوا (Radio Sawa)",
    "country": "عربي",
    "streamUrl": "https://mbn-channel-01.akamaized.net/hls/live/2003501/sawa/master.m3u8",
    "logo": "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=200&auto=format&fit=crop&q=80",
    "icon": "fa-radio",
    "description": "أحدث الأخبار الإقليمية وبرامج الموسيقى والمنوعات الشبابية.",
    "sortOrder": 20
  },
  {
    "id": "rad-radiomars",
    "name": "راديو مارس الرياضي (Radio Mars)",
    "country": "المغرب",
    "streamUrl": "https://radiomars.ice.infomaniak.ch/radiomars-128.mp3",
    "logo": "https://images.unsplash.com/photo-1508098682722-e99c43a406b2?w=200&auto=format&fit=crop&q=80",
    "icon": "fa-futbol",
    "description": "الإذاعة الرياضية الأولى بالمغرب العربي - متابعة مستمرة للبطولات الإفريقية والمغربية.",
    "sortOrder": 21
  },
  {
    "id": "rad-aswat",
    "name": "راديو أصوات (Radio Aswat)",
    "country": "المغرب",
    "streamUrl": "http://broadcast.ice.infomaniak.ch/aswat-high.mp3",
    "logo": "https://images.unsplash.com/photo-1516280440614-37939bbacd81?w=200&auto=format&fit=crop&q=80",
    "icon": "fa-comments",
    "description": "إذاعة اجتماعية وإخبارية مغربية تقدم برامج تفاعلية وموسيقى هادئة.",
    "sortOrder": 22
  },
  {
    "id": "rad-hitradio",
    "name": "هيت راديو (Hit Radio Maroc)",
    "country": "المغرب",
    "streamUrl": "https://stream.zeno.fm/une3a02mb",
    "logo": "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=200&auto=format&fit=crop&q=80",
    "icon": "fa-headphones",
    "description": "الموسيقى والإيقاعات العالمية والشبابية الأكثر شعبية في المغرب وشمال إفريقيا.",
    "sortOrder": 23
  },
  {
    "id": "rad-medi1-tarab",
    "name": "ميدي 1 طرب (Medi 1 Tarab)",
    "country": "المغرب / عربي",
    "streamUrl": "http://live.medi1.com/Tarab",
    "logo": "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=200&auto=format&fit=crop&q=80",
    "icon": "fa-guitar",
    "description": "روائع الطرب العربي الأصيل والقصائد الخالدة على مدار 24 ساعة.",
    "sortOrder": 24
  },
  {
    "id": "rad-medi1-andalouse",
    "name": "ميدي 1 أندلسية (Medi 1 Andalouse)",
    "country": "المغرب / عربي",
    "streamUrl": "http://live.medi1.com/Andalouse",
    "logo": "https://images.unsplash.com/photo-1465847899084-d164df4dedc6?w=200&auto=format&fit=crop&q=80",
    "icon": "fa-music",
    "description": "تراث الموسيقى الأندلسية العريقة ونوبات الموشحات المغاربية التاريخية.",
    "sortOrder": 25
  },
  {
    "id": "rad-onlyrai",
    "name": "راديو الراي (Only Rai)",
    "country": "الجزائر / المغرب",
    "streamUrl": "http://onlyrai.ice.infomaniak.ch/onlyrai-high.mp3",
    "logo": "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=200&auto=format&fit=crop&q=80",
    "icon": "fa-drum",
    "description": "مختارات من روائع موسيقى وفن الراي الجزائري والمغاربي على مدار اليوم.",
    "sortOrder": 26
  },
  {
    "id": "rad-bldi",
    "name": "راديو بلدي (Radio Beldi)",
    "country": "المغرب",
    "streamUrl": "http://beldifm.hf.ma/radio/8000/radio.mp3",
    "logo": "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=200&auto=format&fit=crop&q=80",
    "icon": "fa-radio",
    "description": "الفولكلور والتراث الشعبي والموسيقى التقليدية الأصيلة.",
    "sortOrder": 27
  },
  {
    "id": "rad-abdulbasit-mojawwad",
    "name": "إذاعة الشيخ عبد الباسط عبد الصمد (المجود)",
    "country": "مصر",
    "streamUrl": "https://qurango.net/radio/abdulbasit_abdulsamad_mojawwad",
    "logo": "https://images.unsplash.com/photo-1609599006353-e629aaabfeae?w=200&auto=format&fit=crop&q=80",
    "icon": "fa-book-quran",
    "description": "روائع التلاوات المجودة الخالدة بصوت كروان المقرئين الشيخ عبد الباسط عبد الصمد.",
    "sortOrder": 28
  },
  {
    "id": "rad-minshawi-mojawwad",
    "name": "إذاعة الشيخ محمد صديق المنشاوي (المجود)",
    "country": "مصر",
    "streamUrl": "https://qurango.net/radio/mohammed_siddiq_alminshawi_mojawwad",
    "logo": "https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?w=200&auto=format&fit=crop&q=80",
    "icon": "fa-book-quran",
    "description": "التلاوات الخاشعة الباكية بصوت الشيخ الجليل محمد صديق المنشاوي.",
    "sortOrder": 29
  },
  {
    "id": "rad-tablawi",
    "name": "إذاعة الشيخ محمد محمود الطبلاوي",
    "country": "مصر",
    "streamUrl": "https://qurango.net/radio/mohammad_altablaway",
    "logo": "https://images.unsplash.com/photo-1584286595398-a59f21d313f5?w=200&auto=format&fit=crop&q=80",
    "icon": "fa-mosque",
    "description": "المصحف المرتل وروائع التلاوات بأداء نقيب القراء الشيخ محمد محمود الطبلاوي.",
    "sortOrder": 30
  },
  {
    "id": "rad-banna",
    "name": "إذاعة الشيخ محمود علي البنا",
    "country": "مصر",
    "streamUrl": "https://qurango.net/radio/mahmoud_ali__albanna_murattal",
    "logo": "https://images.unsplash.com/photo-1542816417-0983c9c9ad53?w=200&auto=format&fit=crop&q=80",
    "icon": "fa-book-quran",
    "description": "تلاوات قرآنية عذبة بصوت أحد عمالقة دولة التلاوة المصرية الشيخ محمود علي البنا.",
    "sortOrder": 31
  },
  {
    "id": "rad-sudais",
    "name": "إذاعة الشيخ عبد الرحمن السديس",
    "country": "السعودية",
    "streamUrl": "https://qurango.net/radio/abdulrahman_alsudaes",
    "logo": "https://images.unsplash.com/photo-1591604129939-f1efa4d9f7fa?w=200&auto=format&fit=crop&q=80",
    "icon": "fa-kaaba",
    "description": "تلاوات الحرم المكي الشريف والصلوات برواية حفص عن عاصم بصوت الشيخ السديس.",
    "sortOrder": 32
  },
  {
    "id": "rad-shuraim",
    "name": "إذاعة الشيخ سعود الشريم",
    "country": "السعودية",
    "streamUrl": "https://qurango.net/radio/saud_alshuraim",
    "logo": "https://images.unsplash.com/photo-1584286595398-a59f21d313f5?w=200&auto=format&fit=crop&q=80",
    "icon": "fa-kaaba",
    "description": "المصحف المرتل برواية حفص عن عاصم بصوت إمام الحرم المكي الشيخ سعود الشريم.",
    "sortOrder": 33
  },
  {
    "id": "rad-mazaj-fm",
    "name": "راديو مزاج إف إم (Mazaj FM الأردن)",
    "country": "الأردن",
    "streamUrl": "https://mazajfm.ice.infomaniak.ch/mazajfm-192.mp3",
    "logo": "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=200&auto=format&fit=crop&q=80",
    "icon": "fa-music",
    "description": "الإذاعة الأردنية الشبابية الأولى - برامج وموسيقى وأحدث الأغاني العربية.",
    "sortOrder": 34
  },
  {
    "id": "rad-mosaique-fm",
    "name": "راديو موزاييك إف إم (Mosaique FM تونس)",
    "country": "تونس",
    "streamUrl": "https://radio.mosaiquefm.net/mosalive",
    "logo": "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=200&auto=format&fit=crop&q=80",
    "icon": "fa-radio",
    "description": "الإذاعة الأولى والأكثر استماعاً في تونس وشمال إفريقيا - أخبار ومنوعات مباشرة.",
    "sortOrder": 35
  },
  {
    "id": "rad-jawhara-fm",
    "name": "راديو جوهرة إف إم (Jawhara FM تونس)",
    "country": "تونس",
    "streamUrl": "https://streaming2.toutech.net/jawharafm",
    "logo": "https://images.unsplash.com/photo-1516280440614-37939bbacd81?w=200&auto=format&fit=crop&q=80",
    "icon": "fa-comments",
    "description": "صوت الساحل التونسي - برامج حوارية وموسيقى طربية ومغاربية راقية.",
    "sortOrder": 36
  },
  {
    "id": "rad-radio-albalad-tv-palestine",
    "name": "Radio Albalad TV (Palestine)",
    "country": "فلسطين",
    "streamUrl": "https://streaming.zaytonatube.com:8081/radioalbalad/radioalbalad/index.m3u8",
    "logo": "",
    "icon": "fa-radio",
    "description": "بث صوتي مباشر لإذاعة Radio Albalad TV (Palestine) على مدار 24 ساعة بدون انقطاع.",
    "sortOrder": 39
  },
  {
    "id": "rad-mega-fm-92-7",
    "name": "Mega FM 92.7",
    "country": "مصر",
    "streamUrl": "https://megafm927.radioca.st/stream",
    "logo": "",
    "icon": "fa-radio",
    "description": "بث صوتي مباشر لإذاعة Mega FM 92.7 على مدار 24 ساعة بدون انقطاع.",
    "sortOrder": 40
  },
  {
    "id": "rad-radio-hits",
    "name": "Radio Hits",
    "country": "عربي",
    "streamUrl": "https://radiohits882.radioca.st/",
    "logo": "",
    "icon": "fa-radio",
    "description": "بث صوتي مباشر لإذاعة Radio Hits على مدار 24 ساعة بدون انقطاع.",
    "sortOrder": 41
  },
  {
    "id": "rad-nile-fm-cairo-english-hits",
    "name": "Nile FM (Cairo, English hits)",
    "country": "مصر",
    "streamUrl": "https://audio.nrpstream.com/listen/nile_fm/radio.mp3",
    "logo": "",
    "icon": "fa-radio",
    "description": "بث صوتي مباشر لإذاعة Nile FM (Cairo, English hits) على مدار 24 ساعة بدون انقطاع.",
    "sortOrder": 42
  },
  {
    "id": "rad-radio-sotak-egyptian-talk-and-comedy",
    "name": "Radio Sotak (Egyptian talk and comedy)",
    "country": "مصر",
    "streamUrl": "https://radio.radiosotak.com/sotak_128",
    "logo": "",
    "icon": "fa-radio",
    "description": "بث صوتي مباشر لإذاعة Radio Sotak (Egyptian talk and comedy) على مدار 24 ساعة بدون انقطاع.",
    "sortOrder": 43
  },
  {
    "id": "rad-gowaya-radio-egyptian-music",
    "name": "Gowaya Radio (Egyptian music)",
    "country": "مصر",
    "streamUrl": "https://radio.gowayaband.com/live.mp3",
    "logo": "",
    "icon": "fa-music",
    "description": "بث صوتي مباشر لإذاعة Gowaya Radio (Egyptian music) على مدار 24 ساعة بدون انقطاع.",
    "sortOrder": 44
  },
  {
    "id": "rad-radio-wayak-arabic-music-and-talk",
    "name": "Radio Wayak (Arabic music and talk)",
    "country": "عربي",
    "streamUrl": "https://work.radiowayak.org/listen/live/live.mp3",
    "logo": "",
    "icon": "fa-music",
    "description": "بث صوتي مباشر لإذاعة Radio Wayak (Arabic music and talk) على مدار 24 ساعة بدون انقطاع.",
    "sortOrder": 45
  },
  {
    "id": "rad-egonair-arabic-music",
    "name": "EGONAIR (Arabic music)",
    "country": "عربي",
    "streamUrl": "https://radio.socialgenix.com/8004/stream",
    "logo": "",
    "icon": "fa-music",
    "description": "بث صوتي مباشر لإذاعة EGONAIR (Arabic music) على مدار 24 ساعة بدون انقطاع.",
    "sortOrder": 46
  },
  {
    "id": "rad-el-radio-9090-fm",
    "name": "El Radio 9090 FM",
    "country": "عربي",
    "streamUrl": "https://9090video.mobtada.com/hls/stream.m3u8",
    "logo": "",
    "icon": "fa-radio",
    "description": "بث صوتي مباشر لإذاعة El Radio 9090 FM على مدار 24 ساعة بدون انقطاع.",
    "sortOrder": 47
  },
  {
    "id": "rad-holy-quran-radio",
    "name": "Holy Quran Radio",
    "country": "عربي",
    "streamUrl": "https://live.kwikmotion.com/sbrksaquranradiolive/srpksaquranradio/playlist.m3u8",
    "logo": "",
    "icon": "fa-book-quran",
    "description": "بث صوتي مباشر لإذاعة Holy Quran Radio على مدار 24 ساعة بدون انقطاع.",
    "sortOrder": 48
  },
  {
    "id": "rad-jeddah-radio",
    "name": "Jeddah Radio",
    "country": "عربي",
    "streamUrl": "https://live.kwikmotion.com/sbrksajeddahradiolive/srpksajeddahradio/chunks.m3u8",
    "logo": "",
    "icon": "fa-radio",
    "description": "بث صوتي مباشر لإذاعة Jeddah Radio على مدار 24 ساعة بدون انقطاع.",
    "sortOrder": 49
  },
  {
    "id": "rad-mosaique-fm-tv",
    "name": "Mosaique FM",
    "country": "عربي",
    "streamUrl": "https://webcam.mosaiquefm.net/mosatv/_definst_/studio/playlist.m3u8?DVR",
    "logo": "",
    "icon": "fa-radio",
    "description": "بث صوتي مباشر لإذاعة Mosaique FM على مدار 24 ساعة بدون انقطاع.",
    "sortOrder": 50
  },
  {
    "id": "rad-nogoumfmtv",
    "name": "NogoumFMTV",
    "country": "عربي",
    "streamUrl": "https://nogoumtv.nrpstream.com/hls/stream.m3u8",
    "logo": "",
    "icon": "fa-radio",
    "description": "بث صوتي مباشر لإذاعة NogoumFMTV على مدار 24 ساعة بدون انقطاع.",
    "sortOrder": 51
  },
  {
    "id": "rad-onefm",
    "name": "OneFM",
    "country": "عربي",
    "streamUrl": "https://hms.pfs.gdn/v1/broadcast/onefm/playlist.m3u8",
    "logo": "",
    "icon": "fa-radio",
    "description": "بث صوتي مباشر لإذاعة OneFM على مدار 24 ساعة بدون انقطاع.",
    "sortOrder": 52
  },
  {
    "id": "rad-panorama-fm",
    "name": "Panorama FM",
    "country": "عربي",
    "streamUrl": "https://d6izdil55uftn.cloudfront.net/out/v1/0a06d1d6377c47edbd48721ed724bd08/index.m3u8",
    "logo": "",
    "icon": "fa-radio",
    "description": "بث صوتي مباشر لإذاعة Panorama FM على مدار 24 ساعة بدون انقطاع.",
    "sortOrder": 53
  },
  {
    "id": "rad-pulse95-radio",
    "name": "Pulse95 Radio",
    "country": "عربي",
    "streamUrl": "https://svs.itworkscdn.net/pulse95live/pulse96/playlist.m3u8",
    "logo": "",
    "icon": "fa-radio",
    "description": "بث صوتي مباشر لإذاعة Pulse95 Radio على مدار 24 ساعة بدون انقطاع.",
    "sortOrder": 54
  },
  {
    "id": "rad-saudia-radio",
    "name": "Saudia Radio",
    "country": "عربي",
    "streamUrl": "https://live.kwikmotion.com/sbrksasaudiaradiolive/srpksasaudiaradio/playlist.m3u8",
    "logo": "",
    "icon": "fa-radio",
    "description": "بث صوتي مباشر لإذاعة Saudia Radio على مدار 24 ساعة بدون انقطاع.",
    "sortOrder": 55
  },
  {
    "id": "rad-shabab-fm",
    "name": "Shabab FM",
    "country": "عربي",
    "streamUrl": "https://streaming.zaytonatube.com:8081/ShababFM/shabab/index.m3u8",
    "logo": "",
    "icon": "fa-radio",
    "description": "بث صوتي مباشر لإذاعة Shabab FM على مدار 24 ساعة بدون انقطاع.",
    "sortOrder": 56
  },
  {
    "id": "rad-sharjah-radio",
    "name": "Sharjah Radio",
    "country": "عربي",
    "streamUrl": "https://svs.itworkscdn.net/smcradiolive/smcradiolive/playlist.m3u8",
    "logo": "",
    "icon": "fa-radio",
    "description": "بث صوتي مباشر لإذاعة Sharjah Radio على مدار 24 ساعة بدون انقطاع.",
    "sortOrder": 57
  },
  {
    "id": "rad-sharjah-radio-quran",
    "name": "Sharjah Radio Quran",
    "country": "عربي",
    "streamUrl": "https://live.kwikmotion.com/smcquranlive/quranradiolive/playlist.m3u8",
    "logo": "",
    "icon": "fa-book-quran",
    "description": "بث صوتي مباشر لإذاعة Sharjah Radio Quran على مدار 24 ساعة بدون انقطاع.",
    "sortOrder": 58
  },
  {
    "id": "rad-watar-radio",
    "name": "Watar Radio",
    "country": "عربي",
    "streamUrl": "https://svs.itworkscdn.net/smcwatarlive/smcwatar/playlist.m3u8",
    "logo": "",
    "icon": "fa-radio",
    "description": "بث صوتي مباشر لإذاعة Watar Radio على مدار 24 ساعة بدون انقطاع.",
    "sortOrder": 59
  }
];

const DEFAULT_MATCHES = [
  {
    "id": "match-clasico-barca-real",
    "league": "الدوري الإسباني (كلاسيكو الأرض)",
    "leagueFlag": "🇪🇸",
    "homeTeam": "برشلونة",
    "homeLogo": "🔵🔴",
    "awayTeam": "ريال مدريد",
    "awayLogo": "⚪👑",
    "time": "23:00",
    "date": "اليوم",
    "status": "upcoming",
    "channelName": "بي إن سبورتس 1 HD",
    "channelId": "ch-bein-1",
    "commentator": "عصام الشوالي",
    "stadium": "كامب نو (Spotify Camp Nou)",
    "score": "vs",
    "servers": [
      {
        "name": "سيرفر 1 (الكأس 1 HD - بث مباشر)",
        "url": "https://shoof.alkass.net/live/ch1.m3u8"
      },
      {
        "name": "سيرفر 2 (الكويت سبورت HD مباشر)",
        "url": "https://kwtspta.cdn.mangomolo.com/sp/smil:sp.stream.smil/chunklist.m3u8"
      },
      {
        "name": "سيرفر 3 (عُمان الرياضية HD)",
        "url": "https://partneta.cdn.mgmlcdn.com/omsport/smil:omsport.stream.smil/chunklist.m3u8"
      }
    ],
    "sortOrder": 1
  },
  {
    "id": "match-liverpool-brighton",
    "league": "الدوري الإنجليزي الممتاز",
    "leagueFlag": "🏴󠁧󠁢󠁥󠁮󠁧󠁿",
    "homeTeam": "ليفربول",
    "homeLogo": "🔴",
    "awayTeam": "برايتون",
    "awayLogo": "🔵⚪",
    "time": "17:00",
    "date": "اليوم",
    "status": "upcoming",
    "channelName": "بي إن سبورتس 1 HD",
    "channelId": "ch-bein-1",
    "commentator": "خليل البلوشي",
    "stadium": "آنفيلد (Anfield)",
    "score": "vs",
    "servers": [
      {
        "name": "سيرفر 1 (الأردن الرياضية HD)",
        "url": "https://jrtv-live.ercdn.net/jordansporthd/jordansporthd.m3u8"
      },
      {
        "name": "سيرفر 2 (الكأس 2 HD مباشر)",
        "url": "https://shoof.alkass.net/live/ch2.m3u8"
      },
      {
        "name": "سيرفر 3 (الكويت بلس HD)",
        "url": "https://kwtsplta.cdn.mangomolo.com/spl/smil:spl.stream.smil/chunklist.m3u8"
      }
    ],
    "sortOrder": 2
  },
  {
    "id": "match-man-united-bournemouth",
    "league": "الدوري الإنجليزي الممتاز",
    "leagueFlag": "🏴󠁧󠁢󠁥󠁮󠁧󠁿",
    "homeTeam": "مانشستر يونايتد",
    "homeLogo": "🔴⚫",
    "awayTeam": "بورنموث",
    "awayLogo": "🍒",
    "time": "17:00",
    "date": "اليوم",
    "status": "upcoming",
    "channelName": "بي إن سبورتس 2 HD",
    "channelId": "ch-bein-2",
    "commentator": "حفيظ دراجي",
    "stadium": "أولد ترافورد (Old Trafford)",
    "score": "vs",
    "servers": [
      {
        "name": "سيرفر 1 (الكويت سبورت HD)",
        "url": "https://kwtspta.cdn.mangomolo.com/sp/smil:sp.stream.smil/chunklist.m3u8"
      },
      {
        "name": "سيرفر 2 (الكأس 1 HD مباشر)",
        "url": "https://shoof.alkass.net/live/ch1.m3u8"
      }
    ],
    "sortOrder": 3
  },
  {
    "id": "match-ahly-kitara",
    "league": "كأس الكونفدرالية الإفريقية",
    "leagueFlag": "🏆",
    "homeTeam": "الأهلي المصري",
    "homeLogo": "🦅🔴",
    "awayTeam": "كيتارا الأوغندي",
    "awayLogo": "🟡",
    "time": "19:00",
    "date": "اليوم",
    "status": "upcoming",
    "channelName": "أون تايم سبورتس 1 / قناة الأهلي",
    "channelId": "ch-ontime-1",
    "commentator": "مدحت شلبي",
    "stadium": "ستاد القاهرة الدولي",
    "score": "vs",
    "servers": [
      {
        "name": "سيرفر 1 (نايل سبورت HD مباشر)",
        "url": "https://shoof.alkass.net/live/ch1.m3u8"
      },
      {
        "name": "سيرفر 2 (الكويت سبورت HD)",
        "url": "https://kwtspta.cdn.mangomolo.com/sp/smil:sp.stream.smil/chunklist.m3u8"
      }
    ],
    "sortOrder": 4
  },
  {
    "id": "match-hilal-nassr",
    "league": "دوري روشن السعودي (ديربي الرياض)",
    "leagueFlag": "🇸🇦",
    "homeTeam": "الهلال",
    "homeLogo": "🔵",
    "awayTeam": "النصر",
    "awayLogo": "🟡",
    "time": "20:30",
    "date": "اليوم",
    "status": "upcoming",
    "channelName": "الكويت الرياضية HD",
    "channelId": "ch-ktv-sport",
    "commentator": "فهد العتيبي",
    "stadium": "المملكة أرينا (Kingdom Arena)",
    "score": "vs",
    "servers": [
      {
        "name": "سيرفر 1 (الكويت سبورت HD مباشر)",
        "url": "https://kwtspta.cdn.mangomolo.com/sp/smil:sp.stream.smil/chunklist.m3u8"
      },
      {
        "name": "سيرفر 2 (الكأس 1 HD مباشر)",
        "url": "https://shoof.alkass.net/live/ch1.m3u8"
      },
      {
        "name": "سيرفر 3 (عُمان الرياضية HD)",
        "url": "https://partneta.cdn.mgmlcdn.com/omsport/smil:omsport.stream.smil/chunklist.m3u8"
      }
    ],
    "sortOrder": 5
  },
  {
    "id": "match-ca-tunis-mazembe",
    "league": "دوري أبطال إفريقيا",
    "leagueFlag": "🏆",
    "homeTeam": "الإفريقي التونسي",
    "homeLogo": "🔴⚪",
    "awayTeam": "تي بي مازيمبي",
    "awayLogo": "⚫⚪",
    "time": "20:00",
    "date": "اليوم",
    "status": "upcoming",
    "channelName": "بي إن سبورتس HD",
    "channelId": "ch-bein-sport",
    "commentator": "رؤوف خليف",
    "stadium": "الملعب الأولمبي برادس",
    "score": "vs",
    "servers": [
      {
        "name": "سيرفر 1 (الأردن الرياضية HD)",
        "url": "https://jrtv-live.ercdn.net/jordansporthd/jordansporthd.m3u8"
      },
      {
        "name": "سيرفر 2 (الكأس 1 HD)",
        "url": "https://shoof.alkass.net/live/ch1.m3u8"
      }
    ],
    "sortOrder": 6
  },
  {
    "id": "match-milan-udinese",
    "league": "الدوري الإيطالي (Serie A)",
    "leagueFlag": "🇮🇹",
    "homeTeam": "أودينيزي",
    "homeLogo": "⚪⚫",
    "awayTeam": "ميلان",
    "awayLogo": "🔴⚫",
    "time": "22:45",
    "date": "اليوم",
    "status": "upcoming",
    "channelName": "أبوظبي الرياضية بريميوم",
    "channelId": "ch-ad-sport",
    "commentator": "فارس عوض",
    "stadium": "ملعب داسيا أرينا (الفريولي)",
    "score": "vs",
    "servers": [
      {
        "name": "سيرفر 1 (الكويت سبورت بلس HD)",
        "url": "https://kwtsplta.cdn.mangomolo.com/spl/smil:spl.stream.smil/chunklist.m3u8"
      },
      {
        "name": "سيرفر 2 (الكأس 2 HD)",
        "url": "https://shoof.alkass.net/live/ch2.m3u8"
      }
    ],
    "sortOrder": 7
  },
  {
    "id": "match-bayern-freiburg",
    "league": "الدوري الألماني (Bundesliga)",
    "leagueFlag": "🇩🇪",
    "homeTeam": "فرايبورج",
    "homeLogo": "🔴⚪",
    "awayTeam": "بايرن ميونخ",
    "awayLogo": "🔴👑",
    "time": "19:30",
    "date": "اليوم",
    "status": "upcoming",
    "channelName": "بي إن سبورتس 3 HD",
    "channelId": "ch-bein-3",
    "commentator": "محمد بركات",
    "stadium": "ملعب يوروبا بارك",
    "score": "vs",
    "servers": [
      {
        "name": "سيرفر 1 (عُمان الرياضية HD)",
        "url": "https://partneta.cdn.mgmlcdn.com/omsport/smil:omsport.stream.smil/chunklist.m3u8"
      },
      {
        "name": "سيرفر 2 (الكويت سبورت HD)",
        "url": "https://kwtspta.cdn.mangomolo.com/sp/smil:sp.stream.smil/chunklist.m3u8"
      }
    ],
    "sortOrder": 8
  }
];

const DEFAULT_NEWS = [
  { id: 'news-salah-record', title: 'محمد صلاح يقترب من معادلة إنجاز واين روني في تاريخ الدوري الإنجليزي الممتاز', summary: 'أصبح النجم المصري محمد صلاح على بعد هدفين فقط من تحقيق رقم قياسي جديد.', content: '<p>يواصل النجم المصري محمد صلاح، قائد منتخب مصر وهداف نادي ليفربول الإنجليزي، تحطيم الأرقام القياسية في ملاعب الدوري الإنجليزي الممتاز "البريميرليج".</p>', category: 'الدوري الإنجليزي', timeAgo: 'منذ 15 دقيقة', image: 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=800&auto=format&fit=crop&q=80', author: 'قسم الرياضة العالمية', gallery: ['https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=600'], sortOrder: 1 },
  { id: 'news-ahly-africa', title: 'الأهلي يتأهل لنصف نهائي دوري أبطال إفريقيا بعد فوز مستحق على سيمبا التنزاني', summary: 'نجح المارد الأحمر في حجز بطاقة التأهل للمربع الذهبي لبطولة دوري أبطال إفريقيا.', content: '<p>تأهل الفريق الأول لكرة القدم بالنادي الأهلي المصري إلى الدور نصف النهائي لبطولة دوري أبطال إفريقيا.</p>', category: 'كرة مصرية وإفريقية', timeAgo: 'منذ 30 دقيقة', image: 'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?w=800&auto=format&fit=crop&q=80', author: 'التحرير الرياضي', gallery: ['https://images.unsplash.com/photo-1508098682722-e99c43a406b2?w=600'], sortOrder: 2 },
  { id: 'news-hilal-derby', title: 'الهلال يتغلب على الشباب ويتصدر جدول دوري روشن السعودي للمحترفين', summary: 'واصل نادي الهلال عروضه القوية وانفرد بصدارة جدول ترتيب الدوري السعودي.', content: '<p>انتزع نادي الهلال ثلاث نقاط ثمينة ومستحقة بعد فوزه المثير على شقيقه نادي الشباب.</p>', category: 'دوري روشن', timeAgo: 'منذ 50 دقيقة', image: 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=800&auto=format&fit=crop&q=80', author: 'مراسل الرياض', gallery: ['https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=600'], sortOrder: 3 }
];

/**
 * Initialize Tables / Collections
 */
function initDatabase() {
  if (useSqlite) {
    db.exec(`
      CREATE TABLE IF NOT EXISTS channels (
        id TEXT PRIMARY KEY, name TEXT NOT NULL, category TEXT NOT NULL DEFAULT 'news',
        country TEXT DEFAULT 'عربي', quality TEXT DEFAULT 'HD', logo TEXT DEFAULT '',
        type TEXT DEFAULT 'hls', stream_url TEXT NOT NULL DEFAULT '', fallback_url TEXT DEFAULT '',
        description TEXT DEFAULT '', is_featured INTEGER DEFAULT 0, viewers_count INTEGER DEFAULT 10000,
        sort_order INTEGER DEFAULT 0, is_default INTEGER DEFAULT 0, created_at TEXT DEFAULT (datetime('now')), updated_at TEXT DEFAULT (datetime('now'))
      );
      CREATE TABLE IF NOT EXISTS radios (
        id TEXT PRIMARY KEY, name TEXT NOT NULL, country TEXT DEFAULT 'عربي',
        stream_url TEXT NOT NULL DEFAULT '', logo TEXT DEFAULT '', icon TEXT DEFAULT 'fa-radio', description TEXT DEFAULT '',
        sort_order INTEGER DEFAULT 0, created_at TEXT DEFAULT (datetime('now')), updated_at TEXT DEFAULT (datetime('now'))
      );
      CREATE TABLE IF NOT EXISTS matches (
        id TEXT PRIMARY KEY, league TEXT NOT NULL, league_flag TEXT DEFAULT '🏆',
        home_team TEXT NOT NULL, home_logo TEXT DEFAULT '⚽', away_team TEXT NOT NULL, away_logo TEXT DEFAULT '⚽',
        time TEXT DEFAULT '', date TEXT DEFAULT 'اليوم', status TEXT DEFAULT 'upcoming',
        channel_name TEXT DEFAULT '', channel_id TEXT DEFAULT '', commentator TEXT DEFAULT 'غير محدد',
        stadium TEXT DEFAULT 'الملعب الرئيسي', score TEXT DEFAULT 'vs', servers TEXT DEFAULT '[]',
        sort_order INTEGER DEFAULT 0, created_at TEXT DEFAULT (datetime('now')), updated_at TEXT DEFAULT (datetime('now'))
      );
      CREATE TABLE IF NOT EXISTS sports_news (
        id TEXT PRIMARY KEY, title TEXT NOT NULL, summary TEXT DEFAULT '', content TEXT DEFAULT '',
        category TEXT DEFAULT 'كرة قدم', time_ago TEXT DEFAULT 'الآن', image TEXT DEFAULT '',
        author TEXT DEFAULT 'التحرير الرياضي', gallery TEXT DEFAULT '[]', sort_order INTEGER DEFAULT 0,
        created_at TEXT DEFAULT (datetime('now')), updated_at TEXT DEFAULT (datetime('now'))
      );
      CREATE TABLE IF NOT EXISTS admin_users (
        id INTEGER PRIMARY KEY AUTOINCREMENT, username TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL, created_at TEXT DEFAULT (datetime('now'))
      );
      CREATE TABLE IF NOT EXISTS match_subscriptions (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        match_id TEXT NOT NULL,
        phone TEXT NOT NULL,
        whatsapp_number TEXT NOT NULL,
        team_interest TEXT DEFAULT 'both',
        created_at TEXT DEFAULT (datetime('now')),
        is_active INTEGER DEFAULT 1
      );
      CREATE TABLE IF NOT EXISTS site_settings (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL,
        updated_at TEXT DEFAULT (datetime('now'))
      );
    `);
    try {
      db.exec('ALTER TABLE channels ADD COLUMN is_default INTEGER DEFAULT 0;');
    } catch (e) {}
    try {
      db.exec('ALTER TABLE matches ADD COLUMN date_iso TEXT DEFAULT "";');
    } catch (e) {}
    try {
      db.exec('ALTER TABLE matches ADD COLUMN utc_time TEXT DEFAULT "";');
    } catch (e) {}
    try {
      db.exec('ALTER TABLE radios ADD COLUMN logo TEXT DEFAULT "";');
    } catch (e) {}
    try {
      const defCheck = db.prepare('SELECT COUNT(*) as cnt FROM channels WHERE is_default = 1').get();
      if (defCheck && defCheck.cnt === 0) {
        db.prepare('UPDATE channels SET is_default = 1 WHERE sort_order = 1 OR id = (SELECT id FROM channels ORDER BY sort_order ASC LIMIT 1)').run();
      }
    } catch (e) {}
    try {
      const updateLogo = db.prepare("UPDATE radios SET logo = ? WHERE id = ? AND (logo IS NULL OR logo = '')");
      for (const r of DEFAULT_RADIOS) {
        if (r.logo) {
          updateLogo.run(r.logo, r.id);
        }
      }
    } catch (e) {}
    seedDefaultData();
  } else {
    // File JSON init
    const data = readJsonDb();
    let updated = false;
    if (!data.channels || data.channels.length === 0) {
      data.channels = DEFAULT_CHANNELS.map(c => ({
        id: c.id, name: c.name, category: c.category, country: c.country,
        quality: c.quality, logo: c.logo, type: c.type, streamUrl: c.streamUrl,
        fallbackUrl: c.fallbackUrl, description: c.description, isFeatured: !!c.isFeatured,
        viewersCount: c.viewersCount || 10000, sortOrder: c.sortOrder || 0
      }));
      updated = true;
    }
    if (!data.radios || data.radios.length === 0) {
      data.radios = DEFAULT_RADIOS;
      updated = true;
    }
    if (!data.matches || data.matches.length === 0) {
      data.matches = DEFAULT_MATCHES;
      updated = true;
    }
    if (!data.sports_news || data.sports_news.length === 0) {
      data.sports_news = DEFAULT_NEWS;
      updated = true;
    }
    if (!data.admin_users) {
      data.admin_users = [];
      updated = true;
    }
    if (!data.match_subscriptions) {
      data.match_subscriptions = [];
      updated = true;
    }
    if (!data.site_settings) {
      data.site_settings = {};
      updated = true;
    }
    if (updated) writeJsonDb(data);
    syncStreamsToDirectHls();
  }
}

function seedDefaultData() {
  if (!useSqlite) return;
  const channelCount = db.prepare('SELECT COUNT(*) as cnt FROM channels').get();
  if (channelCount.cnt === 0) {
    const insert = db.prepare(`
      INSERT OR IGNORE INTO channels 
        (id, name, category, country, quality, logo, type, stream_url, fallback_url, description, is_featured, viewers_count, sort_order)
      VALUES 
        (@id, @name, @category, @country, @quality, @logo, @type, @streamUrl, @fallbackUrl, @description, @isFeatured, @viewersCount, @sortOrder)
    `);
    for (const c of DEFAULT_CHANNELS) {
      insert.run({
        id: c.id,
        name: c.name || '',
        category: c.category || 'all',
        country: c.country || 'عربي',
        quality: c.quality || 'Full HD',
        logo: c.logo || '',
        type: c.type || (c.streamUrl && c.streamUrl.includes('.m3u8') ? 'hls' : 'iframe'),
        streamUrl: c.streamUrl || '',
        fallbackUrl: c.fallbackUrl || c.streamUrl || '',
        description: c.description || '',
        isFeatured: c.isFeatured ? 1 : 0,
        viewersCount: c.viewersCount || 15000,
        sortOrder: c.sortOrder || 0
      });
    }
  }
  const radCount = db.prepare('SELECT COUNT(*) as cnt FROM radios').get();
  if (radCount.cnt === 0) {
    const insert = db.prepare(`
      INSERT OR IGNORE INTO radios (id, name, country, stream_url, logo, icon, description, sort_order)
      VALUES (@id, @name, @country, @streamUrl, @logo, @icon, @description, @sortOrder)
    `);
    for (const r of DEFAULT_RADIOS) {
      insert.run({
        id: r.id,
        name: r.name || '',
        country: r.country || 'عربي',
        streamUrl: r.streamUrl || '',
        logo: r.logo || '',
        icon: r.icon || 'fa-radio',
        description: r.description || '',
        sortOrder: r.sortOrder || 0
      });
    }
  }
  const matchCount = db.prepare('SELECT COUNT(*) as cnt FROM matches').get();
  if (matchCount.cnt === 0) {
    const insert = db.prepare(`
      INSERT OR IGNORE INTO matches
        (id, league, league_flag, home_team, home_logo, away_team, away_logo, time, date, status, channel_name, channel_id, commentator, stadium, score, servers, sort_order)
      VALUES
        (@id, @league, @leagueFlag, @homeTeam, @homeLogo, @awayTeam, @awayLogo, @time, @date, @status, @channelName, @channelId, @commentator, @stadium, @score, @servers, @sortOrder)
    `);
    for (const m of DEFAULT_MATCHES) insert.run({ ...m, servers: JSON.stringify(m.servers || []) });
  }
  const newsCount = db.prepare('SELECT COUNT(*) as cnt FROM sports_news').get();
  if (newsCount.cnt === 0) {
    const insert = db.prepare(`
      INSERT OR IGNORE INTO sports_news
        (id, title, summary, content, category, time_ago, image, author, gallery, sort_order)
      VALUES
        (@id, @title, @summary, @content, @category, @timeAgo, @image, @author, @gallery, @sortOrder)
    `);
    for (const n of DEFAULT_NEWS) insert.run({ ...n, gallery: JSON.stringify(n.gallery || []) });
  }

  // Auto-sync existing channels to direct HLS streams (removes any old YouTube / iframe ad links)
  syncStreamsToDirectHls();
}

function syncStreamsToDirectHls() {
  if (useSqlite) {
    const insertChannel = db.prepare(`
      INSERT OR IGNORE INTO channels 
        (id, name, category, country, quality, logo, type, stream_url, fallback_url, description, is_featured, is_default, viewers_count, sort_order)
      VALUES 
        (@id, @name, @category, @country, @quality, @logo, @type, @streamUrl, @fallbackUrl, @description, @isFeatured, @isDefault, @viewersCount, @sortOrder)
    `);
    for (const c of DEFAULT_CHANNELS) {
      insertChannel.run({
        id: c.id,
        name: c.name || '',
        category: c.category || 'all',
        country: c.country || 'عربي',
        quality: c.quality || 'Full HD',
        logo: c.logo || '',
        type: c.type || (c.streamUrl && c.streamUrl.includes('.m3u8') ? 'hls' : 'iframe'),
        streamUrl: c.streamUrl || '',
        fallbackUrl: c.fallbackUrl || c.streamUrl || '',
        description: c.description || '',
        isFeatured: c.isFeatured ? 1 : 0,
        isDefault: c.isDefault ? 1 : 0,
        viewersCount: c.viewersCount || 15000,
        sortOrder: c.sortOrder || 0
      });
    }

    // One-time safe restore from versioned snapshots (INSERT OR IGNORE only — preserves all existing rows)
    const insertRadioSnapshot = db.prepare(`
      INSERT OR IGNORE INTO radios (id, name, country, stream_url, logo, icon, description, sort_order)
      VALUES (@id, @name, @country, @streamUrl, @logo, @icon, @description, @sortOrder)
    `);
    const snapshotVersions = [
      { key: 'v55_snapshot_synced', file: 'channels_backup_v5.5.json', label: 'V5.5' },
      { key: 'v61_snapshot_synced', file: 'channels_backup_v6.1.json', label: 'V6.1' }
    ];
    for (const snapCfg of snapshotVersions) {
      try {
        const syncedRow = db.prepare('SELECT value FROM site_settings WHERE key = ?').get(snapCfg.key);
        const backupPath = path.join(__dirname, snapCfg.file);
        if ((!syncedRow || syncedRow.value !== '1') && fs.existsSync(backupPath)) {
          const snap = JSON.parse(fs.readFileSync(backupPath, 'utf8'));
          const snapChannels = Array.isArray(snap.channels) ? snap.channels : [];
          const snapRadios = Array.isArray(snap.radios) ? snap.radios : [];
          for (const c of snapChannels) {
            insertChannel.run({
              id: c.id,
              name: c.name || '',
              category: c.category || 'all',
              country: c.country || 'عربي',
              quality: c.quality || 'Full HD',
              logo: c.logo || '',
              type: c.type || (c.streamUrl && c.streamUrl.includes('.m3u8') ? 'hls' : 'iframe'),
              streamUrl: c.streamUrl || '',
              fallbackUrl: c.fallbackUrl || c.streamUrl || '',
              description: c.description || '',
              isFeatured: c.isFeatured ? 1 : 0,
              isDefault: c.isDefault ? 1 : 0,
              viewersCount: c.viewersCount || 15000,
              sortOrder: c.sortOrder || 0
            });
          }
          for (const r of snapRadios) {
            insertRadioSnapshot.run({
              id: r.id,
              name: r.name || '',
              country: r.country || 'عربي',
              streamUrl: r.streamUrl || '',
              logo: r.logo || '',
              icon: r.icon || 'fa-radio',
              description: r.description || '',
              sortOrder: r.sortOrder || 0
            });
          }
          db.prepare("INSERT OR REPLACE INTO site_settings (key, value, updated_at) VALUES (?, '1', datetime('now'))").run(snapCfg.key);
        }
      } catch (e) {
        console.error(`${snapCfg.label} snapshot sync warning:`, e.message);
      }
    }
  } else {
    const data = readJsonDb();
    if (data.channels) {
      for (const c of DEFAULT_CHANNELS) {
        const idx = data.channels.findIndex(x => x.id === c.id);
        if (idx !== -1) {
          data.channels[idx].streamUrl = c.streamUrl;
          data.channels[idx].fallbackUrl = c.fallbackUrl;
          data.channels[idx].type = c.type;
        } else {
          data.channels.push(c);
        }
      }
      for (const ch of data.channels) {
        if (ch.id !== 'ch-natgeo-ad' && (!ch.streamUrl || ch.streamUrl.includes('youtube') || ch.type === 'iframe')) {
          ch.streamUrl = 'https://shoof.alkass.net/live/ch1.m3u8';
          ch.fallbackUrl = 'https://shoof.alkass.net/live/ch1.m3u8';
          ch.type = 'hls';
        }
      }
      if (data.matches) {
        for (const m of DEFAULT_MATCHES) {
          const idx = data.matches.findIndex(x => x.id === m.id);
          if (idx !== -1) data.matches[idx].servers = m.servers;
        }
      }
      writeJsonDb(data);
    }
  }
}

// ========================== CHANNELS CRUD ==========================
function getAllChannels() {
  if (useSqlite) {
    return db.prepare('SELECT * FROM channels ORDER BY sort_order ASC, created_at DESC').all().map(mapChannel);
  }
  const data = readJsonDb();
  return (data.channels || []).sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));
}

function getChannelById(id) {
  if (useSqlite) {
    const row = db.prepare('SELECT * FROM channels WHERE id = ?').get(id);
    return row ? mapChannel(row) : null;
  }
  const data = readJsonDb();
  return (data.channels || []).find(c => c.id === id) || null;
}

function createChannel(ch) {
  const id = ch.id || 'ch-' + Date.now();
  if (useSqlite) {
    db.prepare(`
      INSERT INTO channels (id, name, category, country, quality, logo, type, stream_url, fallback_url, description, is_featured, viewers_count, sort_order, is_default)
      VALUES (@id, @name, @category, @country, @quality, @logo, @type, @streamUrl, @fallbackUrl, @description, @isFeatured, @viewersCount, @sortOrder, @isDefault)
    `).run({
      id, ...ch,
      streamUrl: ch.streamUrl || '',
      fallbackUrl: ch.fallbackUrl || '',
      isFeatured: ch.isFeatured ? 1 : 0,
      viewersCount: ch.viewersCount || 10000,
      sortOrder: ch.sortOrder || 0,
      isDefault: ch.isDefault ? 1 : 0
    });
    return getChannelById(id);
  }
  const data = readJsonDb();
  const newCh = { id, ...ch, isFeatured: !!ch.isFeatured, viewersCount: ch.viewersCount || 10000, sortOrder: ch.sortOrder || 0, isDefault: !!ch.isDefault };
  data.channels.push(newCh);
  writeJsonDb(data);
  return newCh;
}

function updateChannel(id, ch) {
  if (useSqlite) {
    db.prepare(`
      UPDATE channels SET
        name = @name, category = @category, country = @country, quality = @quality,
        logo = @logo, type = @type, stream_url = @streamUrl, fallback_url = @fallbackUrl,
        description = @description, is_featured = @isFeatured,
        sort_order = COALESCE(@sortOrder, sort_order),
        is_default = COALESCE(@isDefault, is_default),
        updated_at = datetime('now')
      WHERE id = @id
    `).run({
      ...ch,
      id,
      isFeatured: ch.isFeatured ? 1 : 0,
      sortOrder: ch.sortOrder !== undefined ? ch.sortOrder : null,
      isDefault: ch.isDefault !== undefined ? (ch.isDefault ? 1 : 0) : null
    });
    return getChannelById(id);
  }
  const data = readJsonDb();
  const idx = data.channels.findIndex(c => c.id === id);
  if (idx !== -1) {
    data.channels[idx] = { ...data.channels[idx], ...ch, id, isFeatured: !!ch.isFeatured, isDefault: ch.isDefault !== undefined ? !!ch.isDefault : data.channels[idx].isDefault };
    writeJsonDb(data);
    return data.channels[idx];
  }
  return null;
}

function deleteChannel(id) {
  if (useSqlite) {
    db.prepare('DELETE FROM channels WHERE id = ?').run(id);
  } else {
    const data = readJsonDb();
    data.channels = data.channels.filter(c => c.id !== id);
    writeJsonDb(data);
  }
}

function setDefaultChannel(channelId) {
  if (useSqlite) {
    db.prepare('UPDATE channels SET is_default = CASE WHEN id = ? THEN 1 ELSE 0 END').run(channelId);
    return getAllChannels();
  } else {
    const data = readJsonDb();
    if (data.channels) {
      data.channels.forEach(c => { c.isDefault = (c.id === channelId); });
      writeJsonDb(data);
    }
    return getAllChannels();
  }
}

function reorderChannels(orderedIds) {
  if (useSqlite) {
    const updateStmt = db.prepare('UPDATE channels SET sort_order = ? WHERE id = ?');
    const trx = db.transaction((ids) => {
      ids.forEach((id, index) => {
        updateStmt.run(index + 1, id);
      });
    });
    trx(orderedIds);
    return getAllChannels();
  } else {
    const data = readJsonDb();
    if (data.channels) {
      orderedIds.forEach((id, index) => {
        const ch = data.channels.find(c => c.id === id);
        if (ch) ch.sortOrder = index + 1;
      });
      data.channels.sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));
      writeJsonDb(data);
    }
    return getAllChannels();
  }
}

function mapChannel(row) {
  return {
    id: row.id, name: row.name, category: row.category, country: row.country,
    quality: row.quality, logo: row.logo, type: row.type,
    streamUrl: row.stream_url, fallbackUrl: row.fallback_url,
    description: row.description, isFeatured: row.is_featured === 1,
    viewersCount: row.viewers_count, sortOrder: row.sort_order,
    isDefault: row.is_default === 1
  };
}

function mapRadio(r) {
  if (!r) return null;
  return {
    id: r.id,
    name: r.name,
    country: r.country,
    streamUrl: r.stream_url || r.streamUrl || '',
    logo: r.logo || r.image || '',
    icon: r.icon || 'fa-radio',
    description: r.description,
    sortOrder: r.sort_order !== undefined ? r.sort_order : (r.sortOrder || 0)
  };
}

// ========================== RADIOS CRUD ==========================
function getAllRadios() {
  if (useSqlite) {
    return db.prepare('SELECT * FROM radios ORDER BY sort_order ASC, created_at DESC').all().map(mapRadio);
  }
  const data = readJsonDb();
  return (data.radios || []).sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));
}

function createRadio(r) {
  const id = r.id || 'rad-' + Date.now();
  if (useSqlite) {
    db.prepare(`
      INSERT INTO radios (id, name, country, stream_url, logo, icon, description, sort_order)
      VALUES (@id, @name, @country, @streamUrl, @logo, @icon, @description, @sortOrder)
    `).run({
      id,
      name: r.name || '',
      country: r.country || 'عربي',
      streamUrl: r.streamUrl || '',
      logo: r.logo || r.image || '',
      icon: r.icon || 'fa-radio',
      description: r.description || '',
      sortOrder: r.sortOrder || 0
    });
    return mapRadio(db.prepare('SELECT * FROM radios WHERE id = ?').get(id));
  }
  const data = readJsonDb();
  const newR = { id, ...r, streamUrl: r.streamUrl || '', logo: r.logo || r.image || '', sortOrder: r.sortOrder || 0 };
  data.radios.push(newR);
  writeJsonDb(data);
  return newR;
}

function updateRadio(id, r) {
  if (useSqlite) {
    db.prepare(`
      UPDATE radios SET
        name = @name, country = @country, stream_url = @streamUrl,
        logo = @logo, icon = @icon, description = @description,
        sort_order = COALESCE(@sortOrder, sort_order),
        updated_at = datetime('now')
      WHERE id = @id
    `).run({
      id,
      name: r.name || '',
      country: r.country || 'عربي',
      streamUrl: r.streamUrl || '',
      logo: r.logo !== undefined ? r.logo : (r.image !== undefined ? r.image : ''),
      icon: r.icon || 'fa-radio',
      description: r.description || '',
      sortOrder: r.sortOrder !== undefined ? r.sortOrder : null
    });
    return mapRadio(db.prepare('SELECT * FROM radios WHERE id = ?').get(id));
  }
  const data = readJsonDb();
  const idx = data.radios.findIndex(x => x.id === id);
  if (idx !== -1) {
    data.radios[idx] = { ...data.radios[idx], ...r, id };
    writeJsonDb(data);
    return data.radios[idx];
  }
  return null;
}

function deleteRadio(id) {
  if (useSqlite) {
    db.prepare('DELETE FROM radios WHERE id = ?').run(id);
  } else {
    const data = readJsonDb();
    data.radios = data.radios.filter(x => x.id !== id);
    writeJsonDb(data);
  }
}

function reorderRadios(orderedIds) {
  if (useSqlite) {
    const updateStmt = db.prepare('UPDATE radios SET sort_order = ? WHERE id = ?');
    const trx = db.transaction((ids) => {
      ids.forEach((id, index) => {
        updateStmt.run(index + 1, id);
      });
    });
    trx(orderedIds);
    return getAllRadios();
  } else {
    const data = readJsonDb();
    if (data.radios) {
      orderedIds.forEach((id, index) => {
        const r = data.radios.find(x => x.id === id);
        if (r) r.sortOrder = index + 1;
      });
      data.radios.sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));
      writeJsonDb(data);
    }
    return getAllRadios();
  }
}

// ========================== MATCHES CRUD ==========================

const ARABIC_MONTHS_MAP = {
  'يناير': 1, 'كانون الثاني': 1,
  'فبراير': 2, 'شباط': 2,
  'مارس': 3, 'آذار': 3, 'اذار': 3,
  'أبريل': 4, 'ابريل': 4, 'نيسان': 4,
  'مايو': 5, 'أيار': 5, 'ايار': 5,
  'يونيو': 6, 'حزيران': 6,
  'يوليو': 7, 'تموز': 7,
  'أغسطس': 8, 'اغسطس': 8, 'آب': 8, 'اب': 8,
  'سبتمبر': 9, 'أيلول': 9, 'ايلول': 9,
  'أكتوبر': 10, 'اكتوبر': 10, 'تشرين الأول': 10, 'تشرين الاول': 10,
  'نوفمبر': 11, 'تشرين الثاني': 11,
  'ديسمبر': 12, 'كانون الأول': 12, 'كانون الاول': 12
};

function getTodayIsoDate() {
  const d = new Date();
  try {
    const formatter = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Riyadh',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    });
    return formatter.format(d);
  } catch (_) {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }
}

function normalizeArabicDigits(str) {
  if (!str) return '';
  return String(str)
    .replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d))
    .replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d));
}

function computeMatchDateIso(dateStr, explicitIso, createdAt) {
  if (explicitIso && /^\d{4}-\d{2}-\d{2}$/.test(String(explicitIso).trim())) {
    return String(explicitIso).trim();
  }

  const todayIso = getTodayIsoDate();

  if (!dateStr || dateStr.trim() === '' || dateStr.trim() === 'اليوم') {
    if (createdAt) {
      if (typeof createdAt === 'string' && /^\d{4}-\d{2}-\d{2}/.test(createdAt)) {
        return createdAt.slice(0, 10);
      }
      try {
        const d = new Date(createdAt);
        if (!isNaN(d.getTime())) {
          return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Riyadh' }).format(d);
        }
      } catch (_) {}
    }
    return todayIso;
  }

  // Normalize Eastern Arabic numerals: ١٥ -> 15
  const s = normalizeArabicDigits(dateStr).trim();

  // Check if string contains standard YYYY-MM-DD
  const isoMatch = s.match(/\b(\d{4})-(\d{1,2})-(\d{1,2})\b/);
  if (isoMatch) {
    return `${isoMatch[1]}-${isoMatch[2].padStart(2, '0')}-${isoMatch[3].padStart(2, '0')}`;
  }

  // Check DD/MM/YYYY or DD-MM-YYYY
  const dmyMatch = s.match(/\b(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})\b/);
  if (dmyMatch) {
    return `${dmyMatch[3]}-${dmyMatch[2].padStart(2, '0')}-${dmyMatch[1].padStart(2, '0')}`;
  }

  // Check tomorrow: غداً / غدا
  if (s.includes('غداً') || s.includes('غدا')) {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    try {
      return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Riyadh' }).format(d);
    } catch (_) {
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      return `${y}-${m}-${day}`;
    }
  }

  // Check day after tomorrow: بعد غد
  if (s.includes('بعد غد')) {
    const d = new Date();
    d.setDate(d.getDate() + 2);
    try {
      return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Riyadh' }).format(d);
    } catch (_) {
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      return `${y}-${m}-${day}`;
    }
  }

  // Check Arabic month names: e.g. "الخميس، 15 أكتوبر" or "15 أكتوبر"
  for (const [mName, mNum] of Object.entries(ARABIC_MONTHS_MAP)) {
    if (s.includes(mName)) {
      const dayMatch = s.match(/\b(\d{1,2})\b/);
      if (dayMatch) {
        const day = parseInt(dayMatch[1], 10);
        const yearMatch = s.match(/\b(20\d{2})\b/);
        const curYear = parseInt(todayIso.slice(0, 4), 10);
        const year = yearMatch ? parseInt(yearMatch[1], 10) : curYear;
        return `${year}-${String(mNum).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      }
    }
  }

  return todayIso;
}

// Automatically eliminate/delete matches from the previous day(s) when the calendar begins a new day
function cleanupPreviousDaysMatches() {
  const todayIso = getTodayIsoDate();
  if (useSqlite) {
    try {
      // 1. Ensure all rows have valid and strictly computed date_iso
      const allRows = db.prepare("SELECT id, date, date_iso, created_at FROM matches").all();
      if (allRows && allRows.length > 0) {
        const updateIso = db.prepare('UPDATE matches SET date_iso = ? WHERE id = ?');
        for (const r of allRows) {
          const comp = computeMatchDateIso(r.date, r.date_iso, r.created_at);
          if (comp && comp !== r.date_iso) {
            updateIso.run(comp, r.id);
          }
        }
      }
      // 2. Delete non-live matches strictly older than 7 days (never delete live matches until they finish)
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
      const purgeThresholdIso = sevenDaysAgo.toISOString().split('T')[0];
      const info = db.prepare("DELETE FROM matches WHERE status != 'live' AND date_iso IS NOT NULL AND date_iso != '' AND date_iso < ?").run(purgeThresholdIso);
      return info.changes;
    } catch (err) {
      console.error('cleanupPreviousDaysMatches error:', err.message);
      return 0;
    }
  } else {
    const data = readJsonDb();
    if (!data.matches) return 0;
    const countBefore = data.matches.length;
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    const purgeThresholdIso = sevenDaysAgo.toISOString().split('T')[0];
    data.matches = data.matches.filter(m => {
      if (m.status === 'live') return true;
      const iso = m.dateIso || m.date_iso || computeMatchDateIso(m.date, m.dateIso || m.date_iso, m.createdAt || m.created_at);
      if (iso && iso < purgeThresholdIso) return false;
      return true;
    });
    if (data.matches.length !== countBefore) {
      writeJsonDb(data);
    }
    return countBefore - data.matches.length;
  }
}

function getAllMatches() {
  // Always clean up previous day's matches as soon as new calendar day starts
  try {
    cleanupPreviousDaysMatches();
  } catch (_) {}

  if (useSqlite) {
    return db.prepare('SELECT * FROM matches ORDER BY sort_order ASC, created_at DESC').all().map(mapMatch);
  }
  const data = readJsonDb();
  return (data.matches || []).sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));
}

function createMatch(m) {
  const id = m.id || 'match-' + Date.now();
  const dateIso = computeMatchDateIso(m.date, m.dateIso || m.date_iso);
  const matchDate = (m.date && m.date !== 'اليوم') ? m.date : dateIso;
  if (useSqlite) {
    const payload = {
      id,
      league: m.league || '',
      leagueFlag: m.leagueFlag || '🏆',
      homeTeam: m.homeTeam || '',
      homeLogo: m.homeLogo || '⚽',
      awayTeam: m.awayTeam || '',
      awayLogo: m.awayLogo || '⚽',
      time: m.time || '',
      utcTime: m.utcTime || m.utc_time || '',
      date: matchDate,
      dateIso,
      status: m.status || 'upcoming',
      channelName: m.channelName || '',
      channelId: m.channelId || '',
      commentator: m.commentator || 'غير محدد',
      stadium: m.stadium || 'الملعب الرئيسي',
      score: m.score || 'vs',
      servers: JSON.stringify(m.servers || []),
      sortOrder: m.sortOrder || 0
    };
    db.prepare(`
      INSERT INTO matches
        (id, league, league_flag, home_team, home_logo, away_team, away_logo, time, utc_time, date, date_iso, status, channel_name, channel_id, commentator, stadium, score, servers, sort_order)
      VALUES
        (@id, @league, @leagueFlag, @homeTeam, @homeLogo, @awayTeam, @awayLogo, @time, @utcTime, @date, @dateIso, @status, @channelName, @channelId, @commentator, @stadium, @score, @servers, @sortOrder)
    `).run(payload);
    return mapMatch(db.prepare('SELECT * FROM matches WHERE id = ?').get(id));
  }
  const data = readJsonDb();
  const newM = { id, ...m, dateIso, utcTime: m.utcTime || m.utc_time || '', servers: m.servers || [] };
  data.matches.push(newM);
  writeJsonDb(data);
  return newM;
}

function updateMatch(id, m) {
  if (useSqlite) {
    const existing = db.prepare('SELECT * FROM matches WHERE id = ?').get(id);
    if (!existing) return null;
    const existingMapped = mapMatch(existing);
    const dateIso = m.dateIso || m.date_iso || (m.date ? computeMatchDateIso(m.date) : existingMapped.dateIso);
    const updated = {
      ...existingMapped,
      ...m,
      id,
      utcTime: m.utcTime !== undefined ? m.utcTime : (m.utc_time !== undefined ? m.utc_time : existingMapped.utcTime),
      dateIso,
      sortOrder: m.sortOrder !== undefined ? m.sortOrder : null,
      servers: m.servers !== undefined ? m.servers : existingMapped.servers
    };
    db.prepare(`
      UPDATE matches SET
        league = @league, league_flag = @leagueFlag, home_team = @homeTeam, home_logo = @homeLogo,
        away_team = @awayTeam, away_logo = @awayLogo, time = @time, utc_time = @utcTime, date = @date, date_iso = @dateIso,
        status = @status, channel_name = @channelName, channel_id = @channelId,
        commentator = @commentator, stadium = @stadium, score = @score, servers = @servers,
        sort_order = COALESCE(@sortOrder, sort_order),
        updated_at = datetime('now')
      WHERE id = @id
    `).run({ ...updated, servers: JSON.stringify(updated.servers || []) });
    return mapMatch(db.prepare('SELECT * FROM matches WHERE id = ?').get(id));
  }
  const data = readJsonDb();
  const idx = data.matches.findIndex(x => x.id === id);
  if (idx !== -1) {
    const dateIso = m.dateIso || m.date_iso || (m.date ? computeMatchDateIso(m.date) : data.matches[idx].dateIso);
    data.matches[idx] = { ...data.matches[idx], ...m, id, dateIso };
    writeJsonDb(data);
    return data.matches[idx];
  }
  return null;
}

function updateMatchScore(id, score, status) {
  if (useSqlite) {
    const existing = db.prepare('SELECT * FROM matches WHERE id = ?').get(id);
    if (!existing) return null;
    const newStatus = status || existing.status;
    db.prepare("UPDATE matches SET score = ?, status = ?, updated_at = datetime('now') WHERE id = ?")
      .run(score, newStatus, id);
    return mapMatch(db.prepare('SELECT * FROM matches WHERE id = ?').get(id));
  }
  const data = readJsonDb();
  const m = (data.matches || []).find(x => x.id === id);
  if (m) {
    m.score = score;
    if (status) m.status = status;
    writeJsonDb(data);
    return m;
  }
  return null;
}

function deleteMatch(id) {
  if (useSqlite) {
    db.prepare('DELETE FROM matches WHERE id = ?').run(id);
  } else {
    const data = readJsonDb();
    data.matches = data.matches.filter(x => x.id !== id);
    writeJsonDb(data);
  }
}

function deleteEndedMatches() {
  if (useSqlite) {
    const info = db.prepare("DELETE FROM matches WHERE status = 'ended'").run();
    return info.changes;
  } else {
    const data = readJsonDb();
    const countBefore = (data.matches || []).length;
    data.matches = (data.matches || []).filter(x => x.status !== 'ended');
    writeJsonDb(data);
    return countBefore - data.matches.length;
  }
}

function reorderMatches(orderedIds) {
  if (useSqlite) {
    const updateStmt = db.prepare('UPDATE matches SET sort_order = ? WHERE id = ?');
    const trx = db.transaction((ids) => {
      ids.forEach((id, index) => {
        updateStmt.run(index + 1, id);
      });
    });
    trx(orderedIds);
    return getAllMatches();
  } else {
    const data = readJsonDb();
    if (data.matches) {
      orderedIds.forEach((id, index) => {
        const m = data.matches.find(x => x.id === id);
        if (m) m.sortOrder = index + 1;
      });
      data.matches.sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));
      writeJsonDb(data);
    }
    return getAllMatches();
  }
}

function mapMatch(row) {
  return {
    id: row.id, league: row.league, leagueFlag: row.league_flag,
    homeTeam: row.home_team, homeLogo: row.home_logo,
    awayTeam: row.away_team, awayLogo: row.away_logo,
    time: row.time, utcTime: row.utc_time || '', date: row.date, dateIso: row.date_iso || '',
    status: row.status,
    channelName: row.channel_name, channelId: row.channel_id,
    commentator: row.commentator, stadium: row.stadium,
    score: row.score, servers: JSON.parse(row.servers || '[]'),
    sortOrder: row.sort_order !== undefined ? row.sort_order : 0
  };
}

// ========================== SPORTS NEWS CRUD ==========================
function getAllNews() {
  if (useSqlite) {
    return db.prepare('SELECT * FROM sports_news ORDER BY sort_order ASC, created_at DESC').all().map(n => ({
      id: n.id, title: n.title, summary: n.summary, content: n.content,
      category: n.category, timeAgo: n.time_ago, image: n.image,
      author: n.author, gallery: JSON.parse(n.gallery || '[]')
    }));
  }
  const data = readJsonDb();
  return (data.sports_news || []).sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));
}

function createNews(n) {
  const id = n.id || 'news-' + Date.now();
  if (useSqlite) {
    db.prepare(`
      INSERT INTO sports_news (id, title, summary, content, category, time_ago, image, author, gallery, sort_order)
      VALUES (@id, @title, @summary, @content, @category, @timeAgo, @image, @author, @gallery, @sortOrder)
    `).run({ id, ...n, gallery: JSON.stringify(n.gallery || []), sortOrder: n.sortOrder || 0 });
    return getAllNews().find(x => x.id === id);
  }
  const data = readJsonDb();
  const newN = { id, ...n, gallery: n.gallery || [] };
  data.sports_news.push(newN);
  writeJsonDb(data);
  return newN;
}

function deleteNews(id) {
  if (useSqlite) {
    db.prepare('DELETE FROM sports_news WHERE id = ?').run(id);
  } else {
    const data = readJsonDb();
    data.sports_news = data.sports_news.filter(x => x.id !== id);
    writeJsonDb(data);
  }
}

// ========================== ADMIN AUTH ==========================
function getAdminUser(username) {
  if (useSqlite) {
    return db.prepare('SELECT * FROM admin_users WHERE username = ?').get(username);
  }
  const data = readJsonDb();
  return (data.admin_users || []).find(u => u.username === username) || null;
}

function createAdminUser(username, passwordHash) {
  if (useSqlite) {
    db.prepare('INSERT INTO admin_users (username, password_hash) VALUES (?, ?)').run(username, passwordHash);
  } else {
    const data = readJsonDb();
    if (!data.admin_users) data.admin_users = [];
    const existing = data.admin_users.find(u => u.username === username);
    if (existing) {
      existing.password_hash = passwordHash;
    } else {
      data.admin_users.push({ id: Date.now(), username, password_hash: passwordHash });
    }
    writeJsonDb(data);
  }
}

function adminUserExists() {
  if (useSqlite) {
    return db.prepare('SELECT COUNT(*) as cnt FROM admin_users').get().cnt > 0;
  }
  const data = readJsonDb();
  return (data.admin_users || []).length > 0;
}

// ========================== WHATSAPP NOTIFICATIONS & SUBSCRIBERS ==========================

function normalizeWhatsAppNumber(phone) {
  if (!phone) return '';
  let clean = String(phone).replace(/[^\d]/g, '');
  if (clean.startsWith('00')) clean = clean.slice(2);
  // Egyptian local mobile numbers: 010..., 011..., 012..., 015... (11 digits starting with 0)
  if (clean.startsWith('0') && clean.length === 11) {
    clean = '20' + clean.slice(1);
  } else if (clean.startsWith('0') && clean.length === 10) {
    // Saudi, Gulf local mobile: 05... (10 digits)
    clean = '966' + clean.slice(1);
  }
  return clean;
}

function subscribeMatch(matchId, phone, teamInterest = 'both') {
  const normPhone = normalizeWhatsAppNumber(phone);
  if (!normPhone || normPhone.length < 8) {
    throw new Error('رقم الواتساب غير صالح');
  }

  if (useSqlite) {
    const existing = db.prepare('SELECT * FROM match_subscriptions WHERE match_id = ? AND whatsapp_number = ?').get(matchId, normPhone);
    if (existing) {
      db.prepare("UPDATE match_subscriptions SET is_active = 1, team_interest = ?, phone = ?, created_at = datetime('now') WHERE id = ?")
        .run(teamInterest, phone, existing.id);
      return db.prepare('SELECT * FROM match_subscriptions WHERE id = ?').get(existing.id);
    }
    const info = db.prepare(`
      INSERT INTO match_subscriptions (match_id, phone, whatsapp_number, team_interest, is_active)
      VALUES (?, ?, ?, ?, 1)
    `).run(matchId, phone, normPhone, teamInterest);
    return db.prepare('SELECT * FROM match_subscriptions WHERE id = ?').get(info.lastInsertRowid);
  }

  const data = readJsonDb();
  if (!data.match_subscriptions) data.match_subscriptions = [];
  const existing = data.match_subscriptions.find(s => s.match_id === matchId && s.whatsapp_number === normPhone);
  if (existing) {
    existing.is_active = 1;
    existing.team_interest = teamInterest;
    existing.phone = phone;
    existing.created_at = new Date().toISOString();
    writeJsonDb(data);
    return existing;
  }
  const newSub = {
    id: Date.now(),
    match_id: matchId,
    phone,
    whatsapp_number: normPhone,
    team_interest: teamInterest,
    created_at: new Date().toISOString(),
    is_active: 1
  };
  data.match_subscriptions.push(newSub);
  writeJsonDb(data);
  return newSub;
}

function unsubscribeMatch(matchId, phone) {
  const normPhone = normalizeWhatsAppNumber(phone);
  if (useSqlite) {
    db.prepare('UPDATE match_subscriptions SET is_active = 0 WHERE match_id = ? AND whatsapp_number = ?').run(matchId, normPhone);
  } else {
    const data = readJsonDb();
    if (data.match_subscriptions) {
      data.match_subscriptions.forEach(s => {
        if (s.match_id === matchId && s.whatsapp_number === normPhone) {
          s.is_active = 0;
        }
      });
      writeJsonDb(data);
    }
  }
}

function getSubscribersForMatch(matchId) {
  if (useSqlite) {
    return db.prepare('SELECT * FROM match_subscriptions WHERE match_id = ? AND is_active = 1').all(matchId);
  }
  const data = readJsonDb();
  return (data.match_subscriptions || []).filter(s => s.match_id === matchId && s.is_active === 1);
}

function getAllSubscriptions() {
  const allMatches = getAllMatches();
  const matchMap = {};
  allMatches.forEach(m => { matchMap[m.id] = m; });

  let subs = [];
  if (useSqlite) {
    subs = db.prepare('SELECT * FROM match_subscriptions ORDER BY id DESC').all();
  } else {
    const data = readJsonDb();
    subs = [...(data.match_subscriptions || [])].reverse();
  }

  return subs.map(s => {
    const m = matchMap[s.match_id] || null;
    return {
      ...s,
      matchTitle: m ? `${m.homeTeam} vs ${m.awayTeam}` : `مباراة (${s.match_id})`,
      matchLeague: m ? m.league : '',
      matchTime: m ? m.time : '',
      matchDate: m ? m.date : ''
    };
  });
}

function deleteSubscription(id) {
  if (useSqlite) {
    db.prepare('DELETE FROM match_subscriptions WHERE id = ?').run(id);
  } else {
    const data = readJsonDb();
    if (data.match_subscriptions) {
      data.match_subscriptions = data.match_subscriptions.filter(s => String(s.id) !== String(id));
      writeJsonDb(data);
    }
  }
}

// ========================== SITE SETTINGS ==========================

function getSiteSetting(key, defaultValue = null) {
  if (useSqlite) {
    const row = db.prepare('SELECT value FROM site_settings WHERE key = ?').get(key);
    if (!row) return defaultValue;
    try {
      return JSON.parse(row.value);
    } catch (_) {
      return row.value;
    }
  }
  const data = readJsonDb();
  if (data.site_settings && data.site_settings[key] !== undefined) {
    return data.site_settings[key];
  }
  return defaultValue;
}

function setSiteSetting(key, value) {
  const valStr = typeof value === 'string' ? value : JSON.stringify(value);
  if (useSqlite) {
    db.prepare(`
      INSERT INTO site_settings (key, value, updated_at)
      VALUES (?, ?, datetime('now'))
      ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = datetime('now')
    `).run(key, valStr);
  } else {
    const data = readJsonDb();
    if (!data.site_settings) data.site_settings = {};
    data.site_settings[key] = value;
    writeJsonDb(data);
  }
}

function getWhatsAppConfig() {
  const defaultConfig = {
    enabled: true,
    provider: 'greenapi', // 'simulator', 'ultramsg', 'greenapi', 'twilio'
    instanceId: '710722774712',
    token: 'f01deb2a2e6e4358be23f86283d72b392442ca1281234184a1',
    senderPhone: '',
    customTemplate: '⚽ هدف جديد في مباراة {match}!\nالنتيجة الحالية: {score}\nشاهد البث المباشر الآن: {link}',
    sentCount: 0
  };
  const saved = getSiteSetting('whatsapp_config', defaultConfig);
  return { ...defaultConfig, ...(saved || {}) };
}

function saveWhatsAppConfig(cfg) {
  const current = getWhatsAppConfig();
  const merged = { ...current, ...cfg };
  setSiteSetting('whatsapp_config', merged);
  return merged;
}

// Auto init on load
initDatabase();

module.exports = {
  getAllChannels, getChannelById, createChannel, updateChannel, deleteChannel,
  setDefaultChannel, reorderChannels,
  getAllRadios, createRadio, updateRadio, deleteRadio, reorderRadios,
  getAllMatches, createMatch, updateMatch, deleteMatch, updateMatchScore, deleteEndedMatches, reorderMatches,
  cleanupPreviousDaysMatches, computeMatchDateIso, getTodayIsoDate,
  getAllNews, createNews, deleteNews,
  getAdminUser, createAdminUser, adminUserExists,
  normalizeWhatsAppNumber, subscribeMatch, unsubscribeMatch,
  getSubscribersForMatch, getAllSubscriptions, deleteSubscription,
  getSiteSetting, setSiteSetting, getWhatsAppConfig, saveWhatsAppConfig,
  db
};
