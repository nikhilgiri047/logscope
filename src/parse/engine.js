// Parse a single log line into { ts, level, msg, fields }
export function parseLine(line) {
  line = String(line).trim();
  if (!line) return null;
  // JSON line
  if (line.startsWith('{')) {
    try {
      const o = JSON.parse(line);
      const ts = o.timestamp || o.time || o.ts || o['@timestamp'] || o.date;
      const level = (o.level || o.severity || o.lvl || 'INFO').toString().toUpperCase();
      const msg = o.message || o.msg || o.text || o.log || '';
      const rest = { ...o };
      delete rest.timestamp; delete rest.time; delete rest.ts; delete rest['@timestamp']; delete rest.date;
      delete rest.level; delete rest.severity; delete rest.lvl; delete rest.message; delete rest.msg; delete rest.text; delete rest.log;
      return { ts: ts ? new Date(ts).getTime() : null, level, msg: String(msg), fields: rest, raw: line };
    } catch {}
  }
  // Common: 2024-... LEVEL message  OR  [2024-...] [LEVEL] msg
  let m = line.match(/^(\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:?\d{2})?)\s+(\w+)\s+(.*)$/);
  if (m) return { ts: new Date(m[1]).getTime(), level: m[2].toUpperCase(), msg: m[3], fields: {}, raw: line };
  m = line.match(/^\[([^\]]+)\]\s*\[?(\w+)\]?\s*(.*)$/);
  if (m && !isNaN(new Date(m[1]).getTime())) {
    return { ts: new Date(m[1]).getTime(), level: m[2].toUpperCase(), msg: m[3], fields: {}, raw: line };
  }
  // level keyword anywhere
  const lvlMatch = line.match(/\b(DEBUG|INFO|WARN(?:ING)?|ERROR|FATAL|TRACE)\b/i);
  return { ts: null, level: lvlMatch ? lvlMatch[1].toUpperCase().replace('WARNING','WARN') : 'INFO', msg: line, fields: {}, raw: line };
}

// Template mining: replace variable tokens with placeholders
export function toTemplate(msg) {
  return String(msg)
    .replace(/\b[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\b/gi, '<UUID>')
    .replace(/\b\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}\b/g, '<IP>')
    .replace(/\b0x[0-9a-f]+\b/gi, '<HEX>')
    .replace(/\/[A-Za-z0-9._\-/]+\.[A-Za-z0-9]{1,6}\b/g, '<PATH>')
    .replace(/\b\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?Z?\b/g, '<TS>')
    .replace(/\b\d+\b/g, '<NUM>')
    .replace(/"[^"]*"/g, '<STR>')
    .replace(/'[^']*'/g, '<STR>');
}

function mean(a){return a.length?a.reduce((x,y)=>x+y,0)/a.length:0;}
function stddev(a){if(a.length<2)return 0;const m=mean(a);return Math.sqrt(a.reduce((x,y)=>x+(y-m)**2,0)/(a.length-1));}

// Main triage
export function triage(text, bucketMs = 60000) {
  const lines = String(text).split(/\r?\n/).filter((l) => l.trim());
  const events = lines.map(parseLine).filter(Boolean);
  // assign timestamps if missing: distribute by index
  let base = events.find((e) => e.ts)?.ts || Date.now();
  let idx = 0;
  for (const e of events) {
    if (e.ts == null) e.ts = base + idx * 1000;
    idx++;
  }
  const minTs = Math.min(...events.map((e) => e.ts));
  const maxTs = Math.max(...events.map((e) => e.ts));
  // templates
  const tmplMap = new Map();
  for (const e of events) {
    const t = toTemplate(e.msg);
    if (!tmplMap.has(t)) tmplMap.set(t, { template: t, count: 0, levels: {}, examples: [], first: e.ts, last: e.ts });
    const g = tmplMap.get(t);
    g.count++;
    g.levels[e.level] = (g.levels[e.level] || 0) + 1;
    if (g.examples.length < 3) g.examples.push(e.raw);
    g.first = Math.min(g.first, e.ts);
    g.last = Math.max(g.last, e.ts);
  }
  const templates = [...tmplMap.values()].sort((a, b) => b.count - a.count);

  // time buckets
  const bucketCount = Math.max(1, Math.ceil((maxTs - minTs) / bucketMs) + 1);
  const buckets = Array.from({ length: bucketCount }, (_, i) => ({ i, ts: minTs + i * bucketMs, total: 0, byLevel: {}, byTemplate: {} }));
  for (const e of events) {
    const i = Math.min(bucketCount - 1, Math.floor((e.ts - minTs) / bucketMs));
    const b = buckets[i];
    b.total++;
    b.byLevel[e.level] = (b.byLevel[e.level] || 0) + 1;
  }
  // per-template per-bucket counts
  const tmplIndex = new Map(templates.map((t, i) => [t.template, i]));
  for (const e of events) {
    const t = toTemplate(e.msg);
    const i = Math.min(bucketCount - 1, Math.floor((e.ts - minTs) / bucketMs));
    const b = buckets[i];
    b.byTemplate[t] = (b.byTemplate[t] || 0) + 1;
  }

  // anomaly detection per template: z-score over bucket counts
  const anomalies = [];
  for (const t of templates) {
    const series = buckets.map((b) => b.byTemplate[t.template] || 0);
    const m = mean(series);
    const sd = stddev(series);
    series.forEach((v, i) => {
      if (sd > 0 && v > m + 3 * sd && v > 3) {
        anomalies.push({ type: 'spike', template: t.template, bucket: i, ts: buckets[i].ts, value: v, baseline: m, severity: 'high' });
      } else if (m > 0 && v > m * 2.5 && v > 5) {
        anomalies.push({ type: 'spike', template: t.template, bucket: i, ts: buckets[i].ts, value: v, baseline: m, severity: 'medium' });
      }
    });
    // sudden appearance: template only in last 20% buckets
    const lastStart = Math.floor(bucketCount * 0.8);
    const earlyCount = series.slice(0, lastStart).reduce((a, b) => a + b, 0);
    const lateCount = series.slice(lastStart).reduce((a, b) => a + b, 0);
    if (earlyCount === 0 && lateCount > 0) {
      anomalies.push({ type: 'new-pattern', template: t.template, bucket: lastStart, ts: buckets[lastStart].ts, value: lateCount, baseline: 0, severity: 'medium' });
    }
  }
  // error rate spike
  const errSeries = buckets.map((b) => (b.byLevel.ERROR || 0) + (b.byLevel.FATAL || 0));
  const em = mean(errSeries), esd = stddev(errSeries);
  errSeries.forEach((v, i) => {
    if (esd > 0 && v > em + 3 * esd && v > 2) {
      anomalies.push({ type: 'error-spike', template: null, bucket: i, ts: buckets[i].ts, value: v, baseline: em, severity: 'high' });
    }
  });
  anomalies.sort((a, b) => b.ts - a.ts);

  // trace correlation
  const traceMap = new Map();
  for (const e of events) {
    const tid = e.fields.traceId || e.fields.trace_id || e.fields.correlationId || e.fields.correlation_id || e.fields.requestId || e.fields.request_id;
    if (tid) {
      if (!traceMap.has(tid)) traceMap.set(tid, []);
      traceMap.get(tid).push(e);
    }
  }
  const traces = [...traceMap.entries()]
    .map(([id, evs]) => ({ id, count: evs.length, levels: evs.reduce((a, e) => { a[e.level] = (a[e.level] || 0) + 1; return a; }, {}), first: Math.min(...evs.map((e) => e.ts)), last: Math.max(...evs.map((e) => e.ts)) }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 50);

  // level totals
  const levelTotals = events.reduce((a, e) => { a[e.level] = (a[e.level] || 0) + 1; return a; }, {});

  return {
    total: events.length,
    minTs, maxTs,
    bucketMs,
    buckets: buckets.map((b) => ({ i: b.i, ts: b.ts, total: b.total, byLevel: b.byLevel })),
    templates: templates.map((t) => ({ template: t.template, count: t.count, levels: t.levels, examples: t.examples, first: t.first, last: t.last })),
    anomalies,
    traces,
    levelTotals,
    topErrors: templates.filter((t) => /ERROR|FATAL|WARN/.test(Object.keys(t.levels).join(','))).slice(0, 10),
  };
}
