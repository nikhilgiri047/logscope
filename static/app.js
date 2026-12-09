(() => {
  'use strict';
  const $ = (s) => document.querySelector(s);

  const SAMPLE = [
    '{"timestamp":"2026-12-10T10:00:00Z","level":"INFO","message":"request handled","path":"/api/users","status":200,"duration":45,"traceId":"abc-1"}',
    '{"timestamp":"2026-12-10T10:00:01Z","level":"INFO","message":"request handled","path":"/api/users","status":200,"duration":52,"traceId":"abc-2"}',
    '{"timestamp":"2026-12-10T10:00:02Z","level":"INFO","message":"cache hit key user:123","traceId":"abc-1"}',
    '{"timestamp":"2026-12-10T10:00:05Z","level":"ERROR","message":"db connection failed host db-1 port 5432","traceId":"abc-3"}',
    '{"timestamp":"2026-12-10T10:00:06Z","level":"ERROR","message":"db connection failed host db-1 port 5432","traceId":"abc-4"}',
    '{"timestamp":"2026-12-10T10:00:07Z","level":"ERROR","message":"db connection failed host db-2 port 5432","traceId":"abc-5"}',
    '{"timestamp":"2026-12-10T10:00:10Z","level":"WARN","message":"retry attempt 3 for job 42","traceId":"job-1"}',
    '{"timestamp":"2026-12-10T10:00:11Z","level":"WARN","message":"retry attempt 4 for job 42","traceId":"job-1"}',
    '{"timestamp":"2026-12-10T10:00:12Z","level":"INFO","message":"request handled","path":"/api/orders","status":200,"duration":30,"traceId":"o-1"}',
    '{"timestamp":"2026-12-10T10:05:00Z","level":"ERROR","message":"out of memory killer invoked pid 4321","traceId":"sys-1"}',
  ].join('\n');

  $('#loadSample').addEventListener('click', () => { $('#logText').value = SAMPLE; });

  async function runTriage() {
    const text = $('#logText').value;
    if (!text.trim()) return;
    setStatus('triaging…');
    try {
      const res = await fetch('/api/triage', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text, bucketMs: parseInt($('#bucket').value, 10) * 1000 }) });
      const data = await res.json();
      render(data);
      setStatus('ready');
    } catch (e) { setStatus('error: ' + e.message); }
  }

  function render(data) {
    $('#summarySection').hidden = false;
    $('#timelineSection').hidden = false;
    $('#tmplSection').hidden = false;
    $('#traceSection').hidden = false;
    $('#sEvents').textContent = data.total;
    $('#sTmpl').textContent = data.templates.length;
    $('#sAnom').textContent = data.anomalies.length;
    $('#sTraces').textContent = data.traces.length;
    // levels
    $('#levelTotals').innerHTML = Object.entries(data.levelTotals).map(([k, v]) => `<span class="level-chip">${k}: ${v}</span>`).join('');
    // anomalies
    const aEl = $('#anomalies');
    aEl.innerHTML = data.anomalies.length ? data.anomalies.map((a) => `
      <div class="finding ${a.severity}">
        <div class="code">${a.type} · ${a.severity}</div>
        <div class="msg">${a.template ? a.template : '(all)'} — count ${a.value} vs baseline ${a.baseline.toFixed(1)} at bucket ${a.bucket}</div>
      </div>`).join('') : '<div class="msg">No anomalies detected.</div>';
    // heatmap
    drawHeatmap(data);
    // templates
    $('#templates').innerHTML = data.templates.slice(0, 30).map((t) => `
      <div class="tmpl">
        <div class="head"><span>${t.count}x</span><span>${Object.entries(t.levels).map(([k,v])=>k+':'+v).join(' ')}</span></div>
        <div class="body">${escapeHtml(t.template)}</div>
      </div>`).join('');
    // traces
    $('#traces').innerHTML = data.traces.slice(0, 20).map((t) => `
      <div class="tmpl">
        <div class="head"><span>${t.id}</span><span>${t.count} events</span></div>
        <div class="body">${Object.entries(t.levels).map(([k,v])=>k+':'+v).join(' ')}</div>
      </div>`).join('');
  }

  function escapeHtml(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;');}

  function drawHeatmap(data) {
    const c = $('#heatCanvas'); const ctx = c.getContext('2d');
    const w = c.width, h = c.height;
    ctx.clearRect(0,0,w,h);
    const buckets = data.buckets;
    if (!buckets.length) return;
    const levels = ['ERROR','FATAL','WARN','INFO','DEBUG','TRACE'];
    const rowH = h / levels.length;
    const colW = w / buckets.length;
    // max per cell
    let max = 1;
    for (const b of buckets) for (const l of levels) max = Math.max(max, b.byLevel[l] || 0);
    buckets.forEach((b, ci) => {
      levels.forEach((lvl, ri) => {
        const v = b.byLevel[lvl] || 0;
        const intensity = v / max;
        const color = lvl === 'ERROR' || lvl === 'FATAL' ? `rgba(244,63,94,${0.1+intensity*0.9})`
          : lvl === 'WARN' ? `rgba(251,191,36,${0.1+intensity*0.9})`
          : `rgba(16,185,129,${0.05+intensity*0.6})`;
        ctx.fillStyle = color;
        ctx.fillRect(ci*colW, ri*rowH, Math.max(1,colW-1), Math.max(1,rowH-1));
      });
    });
    // labels
    ctx.fillStyle = '#6ee7b7'; ctx.font = '10px monospace';
    levels.forEach((lvl, ri) => ctx.fillText(lvl, 4, ri*rowH + 12));
  }

  $('#runTriage').addEventListener('click', runTriage);
  function setStatus(t){$('#status').textContent=t;}
  setStatus('ready');
})();
