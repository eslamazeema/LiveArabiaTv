/**
 * Live Score Auto-Sync Service for Arabia Live TV (arabialivetv.com)
 * 
 * Automatically fetches real-time match scores and statuses from public sports APIs (ESPN Soccer)
 * Matches Arabic/English team names, updates SQLite DB in real time, and triggers notifications.
 */

const https = require('https');
const http = require('http');
const clubsCatalog = require('./clubs_catalog');

// Bilingual dictionary of common Arabic football teams to standardized English tokens
const TEAM_ALIASES = {
  // English Premier League
  'ليفربول': ['liverpool'],
  'برايتون': ['brighton', 'brighton & hove albion'],
  'مانشستر يونايتد': ['manchester united', 'man utd', 'manchester utd'],
  'مانشستر سيتي': ['manchester city', 'man city'],
  'أرسنال': ['arsenal'],
  'ارسنال': ['arsenal'],
  'تشيلسي': ['chelsea'],
  'توتنهام': ['tottenham', 'tottenham hotspur'],
  'بورنموث': ['bournemouth', 'afc bournemouth'],
  'نيوكاسل': ['newcastle', 'newcastle united'],
  'أستون فيلا': ['aston villa'],
  'استون فيلا': ['aston villa'],
  'إيفرتون': ['everton'],
  'ايفرتون': ['everton'],
  'وست هام': ['west ham', 'west ham united'],
  'فولهام': ['fulham'],
  'كريستال بالاس': ['crystal palace'],
  'برينتفورد': ['brentford'],
  'وولفرهامبتون': ['wolverhampton', 'wolves'],
  'نوتينغهام فورست': ['nottingham forest'],
  'ليستر سيتي': ['leicester', 'leicester city'],
  'إيبسويتش تاون': ['ipswich town', 'ipswich'],
  'ساوثهامبتون': ['southampton'],

  // Spanish La Liga
  'ريال مدريد': ['real madrid'],
  'برشلونة': ['barcelona', 'fc barcelona'],
  'أتلتيكو مدريد': ['atletico madrid', 'atlético madrid'],
  'اتلتيكو مدريد': ['atletico madrid'],
  'إشبيلية': ['sevilla'],
  'اشبيلية': ['sevilla'],
  'ريال بيتيس': ['real betis', 'betis'],
  'ريال سوسيداد': ['real sociedad'],
  'أتلتيك بلباو': ['athletic club', 'athletic bilbao'],
  'اتلتيك بلباو': ['athletic club'],
  'فياريال': ['villarreal'],
  'فالنسيا': ['valencia'],
  'جيرونا': ['girona'],
  'سلتا فيغو': ['celta vigo', 'celta de vigo', 'celta'],
  'خيتافي': ['getafe'],
  'أوساسونا': ['osasuna'],
  'مايوركا': ['mallorca', 'rcd mallorca'],
  'لاس بالماس': ['las palmas'],
  'رايو فاليكانو': ['rayo vallecano'],
  'ألافيس': ['alaves', 'deportivo alavés'],
  'إسبانيول': ['espanyol', 'rcd espanyol'],
  'بلد الوليد': ['valladolid', 'real valladolid'],
  'ليغانيس': ['leganes', 'leganés'],

  // Italian Serie A
  'يوفنتوس': ['juventus'],
  'إنتر ميلان': ['internazionale', 'inter', 'inter milan'],
  'انتر ميلان': ['internazionale', 'inter'],
  'إنتر': ['internazionale', 'inter'],
  'ميلان': ['ac milan', 'milan'],
  'نابولي': ['napoli'],
  'روما': ['roma', 'as roma'],
  'لاتسيو': ['lazio'],
  'أتالانتا': ['atalanta'],
  'فيورنتينا': ['fiorentina'],
  'بولونيا': ['bologna'],
  'تورينو': ['torino'],
  'أودينيزي': ['udinese'],
  'اودينيزي': ['udinese'],
  'جنوى': ['genoa'],
  'كالياري': ['cagliari'],
  'بارما': ['parma'],
  'كومو': ['como'],
  'فيرونا': ['hellas verona', 'verona'],
  'إمبولي': ['empoli'],
  'مونزا': ['monza'],
  'فينيسيا': ['venezia'],
  'ليتشي': ['lecce'],

  // German Bundesliga
  'بايرن ميونخ': ['bayern munich', 'bayern münchen', 'bayern'],
  'بوروسيا دورتموند': ['borussia dortmund', 'dortmund'],
  'باير ليفركوزن': ['bayer leverkusen', 'leverkusen'],
  'لايبزيغ': ['rb leipzig', 'leipzig'],
  'آينتراخت فرانكفورت': ['eintracht frankfurt', 'frankfurt'],
  'شتوتغارت': ['vfb stuttgart', 'stuttgart'],
  'فرايبورج': ['sc freiburg', 'freiburg'],
  'فولفسبورغ': ['vfl wolfsburg', 'wolfsburg'],
  'بوروسيا مونشنغلادباخ': ['borussia monchengladbach', 'mönchengladbach'],
  'فيردر بريمن': ['werder bremen', 'bremen'],
  'هوفنهايم': ['tsg hoffenheim', 'hoffenheim'],
  'ماينز': ['mainz 05', 'mainz'],
  'أوغسبورغ': ['augsburg'],
  'يونيون برلين': ['union berlin'],
  'سانت باولي': ['fc st. pauli', 'st. pauli'],
  'هولشتاين كيل': ['holstein kiel'],
  'بوخوم': ['vfl bochum', 'bochum'],
  'هايدنهايم': ['fc heidenheim', 'heidenheim'],

  // French Ligue 1
  'باريس سان جيرمان': ['paris saint-germain', 'psg'],
  'مارسيليا': ['olympique de marseille', 'marseille'],
  'موناكو': ['as monaco', 'monaco'],
  'ليل': ['lille', 'lille osc'],
  'ليون': ['olympique lyonnais', 'lyon'],
  'نيس': ['nice', 'ogc nice'],
  'لانس': ['lens', 'rc lens'],
  'رين': ['rennes', 'stade rennais'],

  // Saudi Pro League
  'الهلال': ['al hilal', 'al-hilal'],
  'النصر': ['al nassr', 'al-nassr'],
  'الاتحاد': ['al ittihad', 'al-ittihad'],
  'الأهلي السعودي': ['al ahli', 'al-ahli'],
  'الشباب': ['al shabab', 'al-shabab'],
  'الاتفاق': ['al ettifaq', 'al-ettifaq'],
  'التعاون': ['al taawoun', 'al-taawoun'],
  'الفتح': ['al fateh', 'al-fateh'],
  'ضمك': ['damac'],
  'الفيحاء': ['al faiha', 'al fayha'],
  'الرائد': ['al raed'],
  'الوحدة السعودي': ['al wehda'],
  'الخليج': ['al khaleej'],
  'الأخدود': ['al akhdoud'],
  'العروبة': ['al orobah', 'al-orobah'],
  'القادسية': ['al qadsiah'],

  // Turkish Süper Lig
  'غلطة سراي': ['galatasaray'],
  'فنربخشة': ['fenerbahce', 'fenerbahçe'],
  'بشكتاش': ['besiktas', 'beşiktaş'],
  'طرابزون سبور': ['trabzonspor'],
  'إسطنبول باشاك شهير': ['istanbul basaksehir', 'basaksehir'],
  'قاسم باشا': ['kasimpasa'],
  'سيفاس سبور': ['sivasspor'],
  'أنطاليا سبور': ['antalyaspor'],
  'قونية سبور': ['konyaspor'],
  'قيصري سبور': ['kayserispor'],
  'غازي عنتاب': ['gaziantep'],
  'سامسون سبور': ['samsunspor'],
  'ريزه سبور': ['rizespor', 'caykur rizespor'],
  'ألانيا سبور': ['alanyaspor'],
  'أيوب سبور': ['eyupspor'],
  'جوزتيبي': ['goztepe'],
  'بودروم': ['bodrum'],
  'أضنة ديميرسبور': ['adana demirspor'],
  'هاتاي سبور': ['hatayspor'],

  // Brazilian Serie A
  'فلامينغو': ['flamengo'],
  'بالميراس': ['palmeiras'],
  'ساو باولو': ['sao paulo', 'são paulo'],
  'كورينثيانز': ['corinthians'],
  'فلومينينسي': ['fluminense'],
  'بوتافوغو': ['botafogo'],
  'غريميو': ['gremio', 'grêmio'],
  'إنترناسيونال': ['internacional'],
  'أتلتيكو مينيرو': ['atletico mineiro', 'atlético mineiro'],
  'كروزيرو': ['cruzeiro'],
  'فاسكو دا غاما': ['vasco da gama', 'vasco'],
  'سانتوس': ['santos'],
  'باهيا': ['bahia'],
  'فورتاليزا': ['fortaleza'],
  'أتلتيكو باراناينسي': ['athletico paranaense', 'atletico paranaense'],
  'ريد بول براغانتينو': ['red bull bragantino', 'bragantino'],
  'كويابا': ['cuiaba'],
  'فيتوريا': ['vitoria'],
  'يوفنتود': ['juventude'],
  'كريسيوما': ['criciuma'],
  'أتلتيكو غويانينسي': ['atletico goianiense'],

  // German Cup (DFB-Pokal)
  'شالكه': ['schalke 04', 'schalke'],
  'هيرتا برلين': ['hertha bsc', 'hertha berlin', 'hertha'],
  'هامبورغ': ['hamburger sv', 'hamburg'],
  'هانوفر': ['hannover 96', 'hannover'],
  'كولن': ['1. fc koln', 'fc koln', 'cologne'],
  'كايزرسلاوترن': ['kaiserslautern'],
  'فورتونا دوسلدورف': ['fortuna dusseldorf', 'dusseldorf'],
  'نورنبرغ': ['1. fc nurnberg', 'nurnberg', 'نورنبرج'],
  'بادربورن': ['sc paderborn 07', 'paderborn'],
  'ماغديبورغ': ['1. fc magdeburg', 'magdeburg', 'ماجديبورج'],
  'دينامو دريسدن': ['dynamo dresden', 'دريسدين'],
  'كارلسروه': ['karlsruher sc', 'karlsruhe'],
  'أرمينيا بيليفيلد': ['arminia bielefeld', 'bielefeld'],
  'غرويتر فورت': ['greuther furth'],
  'دارمشتات': ['darmstadt'],
  'آينتراخت براونشفايغ': ['braunschweig'],
  'إلفرسبيرغ': ['elversberg'],
  'برويسن مونستر': ['preussen munster'],
  'أولم': ['ssv ulm', 'ulm'],
  'يان ريغنسبورغ': ['jahn regensburg'],

  // Egyptian Premier League & African Champions
  'الأهلي المصري': ['al ahly', 'al-ahly', 'ahly'],
  'الأهلي': ['al ahly', 'al-ahly', 'ahly'],
  'الزمالك': ['zamalek'],
  'المقاولون العرب': ['al mokawloon', 'mokawloon', 'arab contractors'],
  'البنك الأهلي': ['national bank of egypt', 'bank al ahly', 'national bank'],
  'طلائع الجيش': ['tala\'ea el gaish', 'talaea el gaish', 'el gaish'],
  'فاركو': ['pharco'],
  'غزل المحلة': ['ghazl el mahalla'],
  'حرس الحدود': ['haras el hodood'],
  'بتروجيت': ['petrojet'],
  'مودرن سبورت': ['modern sport', 'modern future', 'future fc'],
  'بلدية المحلة': ['baladiyat el mahalla'],
  'الداخلية': ['el dakhleya', 'dakhleya'],
  'بيراميدز': ['pyramids', 'pyramids fc'],
  'الإسماعيلي': ['ismaily', 'al ismaily'],
  'المصري البورسعيدي': ['al masry', 'masry', 'المصري'],
  'الاتحاد السكندري': ['al ittihad alexandria', 'ittihad alexandria'],
  'سيراميكا كليوباترا': ['ceramica cleopatra'],
  'زد': ['zed', 'zed fc'],
  'سموحة': ['smouha'],
  'إنبي': ['enppi'],
  'الجونة': ['el gouna', 'gouna'],
  'الترجي': ['esperance', 'esperance tunis', 'es tunis'],
  'الإفريقي التونسي': ['club africain'],
  'النجم الساحلي': ['etoile du sahel'],
  'الصفاقسي': ['cs sfaxien'],
  'الوداد': ['wydad', 'wydad casablanca', 'wac'],
  'الرجاء': ['raja', 'raja casablanca'],
  'الجيش الملكي': ['as far', 'far rabat'],
  'نهضة بركان': ['rs berkane'],
  'شباب بلوزداد': ['cr belouizdad'],
  'مولودية الجزائر': ['mc alger'],
  'وفاق سطيف': ['es setif'],
  'شبيبة القبائل': ['js kabylie'],
  'الهلال السوداني': ['al hilal omdurman'],
  'المريخ السوداني': ['al merreikh'],
  'تي بي مازيمبي': ['tp mazembe', 'mazembe'],
  'ماميلودي صن داونز': ['mamelodi sundowns', 'sundowns'],
  'سيمبا': ['simba sc', 'simba'],
  'يانغ أفريكانز': ['young africans'],
  'أسيك ميموزا': ['asec mimosas'],
  'كيتارا الأوغندي': ['kitara', 'kitara fc'],

  // Turkish / Additional common Arabic variants
  'جالاتاسراي': ['galatasaray'],
  'جوزتيبه': ['goztepe'],
  'تشايكور ريزه سبور': ['caykur rizespor', 'rizespor'],
  'الاتحاد أهلي حلب': ['al ittihad aleppo', 'ahli aleppo'],
  'النواعير': ['al nawair', 'nawair'],

  // National Teams Mapping
  'مصر': ["egypt"],
  'مصر | الأولمبي': ["egypt u23","egypt u-23","egypt olympic"],
  'المغرب': ["morocco"],
  'الجزائر': ["algeria"],
  'تونس': ["tunisia"],
  'ليبيا': ["libya"],
  'موريتانيا': ["mauritania"],
  'السودان': ["sudan"],
  'جنوب السودان': ["south sudan"],
  'الصومال': ["somalia"],
  'جيبوتي': ["djibouti"],
  'جزر القمر': ["comoros"],
  'السعودية': ["saudi arabia"],
  'الإمارات': ["united arab emirates","uae"],
  'قطر': ["qatar"],
  'الكويت': ["kuwait"],
  'الكويت الكويتي': ["kuwait"],
  'البحرين': ["bahrain"],
  'عمان': ["oman"],
  'عُمان': ["oman"],
  'العراق': ["iraq"],
  'الأردن': ["jordan"],
  'سوريا': ["syria"],
  'لبنان': ["lebanon"],
  'فلسطين': ["palestine"],
  'اليمن': ["yemen"],
  'النيجر': ["niger"],
  'نيجيريا': ["nigeria"],
  'السنغال': ["senegal"],
  'كوت ديفوار': ["ivory coast","cote d'ivoire"],
  'ساحل العاج': ["ivory coast","cote d'ivoire"],
  'غانا': ["ghana"],
  'الكاميرون': ["cameroon"],
  'مالي': ["mali"],
  'بوركينا فاسو': ["burkina faso"],
  'غينيا': ["guinea"],
  'غينيا بيساو': ["guinea-bissau","guinea bissau"],
  'غينيا الاستوائية': ["equatorial guinea"],
  'جامبيا': ["gambia"],
  'سيراليون': ["sierra leone"],
  'ليبيريا': ["liberia"],
  'توجو': ["togo"],
  'بنين': ["benin"],
  'الكونغو': ["congo"],
  'الكونغو الديمقراطية': ["congo dr","dr congo","democratic republic of the congo"],
  'كاب فيردي': ["cape verde"],
  'الرأس الأخضر': ["cape verde"],
  'جنوب إفريقيا': ["south africa"],
  'أنجولا': ["angola"],
  'زامبيا': ["zambia"],
  'زيمبابوي': ["zimbabwe"],
  'موزمبيق': ["mozambique"],
  'تنزانيا': ["tanzania"],
  'أوغندا': ["uganda"],
  'كينيا': ["kenya"],
  'رواندا': ["rwanda"],
  'بوروندي': ["burundi"],
  'إثيوبيا': ["ethiopia"],
  'إريتريا': ["eritrea"],
  'مالاوي': ["malawi"],
  'ليسوتو': ["lesotho"],
  'بوتسوانا': ["botswana"],
  'ناميبيا': ["namibia"],
  'الجابون': ["gabon"],
  'مدغشقر': ["madagascar"],
  'ألمانيا': ["germany"],
  'إسبانيا': ["spain"],
  'فرنسا': ["france"],
  'إنجلترا': ["england"],
  'إيطاليا': ["italy"],
  'البرتغال': ["portugal"],
  'هولندا': ["netherlands"],
  'بلجيكا': ["belgium"],
  'كرواتيا': ["croatia"],
  'سويسرا': ["switzerland"],
  'النمسا': ["austria"],
  'الدنمارك': ["denmark"],
  'النرويج': ["norway"],
  'السويد': ["sweden"],
  'بولندا': ["poland"],
  'أوكرانيا': ["ukraine"],
  'ويلز': ["wales"],
  'اسكتلندا': ["scotland"],
  'أيرلندا': ["republic of ireland","ireland"],
  'أيرلندا الشمالية': ["northern ireland"],
  'صربيا': ["serbia"],
  'البوسنة والهرسك': ["bosnia-herzegovina","bosnia and herzegovina","bosnia"],
  'رومانيا': ["romania"],
  'المجر': ["hungary"],
  'اليونان': ["greece"],
  'تركيا': ["turkey","turkiye"],
  'التشيك': ["czech republic","czechia"],
  'سلوفاكيا': ["slovakia"],
  'سلوفينيا': ["slovenia"],
  'جورجيا': ["georgia"],
  'كوسوفو': ["kosovo"],
  'إسرائيل': ["israel"],
  'روسيا': ["russia"],
  'البرازيل': ["brazil"],
  'الأرجنتين': ["argentina"],
  'أوروجواي': ["uruguay"],
  'كولومبيا': ["colombia"],
  'تشيلي': ["chile"],
  'باراجواي': ["paraguay"],
  'بيرو': ["peru"],
  'الإكوادور': ["ecuador"],
  'فنزويلا': ["venezuela"],
  'بوليفيا': ["bolivia"],
  'أمريكا': ["usa","united states"],
  'المكسيك': ["mexico"],
  'كندا': ["canada"],
  'كوستاريكا': ["costa rica"],
  'بنما': ["panama"],
  'جامايكا': ["jamaica"],
  'هندوراس': ["honduras"],
  'الدومينيكان': ["dominican republic"],
  'اليابان': ["japan"],
  'اليابان | الأولمبي': ["japan u23","japan olympic"],
  'كوريا الجنوبية': ["south korea"],
  'الصين': ["china","china pr"],
  'أستراليا': ["australia"],
  'إيران': ["iran"],
  'أوزبكستان': ["uzbekistan"],
  'طاجيكستان': ["tajikistan"],
  'قيرغيزستان': ["kyrgyz republic","kyrgyzstan"],
  'فيتنام': ["vietnam"],
  'تايلاند': ["thailand"],
  'ماليزيا': ["malaysia"],
  'إندونيسيا': ["indonesia"],
  'سنغافورة': ["singapore"],
  'نيوزيلندا': ["new zealand"],
  'تاهيتي': ["tahiti"],
  'جزر كوك': ["cook islands"],
};

// Leagues to query on ESPN
const SUPPORTED_LEAGUES = [
  'eng.1',                // English Premier League
  'esp.1',                // Spanish La Liga
  'ita.1',                // Italian Serie A
  'ger.1',                // German Bundesliga
  'fra.1',                // French Ligue 1
  'por.1',                // Portuguese Primeira Liga
  'uefa.champions',       // UEFA Champions League
  'uefa.europa',          // UEFA Europa League
  'uefa.europa.conf',     // UEFA Conference League
  'caf.champions',        // CAF Champions League
  'caf.confed',           // CAF Confederation Cup
  'ksa.1',                // Saudi Pro League (دوري روشن السعودي)
  'afc.champions',        // AFC Champions League Elite (دوري أبطال آسيا للنخبة)
  'tur.1',                // Turkish Süper Lig (الدوري التركي الممتاز)
  'bra.1',                // Brazilian Serie A (الدوري البرازيلي)
  'ger.dfb_pokal',        // German Cup (كأس ألمانيا - DFB-Pokal)
  'egy.1',                // Egyptian Premier League
  'mar.1',                // Moroccan Botola Pro
  'fifa.friendly',        // International Friendlies (مباريات ودية دولية)
  'uefa.nations',         // UEFA Nations League (دوري الأمم الأوروبية)
  'caf.nations_qual',     // Africa Cup of Nations Qualifiers (تصفيات كأس الأمم الإفريقية)
  'fifa.worldq.conmebol', // World Cup Qualifiers - South America
  'fifa.worldq.concacaf', // World Cup Qualifiers - CONCACAF
  'fifa.worldq.afc',      // World Cup Qualifiers - Asia
  'fifa.worldq.caf',      // World Cup Qualifiers - Africa
  'fifa.worldq.uefa'      // World Cup Qualifiers - Europe
];

function getRiyadhDateStr(offsetDays = 0) {
  const d = new Date(Date.now() + offsetDays * 86400000);
  try {
    return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Riyadh' }).format(d);
  } catch (_) {
    return d.toISOString().split('T')[0];
  }
}

function normalizeStr(s) {
  if (!s) return '';
  return s.toLowerCase()
    .replace(/[\u064B-\u065F\u0670]/g, '') // remove arabic tashkeel
    .replace(/[أإآ]/g, 'ا')
    .replace(/[ة]/g, 'ه')
    .replace(/[ى]/g, 'ي')
    .replace(/[^a-z0-9\u0621-\u064A ]/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const TEAM_QUALIFIERS = ['السعودي', 'المصري', 'السوداني', 'السكندري', 'حلب', 'الكويتي', 'تحت 17', 'تحت 20', 'تحت 23', 'الاولمبي', 'u17', 'u20', 'u23', 'olympic'];

function hasQualifierMismatch(normA, normB) {
  return TEAM_QUALIFIERS.some(q => {
    const qn = normalizeStr(q);
    return normA.includes(qn) !== normB.includes(qn);
  });
}

function teamMatches(arabicName, englishName) {
  if (!arabicName || !englishName) return false;
  const aNorm = normalizeStr(arabicName);
  const eNorm = normalizeStr(englishName);
  if (!aNorm || !eNorm) return false;

  // 1. Direct exact or safe inclusion check
  if (aNorm === eNorm) return true;
  if (Math.min(aNorm.length, eNorm.length) >= 4 && (eNorm.includes(aNorm) || aNorm.includes(eNorm))) {
    if (!hasQualifierMismatch(aNorm, eNorm)) return true;
  }

  // 2. Canonical catalog check across all clubs and national teams
  try {
    if (clubsCatalog && typeof clubsCatalog.resolveTeam === 'function') {
      const resA = clubsCatalog.resolveTeam(arabicName);
      const resB = clubsCatalog.resolveTeam(englishName);
      if (resA && resB && resA.name && resB.name) {
        const raNorm = normalizeStr(resA.name);
        const rbNorm = normalizeStr(resB.name);
        if (raNorm && rbNorm && raNorm === rbNorm) {
          return true;
        }
      }
    }
  } catch (_) {}

  // 3. Check TEAM_ALIASES — prioritize exact key match first
  for (const [ar, aliases] of Object.entries(TEAM_ALIASES)) {
    const arNorm = normalizeStr(ar);
    if (aNorm === arNorm || eNorm === arNorm) {
      const otherNorm = (aNorm === arNorm) ? eNorm : aNorm;
      for (const al of aliases) {
        const alNorm = normalizeStr(al);
        if (otherNorm === alNorm || (alNorm.length >= 4 && (otherNorm.includes(alNorm) || alNorm.includes(otherNorm)))) {
          return true;
        }
      }
    }
  }

  for (const [ar, aliases] of Object.entries(TEAM_ALIASES)) {
    const arNorm = normalizeStr(ar);
    if (arNorm.length >= 5 && !hasQualifierMismatch(aNorm, arNorm) && (aNorm.includes(arNorm) || arNorm.includes(aNorm))) {
      for (const al of aliases) {
        const alNorm = normalizeStr(al);
        if (alNorm.length >= 4 && !hasQualifierMismatch(eNorm, alNorm) && (eNorm.includes(alNorm) || alNorm.includes(eNorm))) {
          return true;
        }
      }
    }
  }

  return false;
}

function fetchJson(url) {
  return new Promise((resolve, reject) => {
    const req = https.get(url, { headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' }, timeout: 9000 }, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          resolve(JSON.parse(data));
        } catch (e) {
          reject(e);
        }
      });
    });
    req.on('error', reject);
    req.on('timeout', () => {
      req.destroy(new Error('Timeout'));
    });
  });
}

function fetchHtml(url) {
  return new Promise((resolve, reject) => {
    const req = https.get(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36'
      },
      timeout: 10000
    }, (res) => {
      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => resolve(body));
    });
    req.on('error', reject);
    req.on('timeout', () => {
      req.destroy(new Error('Timeout'));
    });
  });
}

/**
 * Fetch all events across supported leagues from ESPN (today + yesterday in Riyadh TZ, in parallel batches)
 */
async function fetchAllLiveEvents() {
  const allEvents = [];
  const seenIds = new Set();
  const todayYmd = getRiyadhDateStr(0).replace(/-/g, '');
  const yesterdayYmd = getRiyadhDateStr(-1).replace(/-/g, '');
  const urls = [];

  for (const lg of SUPPORTED_LEAGUES) {
    urls.push({ lg, url: `https://site.api.espn.com/apis/site/v2/sports/soccer/${lg}/scoreboard?dates=${todayYmd}` });
    urls.push({ lg, url: `https://site.api.espn.com/apis/site/v2/sports/soccer/${lg}/scoreboard?dates=${yesterdayYmd}` });
  }

  const BATCH_SIZE = 10;
  for (let i = 0; i < urls.length; i += BATCH_SIZE) {
    const batch = urls.slice(i, i + BATCH_SIZE);
    const settled = await Promise.allSettled(
      batch.map(async (item) => {
        const data = await fetchJson(item.url);
        return { lg: item.lg, events: data.events || [] };
      })
    );
    for (const res of settled) {
      if (res.status === 'fulfilled' && res.value && Array.isArray(res.value.events)) {
        for (const ev of res.value.events) {
          const dedupKey = ev.id ? `${res.value.lg}:${ev.id}` : `${res.value.lg}:${ev.name}:${ev.date}`;
          if (!seenIds.has(dedupKey)) {
            seenIds.add(dedupKey);
            ev._leagueCode = res.value.lg;
            allEvents.push(ev);
          }
        }
      }
    }
  }
  return allEvents;
}

function extractEspnScore(comp) {
  if (!comp || comp.score === undefined || comp.score === null || comp.score === '') return '0';
  if (typeof comp.score === 'object') {
    const val = comp.score.displayValue ?? comp.score.value ?? '0';
    return String(val).trim() || '0';
  }
  return String(comp.score).trim() || '0';
}

/**
 * Calculate match kickoff timestamp in milliseconds
 * Supports utcTime ISO string, or combining date/dateIso and time (Riyadh/Cairo GMT+3 ref)
 */
function getMatchKickoffMs(m) {
  if (m.utcTime) {
    const t = new Date(m.utcTime).getTime();
    if (!isNaN(t) && t > 0) return t;
  }
  const dateStr = (m.dateIso || m.date || '').trim();
  const timeStr = (m.time || '').trim();
  if (dateStr && timeStr) {
    const dM = dateStr.match(/(\d{4})-(\d{2})-(\d{2})/);
    const tM = timeStr.match(/(\d{1,2}):(\d{2})/);
    if (dM && tM) {
      const year = parseInt(dM[1], 10);
      const month = parseInt(dM[2], 10) - 1;
      const day = parseInt(dM[3], 10);
      const hour = parseInt(tM[1], 10);
      const min = parseInt(tM[2], 10);
      // Reference timezone for stored times is Asia/Riyadh / GMT+3
      return Date.UTC(year, month, day, hour - 3, min);
    }
  }
  return null;
}

/**
 * Fetch today's Arab, Egyptian, and Gulf match fixtures from FilGoal JSON-LD Schema
 */
/**
 * Convert Cairo local time ISO string (e.g. from FilGoal: "2026-11-08T14:30:00")
 * to an accurate UTC Date object, accounting for Egypt standard time (UTC+2) and DST (UTC+3).
 */
function parseCairoTimeToDate(isoStr) {
  if (!isoStr) return null;
  const match = String(isoStr).match(/^(\d{4})-(\d{2})-(\d{2})[T ](\d{1,2}):(\d{2})/);
  if (!match) {
    const d = new Date(isoStr);
    return isNaN(d.getTime()) ? null : d;
  }
  const year = parseInt(match[1], 10);
  const month = parseInt(match[2], 10) - 1;
  const day = parseInt(match[3], 10);
  const hour = parseInt(match[4], 10);
  const min = parseInt(match[5], 10);

  // Guess UTC assuming Cairo is UTC+2 (Egypt standard time)
  const utcGuess = Date.UTC(year, month, day, hour - 2, min, 0);

  try {
    const dObj = new Date(utcGuess);
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: 'Africa/Cairo',
      year: 'numeric', month: 'numeric', day: 'numeric',
      hour: 'numeric', minute: 'numeric', second: 'numeric',
      hour12: false
    }).formatToParts(dObj);
    const partMap = {};
    parts.forEach(p => { partMap[p.type] = parseInt(p.value, 10); });
    
    const targetMinutes = hour * 60 + min;
    let actualHours = partMap.hour;
    if (actualHours === 24) actualHours = 0;
    const actualMinutes = actualHours * 60 + (partMap.minute || 0);
    
    let diffMinutes = targetMinutes - actualMinutes;
    if (diffMinutes > 720) diffMinutes -= 1440;
    if (diffMinutes < -720) diffMinutes += 1440;
    
    return new Date(utcGuess + diffMinutes * 60000);
  } catch (_) {
    // Fallback: winter UTC+2 (Nov-Apr), summer UTC+3 (May-Oct)
    const isSummer = (month >= 4 && month <= 9);
    const offsetHours = isSummer ? 3 : 2;
    return new Date(Date.UTC(year, month, day, hour - offsetHours, min, 0));
  }
}

function stripHtmlTags(str) {
  return String(str || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

function parseFilgoalScore(rawHtml) {
  const cleaned = stripHtmlTags(rawHtml).replace(/\([^)]*\)/g, ' ').trim();
  const m = cleaned.match(/\d+/);
  return m ? m[0] : null;
}

function parseFilgoalStatus(statusClass, statusText, homeScore, awayScore) {
  const cls = String(statusClass || '').toLowerCase();
  const txt = String(statusText || '').trim();
  if (cls.includes('over') || txt.includes('انتهت')) return 'ended';
  if (txt.includes('تأجلت') || txt.includes('ملغاة') || txt.includes('ألغيت')) return 'postponed';
  if (
    cls.includes('live') ||
    txt.includes('مباشر') ||
    txt.includes('الشوط') ||
    txt.includes('استراحة') ||
    txt.includes('بين الشوطين') ||
    txt.includes('إضافي') ||
    txt.includes('ترجيح') ||
    txt.includes('دقيقة') ||
    txt.includes('جارية')
  ) {
    return 'live';
  }
  if (txt.includes('لم تبدأ')) return 'upcoming';
  if (homeScore !== null && awayScore !== null) return 'live';
  return 'upcoming';
}

function parseFilgoalCardsFromHtml(html, fallbackDateIso) {
  const results = [];
  if (!html) return results;

  const blocks = html.split('<div class="mc-block">');
  for (let bIdx = 1; bIdx < blocks.length; bIdx++) {
    const block = blocks[bIdx];
    const leagueMatch = block.match(/<h6[^>]*>[\s\S]*?<span>([\s\S]*?)<\/span>/i);
    const leagueTitle = leagueMatch ? stripHtmlTags(leagueMatch[1]) : '';

    const cards = block.split('<div class="cin_cntnr">');
    for (let cIdx = 1; cIdx < cards.length; cIdx++) {
      const card = cards[cIdx];
      const fMatch = card.match(/<div class="f">[\s\S]*?<strong>([\s\S]*?)<\/strong>[\s\S]*?<b>([\s\S]*?)<\/b>/i);
      const sMatch = card.match(/<div class="s">[\s\S]*?<strong>([\s\S]*?)<\/strong>[\s\S]*?<b>([\s\S]*?)<\/b>/i);
      if (!fMatch || !sMatch) continue;

      const homeTeam = stripHtmlTags(fMatch[1]);
      const awayTeam = stripHtmlTags(sMatch[1]);
      if (!homeTeam || !awayTeam) continue;

      const homeScore = parseFilgoalScore(fMatch[2]);
      const awayScore = parseFilgoalScore(sMatch[2]);
      const stMatch = card.match(/<span class="status([^"]*)">([\s\S]*?)<\/span>/i);
      const statusClass = stMatch ? stMatch[1] : '';
      const statusText = stMatch ? stripHtmlTags(stMatch[2]) : '';
      const state = parseFilgoalStatus(statusClass, statusText, homeScore, awayScore);

      let kickoffMs = null;
      let dateIso = fallbackDateIso || getRiyadhDateStr(0);
      const dtMatch = card.match(/(\d{2})-(\d{2})-(\d{4})\s*-\s*(\d{1,2}):(\d{2})/);
      if (dtMatch) {
        const cairoIso = `${dtMatch[3]}-${dtMatch[2]}-${dtMatch[1]}T${dtMatch[4].padStart(2, '0')}:${dtMatch[5]}:00`;
        const dObj = parseCairoTimeToDate(cairoIso);
        if (dObj && !isNaN(dObj.getTime())) {
          kickoffMs = dObj.getTime();
          try {
            dateIso = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Riyadh' }).format(dObj);
          } catch (_) {}
        }
      }

      results.push({
        leagueTitle,
        homeTeam,
        awayTeam,
        homeScore: homeScore !== null ? homeScore : '0',
        awayScore: awayScore !== null ? awayScore : '0',
        hasNumericScore: homeScore !== null && awayScore !== null,
        state,
        statusText,
        kickoffMs,
        dateIso
      });
    }
  }
  return results;
}

async function fetchFilgoalAllMatchResults() {
  const todayIso = getRiyadhDateStr(0);
  const yesterdayIso = getRiyadhDateStr(-1);
  const [todayRes, yestRes] = await Promise.allSettled([
    fetchHtml('https://www.filgoal.com/matches'),
    fetchHtml(`https://www.filgoal.com/matches?date=${yesterdayIso}`)
  ]);

  const cards = [];
  if (todayRes.status === 'fulfilled') {
    cards.push(...parseFilgoalCardsFromHtml(todayRes.value, todayIso));
  }
  if (yestRes.status === 'fulfilled') {
    cards.push(...parseFilgoalCardsFromHtml(yestRes.value, yesterdayIso));
  }
  return cards;
}

async function fetchFilgoalTodayMatches() {
  const matches = [];
  try {
    const html = await fetchHtml('https://www.filgoal.com/matches');

    const scriptRegex = /<script type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
    let match;
    while ((match = scriptRegex.exec(html)) !== null) {
      try {
        const data = JSON.parse(match[1]);
        if (data && data.itemListElement) {
          for (const item of data.itemListElement) {
            const ev = item.item;
            if (ev && ev['@type'] === 'SportsEvent' && ev.homeTeam && ev.awayTeam) {
              matches.push(ev);
            }
          }
        }
      } catch (_) {}
    }
  } catch (err) {
    // Network or parse issue, continue with ESPN feeds
  }
  return matches;
}

function isDateClose(kickoffA, kickoffB) {
  if (!kickoffA || !kickoffB) return true;
  return Math.abs(kickoffA - kickoffB) <= 36 * 3600 * 1000;
}

function findMatchingEspnEvent(match, events, kickoffMs) {
  return events.find(ev => {
    const comps = ev.competitions && ev.competitions[0] && ev.competitions[0].competitors;
    if (!comps || comps.length < 2) return false;

    const evMs = ev.date ? new Date(ev.date).getTime() : null;
    if (!isDateClose(kickoffMs, evMs)) return false;

    const c0Names = [comps[0].team.displayName, comps[0].team.shortDisplayName, comps[0].team.name].filter(Boolean);
    const c1Names = [comps[1].team.displayName, comps[1].team.shortDisplayName, comps[1].team.name].filter(Boolean);

    const direct = c0Names.some(n => teamMatches(match.homeTeam, n)) && c1Names.some(n => teamMatches(match.awayTeam, n));
    const swapped = c1Names.some(n => teamMatches(match.homeTeam, n)) && c0Names.some(n => teamMatches(match.awayTeam, n));
    return direct || swapped;
  });
}

function toArabicTeamName(rawName, preferredArabic) {
  const candidate = (preferredArabic && !/[a-zA-Z]/.test(preferredArabic)) ? preferredArabic : rawName;
  const resolved = clubsCatalog.resolveTeam(candidate || rawName || '');
  return resolved.name || candidate || rawName || '';
}

function findMatchingFilgoalCard(match, fgCards, kickoffMs) {
  return fgCards.find(fg => {
    if (!isDateClose(kickoffMs, fg.kickoffMs)) return false;
    const direct = teamMatches(match.homeTeam, fg.homeTeam) && teamMatches(match.awayTeam, fg.awayTeam);
    const swapped = teamMatches(match.homeTeam, fg.awayTeam) && teamMatches(match.awayTeam, fg.homeTeam);
    return direct || swapped;
  });
}

/**
 * Synchronize live scores with local / production SQLite database
 * Runs automatically every 2 minutes:
 *  - Matches live scores from BOTH ESPN (today + yesterday) and FilGoal (today + yesterday)
 *  - Automatically changes status from (upcoming / قريباً) to (live / مباشر الان) when kickoff time arrives
 *  - Automatically updates scores continuously during live play and recovers missed final scores after match end
 *  - Triggers WhatsApp notifications upon live score updates
 * 
 * @param {Object} db - Database module
 * @param {Function} [notifyGoalFn] - Optional goal notify handler
 * @returns {Promise<Object>} sync summary
 */
async function syncLiveScores(db, notifyGoalFn = null) {
  if (!db || typeof db.getAllMatches !== 'function') {
    throw new Error('Database instance is required for sync');
  }

  const currentMatches = db.getAllMatches();
  if (!currentMatches || currentMatches.length === 0) {
    return { success: true, updated: 0, updatedCount: 0, message: 'لا توجد مباريات مدرجة في قاعدة البيانات' };
  }

  const [espnEvents, fgCards] = await Promise.all([
    fetchAllLiveEvents().catch(() => []),
    fetchFilgoalAllMatchResults().catch(() => [])
  ]);

  let updatedCount = 0;
  const updates = [];
  const now = Date.now();

  for (const match of currentMatches) {
    const kickoffMs = getMatchKickoffMs(match);
    const elapsedMinutes = kickoffMs ? (now - kickoffMs) / 60000 : null;

    const matchedEvent = findMatchingEspnEvent(match, espnEvents, kickoffMs);
    const matchedFg = findMatchingFilgoalCard(match, fgCards, kickoffMs);

    // Ensure match team names are always stored in Arabic (never touches channels or radios)
    if (typeof db.updateMatch === 'function' && (/[a-zA-Z]/.test(match.homeTeam || '') || /[a-zA-Z]/.test(match.awayTeam || ''))) {
      let fgHome = null;
      let fgAway = null;
      if (matchedFg) {
        const swappedFg = !(teamMatches(match.homeTeam, matchedFg.homeTeam) && teamMatches(match.awayTeam, matchedFg.awayTeam)) &&
                          (teamMatches(match.homeTeam, matchedFg.awayTeam) && teamMatches(match.awayTeam, matchedFg.homeTeam));
        fgHome = swappedFg ? matchedFg.awayTeam : matchedFg.homeTeam;
        fgAway = swappedFg ? matchedFg.homeTeam : matchedFg.awayTeam;
      }
      const arHome = /[a-zA-Z]/.test(match.homeTeam || '') ? toArabicTeamName(match.homeTeam, fgHome) : match.homeTeam;
      const arAway = /[a-zA-Z]/.test(match.awayTeam || '') ? toArabicTeamName(match.awayTeam, fgAway) : match.awayTeam;
      if (arHome !== match.homeTeam || arAway !== match.awayTeam) {
        try {
          db.updateMatch(match.id, { homeTeam: arHome, awayTeam: arAway });
          match.homeTeam = arHome;
          match.awayTeam = arAway;
        } catch (_) {}
      }
    }

    let newStatus = match.status;
    let newScore = match.score;

    // Resolve ESPN status & score if available
    let espnState = null;
    let espnScoreStr = null;
    if (matchedEvent) {
      const comps = matchedEvent.competitions[0].competitors;
      const st = matchedEvent.status && matchedEvent.status.type ? matchedEvent.status.type : {};
      espnState = st.state; // 'pre', 'in', 'post'

      const c0Names = [comps[0].team.displayName, comps[0].team.shortDisplayName, comps[0].team.name].filter(Boolean);
      const c1Names = [comps[1].team.displayName, comps[1].team.shortDisplayName, comps[1].team.name].filter(Boolean);

      let homeComp = comps[0];
      let awayComp = comps[1];
      if (!(c0Names.some(n => teamMatches(match.homeTeam, n)) && c1Names.some(n => teamMatches(match.awayTeam, n))) &&
          (c1Names.some(n => teamMatches(match.homeTeam, n)) && c0Names.some(n => teamMatches(match.awayTeam, n)))) {
        homeComp = comps[1];
        awayComp = comps[0];
      }

      espnScoreStr = `${extractEspnScore(homeComp)} - ${extractEspnScore(awayComp)}`;
    }

    // Resolve FilGoal status & score if available
    let fgState = null;
    let fgScoreStr = null;
    if (matchedFg) {
      fgState = matchedFg.state; // 'upcoming', 'live', 'ended', 'postponed'
      const swapped = !(teamMatches(match.homeTeam, matchedFg.homeTeam) && teamMatches(match.awayTeam, matchedFg.awayTeam)) &&
                      (teamMatches(match.homeTeam, matchedFg.awayTeam) && teamMatches(match.awayTeam, matchedFg.homeTeam));
      const hSc = swapped ? matchedFg.awayScore : matchedFg.homeScore;
      const aSc = swapped ? matchedFg.homeScore : matchedFg.awayScore;
      fgScoreStr = `${hSc} - ${aSc}`;
    }

    // Prioritize live/ended feed data (prefer whichever source is actively 'in'/'live' or 'post'/'ended' with real score)
    if (espnState === 'in' || fgState === 'live') {
      newStatus = 'live';
      if (espnState === 'in' && espnScoreStr) {
        newScore = espnScoreStr;
      } else if (fgState === 'live' && fgScoreStr) {
        newScore = fgScoreStr;
      }
      // If ESPN says live 0 - 0 while FilGoal already has goals (or vice versa), prefer non-zero score
      if (newScore === '0 - 0' && fgState === 'live' && fgScoreStr && fgScoreStr !== '0 - 0') {
        newScore = fgScoreStr;
      } else if (newScore === '0 - 0' && espnState === 'in' && espnScoreStr && espnScoreStr !== '0 - 0') {
        newScore = espnScoreStr;
      }
    } else if (espnState === 'post' || fgState === 'ended') {
      newStatus = 'ended';
      if (espnState === 'post' && espnScoreStr) {
        newScore = espnScoreStr;
      } else if (fgState === 'ended' && fgScoreStr) {
        newScore = fgScoreStr;
      }
      if (newScore === '0 - 0' && fgState === 'ended' && fgScoreStr && fgScoreStr !== '0 - 0') {
        newScore = fgScoreStr;
      } else if (newScore === '0 - 0' && espnState === 'post' && espnScoreStr && espnScoreStr !== '0 - 0') {
        newScore = espnScoreStr;
      }
    } else if (fgState === 'postponed') {
      newStatus = 'upcoming';
      if (!newScore || newScore !== 'vs') {
        newScore = 'vs';
      }
    } else if (espnState === 'pre' || fgState === 'upcoming') {
      if (elapsedMinutes !== null && elapsedMinutes >= 0 && elapsedMinutes < 140) {
        newStatus = 'live';
        if (!newScore || newScore === 'vs') {
          newScore = '0 - 0';
        }
      } else if (elapsedMinutes !== null && elapsedMinutes >= 140) {
        newStatus = 'ended';
        if (!newScore || newScore === 'vs') {
          newScore = '0 - 0';
        }
      } else {
        newStatus = 'upcoming';
        if (!newScore || newScore !== 'vs') {
          newScore = 'vs';
        }
      }
    } else {
      // Not found in ESPN or FilGoal: automated time-based transition with safe 140-min window
      if (elapsedMinutes !== null) {
        if (elapsedMinutes >= 0 && elapsedMinutes < 140) {
          if (match.status === 'upcoming') {
            newStatus = 'live';
            if (!newScore || newScore === 'vs') {
              newScore = '0 - 0';
            }
          }
        } else if (elapsedMinutes >= 140) {
          if (match.status === 'live' || match.status === 'upcoming') {
            newStatus = 'ended';
            if (!newScore || newScore === 'vs') {
              newScore = '0 - 0';
            }
          }
        }
      }
    }

    // Check if update is needed
    const scoreChanged = newScore !== match.score;
    const statusChanged = newStatus !== match.status;

    if (scoreChanged || statusChanged) {
      db.updateMatchScore(match.id, newScore, newStatus);
      updatedCount++;
      updates.push({
        id: match.id,
        title: `${match.homeTeam} vs ${match.awayTeam}`,
        oldScore: match.score,
        newScore,
        oldStatus: match.status,
        newStatus
      });

      // Trigger WhatsApp Goal notification if live score changed
      if (scoreChanged && newStatus === 'live' && typeof notifyGoalFn === 'function') {
        try {
          await notifyGoalFn(
            { ...match, score: newScore, status: newStatus },
            match.score,
            newScore,
            'تحديث تلقائي آلي'
          );
        } catch (e) {
          console.error('Goal notify err:', e.message);
        }
      }
    }
  }

  return {
    success: true,
    totalMatches: currentMatches.length,
    eventsQueried: espnEvents.length + fgCards.length,
    espnEventsCount: espnEvents.length,
    filgoalCardsCount: fgCards.length,
    updatedCount,
    updates
  };
}

const LEAGUE_META = {
  // Egyptian Competitions:
  'egy.1': { name: 'الدوري المصري الممتاز', flag: '🇪🇬', channel: 'أون تايم سبورتس 1' },
  'egy.cup': { name: 'كأس رابطة الأندية المصرية المحترفة', flag: '🇪🇬', channel: 'أون تايم سبورتس 1' },
  'egy.egypt_cup': { name: 'كأس مصر', flag: '🇪🇬', channel: 'أون تايم سبورتس 1' },
  'egy.super': { name: 'كأس السوبر المصري', flag: '🇪🇬', channel: 'أون تايم سبورتس 1' },

  // Moroccan Competitions:
  'mar.1': { name: 'الدوري المغربي - البطولة الاحترافية إنوي', flag: '🇲🇦', channel: 'الرياضية المغربية HD' },
  'mar.cup': { name: 'كأس العرش المغربي', flag: '🇲🇦', channel: 'الرياضية المغربية HD' },

  // Top Arab & Regional Competitions:
  'ksa.1': { name: 'دوري روشن السعودي', flag: '🇸🇦', channel: 'SSC 1 HD' },
  'afc.champions': { name: 'دوري أبطال آسيا للنخبة', flag: '🌏', channel: 'beIN AFC HD' },
  'gulf.champions': { name: 'دوري أبطال الخليج للأندية', flag: '🏆', channel: 'الكأس 1 HD' },
  'dza.1': { name: 'الرابطة الجزائرية المحترفة', flag: '🇩🇿', channel: 'الجزائرية السادسة' },
  'syr.1': { name: 'الدوري السوري الممتاز', flag: '🇸🇾', channel: 'سوريا دراما' },

  // Major European & Continental Leagues:
  'eng.1': { name: 'الدوري الإنجليزي الممتاز', flag: '🏴󠁧󠁢󠁥󠁮󠁧󠁿', channel: 'بي إن سبورتس 1 HD' },
  'esp.1': { name: 'الدوري الإسباني - La Liga', flag: '🇪🇸', channel: 'بي إن سبورتس 1 HD' },
  'ita.1': { name: 'الدوري الإيطالي - Serie A', flag: '🇮🇹', channel: 'أبوظبي الرياضية بريميوم 1' },
  'ger.1': { name: 'الدوري الألماني - Bundesliga', flag: '🇩🇪', channel: 'بي إن سبورتس 2 HD' },
  'fra.1': { name: 'الدوري الفرنسي - Ligue 1', flag: '🇫🇷', channel: 'بي إن سبورتس 4 HD' },
  'por.1': { name: 'الدوري البرتغالي الممتاز', flag: '🇵🇹', channel: 'SSC EXTRA 2 HD' },
  'tur.1': { name: 'الدوري التركي الممتاز', flag: '🇹🇷', channel: 'beIN SPORTS TR' },
  'bra.1': { name: 'الدوري البرازيلي - Serie A', flag: '🇧🇷', channel: 'SSC EXTRA 1 HD' },
  'ger.dfb_pokal': { name: 'كأس ألمانيا - DFB-Pokal', flag: '🇩🇪', channel: 'دبي الرياضية 1' },
  'uefa.champions': { name: 'دوري أبطال أوروبا', flag: '🇪🇺', channel: 'بي إن سبورتس 1 HD' },
  'uefa.europa': { name: 'الدوري الأوروبي', flag: '🇪🇺', channel: 'بي إن سبورتس 2 HD' },
  'caf.champions': { name: 'دوري أبطال إفريقيا', flag: '🌍', channel: 'بي إن سبورتس 6 HD' },
  'caf.confed': { name: 'كأس الكونفدرالية الإفريقية', flag: '🌍', channel: 'بي إن سبورتس 6 HD' }
};

function detectFilgoalLeague(title, desc) {
  const text = `${title || ''} ${desc || ''}`.toLowerCase();

  // Egyptian League Cup / كأس الرابطة / كأس عاصمة مصر
  if (text.includes('كأس عاصمة مصر') || text.includes('كأس الرابطة') || text.includes('رابطة الأندية') || text.includes('كأس رابطة')) {
    return LEAGUE_META['egy.cup'];
  }
  // Egyptian Super Cup
  if (text.includes('السوبر المصري') || text.includes('سوبر مصر')) {
    return LEAGUE_META['egy.super'];
  }
  // Egypt Cup
  if (text.includes('كأس مصر')) {
    return LEAGUE_META['egy.egypt_cup'];
  }
  // Egyptian Premier League
  if (text.includes('الدوري المصري') || text.includes('الدورى المصرى')) {
    return LEAGUE_META['egy.1'];
  }
  // Moroccan League / البطولة المغربية الاحترافية إنوي
  if (text.includes('الدوري المغربي') || text.includes('البطولة المغربية') || text.includes('البطولة الاحترافية') || text.includes('إنوي') || text.includes('botola')) {
    return LEAGUE_META['mar.1'];
  }
  // Moroccan Throne Cup
  if (text.includes('كأس العرش')) {
    return LEAGUE_META['mar.cup'];
  }
  // Saudi Pro League
  if (text.includes('روشن') || text.includes('الدوري السعودي')) {
    return LEAGUE_META['ksa.1'];
  }
  // AFC Champions League
  if (text.includes('أبطال آسيا') || text.includes('اسيا')) {
    return LEAGUE_META['afc.champions'];
  }
  // Gulf Club Champions League
  if (text.includes('أبطال الخليج') || text.includes('الخليج للأندية')) {
    return LEAGUE_META['gulf.champions'];
  }
  // English Premier League
  if (text.includes('الدوري الإنجليزي') || text.includes('الدورى الانجليزى')) {
    return LEAGUE_META['eng.1'];
  }
  // Spanish La Liga
  if (text.includes('الدوري الإسباني') || text.includes('الدورى الاسبانى') || text.includes('لا ليجا')) {
    return LEAGUE_META['esp.1'];
  }
  // Italian Serie A
  if (text.includes('الدوري الإيطالي') || text.includes('الدورى الايطالى') || text.includes('سيري آ')) {
    return LEAGUE_META['ita.1'];
  }
  // German Bundesliga
  if (text.includes('الدوري الألماني') || text.includes('الدورى الالمانى')) {
    return LEAGUE_META['ger.1'];
  }
  // French Ligue 1
  if (text.includes('الدوري الفرنسي') || text.includes('الدورى الفرنسى')) {
    return LEAGUE_META['fra.1'];
  }
  // Portuguese League
  if (text.includes('الدوري البرتغالي')) {
    return LEAGUE_META['por.1'];
  }
  // Turkish League
  if (text.includes('الدوري التركي')) {
    return LEAGUE_META['tur.1'];
  }
  // Algerian League
  if (text.includes('الجزائرية') || text.includes('الدوري الجزائري')) {
    return LEAGUE_META['dza.1'];
  }
  // Syrian League
  if (text.includes('الدوري السوري')) {
    return LEAGUE_META['syr.1'];
  }
  // UEFA Champions League
  if (text.includes('أبطال أوروبا') || text.includes('تشامبيونز ليج')) {
    return LEAGUE_META['uefa.champions'];
  }
  // UEFA Europa League
  if (text.includes('الدوري الأوروبي')) {
    return LEAGUE_META['uefa.europa'];
  }
  // CAF Champions League
  if (text.includes('أبطال إفريقيا') || text.includes('أبطال افريقيا')) {
    return LEAGUE_META['caf.champions'];
  }
  // CAF Confederation Cup
  if (text.includes('الكونفدرالية')) {
    return LEAGUE_META['caf.confed'];
  }

  // Fallback: extract league name after "في بطولة "
  if (text.includes('في بطولة ')) {
    const raw = (title || desc).split('في بطولة ')[1].split(' - ')[0].trim();
    if (raw && raw.length > 2 && !raw.includes('سيدات')) {
      return { name: raw, flag: '⚽', channel: 'القناة الناقلة' };
    }
  }

  return null;
}

function findArabicTeamName(englishName) {
  if (!englishName) return '';
  const resolved = clubsCatalog.resolveTeam(englishName);
  if (resolved && resolved.name && !/^[a-zA-Z\s]+$/.test(resolved.name)) {
    return resolved.name;
  }
  const eNorm = normalizeStr(englishName);
  for (const [arName, aliases] of Object.entries(TEAM_ALIASES)) {
    for (const al of aliases) {
      const alNorm = normalizeStr(al);
      if (eNorm === alNorm || eNorm.includes(alNorm) || alNorm.includes(eNorm)) {
        return arName;
      }
    }
  }
  return resolved.name || englishName;
}

function slugify(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/[^\w\u0621-\u064A]+/gu, '-')
    .replace(/^-+|-+$/g, '') || 'match';
}

function isMatchDuplicate(m, homeRaw, awayRaw, homeAr, awayAr, targetDateIso) {
  if (!m) return false;
  const mHome = m.homeTeam || '';
  const mAway = m.awayTeam || '';
  const mDate = String(m.dateIso || m.date || '').slice(0, 10);

  const sameTeams = (teamMatches(mHome, homeRaw) && teamMatches(mAway, awayRaw)) ||
                    (teamMatches(mHome, awayRaw) && teamMatches(mAway, homeRaw)) ||
                    (teamMatches(mHome, homeAr) && teamMatches(mAway, awayAr)) ||
                    (teamMatches(mHome, awayAr) && teamMatches(mAway, homeAr)) ||
                    (mHome === homeAr && mAway === awayAr) ||
                    (mHome === awayAr && mAway === homeAr);

  if (!sameTeams) return false;
  if (!targetDateIso || !mDate) return true;
  return mDate === targetDateIso;
}

/**
 * Fetch and automatically add today's match fixtures into the database.
 * Supports:
 *  1. الدوري المصري الممتاز (Egyptian Premier League via FilGoal)
 *  2. الدوري التركي الممتاز (Turkish Süper Lig via ESPN tur.1)
 *  3. دوري روشن السعودي (Saudi Pro League via ESPN ksa.1)
 *  4. دوري أبطال آسيا للنخبة (AFC Champions League Elite via ESPN afc.champions)
 *  5. دوري أبطال الخليج للأندية (Gulf Club Champions League via FilGoal)
 *  6. الدوري البرازيلي - Serie A (Brazilian Serie A via ESPN bra.1)
 *  7. كأس ألمانيا - DFB-Pokal (German Cup via ESPN ger.dfb_pokal)
 *  Plus all major European & Continental Leagues.
 * 
 * Standardizes Arabic club names and badges with zero impact on other DB data.
 * 
 * @param {Object} db - Database module
 * @returns {Promise<Object>} Added fixtures summary
 */
async function fetchAndAddTodayFixtures(db) {
  if (!db || typeof db.getAllMatches !== 'function') {
    throw new Error('Database instance is required');
  }

  const currentMatches = db.getAllMatches();
  const [espnEvents, filgoalEvents, fgCards] = await Promise.all([
    fetchAllLiveEvents().catch(() => []),
    fetchFilgoalTodayMatches().catch(() => []),
    fetchFilgoalAllMatchResults().catch(() => [])
  ]);
  const now = Date.now();
  const todayIso = getRiyadhDateStr(0);

  const addedMatches = [];
  let existingCount = 0;

  // 1. Process ESPN Events across all supported leagues
  for (const ev of espnEvents) {
    const comps = ev.competitions && ev.competitions[0] && ev.competitions[0].competitors;
    if (!comps || comps.length < 2) continue;

    const st = ev.status && ev.status.type ? ev.status.type.state : '';

    const rawHome = comps[0].team.displayName || comps[0].team.name || 'الفريق الأول';
    const rawAway = comps[1].team.displayName || comps[1].team.name || 'الفريق الثاني';
    const rawHomeLogo = comps[0].team.logo || '';
    const rawAwayLogo = comps[1].team.logo || '';

    let matchTimeStr = '20:00';
    let matchUtcIso = '';
    let matchDateIso = todayIso;
    let kickoffMs = null;
    try {
      if (ev.date) {
        const d = new Date(ev.date);
        matchUtcIso = d.toISOString();
        kickoffMs = d.getTime();
        try {
          matchTimeStr = new Intl.DateTimeFormat('en-GB', {
            timeZone: 'Asia/Riyadh',
            hour: '2-digit',
            minute: '2-digit',
            hour12: false
          }).format(d);
        } catch (_) {
          const ksaHours = String((d.getUTCHours() + 3) % 24).padStart(2, '0');
          const mins = String(d.getUTCMinutes()).padStart(2, '0');
          matchTimeStr = `${ksaHours}:${mins}`;
        }
        try {
          matchDateIso = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Riyadh' }).format(d);
        } catch (_) {
          matchDateIso = d.toISOString().split('T')[0];
        }
      }
    } catch (_) {}

    const matchedFg = findMatchingFilgoalCard({ homeTeam: rawHome, awayTeam: rawAway }, fgCards, kickoffMs);
    let fgHomeName = null;
    let fgAwayName = null;
    if (matchedFg) {
      const swappedFg = !(teamMatches(rawHome, matchedFg.homeTeam) && teamMatches(rawAway, matchedFg.awayTeam)) &&
                        (teamMatches(rawHome, matchedFg.awayTeam) && teamMatches(rawAway, matchedFg.homeTeam));
      fgHomeName = swappedFg ? matchedFg.awayTeam : matchedFg.homeTeam;
      fgAwayName = swappedFg ? matchedFg.homeTeam : matchedFg.awayTeam;
    }

    const resolvedHome = clubsCatalog.resolveTeam(rawHome, rawHomeLogo);
    const resolvedAway = clubsCatalog.resolveTeam(rawAway, rawAwayLogo);

    const homeArabic = !/[a-zA-Z]/.test(resolvedHome.name || '') ? resolvedHome.name : toArabicTeamName(rawHome, fgHomeName);
    const homeLogoUrl = resolvedHome.logo;
    const awayArabic = !/[a-zA-Z]/.test(resolvedAway.name || '') ? resolvedAway.name : toArabicTeamName(rawAway, fgAwayName);
    const awayLogoUrl = resolvedAway.logo;

    const isTodayEvent = matchDateIso === todayIso || st === 'in';
    if (!isTodayEvent) continue;

    // Deduplication check against DB & added matches
    const alreadyExists = currentMatches.some(m => isMatchDuplicate(m, rawHome, rawAway, homeArabic, awayArabic, matchDateIso)) ||
                          addedMatches.some(a => isMatchDuplicate(a, rawHome, rawAway, homeArabic, awayArabic, matchDateIso));

    if (alreadyExists) {
      existingCount++;
      continue;
    }

    const lgCode = ev._leagueCode || 'eng.1';
    const lgMeta = LEAGUE_META[lgCode] || { name: 'مباراة دولية', flag: '⚽', channel: 'قناة رياضية' };

    const homeScore = extractEspnScore(comps[0]);
    const awayScore = extractEspnScore(comps[1]);

    let initialStatus = 'upcoming';
    let initialScore = 'vs';
    const elapsed = kickoffMs ? (now - kickoffMs) / 60000 : null;

    if (st === 'in' || (elapsed !== null && elapsed >= 0 && elapsed < 140 && st !== 'post')) {
      initialStatus = 'live';
      initialScore = (st === 'in' ? `${homeScore} - ${awayScore}` : '0 - 0');
    } else if (st === 'post' || (elapsed !== null && elapsed >= 140)) {
      initialStatus = 'ended';
      initialScore = `${homeScore} - ${awayScore}`;
    }

    const newMatch = {
      id: `match-${slugify(rawHome)}-${slugify(rawAway)}-${Date.now() % 100000}`,
      league: lgMeta.name,
      leagueFlag: lgMeta.flag,
      homeTeam: homeArabic,
      homeLogo: homeLogoUrl,
      awayTeam: awayArabic,
      awayLogo: awayLogoUrl,
      time: matchTimeStr,
      utcTime: matchUtcIso,
      date: matchDateIso,
      dateIso: matchDateIso,
      status: initialStatus,
      channelName: lgMeta.channel,
      channelId: '',
      commentator: 'معلق متميز',
      stadium: (ev.competitions[0].venue ? ev.competitions[0].venue.fullName : 'استاد المباراة'),
      score: initialScore,
      servers: [],
      sortOrder: (currentMatches.length + addedMatches.length + 1)
    };

    const created = db.createMatch(newMatch);
    if (created) {
      addedMatches.push(created);
    }
  }

  // 2. Process FilGoal Events (Egyptian League, Egyptian League Cup, Moroccan League, etc.)
  for (const fg of filgoalEvents) {
    const rawHome = fg.homeTeam ? fg.homeTeam.name : '';
    const rawAway = fg.awayTeam ? fg.awayTeam.name : '';
    if (!rawHome || !rawAway) continue;

    // Detect competition using smart detector
    const lgMeta = detectFilgoalLeague(fg.name, fg.description);
    if (!lgMeta) continue;

    const resolvedHome = clubsCatalog.resolveTeam(rawHome);
    const resolvedAway = clubsCatalog.resolveTeam(rawAway);
    const homeArabic = resolvedHome.name;
    const awayArabic = resolvedAway.name;

    let matchTimeStr = '20:00';
    let matchUtcIso = '';
    let matchDateIso = todayIso;
    let kickoffMs = null;

    try {
      if (fg.startDate) {
        const d = parseCairoTimeToDate(fg.startDate);
        if (!isNaN(d.getTime())) {
          matchUtcIso = d.toISOString();
          kickoffMs = d.getTime();
          try {
            matchTimeStr = new Intl.DateTimeFormat('en-GB', {
              timeZone: 'Asia/Riyadh',
              hour: '2-digit',
              minute: '2-digit',
              hour12: false
            }).format(d);
          } catch (_) {
            const ksaHours = String((d.getUTCHours() + 3) % 24).padStart(2, '0');
            const mins = String(d.getUTCMinutes()).padStart(2, '0');
            matchTimeStr = `${ksaHours}:${mins}`;
          }
          try {
            matchDateIso = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Riyadh' }).format(d);
          } catch (_) {
            matchDateIso = d.toISOString().split('T')[0];
          }
        }
      }
    } catch (_) {}

    // Match against parsed FilGoal HTML card for live/ended score & status
    const matchedCard = findMatchingFilgoalCard({ homeTeam: homeArabic, awayTeam: awayArabic }, fgCards, kickoffMs);
    const isTodayOrLive = matchDateIso === todayIso || (matchedCard && matchedCard.state === 'live');
    if (!isTodayOrLive) continue;

    // Deduplication check against DB & added matches
    const alreadyExists = currentMatches.some(m => isMatchDuplicate(m, rawHome, rawAway, homeArabic, awayArabic, matchDateIso)) ||
                          addedMatches.some(a => isMatchDuplicate(a, rawHome, rawAway, homeArabic, awayArabic, matchDateIso));

    if (alreadyExists) {
      existingCount++;
      continue;
    }

    let initialStatus = 'upcoming';
    let initialScore = 'vs';
    const elapsed = kickoffMs ? (now - kickoffMs) / 60000 : null;

    if (matchedCard && matchedCard.state === 'live') {
      initialStatus = 'live';
      initialScore = `${matchedCard.homeScore} - ${matchedCard.awayScore}`;
    } else if (matchedCard && matchedCard.state === 'ended') {
      initialStatus = 'ended';
      initialScore = `${matchedCard.homeScore} - ${matchedCard.awayScore}`;
    } else if (matchedCard && matchedCard.state === 'postponed') {
      initialStatus = 'upcoming';
      initialScore = 'vs';
    } else if (elapsed !== null && elapsed >= 0 && elapsed < 140) {
      initialStatus = 'live';
      initialScore = '0 - 0';
    } else if (elapsed !== null && elapsed >= 140) {
      initialStatus = 'ended';
      initialScore = '0 - 0';
    }

    const newMatch = {
      id: `match-${slugify(rawHome)}-${slugify(rawAway)}-${Date.now() % 100000}`,
      league: lgMeta.name,
      leagueFlag: lgMeta.flag,
      homeTeam: homeArabic,
      homeLogo: resolvedHome.logo || '',
      awayTeam: awayArabic,
      awayLogo: resolvedAway.logo || '',
      time: matchTimeStr,
      utcTime: matchUtcIso,
      date: matchDateIso,
      dateIso: matchDateIso,
      status: initialStatus,
      channelName: lgMeta.channel,
      channelId: '',
      commentator: 'معلق متميز',
      stadium: fg.location ? fg.location.name : 'استاد المباراة',
      score: initialScore,
      servers: [],
      sortOrder: (currentMatches.length + addedMatches.length + 1)
    };

    const created = db.createMatch(newMatch);
    if (created) {
      addedMatches.push(created);
    }
  }

  return {
    success: true,
    addedCount: addedMatches.length,
    existingCount,
    addedMatches
  };
}

module.exports = {
  syncLiveScores,
  fetchAllLiveEvents,
  fetchFilgoalTodayMatches,
  fetchFilgoalAllMatchResults,
  parseFilgoalCardsFromHtml,
  fetchAndAddTodayFixtures,
  findArabicTeamName,
  teamMatches,
  getMatchKickoffMs,
  TEAM_ALIASES,
  SUPPORTED_LEAGUES,
  LEAGUE_META
};

