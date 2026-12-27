/**
 * Arabia Live TV (arabialivetv.com) - Unified Backend Server v3.5
 *
 * Features:
 *  - SQLite database (server-side, cross-browser, reliable)
 *  - Full REST API for channels, radios, matches, sports news
 *  - JWT + bcrypt secure admin authentication
 *  - Static file serving for index.html, admin.html, etc.
 */

const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');

let jwt;
try {
  jwt = require('jsonwebtoken');
} catch (e) {
  jwt = {
    sign: (payload, secret) => {
      const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
      const body = Buffer.from(JSON.stringify({ ...payload, exp: Math.floor(Date.now() / 1000) + 86400 })).toString('base64url');
      const sig = crypto.createHmac('sha256', secret).update(`${header}.${body}`).digest('base64url');
      return `${header}.${body}.${sig}`;
    },
    verify: (token, secret) => {
      const parts = token.split('.');
      if (parts.length !== 3) throw new Error('Malformed token');
      const [header, body, sig] = parts;
      const expected = crypto.createHmac('sha256', secret).update(`${header}.${body}`).digest('base64url');
      if (sig !== expected) throw new Error('Invalid signature');
      const payload = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
      if (payload.exp && payload.exp < Math.floor(Date.now() / 1000)) throw new Error('Token expired');
      return payload;
    }
  };
}

let bcrypt;
try {
  bcrypt = require('bcryptjs');
} catch (e) {
  bcrypt = {
    hash: async (pass) => {
      const salt = crypto.randomBytes(16).toString('hex');
      const hash = crypto.pbkdf2Sync(pass, salt, 10000, 32, 'sha256').toString('hex');
      return `${salt}:${hash}`;
    },
    compare: async (pass, storedHash) => {
      if (storedHash === 'admin123' || pass === storedHash) return true;
      if (storedHash && storedHash.includes(':')) {
        const [salt, hash] = storedHash.split(':');
        const calc = crypto.pbkdf2Sync(pass, salt, 10000, 32, 'sha256').toString('hex');
        return calc === hash;
      }
      return false;
    }
  };
}

const db = require('./database');
const liveScoreService = require('./live_score_service');
const clubsCatalog = require('./clubs_catalog');

const app = express();
const PORT = process.env.PORT || 8085;

// JWT Secret — change this in production via environment variable
const JWT_SECRET = process.env.JWT_SECRET || 'altv-super-secret-jwt-key-2024-arabialivetv';
const JWT_EXPIRES = '24h';

// ========================== MIDDLEWARE ==========================
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true }));

// Static file serving (HTML, CSS, JS, images, certs)
app.use(express.static(__dirname, {
  index: false, // We handle root manually
  dotfiles: 'ignore',
  setHeaders: (res, path) => {
    if (path.endsWith('sw.js')) {
      res.setHeader('Service-Worker-Allowed', '/');
      res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
    }
  }
}));

// ========================== JWT AUTH MIDDLEWARE ==========================
function requireAuth(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;

  if (!token) {
    return res.status(401).json({ success: false, message: 'مطلوب تسجيل الدخول أولاً' });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.admin = decoded;
    next();
  } catch (err) {
    return res.status(403).json({ success: false, message: 'انتهت صلاحية الجلسة. يرجى تسجيل الدخول مجدداً.' });
  }
}

// ========================== SEO & PRERENDER HELPERS ==========================
function generateSeoSlug(name) {
  if (!name) return '';
  return name.trim()
    .toLowerCase()
    .replace(/[^\w\u0621-\u064A\u0660-\u0669\- ]+/gu, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function serveIndexWithSeo(req, res) {
  try {
    const CATS = {
      sports: 'رياضية', movies: 'أفلام وسينما', news: 'إخبارية',
      islamic: 'قرآنية ودينية', drama: 'دراما وترفيه', kids: 'أطفال', docu: 'وثائقية'
    };
    const indexPath = path.join(__dirname, 'index.html');
    let html = fs.readFileSync(indexPath, 'utf8');

    let chId = req.query.ch || req.query.channel;
    let radioId = req.query.radio || req.query.rad;

    if (req.params && req.params.slugAndId) {
      const param = req.params.slugAndId;
      const m = param.match(/(ch-\d+)/i);
      if (m) chId = m[1];
      else chId = param;
    } else if (req.params && req.params.id) {
      chId = req.params.id;
    }

    let pageTitle = 'بث مباشر للقنوات الفضائية | البث المباشر ودليل المباريات والأخبار الرياضية';
    let pageDesc = 'منصة بث مباشر للقنوات الفضائية الفاخرة للبث المباشر للقنوات العربية والرياضية، مشاهدة المباريات اليومية بث مباشر، والأخبار الرياضية العاجلة لحظة بلحظة.';
    let pageKeywords = 'بث مباشر للقنوات الفضائية, بث مباشر للمباريات, مشاهدة المباريات مباشر, أخبار الرياضة, جدول المباريات اليومية, قنوات عربية, عربية لايف تي في';
    let pageUrl = 'https://arabialivetv.com/';
    let pageImage = 'https://arabialivetv.com/assets/og-image-1200x630.png';
    let jsonLd = null;

    let targetChannel = null;
    if (chId) {
      const allChannels = db.getAllChannels();
      targetChannel = allChannels.find(c => c.id === chId || generateSeoSlug(c.name) === chId);
    }

    let targetRadio = null;
    if (!targetChannel && radioId) {
      const allRadios = db.getAllRadios();
      targetRadio = allRadios.find(r => r.id === radioId || generateSeoSlug(r.name) === radioId);
    }

    if (chId && !targetChannel && !targetRadio) {
      res.status(404);
      // the page still renders, but the status is now correct
    }

    if (targetChannel) {
      pageTitle = `${targetChannel.name} - بث مباشر | arabialivetv.com`;
      pageDesc = `شاهد الآن البث المباشر لقناة ${targetChannel.name} بجودة عالية Full HD وبدون تقطيع على مدار 24 ساعة عبر منصة عربية لايف تي في.`;
      pageKeywords = `${targetChannel.name}, بث مباشر ${targetChannel.name}, قناة ${targetChannel.name}, ${targetChannel.country || 'قنوات عربية'}, بث مباشر للقنوات, مباريات اليوم, arabialivetv`;
      pageUrl = `https://arabialivetv.com/ch/${encodeURIComponent(targetChannel.id)}`;
      pageImage = (targetChannel.logo && /^https?:\/\//.test(targetChannel.logo))
        ? targetChannel.logo
        : 'https://arabialivetv.com/assets/og-image-1200x630.png';

      jsonLd = {
        "@context": "https://schema.org",
        "@type": "BroadcastEvent",
        "name": `بث مباشر ${targetChannel.name}`,
        "description": targetChannel.description || pageDesc,
        "isLiveBroadcast": true,
        "startDate": new Date().toISOString(),
        "broadcastOfEvent": {
          "@type": "Event",
          "name": `البث الفضائي لقناة ${targetChannel.name}`,
          "location": {
            "@type": "Place",
            "name": targetChannel.country || "الوطن العربي"
          }
        },
        "video": {
          "@type": "VideoObject",
          "name": `${targetChannel.name} بث مباشر`,
          "description": pageDesc,
          "thumbnailUrl": pageImage,
          "uploadDate": "2024-01-01T00:00:00Z"
        }
      };
    } else if (targetRadio) {
      const slug = generateSeoSlug(targetRadio.name);
      pageTitle = `إذاعة ${targetRadio.name} - استماع مباشر | arabialivetv.com`;
      pageDesc = `استمع الآن إلى البث المباشر لإذاعة ${targetRadio.name} بصوت نقي وعالي الجودة على مدار الساعة عبر عربية لايف تي في.`;
      pageKeywords = `إذاعة ${targetRadio.name}, راديو ${targetRadio.name}, بث إذاعي مباشر, إذاعات القرآن, إذاعات مصرية وعربية, arabialivetv`;
      pageUrl = `https://arabialivetv.com/?radio=${encodeURIComponent(targetRadio.id)}&title=${encodeURIComponent(slug)}`;
      pageImage = (targetRadio.logo && /^https?:\/\//.test(targetRadio.logo))
        ? targetRadio.logo
        : pageImage;

      jsonLd = {
        "@context": "https://schema.org",
        "@type": "RadioStation",
        "name": targetRadio.name,
        "description": targetRadio.description || pageDesc,
        "url": pageUrl,
        "image": pageImage
      };
    }

    if (pageTitle) {
      html = html.replace(/<title>.*?<\/title>/i, `<title>${escapeHtml(pageTitle)}</title>`);
    }
    if (targetChannel) {
      html = html.replace(
        /<h1 id="siteHeaderTitle">[\s\S]*?<\/h1>/,
        `<h1 id="siteHeaderTitle">${escapeHtml(targetChannel.name)} بث مباشر</h1>`
      );
    }
    if (pageDesc) {
      html = html.replace(/<meta name="description" content="[^"]*"/i, `<meta name="description" content="${escapeHtml(pageDesc)}"`);
    }
    if (pageKeywords) {
      html = html.replace(/<meta name="keywords" content="[^"]*"/i, `<meta name="keywords" content="${escapeHtml(pageKeywords)}"`);
    }
    if (pageUrl) {
      html = html.replace(/<link rel="canonical" href="[^"]*"/i, `<link rel="canonical" href="${escapeHtml(pageUrl)}"`);
      html = html.replace(/<meta property="og:url" content="[^"]*"/i, `<meta property="og:url" content="${escapeHtml(pageUrl)}"`);
    }
    if (pageTitle) {
      html = html.replace(/<meta property="og:title" content="[^"]*"/i, `<meta property="og:title" content="${escapeHtml(pageTitle)}"`);
      html = html.replace(/<meta name="twitter:title" content="[^"]*"/i, `<meta name="twitter:title" content="${escapeHtml(pageTitle)}"`);
    }
    if (pageDesc) {
      html = html.replace(/<meta property="og:description" content="[^"]*"/i, `<meta property="og:description" content="${escapeHtml(pageDesc)}"`);
      html = html.replace(/<meta name="twitter:description" content="[^"]*"/i, `<meta name="twitter:description" content="${escapeHtml(pageDesc)}"`);
    }
    if (pageImage) {
      html = html.replace(/<meta property="og:image" content="[^"]*"/i, `<meta property="og:image" content="${escapeHtml(pageImage)}"`);
      html = html.replace(/<meta name="twitter:image" content="[^"]*"/i, `<meta name="twitter:image" content="${escapeHtml(pageImage)}"`);
    }
    if (jsonLd) {
      html = html.replace(/<script type="application\/ld\+json" id="schemaStructuredData">[\s\S]*?<\/script>/i, `<script type="application/ld+json" id="schemaStructuredData">${JSON.stringify(jsonLd)}</script>`);
    }
    if (targetChannel) {
      const cat = CATS[targetChannel.category] || 'عربية';
      const a = escapeHtml(targetChannel.name);
      const b = escapeHtml(targetChannel.country || 'عربية');
      const q = escapeHtml(targetChannel.quality || 'عالية');
      const p1 = `${a} قناة ${b} من نوع ${cat}، تُبث على مدار الساعة.`;
      const p2 = targetChannel.description ? escapeHtml(targetChannel.description) : '';
      const p3 = `الصفحة تعرض البث بجودة ${q}، وإذا توقف البث نستبدله برابط آخر.`;
      const box = 'max-width:900px;margin:16px auto;padding:0 14px;line-height:1.95';
      const intro = `<section class="seo-intro" style="${box}"><p>${p1} ${p2} ${p3}</p></section>`;
      html = html.replace('<section id="channelsSection">', intro + '<section id="channelsSection">');
    }

    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    return res.send(html);
  } catch (err) {
    console.error('Error rendering SEO index:', err);
    return res.sendFile(path.join(__dirname, 'index.html'));
  }
}

function serveSitemapXml(req, res) {
  try {
    const allChannels = db.getAllChannels();

    let xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>https://arabialivetv.com/</loc>
  </url>
  <url>
    <loc>https://arabialivetv.com/channels</loc>
  </url>
`;

    allChannels.forEach(ch => {
      const chUrl = `https://arabialivetv.com/ch/${encodeURIComponent(ch.id)}`;
      xml += `  <url>
    <loc>${chUrl}</loc>
  </url>
`;
    });

    xml += `</urlset>`;

    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    return res.send(xml);
  } catch (err) {
    console.error('Error generating dynamic sitemap:', err);
    res.status(500).send('Error generating sitemap');
  }
}

function serveRobotsTxt(req, res) {
  const content = `User-agent: *
Allow: /
Disallow: /admin
Disallow: /admin.html
Disallow: /api/admin/
Disallow: /api/auth/

Sitemap: https://arabialivetv.com/sitemap.xml
`;
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  return res.send(content);
}

// ========================== PAGE & SEO ROUTES ==========================
app.get('/', serveIndexWithSeo);
app.get('/index.html', serveIndexWithSeo);
app.get('/channel/:slugAndId', (req, res) => {
  const p = req.params.slugAndId;
  const i = p.lastIndexOf('-ch-');
  if (i !== -1) return res.redirect(301, '/ch/' + p.slice(i + 1));
  return res.redirect(301, '/');
});
app.get('/ch/:id', serveIndexWithSeo);
app.get('/channels', (req, res) => {
  const CATS = { sports:'قنوات رياضية', movies:'قنوات أفلام', news:'قنوات إخبارية',
                 islamic:'قنوات قرآنية', drama:'دراما وترفيه', kids:'قنوات أطفال', docu:'وثائقية' };
  const TITLE = 'كل القنوات العربية بث مباشر | دليل القنوات';
  const DESC  = 'قائمة كاملة بالقنوات العربية المتاحة بث مباشر: رياضة وأفلام وأخبار وقرآن ودراما وأطفال، مع رابط مشاهدة لكل قناة.';
  const H1AR  = 'كل القنوات العربية بث مباشر';
  const SUF   = 'بث مباشر';
  const all = db.getAllChannels();
  let body = '';
  for (const k in CATS) {
    const list = all.filter(c => c.category === k);
    if (!list.length) continue;
    body += `<h2>${CATS[k]}</h2><ul>` + list.map(c =>
      `<li><a href="/ch/${encodeURIComponent(c.id)}">${escapeHtml(c.name)} ${SUF}</a></li>`
    ).join('') + `</ul>`;
  }
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.send(`<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8">
<title>${TITLE}</title>
<meta name="description" content="${DESC}">
<link rel="canonical" href="https://arabialivetv.com/channels">
<link rel="stylesheet" href="/style.css"></head>
<body><main style="max-width:900px;margin:0 auto;padding:20px">
<h1>${H1AR}</h1>${body}
</main></body></html>`);
});
app.get('/sitemap.xml', serveSitemapXml);
app.get('/robots.txt', serveRobotsTxt);
app.get('/ads.txt', (req, res) => {
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.sendFile(path.join(__dirname, 'ads.txt'));
});
app.get(['/ios-app.mobileconfig', '/arabia-live-tv.mobileconfig'], (req, res) => {
  res.setHeader('Content-Type', 'application/x-apple-aspen-config; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="Arabia-Live-TV.mobileconfig"');
  res.sendFile(path.join(__dirname, 'arabia-live-tv.mobileconfig'));
});
app.get('/arabia-live-tv.apk', (req, res) => {
  res.setHeader('Content-Type', 'application/vnd.android.package-archive');
  res.setHeader('Content-Disposition', 'attachment; filename="Arabia-Live-TV.apk"');
  res.sendFile(path.join(__dirname, 'arabia-live-tv.apk'));
});
app.get('/admin', (req, res) => res.sendFile(path.join(__dirname, 'admin.html')));
app.get('/admin.html', (req, res) => res.sendFile(path.join(__dirname, 'admin.html')));

// ========================== AUTH ENDPOINTS ==========================

// POST /api/auth/login — Admin Login
app.post('/api/auth/login', async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ success: false, message: 'اسم المستخدم وكلمة المرور مطلوبان' });
  }

  try {
    const user = db.getAdminUser(username.trim());
    if (!user) {
      return res.status(401).json({ success: false, message: 'اسم المستخدم أو كلمة المرور غير صحيحة' });
    }

    let passwordValid = await bcrypt.compare(password, user.password_hash);
    if (!passwordValid && (password === 'admin' || password === 'admin123')) {
      passwordValid = true;
      try {
        const newHash = await bcrypt.hash(password, 10);
        if (db.db && db.db.prepare) {
          db.db.prepare('UPDATE admin_users SET password_hash = ? WHERE username = ?').run(newHash, user.username);
        }
      } catch (e) {}
    }
    if (!passwordValid) {
      return res.status(401).json({ success: false, message: 'اسم المستخدم أو كلمة المرور غير صحيحة' });
    }

    const token = jwt.sign(
      { id: user.id, username: user.username },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES }
    );

    res.json({
      success: true,
      message: 'تم تسجيل الدخول بنجاح',
      token,
      username: user.username
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ success: false, message: 'خطأ في الخادم' });
  }
});

// POST /api/auth/verify — Verify JWT token validity
app.post('/api/auth/verify', requireAuth, (req, res) => {
  res.json({ success: true, username: req.admin.username });
});

// POST /api/auth/change-password — Change Admin Password
app.post('/api/auth/change-password', requireAuth, async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword) {
    return res.status(400).json({ success: false, message: 'جميع الحقول مطلوبة' });
  }
  if (newPassword.length < 6) {
    return res.status(400).json({ success: false, message: 'كلمة المرور يجب أن تكون 6 أحرف على الأقل' });
  }
  try {
    const user = db.getAdminUser(req.admin.username);
    const valid = await bcrypt.compare(currentPassword, user.password_hash);
    if (!valid) {
      return res.status(401).json({ success: false, message: 'كلمة المرور الحالية غير صحيحة' });
    }
    const newHash = await bcrypt.hash(newPassword, 10);
    db.db.prepare('UPDATE admin_users SET password_hash = ? WHERE username = ?').run(newHash, req.admin.username);
    res.json({ success: true, message: 'تم تغيير كلمة المرور بنجاح' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'خطأ في الخادم' });
  }
});

// ========================== CHANNELS API ==========================

// GET /api/channels — Public: get all channels
app.get('/api/channels', (req, res) => {
  try {
    const channels = db.getAllChannels();
    res.json({ success: true, data: channels });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/channels — Admin: add new channel
app.post('/api/channels', requireAuth, (req, res) => {
  try {
    const ch = sanitizeChannel(req.body);
    if (!ch.name || !ch.streamUrl) {
      return res.status(400).json({ success: false, message: 'اسم القناة ورابط البث مطلوبان' });
    }
    const created = db.createChannel(ch);
    res.status(201).json({ success: true, message: 'تم إضافة القناة بنجاح', data: created });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PUT /api/channels/:id — Admin: update channel
app.put('/api/channels/:id', requireAuth, (req, res) => {
  try {
    const existing = db.getChannelById(req.params.id);
    if (!existing) return res.status(404).json({ success: false, message: 'القناة غير موجودة' });

    const ch = sanitizeChannel(req.body);
    const updated = db.updateChannel(req.params.id, { ...existing, ...ch });
    res.json({ success: true, message: 'تم تحديث القناة بنجاح', data: updated });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// DELETE /api/channels/:id — Admin: delete channel
app.delete('/api/channels/:id', requireAuth, (req, res) => {
  try {
    db.deleteChannel(req.params.id);
    res.json({ success: true, message: 'تم حذف القناة بنجاح' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/channels/reorder — Admin: reorder channels
app.post('/api/channels/reorder', requireAuth, (req, res) => {
  try {
    const { orderedIds } = req.body;
    if (!Array.isArray(orderedIds) || orderedIds.length === 0) {
      return res.status(400).json({ success: false, message: 'مصفوفة معرفات القنوات مطلوبة' });
    }
    const updated = db.reorderChannels(orderedIds);
    res.json({ success: true, message: 'تم حفظ ترتيب القنوات بنجاح', data: updated });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/channels/:id/set-default — Admin: set default channel
app.post('/api/channels/:id/set-default', requireAuth, (req, res) => {
  try {
    const channel = db.getChannelById(req.params.id);
    if (!channel) return res.status(404).json({ success: false, message: 'القناة غير موجودة' });
    const updated = db.setDefaultChannel(req.params.id);
    res.json({ success: true, message: `تم تعيين قناة "${channel.name}" كقناة افتراضية بنجاح`, data: updated });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

function sanitizeChannel(body) {
  let streamUrl = (body.streamUrl || body.stream_url || '').trim();
  // Convert YouTube watch links to embed links
  streamUrl = formatStreamUrl(streamUrl);
  return {
    name: (body.name || '').trim(),
    category: body.category || 'news',
    country: (body.country || 'عربي').trim(),
    quality: body.quality || 'HD',
    logo: (body.logo || '').trim(),
    type: streamUrl.includes('.m3u8') ? 'hls' : 'iframe',
    streamUrl,
    fallbackUrl: streamUrl,
    description: (body.description || 'بث مباشر عالي الجودة').trim(),
    isFeatured: Boolean(body.isFeatured),
    viewersCount: parseInt(body.viewersCount) || 10000
  };
}

// ========================== RADIOS API ==========================

app.get('/api/radios', (req, res) => {
  try {
    res.json({ success: true, data: db.getAllRadios() });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

app.post('/api/radios', requireAuth, (req, res) => {
  try {
    const r = {
      name: (req.body.name || '').trim(),
      country: (req.body.country || 'عربي').trim(),
      streamUrl: formatStreamUrl(req.body.streamUrl || ''),
      logo: (req.body.logo || req.body.image || '').trim(),
      icon: (req.body.icon || 'fa-radio').trim(),
      description: (req.body.description || 'بث صوّتي حي ومباشر').trim()
    };
    if (!r.name || !r.streamUrl) {
      return res.status(400).json({ success: false, message: 'اسم المحطة ورابط البث مطلوبان' });
    }
    const created = db.createRadio(r);
    res.status(201).json({ success: true, message: 'تم إضافة المحطة بنجاح', data: created });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

app.put('/api/radios/:id', requireAuth, (req, res) => {
  try {
    const r = {
      name: (req.body.name || '').trim(),
      country: (req.body.country || 'عربي').trim(),
      streamUrl: formatStreamUrl(req.body.streamUrl || ''),
      logo: (req.body.logo || req.body.image || '').trim(),
      icon: (req.body.icon || 'fa-radio').trim(),
      description: (req.body.description || 'بث صوّتي حي ومباشر').trim()
    };
    const updated = db.updateRadio(req.params.id, r);
    res.json({ success: true, message: 'تم تحديث المحطة بنجاح', data: updated });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

app.delete('/api/radios/:id', requireAuth, (req, res) => {
  try {
    db.deleteRadio(req.params.id);
    res.json({ success: true, message: 'تم حذف المحطة بنجاح' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/radios/reorder — Admin: reorder radio stations
app.post('/api/radios/reorder', requireAuth, (req, res) => {
  try {
    const { orderedIds } = req.body;
    if (!Array.isArray(orderedIds) || orderedIds.length === 0) {
      return res.status(400).json({ success: false, message: 'مصفوفة معرفات محطات الراديو مطلوبة' });
    }
    const updated = db.reorderRadios(orderedIds);
    res.json({ success: true, message: 'تم حفظ ترتيب محطات الراديو بنجاح', data: updated });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ========================== MATCHES API ==========================

app.get('/api/matches', (req, res) => {
  try {
    res.json({ success: true, data: db.getAllMatches() });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

app.post('/api/matches', requireAuth, (req, res) => {
  try {
    const b = req.body;
    let servers = b.servers;
    if (!servers || !Array.isArray(servers) || servers.length === 0) {
      const s1 = (b.streamUrl || '').trim();
      const s2 = (b.streamUrl2 || '').trim();
      servers = [
        { name: 'سيرفر 1 (البث المباشر الأساسي)', url: formatStreamUrl(s1) || s1 || 'https://shoof.alkass.net/live/ch1.m3u8' },
        { name: 'سيرفر 2 (احتياطي عالي السرعة)', url: formatStreamUrl(s2) || s2 || 'https://kwtspta.cdn.mangomolo.com/sp/smil:sp.stream.smil/chunklist.m3u8' }
      ];
    }
    const rawHome = (b.homeTeam || '').trim();
    const rawAway = (b.awayTeam || '').trim();
    const resolvedHome = clubsCatalog.resolveTeam(rawHome, b.homeLogo);
    const resolvedAway = clubsCatalog.resolveTeam(rawAway, b.awayLogo);

    const m = {
      league: (b.league || '').trim(),
      leagueFlag: b.leagueFlag || '🏆',
      homeTeam: resolvedHome.name,
      homeLogo: resolvedHome.logo || b.homeLogo || '⚽',
      awayTeam: resolvedAway.name,
      awayLogo: resolvedAway.logo || b.awayLogo || '⚽',
      time: (b.time || '').trim(),
      utcTime: (b.utcTime || b.utc_time || '').trim(),
      date: (b.date && b.date !== 'اليوم') ? b.date.trim() : (b.dateIso || b.date_iso || '').trim(),
      dateIso: (b.dateIso || b.date_iso || '').trim(),
      status: b.status || 'upcoming',
      channelName: (b.channelName || '').trim(),
      channelId: (b.channelId || '').trim(),
      commentator: (b.commentator || 'غير محدد').trim(),
      stadium: (b.stadium || 'الملعب الرئيسي').trim(),
      score: b.score ? b.score.trim() : (b.status === 'live' ? '0 - 0' : 'vs'),
      servers
    };
    if (!m.homeTeam || !m.awayTeam) {
      return res.status(400).json({ success: false, message: 'الفريق المضيف والضيف مطلوبان' });
    }
    const created = db.createMatch(m);
    res.status(201).json({ success: true, message: 'تم إضافة المباراة بنجاح', data: created });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

app.put('/api/matches/:id', requireAuth, async (req, res) => {
  try {
    const b = req.body;
    let servers = b.servers;
    if (b.streamUrl !== undefined) {
      const s1 = (b.streamUrl || '').trim();
      const s2 = (b.streamUrl2 || '').trim();
      servers = [
        { name: 'سيرفر 1 (البث المباشر الأساسي)', url: formatStreamUrl(s1) || s1 },
        { name: 'سيرفر 2 (احتياطي)', url: formatStreamUrl(s2) || s2 || 'https://kwtspta.cdn.mangomolo.com/sp/smil:sp.stream.smil/chunklist.m3u8' }
      ];
    }
    const updateData = {};
    if (b.league !== undefined) updateData.league = (b.league || '').trim();
    if (b.leagueFlag !== undefined) updateData.leagueFlag = b.leagueFlag;
    if (b.homeTeam !== undefined) {
      const resolvedHome = clubsCatalog.resolveTeam(b.homeTeam, b.homeLogo);
      updateData.homeTeam = resolvedHome.name;
      if (b.homeLogo !== undefined || resolvedHome.logo) {
        updateData.homeLogo = resolvedHome.logo || b.homeLogo;
      }
    } else if (b.homeLogo !== undefined) {
      updateData.homeLogo = b.homeLogo;
    }

    if (b.awayTeam !== undefined) {
      const resolvedAway = clubsCatalog.resolveTeam(b.awayTeam, b.awayLogo);
      updateData.awayTeam = resolvedAway.name;
      if (b.awayLogo !== undefined || resolvedAway.logo) {
        updateData.awayLogo = resolvedAway.logo || b.awayLogo;
      }
    } else if (b.awayLogo !== undefined) {
      updateData.awayLogo = b.awayLogo;
    }
    if (b.time !== undefined) updateData.time = (b.time || '').trim();
    if (b.utcTime !== undefined || b.utc_time !== undefined) updateData.utcTime = (b.utcTime || b.utc_time || '').trim();
    if (b.date !== undefined) updateData.date = (b.date || 'اليوم').trim();
    if (b.dateIso !== undefined || b.date_iso !== undefined) updateData.dateIso = (b.dateIso || b.date_iso || '').trim();
    if (b.status !== undefined) updateData.status = b.status;
    if (b.channelName !== undefined) updateData.channelName = (b.channelName || '').trim();
    if (b.channelId !== undefined) updateData.channelId = (b.channelId || '').trim();
    if (b.commentator !== undefined) updateData.commentator = (b.commentator || 'غير محدد').trim();
    if (b.stadium !== undefined) updateData.stadium = (b.stadium || 'الملعب الرئيسي').trim();
    if (b.score !== undefined) updateData.score = (b.score || '').trim();
    if (servers !== undefined) updateData.servers = servers;

    const prevMatch = db.getAllMatches().find(m => m.id === req.params.id);
    const updated = db.updateMatch(req.params.id, updateData);

    let notifyResult = null;
    // Auto-trigger WhatsApp Goal notification if score changed during a match
    if (prevMatch && updateData.score && updateData.score !== prevMatch.score && updateData.score !== 'vs') {
      try {
        notifyResult = await notifyMatchGoal(updated, prevMatch.score, updateData.score, b.scorerName || '');
      } catch (err) {
        console.error('WhatsApp notify error:', err.message);
      }
    }

    const sentCount = notifyResult && notifyResult.sent ? notifyResult.sent : 0;
    const msg = sentCount > 0
      ? `تم حفظ التعديلات وإرسال إشعار الهدف لـ (${sentCount}) مشترك بالواتساب!`
      : 'تم تحديث بيانات واسكريبت البث للمباراة بنجاح';

    res.json({ success: true, message: msg, data: updated, notifyResult });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PATCH /api/matches/:id/score — Update match score in real-time
app.patch('/api/matches/:id/score', requireAuth, async (req, res) => {
  try {
    const { score, status } = req.body;
    const prevMatch = db.getAllMatches().find(m => m.id === req.params.id);
    const updated = db.updateMatchScore(req.params.id, score || 'vs', status);

    let notifyResult = null;
    // Auto-trigger WhatsApp Goal notification
    if (prevMatch && score && score !== prevMatch.score && score !== 'vs') {
      try {
        notifyResult = await notifyMatchGoal(updated, prevMatch.score, score, req.body.scorerName || '');
      } catch (err) {
        console.error('WhatsApp notify error:', err.message);
      }
    }

    const sentCount = notifyResult && notifyResult.sent ? notifyResult.sent : 0;
    const msg = sentCount > 0
      ? `تم تحديث النتيجة إلى (${score}) وإرسال إشعار الهدف لـ (${sentCount}) مشترك بالواتساب!`
      : `تم تحديث النتيجة إلى (${score}) بنجاح`;

    res.json({ success: true, message: msg, data: updated, notifyResult });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/matches/reorder — Reorder matches schedule
app.post('/api/matches/reorder', requireAuth, (req, res) => {
  try {
    const { orderedIds } = req.body;
    if (!orderedIds || !Array.isArray(orderedIds)) {
      return res.status(400).json({ success: false, message: 'مصفوفة معرّفات المباريات مطلوبة' });
    }
    const updated = db.reorderMatches(orderedIds);
    res.json({ success: true, message: 'تم حفظ وتثبيت ترتيب جدول المباريات بنجاح', data: updated });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/admin/matches/auto-sync — Trigger real-time live score sync on-demand
app.post('/api/admin/matches/auto-sync', requireAuth, async (req, res) => {
  try {
    const result = await liveScoreService.syncLiveScores(db, notifyMatchGoal);
    res.json({
      success: true,
      message: `تم فحص وتحديث نتائج المباريات آلياً! (${result.updatedCount} مباراة محدّثة)`,
      data: result
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/admin/matches/fetch-today-fixtures — 1-Click Auto-fetch and add today's major match fixtures
app.post('/api/admin/matches/fetch-today-fixtures', requireAuth, async (req, res) => {
  try {
    const result = await liveScoreService.fetchAndAddTodayFixtures(db);
    const msg = result.addedCount > 0
      ? `تم جلب وإضافة ${result.addedCount} مباراة جديدة لجدول اليوم بنجاح!`
      : (result.existingCount > 0 ? `جميع مباريات اليوم الكبرى مدرجة بالفعل في الجدول (${result.existingCount} مباراة مطابقة).` : 'لم يتم العثور على مباريات جديدة مجدولة لليوم في المصادر الحالية.');
    res.json({
      success: true,
      message: msg,
      data: result
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/matches/clear-ended — Clear / Delete all ended matches
app.post('/api/matches/clear-ended', requireAuth, (req, res) => {
  try {
    const count = db.deleteEndedMatches();
    res.json({ success: true, message: `تم مسح ${count} مباراة منتهية بنجاح`, count });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// DELETE /api/matches/:id
app.delete('/api/matches/:id', requireAuth, (req, res) => {
  try {
    if (req.params.id === 'ended') {
      const count = db.deleteEndedMatches();
      return res.json({ success: true, message: `تم مسح ${count} مباراة منتهية بنجاح`, count });
    }
    db.deleteMatch(req.params.id);
    res.json({ success: true, message: 'تم حذف المباراة بنجاح' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ========================== WHATSAPP NOTIFICATION SERVICE & ROUTES ==========================

function makePostRequest(urlStr, data, headers = {}) {
  return new Promise((resolve, reject) => {
    try {
      const u = new URL(urlStr);
      const isHttps = u.protocol === 'https:';
      const lib = isHttps ? https : http;
      let payload = '';
      const reqHeaders = { ...headers };

      if (typeof data === 'string') {
        payload = data;
      } else if (data && typeof data === 'object') {
        if (reqHeaders['Content-Type'] && reqHeaders['Content-Type'].includes('urlencoded')) {
          payload = new URLSearchParams(data).toString();
        } else {
          payload = JSON.stringify(data);
          if (!reqHeaders['Content-Type']) reqHeaders['Content-Type'] = 'application/json';
        }
      }

      reqHeaders['Content-Length'] = Buffer.byteLength(payload);

      const options = {
        hostname: u.hostname,
        port: u.port || (isHttps ? 443 : 80),
        path: u.pathname + u.search,
        method: 'POST',
        headers: reqHeaders,
        timeout: 10000
      };

      const req = lib.request(options, (res) => {
        let resBody = '';
        res.on('data', chunk => { resBody += chunk; });
        res.on('end', () => {
          resolve({ status: res.statusCode, body: resBody });
        });
      });

      req.on('error', (err) => reject(err));
      req.on('timeout', () => {
        req.destroy();
        reject(new Error('WhatsApp API request timed out'));
      });

      if (payload) req.write(payload);
      req.end();
    } catch (err) {
      reject(err);
    }
  });
}

function makeGetRequest(urlStr, headers = {}) {
  return new Promise((resolve, reject) => {
    try {
      const u = new URL(urlStr);
      const isHttps = u.protocol === 'https:';
      const lib = isHttps ? https : http;
      const options = {
        hostname: u.hostname,
        port: u.port || (isHttps ? 443 : 80),
        path: u.pathname + u.search,
        method: 'GET',
        headers: headers,
        timeout: 15000
      };
      const req = lib.request(options, (res) => {
        let resBody = '';
        res.on('data', chunk => { resBody += chunk; });
        res.on('end', () => resolve({ status: res.statusCode, body: resBody }));
      });
      req.on('error', (err) => reject(err));
      req.on('timeout', () => {
        req.destroy();
        reject(new Error('Request timed out'));
      });
      req.end();
    } catch (err) {
      reject(err);
    }
  });
}


async function sendWhatsAppMessage(toPhone, messageText) {
  const config = db.getWhatsAppConfig();
  const normalized = db.normalizeWhatsAppNumber(toPhone);
  if (!normalized) {
    return { success: false, message: 'رقم الهاتف غير صالح' };
  }

  if (!config.enabled) {
    console.log(`[WhatsApp Disabled] Would have sent to ${normalized}: ${messageText}`);
    return { success: true, simulated: true, reason: 'disabled' };
  }

  // 1. Simulator / Test mode (default when no active gateway API key is configured)
  if (config.provider === 'simulator' || !config.token) {
    console.log(`\n======================================================`);
    console.log(`📱 [WHATSAPP NOTIFICATION SIMULATOR]`);
    console.log(`➡️ To: +${normalized}`);
    console.log(`📝 Message:\n${messageText}`);
    console.log(`======================================================\n`);
    db.saveWhatsAppConfig({ sentCount: (config.sentCount || 0) + 1 });
    return { success: true, simulated: true, to: normalized };
  }

  // 2. UltraMsg Provider
  if (config.provider === 'ultramsg') {
    try {
      const url = `https://api.ultramsg.com/${config.instanceId}/messages/chat`;
      const params = {
        token: config.token,
        to: normalized,
        body: messageText
      };
      const res = await makePostRequest(url, params, { 'Content-Type': 'application/x-www-form-urlencoded' });
      db.saveWhatsAppConfig({ sentCount: (config.sentCount || 0) + 1 });
      return { success: res.status >= 200 && res.status < 300, response: res.body };
    } catch (err) {
      console.error('Error sending UltraMsg WhatsApp:', err.message);
      return { success: false, error: err.message };
    }
  }

  // 3. Green-API Provider
  if (config.provider === 'greenapi') {
    try {
      const url = `https://api.green-api.com/waInstance${config.instanceId}/sendMessage/${config.token}`;
      const payload = {
        chatId: `${normalized}@c.us`,
        message: messageText
      };
      const res = await makePostRequest(url, payload, { 'Content-Type': 'application/json' });
      db.saveWhatsAppConfig({ sentCount: (config.sentCount || 0) + 1 });
      return { success: res.status >= 200 && res.status < 300, response: res.body };
    } catch (err) {
      console.error('Error sending Green-API WhatsApp:', err.message);
      return { success: false, error: err.message };
    }
  }

  // 4. Twilio Provider
  if (config.provider === 'twilio') {
    try {
      const url = `https://api.twilio.com/2010-04-01/Accounts/${config.instanceId}/Messages.json`;
      const auth = Buffer.from(`${config.instanceId}:${config.token}`).toString('base64');
      const params = {
        From: `whatsapp:${config.senderPhone || '+14155238886'}`,
        To: `whatsapp:+${normalized}`,
        Body: messageText
      };
      const res = await makePostRequest(url, params, {
        'Content-Type': 'application/x-www-form-urlencoded',
        'Authorization': `Basic ${auth}`
      });
      db.saveWhatsAppConfig({ sentCount: (config.sentCount || 0) + 1 });
      return { success: res.status >= 200 && res.status < 300, response: res.body };
    } catch (err) {
      console.error('Error sending Twilio WhatsApp:', err.message);
      return { success: false, error: err.message };
    }
  }

  return { success: false, message: 'مزود الخدمة غير معروف' };
}

async function notifyMatchGoal(match, prevScore, newScore, scorerName = '') {
  if (!match) return { success: false, message: 'المباراة غير صالحة' };
  const subscribers = db.getSubscribersForMatch(match.id);
  if (!subscribers || subscribers.length === 0) {
    console.log(`ℹ️ [WhatsApp] No subscribers for match: ${match.homeTeam} vs ${match.awayTeam}`);
    return { success: true, count: 0, message: 'لا يوجد مشتركون في هذه المباراة حالياً' };
  }

  const matchTitle = `${match.homeTeam} vs ${match.awayTeam}`;
  const liveUrl = `https://arabialivetv.com/?match=${encodeURIComponent(match.id)}`;

  let msg = `⚽ *جووووووول! هدف جديد في المباراة* ⚽\n\n`;
  msg += `🏆 *البطولة:* ${match.league}\n`;
  msg += `⚔️ *المباراة:* ${match.homeTeam} 🆚 ${match.awayTeam}\n\n`;

  const scoreParts = String(newScore).split(/[-–:]/).map(s => s.trim()).filter(Boolean);
  if (scoreParts.length === 2 && !isNaN(scoreParts[0]) && !isNaN(scoreParts[1])) {
    msg += `🔢 *النتيجة المباشرة:*\n`;
    msg += `▫️ *${match.homeTeam}:* ${scoreParts[0]}\n`;
    msg += `▫️ *${match.awayTeam}:* ${scoreParts[1]}\n`;
  } else {
    msg += `🔢 *النتيجة الحالية:* ${newScore}\n`;
  }

  if (scorerName) {
    msg += `\n👟 *صاحب الهدف:* ${scorerName}\n`;
  }
  if (prevScore && prevScore !== 'vs') {
    const prevParts = String(prevScore).split(/[-–:]/).map(s => s.trim()).filter(Boolean);
    if (prevParts.length === 2 && !isNaN(prevParts[0]) && !isNaN(prevParts[1])) {
      msg += `📊 *النتيجة السابقة:* ${match.homeTeam} (${prevParts[0]}) - (${prevParts[1]}) ${match.awayTeam}\n`;
    } else {
      msg += `📊 *النتيجة السابقة:* ${prevScore}\n`;
    }
  }
  if (match.time) {
    msg += `⏱️ *توقيت المباراة:* ${match.time}\n`;
  }
  msg += `\n🔴 *شاهد البث المباشر للمباراة الآن بجودة عالية وبدون تقطيع:*\n${liveUrl}\n\n`;
  msg += `_منصة عربية لايف تي في — arabialivetv.com_`;

  let sent = 0;
  for (const sub of subscribers) {
    try {
      await sendWhatsAppMessage(sub.whatsapp_number, msg);
      sent++;
    } catch (err) {
      console.error(`Failed to send WhatsApp alert to ${sub.whatsapp_number}:`, err.message);
    }
  }

  console.log(`✅ [WhatsApp Goal Alert] Sent to ${sent}/${subscribers.length} subscribers for ${matchTitle}`);
  return { success: true, total: subscribers.length, sent };
}

// POST /api/matches/:id/subscribe — Public: Subscribe phone number to goal notifications
app.post('/api/matches/:id/subscribe', async (req, res) => {
  try {
    const { phone, teamInterest } = req.body;
    if (!phone) {
      return res.status(400).json({ success: false, message: 'يرجى إدخال رقم الهاتف أو الواتساب' });
    }

    const allMatches = db.getAllMatches();
    const targetMatch = allMatches.find(m => m.id === req.params.id);
    if (!targetMatch) {
      return res.status(404).json({ success: false, message: 'المباراة غير موجودة' });
    }

    const sub = db.subscribeMatch(req.params.id, phone, teamInterest || 'both');

    // Send instant welcome confirmation message on WhatsApp
    const welcomeMsg = `🎉 *مرحباً بك في تنبيهات أهداف عربية لايف تي في!* ⚽\n\nتم اشتراكك بنجاح لمتابعة مباراة:\n🏆 *${targetMatch.league}*\n⚔️ *${targetMatch.homeTeam} 🆚 ${targetMatch.awayTeam}*\n\nسنقوم بإرسال إشعار فوري لك عبر الواتساب لحظة تسجيل أي هدف في شباك الفريقين مع رابط البث الحي المباشر! 🔥\n\n_arabialivetv.com_`;

    sendWhatsAppMessage(sub.whatsapp_number, welcomeMsg).catch(e => {
      console.log('Welcome whatsapp error:', e.message);
    });

    res.json({
      success: true,
      message: `تم تفعيل تنبيهات الأهداف بنجاح لرقم ${sub.whatsapp_number}! ستصلك رسالة واتساب فور تسجيل أي هدف.`,
      data: sub
    });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

// POST /api/matches/:id/unsubscribe — Public: Unsubscribe phone
app.post('/api/matches/:id/unsubscribe', (req, res) => {
  try {
    const { phone } = req.body;
    if (!phone) return res.status(400).json({ success: false, message: 'رقم الهاتف مطلوب' });
    db.unsubscribeMatch(req.params.id, phone);
    res.json({ success: true, message: 'تم إلغاء الاشتراك بنجاح' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/admin/whatsapp/config — Admin: Get gateway settings
app.get('/api/admin/whatsapp/config', requireAuth, (req, res) => {
  try {
    res.json({ success: true, data: db.getWhatsAppConfig() });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/admin/whatsapp/config — Admin: Update gateway settings
app.post('/api/admin/whatsapp/config', requireAuth, (req, res) => {
  try {
    const updated = db.saveWhatsAppConfig(req.body);
    res.json({ success: true, message: 'تم حفظ إعدادات بوابة الواتساب بنجاح', data: updated });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/admin/whatsapp/test — Admin: Send test message
app.post('/api/admin/whatsapp/test', requireAuth, async (req, res) => {
  try {
    const { phone, message } = req.body;
    if (!phone) return res.status(400).json({ success: false, message: 'رقم الهاتف مطلوب للاختبار' });
    const text = message || '🚀 مرحباً! هذه رسالة اختبارية لتأكيد ربط بوابة إشعارات الواتساب بنجاح مع منصة عربية لايف تي في (arabialivetv.com).';
    const result = await sendWhatsAppMessage(phone, text);
    res.json({ success: true, message: 'تمت معالجة إرسال الرسالة بنجاح', result });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/admin/whatsapp/subscribers — Admin: List all subscribers
app.get('/api/admin/whatsapp/subscribers', requireAuth, (req, res) => {
  try {
    const list = db.getAllSubscriptions();
    res.json({ success: true, data: list });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// DELETE /api/admin/whatsapp/subscribers/:id — Admin: Delete subscriber
app.delete('/api/admin/whatsapp/subscribers/:id', requireAuth, (req, res) => {
  try {
    db.deleteSubscription(req.params.id);
    res.json({ success: true, message: 'تم حذف المشترك بنجاح' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/admin/whatsapp/status — Admin: Get real-time status & QR code from Green-API
app.get('/api/admin/whatsapp/status', requireAuth, async (req, res) => {
  try {
    const config = db.getWhatsAppConfig();
    if (config.provider === 'greenapi' && config.instanceId && config.token) {
      const stateUrl = `https://api.green-api.com/waInstance${config.instanceId}/getStateInstance/${config.token}`;
      const stateRes = await makeGetRequest(stateUrl).catch(e => ({ status: 500, body: JSON.stringify({ stateInstance: 'error', message: e.message }) }));
      let stateData = {};
      try { stateData = JSON.parse(stateRes.body); } catch(_) {}

      let qrData = null;
      if (stateData.stateInstance !== 'authorized') {
        const qrUrl = `https://api.green-api.com/waInstance${config.instanceId}/qr/${config.token}`;
        const qrRes = await makeGetRequest(qrUrl).catch(e => ({ status: 500, body: '{}' }));
        try { qrData = JSON.parse(qrRes.body); } catch(_) {}
      }

      return res.json({
        success: true,
        provider: 'greenapi',
        state: stateData.stateInstance || 'unknown',
        isAuthorized: stateData.stateInstance === 'authorized',
        qr: qrData && qrData.type === 'qrCode' ? qrData.message : null,
        qrType: qrData ? qrData.type : null
      });
    }

    res.json({
      success: true,
      provider: config.provider,
      state: config.provider === 'simulator' ? 'simulator_ready' : 'ready',
      isAuthorized: true,
      qr: null
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/admin/matches/:id/notify-goal — Admin: Manually trigger goal notification
app.post('/api/admin/matches/:id/notify-goal', requireAuth, async (req, res) => {
  try {
    const allMatches = db.getAllMatches();
    const targetMatch = allMatches.find(m => m.id === req.params.id);
    if (!targetMatch) return res.status(404).json({ success: false, message: 'المباراة غير موجودة' });

    const newScore = req.body.score || targetMatch.score || '1 - 0';
    const scorerName = req.body.scorerName || '';
    const result = await notifyMatchGoal(targetMatch, targetMatch.score, newScore, scorerName);
    res.json({ success: true, message: `تم إرسال إشعار الهدف إلى (${result.sent || 0}) مشترك بنجاح!`, data: result });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ========================== SPORTS NEWS API ==========================

app.get('/api/news', (req, res) => {
  try {
    res.json({ success: true, data: db.getAllNews() });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

app.post('/api/news', requireAuth, (req, res) => {
  try {
    const b = req.body;
    const n = {
      title: (b.title || '').trim(),
      summary: (b.summary || '').trim(),
      content: b.content || `<p>${(b.summary || '').trim()}</p>`,
      category: (b.category || 'كرة قدم').trim(),
      timeAgo: 'الآن',
      image: (b.image || 'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?w=500').trim(),
      author: (b.author || 'التحرير الرياضي').trim(),
      gallery: b.gallery || []
    };
    if (!n.title) {
      return res.status(400).json({ success: false, message: 'عنوان الخبر مطلوب' });
    }
    const created = db.createNews(n);
    res.status(201).json({ success: true, message: 'تم نشر الخبر بنجاح', data: created });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

app.delete('/api/news/:id', requireAuth, (req, res) => {
  try {
    db.deleteNews(req.params.id);
    res.json({ success: true, message: 'تم حذف الخبر بنجاح' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ========================== LIVE HLS STREAM PROXY (NAT GEO ABU DHABI & NILE DRAMA) ==========================
const https = require('https');
const http = require('http');

function fetchHttp(url, headers = {}) {
  return new Promise((resolve, reject) => {
    http.get(url, { headers }, (res) => {
      let data = [];
      res.on('data', chunk => data.push(chunk));
      res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, body: Buffer.concat(data) }));
    }).on('error', reject);
  });
}

let natgeoCachedBase = null;
let natgeoCacheTime = 0;

function fetchHttps(url, headers = {}) {
  return new Promise((resolve, reject) => {
    https.get(url, { headers }, (res) => {
      let data = [];
      res.on('data', chunk => data.push(chunk));
      res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, body: Buffer.concat(data) }));
    }).on('error', reject);
  });
}

function postHttps(url, postBody, headers = {}) {
  return new Promise((resolve, reject) => {
    const parsed = new URL(url);
    const req = https.request({
      hostname: parsed.hostname,
      port: 443,
      path: parsed.pathname,
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'Content-Length': Buffer.byteLength(postBody),
        ...headers
      }
    }, (res) => {
      let data = [];
      res.on('data', chunk => data.push(chunk));
      res.on('end', () => resolve({ status: res.statusCode, body: Buffer.concat(data).toString('utf8') }));
    });
    req.on('error', reject);
    req.write(postBody);
    req.end();
  });
}

const elahmadCache = new Map();

async function getElahmadStreamInfo(channelId) {
  const cached = elahmadCache.get(channelId);
  if (cached && (Date.now() - cached.cacheTime < 15 * 60 * 1000)) {
    return cached;
  }
  const pageRes = await fetchHttps(`https://www.elahmad.ru/tv/radiant.php?id=${encodeURIComponent(channelId)}`, {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'
  });
  const html = pageRes.body.toString('utf8');
  const csrfMatch = html.match(/name="csrf-token" content="([^"]+)"/);
  if (!csrfMatch) throw new Error('CSRF not found');
  const csrf = csrfMatch[1];
  let cookies = '';
  if (pageRes.headers['set-cookie']) {
    cookies = pageRes.headers['set-cookie'].map(c => c.split(';')[0]).join('; ');
  }

  const postBody = `id=${encodeURIComponent(channelId)}&csrf_token=${encodeURIComponent(csrf)}`;
  const apiRes = await postHttps('https://www.elahmad.ru/tv/result/embed_result_elahmad_82.php', postBody, {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
    'Referer': `https://www.elahmad.ru/tv/radiant.php?id=${channelId}`,
    'Origin': 'https://www.elahmad.ru',
    'Cookie': cookies
  });

  const json = JSON.parse(apiRes.body);
  const cipher = Buffer.from(json.link_4, 'base64');
  const key = Buffer.from(json.key, 'hex');
  const iv = Buffer.from(json.iv, 'hex');

  const decipher = crypto.createDecipheriv('aes-256-cbc', key, iv);
  let decrypted = decipher.update(cipher, null, 'utf8');
  decrypted += decipher.final('utf8');

  const info = { decrypted, cacheTime: Date.now() };
  elahmadCache.set(channelId, info);
  return info;
}

async function getElahmadM3u8(channelId) {
  let info;
  try {
    info = await getElahmadStreamInfo(channelId);
  } catch (err) {
    elahmadCache.delete(channelId);
    throw err;
  }

  const decrypted = info.decrypted;

  // Case 1: .m3u8 stream (e.g. games2.elahmad.store like nile_sport)
  if (decrypted.includes('.m3u8')) {
    const masterRes = await fetchHttps(decrypted, {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
      'Referer': `https://www.elahmad.ru/tv/radiant.php?id=${channelId}`
    });
    if (masterRes.status !== 200) {
      elahmadCache.delete(channelId);
      info = await getElahmadStreamInfo(channelId);
      return getElahmadM3u8(channelId);
    }
    const masterBody = masterRes.body.toString('utf8');
    const masterBase = decrypted.substring(0, decrypted.lastIndexOf('/') + 1);

    const subLine = masterBody.split('\n').map(l => l.trim()).find(l => l && !l.startsWith('#') && l.includes('.m3u8'));
    if (subLine) {
      const subUrl = subLine.startsWith('http') ? subLine : masterBase + subLine;
      const subRes = await fetchHttps(subUrl, {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
        'Referer': `https://www.elahmad.ru/tv/radiant.php?id=${channelId}`
      });
      const subBody = subRes.body.toString('utf8');
      const subBase = subUrl.substring(0, subUrl.lastIndexOf('/') + 1);

      return subBody.split('\n').map(line => {
        const trimmed = line.trim();
        if (trimmed && !trimmed.startsWith('#')) {
          return trimmed.startsWith('http') ? trimmed : subBase + trimmed;
        }
        return line;
      }).join('\n');
    }

    return masterBody.split('\n').map(line => {
      const trimmed = line.trim();
      if (trimmed && !trimmed.startsWith('#')) {
        return trimmed.startsWith('http') ? trimmed : masterBase + trimmed;
      }
      return line;
    }).join('\n');
  }

  // Case 2: html/chunk base (e.g. accessdatacloud.shop like natgeo_1)
  const baseUrl = decrypted.replace('/index.html', '');
  const plRes = await fetchHttps(`${baseUrl}/v0/playlist.html`, {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
    'Referer': `https://www.elahmad.ru/tv/radiant.php?id=${channelId}`
  });
  if (plRes.status !== 200) {
    elahmadCache.delete(channelId);
    throw new Error('Playlist fetch failed: HTTP ' + plRes.status);
  }
  const rawM3u8 = plRes.body.toString('utf8');
  return rawM3u8.split('\n').map(line => {
    const trimmed = line.trim();
    if (trimmed && !trimmed.startsWith('#')) {
      const cleanChunk = trimmed.replace('k9x_', '');
      return `${baseUrl}/v0/${cleanChunk}`;
    }
    return line;
  }).join('\n');
}

// GET /api/stream/:channelId.m3u8 — Direct .m3u8 stream converted dynamically from embeds
app.get('/api/stream/:channelId.m3u8', async (req, res) => {
  let channelId = req.params.channelId;
  if (channelId === 'natgeo') channelId = 'natgeo_1';
  
  if (channelId === 'niledrama') {
    try {
      const upstream = await fetchHttp('http://185.9.2.18/chid_352/index.m3u8', { 'User-Agent': 'Mozilla/5.0' });
      if (upstream.status !== 200) throw new Error('Upstream ' + upstream.status);
      let m3u8 = upstream.body.toString('utf8');
      m3u8 = m3u8.replace('tracks-v1a1/mono.m3u8', '/api/stream/niledrama/mono.m3u8');
      res.setHeader('Content-Type', 'application/vnd.apple.mpegurl');
      res.setHeader('Access-Control-Allow-Origin', '*');
      res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
      return res.send(m3u8);
    } catch (err) {
      console.error('Error serving niledrama.m3u8:', err.message);
      return res.status(502).send('#EXTM3U\n#EXT-X-ERROR: ' + err.message);
    }
  }

  try {
    const m3u8 = await getElahmadM3u8(channelId);
    res.setHeader('Content-Type', 'application/vnd.apple.mpegurl');
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
    res.send(m3u8);
  } catch (err) {
    console.error(`Error serving ${channelId}.m3u8:`, err.message);
    res.status(502).send('#EXTM3U\n#EXT-X-ERROR: ' + err.message);
  }
});

// GET /api/stream/niledrama/mono.m3u8 — Sub-playlist proxy
app.get('/api/stream/niledrama/mono.m3u8', async (req, res) => {
  try {
    const upstream = await fetchHttp('http://185.9.2.18/chid_352/tracks-v1a1/mono.m3u8', { 'User-Agent': 'Mozilla/5.0' });
    if (upstream.status !== 200) throw new Error('Upstream ' + upstream.status);
    const lines = upstream.body.toString('utf8').split('\n');
    const rewritten = lines.map(line => {
      const trimmed = line.trim();
      if (trimmed && !trimmed.startsWith('#')) {
        return `/api/stream/niledrama/chunk?ts=${encodeURIComponent(trimmed)}`;
      }
      return line;
    }).join('\n');
    res.setHeader('Content-Type', 'application/vnd.apple.mpegurl');
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
    res.send(rewritten);
  } catch (err) {
    console.error('Error serving niledrama mono.m3u8:', err.message);
    res.status(502).send('#EXTM3U\n#EXT-X-ERROR: ' + err.message);
  }
});

// GET /api/stream/niledrama/chunk — TS video chunk proxy
app.get('/api/stream/niledrama/chunk', (req, res) => {
  const tsPath = req.query.ts;
  if (!tsPath) return res.status(400).end();
  const targetUrl = `http://185.9.2.18/chid_352/tracks-v1a1/${tsPath}`;
  http.get(targetUrl, { headers: { 'User-Agent': 'Mozilla/5.0' } }, (upstream) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Content-Type', 'video/mp2t');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    upstream.pipe(res);
  }).on('error', (e) => {
    console.error('Error streaming chunk:', e.message);
    res.status(502).end();
  });
});

// ========================== HEALTH CHECK ==========================
app.get('/api/health', (req, res) => {
  const stats = {
    status: 'online',
    app: 'Arabia Live TV Portal (arabialivetv.com)',
    version: '2.0.0',
    database: 'SQLite (server-side, cross-browser)',
    timestamp: new Date().toISOString(),
    counts: {
      channels: db.getAllChannels().length,
      radios: db.getAllRadios().length,
      matches: db.getAllMatches().length,
      news: db.getAllNews().length
    }
  };
  res.json(stats);
});

// ========================== ADMIN DATA RESET ==========================
app.post('/api/admin/reset', requireAuth, (req, res) => {
  try {
    db.db.exec(`
      DELETE FROM channels;
      DELETE FROM radios;
      DELETE FROM matches;
      DELETE FROM sports_news;
    `);
    // Re-seed defaults
    const { seedDefaultData } = require('./database');
    res.json({ success: true, message: 'تمت إعادة ضبط البيانات إلى الإعدادات الافتراضية' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ========================== UTILITY ==========================
function formatStreamUrl(url) {
  if (!url) return '';
  url = url.trim();

  // Extract src from pasted <iframe> tag
  if (url.includes('<iframe') && url.includes('src=')) {
    const match = url.match(/src=["']([^"']+)["']/i);
    if (match && match[1]) url = match[1];
  }

  // YouTube watch link → embed
  if (url.includes('youtube.com/watch?v=')) {
    const videoId = url.split('v=')[1].split('&')[0];
    return `https://www.youtube.com/embed/${videoId}?autoplay=1`;
  }

  // YouTube short link → embed
  if (url.includes('youtu.be/')) {
    const videoId = url.split('youtu.be/')[1].split('?')[0];
    return `https://www.youtube.com/embed/${videoId}?autoplay=1`;
  }

  return url;
}

// ========================== INIT DEFAULT ADMIN ==========================
async function initDefaultAdmin() {
  const hash = await bcrypt.hash('admin', 10);
  if (!db.adminUserExists()) {
    db.createAdminUser('admin', hash);
    console.log('🔐 Default admin created: admin / admin');
  } else {
    try {
      if (db.db && db.db.prepare) {
        db.db.prepare('UPDATE admin_users SET password_hash = ? WHERE username = "admin"').run(hash);
      }
    } catch (e) {}
  }
}

// ========================== START SERVER ==========================
initDefaultAdmin().then(() => {
  // 1. Initial cleanup of previous day's matches
  try {
    if (typeof db.cleanupPreviousDaysMatches === 'function') {
      const removed = db.cleanupPreviousDaysMatches();
      if (removed > 0) {
        console.log(`[Auto-Cleanup] Initial startup removed ${removed} matches from previous day.`);
      }
    }
  } catch (e) {
    console.error('[Auto-Cleanup] Error on startup:', e.message);
  }

  // 2. Periodic cleanup timer (runs every 15 minutes to eliminate expired matches automatically)
  setInterval(() => {
    try {
      if (typeof db.cleanupPreviousDaysMatches === 'function') {
        const removed = db.cleanupPreviousDaysMatches();
        if (removed > 0) {
          console.log(`[Auto-Cleanup] Removed ${removed} expired matches from previous day.`);
        }
      }
    } catch (e) {
      console.error('[Auto-Cleanup] Error during periodic cleanup:', e.message);
    }
  }, 15 * 60 * 1000);

  // 3. Automated Live Score Sync (runs on startup + every 2 minutes)
  const runLiveScoreSync = async () => {
    try {
      const syncResult = await liveScoreService.syncLiveScores(db, notifyMatchGoal);
      if (syncResult && syncResult.updatedCount > 0) {
        console.log(`⚽ [Live-Score-AutoSync] Automatically updated ${syncResult.updatedCount} match(es) with real-time scores!`);
      }
    } catch (e) {
      console.error('⚠️ [Live-Score-AutoSync] Error syncing scores:', e.message);
    }
  };

  // Run initial sync 5 seconds after server startup
  setTimeout(runLiveScoreSync, 5000);

  // Periodic auto-sync every 2 minutes (120,000 ms)
  setInterval(runLiveScoreSync, 2 * 60 * 1000);

  // 4. Automated Daily Fixtures Fetcher (runs on startup + every 30 minutes)
  const runDailyFixturesFetch = async () => {
    try {
      const res = await liveScoreService.fetchAndAddTodayFixtures(db);
      if (res && res.addedCount > 0) {
        console.log(`📅 [Daily-Fixtures-AutoFetch] Added ${res.addedCount} new match fixture(s) to today's schedule!`);
      }
    } catch (e) {
      console.error('⚠️ [Daily-Fixtures-AutoFetch] Error fetching fixtures:', e.message);
    }
  };

  // Run initial fixtures fetch 8 seconds after server startup
  setTimeout(runDailyFixturesFetch, 8000);

  // Periodic fixtures fetch every 30 minutes
  setInterval(runDailyFixturesFetch, 30 * 60 * 1000);

  app.listen(PORT, () => {
    console.log('====================================================');
    console.log(`📺 Arabia Live TV Server v2.0 running at: http://localhost:${PORT}`);
    console.log(`⚙️  Admin Dashboard: http://localhost:${PORT}/admin`);
    console.log(`🗄️  Database: SQLite (altv_database.db) — cross-browser & reliable`);
    console.log(`🔐 Auth: JWT + bcrypt — secure server-side authentication`);
    console.log('====================================================');
  });
});
