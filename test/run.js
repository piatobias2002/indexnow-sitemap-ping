const load = require('./harness'), { check, eq, ok, done } = require('./check');
const ok200 = (T, code) => { T.ext['api.indexnow.org'] = (u, o) => { T.sent.push(JSON.parse(o.payload)); return { getResponseCode: () => code || 200 }; }; };
const xml = (locs) => '<urlset>' + locs.map((l) => '<url><loc>' + l + '</loc></url>').join('') + '</urlset>';
function fresh(map) { const T = load(__dirname + '/../src/Code.gs'); Object.assign(T.props, { SITE: 'https://example.com', INDEXNOW_KEY: 'a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6' });
  for (const u in map) T.ext[u] = () => ({ getResponseCode: () => 200, getContentText: () => map[u] }); ok200(T); return T; }
console.log('indexnow-sitemap-ping');
check('every sitemap page is sent with the key and key location', () => { const T = fresh({ 'example.com/sitemap.xml': xml(['https://example.com/', 'https://example.com/a/', 'https://example.com/b/']) });
  const r = T.ctx.pingAll(); eq(r.sent, 3); eq(T.sent[0].host, 'example.com'); eq(T.sent[0].keyLocation, 'https://example.com/a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6.txt'); });
check('pages on other sites are never sent', () => { const T = fresh({ 'example.com/sitemap.xml': xml(['https://example.com/a/', 'https://other.com/x/', 'https://example.com.evil.net/y/']) }); eq(T.ctx.pingAll().sent, 1); });
check('a sitemap index is followed one level, duplicates removed', () => { const T = fresh({ 'example.com/sitemap.xml': '<sitemapindex><sitemap><loc>https://example.com/s1.xml</loc></sitemap><sitemap><loc>https://example.com/s2.xml</loc></sitemap></sitemapindex>',
  'example.com/s1.xml': xml(['https://example.com/a/', 'https://example.com/b/']), 'example.com/s2.xml': xml(['https://example.com/b/', 'https://example.com/c/']) }); eq(T.ctx.pingAll().sent, 3); });
check('large sitemaps are split into requests of 9,000', () => { const many = Array.from({ length: 20000 }, (_, i) => 'https://example.com/p' + i + '/'); const T = fresh({ 'example.com/sitemap.xml': xml(many) });
  const r = T.ctx.pingAll(); eq(T.sent.map((s) => s.urlList.length), [9000, 9000, 2000]); eq(r.answers, [200, 200, 200]); });
check('a 403 is reported with what it means', () => { const T = fresh({ 'example.com/sitemap.xml': xml(['https://example.com/']) }); ok200(T, 403); T.ctx.pingAll(); ok(/key file is not reachable/.test(T.ctx.lastLog), T.ctx.lastLog); });
check('missing settings give a clear error', () => { const T = fresh({}); T.props.SITE = ''; let m = ''; try { T.ctx.pingAll(); } catch (e) { m = e.message; } ok(/Set SITE/.test(m)); });
check('a missing sitemap sends nothing', () => { const T = fresh({}); eq(T.ctx.pingAll().sent, 0); eq(T.sent.length, 0); });
check('setup creates exactly one weekly trigger, even when run twice', () => { const T = fresh({ 'example.com/sitemap.xml': xml(['https://example.com/']) }); T.ctx.setup(); T.ctx.setup(); eq(T.triggers.length, 1); });
done();
