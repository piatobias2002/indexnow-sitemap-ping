/* minimal Apps Script fakes for this project */
const fs = require('fs'), vm = require('vm');
module.exports = function (file) {
  const props = {}, ext = {}, sent = [], triggers = [];
  const ctx = { console, JSON, Date, Math, String, Number, Array, Object, Error,
    PropertiesService: { getScriptProperties: () => ({ getProperty: (k) => (k in props ? props[k] : null) }) },
    Logger: { log: (s) => { ctx.lastLog = s; } },
    UrlFetchApp: { fetch(url, o) { for (const k in ext) if (url.includes(k)) return ext[k](url, o || {}); return { getResponseCode: () => 404, getContentText: () => '' }; } },
    ScriptApp: { getProjectTriggers: () => triggers, deleteTrigger: (t) => triggers.splice(triggers.indexOf(t), 1), WeekDay: { MONDAY: 'MONDAY' },
      newTrigger: (fn) => ({ timeBased: () => ({ onWeekDay: () => ({ atHour: () => ({ create: () => triggers.push({ getHandlerFunction: () => fn }) }) }) }) }) } };
  vm.createContext(ctx); vm.runInContext(fs.readFileSync(file, 'utf8'), ctx);
  return { ctx, props, ext, sent, triggers };
};
