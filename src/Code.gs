/**
 * indexnow-sitemap-ping · tells Bing (and the other IndexNow engines: Yandex, Seznam, Naver) about every page in your
 * sitemap, so new and changed pages are crawled in days instead of weeks. Runs once from setup() and then every Monday.
 *
 * 1. Make a key: any 32 letters and numbers. Put it in Script properties as INDEXNOW_KEY and SITE (https://your-site.com).
 * 2. Upload a file named <key>.txt to the root of your website, containing only the key.
 * 3. Run setup(). The log should say "answer 200" or "answer 202". A 403 means the key file is not live yet.
 *
 * Google does not take IndexNow; submit the same sitemap in Google Search Console.
 */
function setup() {
  ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === 'pingAll') ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('pingAll').timeBased().onWeekDay(ScriptApp.WeekDay.MONDAY).atHour(9).create();
  return pingAll();
}

function pingAll() {
  var site = String(P.getProperty('SITE') || '').replace(/\/+$/, ''), key = P.getProperty('INDEXNOW_KEY') || '';
  if (!/^https:\/\/[^\/]+$/.test(site)) throw new Error('Set SITE in Script properties, for example https://your-site.com');
  if (!/^[A-Za-z0-9-]{8,128}$/.test(key)) throw new Error('Set INDEXNOW_KEY in Script properties: 8 to 128 letters, numbers or dashes.');
  var urls = sitemapUrls_(site + '/sitemap.xml', site, 0);
  if (!urls.length) { Logger.log('No pages found in the sitemap.'); return { sent: 0, answers: [] }; }
  var answers = [];
  for (var i = 0; i < urls.length; i += 9000) {   // the limit is 10,000 per request
    var r = UrlFetchApp.fetch('https://api.indexnow.org/indexnow', { method: 'post', contentType: 'application/json; charset=utf-8', muteHttpExceptions: true,
      payload: JSON.stringify({ host: site.replace(/^https:\/\//, ''), key: key, keyLocation: site + '/' + key + '.txt', urlList: urls.slice(i, i + 9000) }) });
    answers.push(r.getResponseCode());
  }
  Logger.log('IndexNow: sent ' + urls.length + ' pages, answer ' + answers.join(',') + ' (200 or 202 means accepted' + (answers.indexOf(403) >= 0 ? '; 403 means the key file is not reachable yet' : '') + ').');
  return { sent: urls.length, answers: answers };
}

/* reads a sitemap or a sitemap index (one level deep), keeps only pages on this site, without duplicates */
function sitemapUrls_(url, site, depth) {
  var r = UrlFetchApp.fetch(url, { muteHttpExceptions: true }); if (r.getResponseCode() !== 200) return [];
  var xml = r.getContentText(), locs = (xml.match(/<loc>\s*[^<]+?\s*<\/loc>/g) || []).map(function (s) { return s.replace(/<\/?loc>/g, '').trim().replace(/&amp;/g, '&'); });
  if (/<sitemapindex/i.test(xml) && depth < 1) return uniq_([].concat.apply([], locs.map(function (u) { return sitemapUrls_(u, site, depth + 1); })));
  return uniq_(locs.filter(function (u) { return u.indexOf(site + '/') === 0 || u === site; }));
}
function uniq_(a) { var s = {}; return a.filter(function (x) { return s[x] ? false : (s[x] = true); }); }
var P = PropertiesService.getScriptProperties();
