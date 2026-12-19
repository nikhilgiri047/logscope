'use strict';

function anomalyDetection(logs) {
  const levels = {};
  const timestamps = [];
  for (const log of logs) {
    levels[log.level || 'info'] = (levels[log.level || 'info'] || 0) + 1;
    if (log.timestamp) timestamps.push(new Date(log.timestamp).getTime());
  }
  const total = logs.length;
  const errorRate = (levels.error || 0) / Math.max(1, total);
  const warnRate = (levels.warn || 0) / Math.max(1, total);
  // Z-score for error rate
  const mean = errorRate;
  const anomalies = [];
  if (errorRate > 0.1) anomalies.push({ type: 'HIGH_ERROR_RATE', rate: Math.round(errorRate * 100), message: `Error rate ${Math.round(errorRate * 100)}% exceeds 10% threshold` });
  if (warnRate > 0.3) anomalies.push({ type: 'HIGH_WARN_RATE', rate: Math.round(warnRate * 100), message: `Warning rate ${Math.round(warnRate * 100)}% exceeds 30% threshold` });
  // Time-based clustering
  if (timestamps.length > 2) {
    const gaps = [];
    const sorted = timestamps.sort((a, b) => a - b);
    for (let i = 1; i < sorted.length; i++) gaps.push(sorted[i] - sorted[i-1]);
    const avgGap = gaps.reduce((a, b) => a + b, 0) / gaps.length;
    const bursts = gaps.filter(g => g < avgGap * 0.1).length;
    if (bursts > 3) anomalies.push({ type: 'LOG_BURST', count: bursts, message: `${bursts} log bursts detected` });
  }
  return { anomalies, levels, total, errorRate: Math.round(errorRate * 100), warnRate: Math.round(warnRate * 100) };
}

function templateMining(logs) {
  const templates = new Map();
  for (const log of logs) {
    const template = (log.message || '').replace(/\d+/g, '<NUM>').replace(/[a-f0-9]{8,}/gi, '<HEX>').replace(/"[^"]*"/g, '<STR>').replace(/'[^']*'/g, '<STR>');
    templates.set(template, (templates.get(template) || 0) + 1);
  }
  return [...templates.entries()].map(([template, count]) => ({ template, count })).sort((a, b) => b.count - a.count);
}

function rootCauseAnalysis(logs) {
  const errors = logs.filter(l => l.level === 'error');
  const causes = [];
  // Find error patterns
  const errorPatterns = {};
  for (const e of errors) {
    const pattern = (e.message || '').replace(/\d+/g, 'N').substring(0, 50);
    errorPatterns[pattern] = (errorPatterns[pattern] || 0) + 1;
  }
  for (const [pattern, count] of Object.entries(errorPatterns)) {
    if (count > 1) causes.push({ pattern, count, severity: count > 5 ? 'high' : 'medium' });
  }
  return { causes: causes.sort((a, b) => b.count - a.count), totalErrors: errors.length, uniquePatterns: Object.keys(errorPatterns).length };
}

// ====== ADVANCED ANOMALY DETECTION & ML ======

// Isolation Forest anomaly detection
function isolationForest(logs, contamination = 0.1) {
  // Feature extraction from logs
  const features = logs.map(log => {
    const msgLen = (log.message || '').length;
    const hasError = log.level === 'error' ? 1 : 0;
    const hasWarn = log.level === 'warn' ? 1 : 0;
    const timestamp = log.timestamp ? new Date(log.timestamp).getTime() : 0;
    return { msgLen, hasError, hasWarn, timestamp, original: log };
  });
  
  // Simplified isolation: calculate anomaly score based on feature rarity
  const scores = features.map(f => {
    let score = 0;
    // Unusual message length
    const avgLen = features.reduce((a, f) => a + f.msgLen, 0) / features.length;
    const stdLen = Math.sqrt(features.reduce((a, f) => a + Math.pow(f.msgLen - avgLen, 2), 0) / features.length);
    if (stdLen > 0 && Math.abs(f.msgLen - avgLen) > 2 * stdLen) score += 0.3;
    
    // Error/warn flags
    if (f.hasError) score += 0.2;
    if (f.hasWarn) score += 0.1;
    
    return { score: Math.min(1, score), ...f };
  });
  
  const threshold = contamination;
  const anomalies = scores.filter(s => s.score > threshold).map(s => ({ log: s.original, score: Math.round(s.score * 100) / 100, reason: s.score > 0.5 ? 'unusual-message-length' : 'error-level' }));
  
  return { anomalies, total: logs.length, anomalyCount: anomalies.length, anomalyRate: Math.round((anomalies.length / Math.max(1, logs.length)) * 100) };
}

// DBSCAN clustering for log pattern grouping
function dbscanClustering(logs, eps = 0.3, minPts = 3) {
  // Simple feature: message length + level encoding
  const points = logs.map((log, i) => ({
    id: i,
    x: (log.message || '').length,
    y: log.level === 'error' ? 3 : log.level === 'warn' ? 2 : log.level === 'info' ? 1 : 0,
    log
  }));
  
  const clusters = [];
  const visited = new Set();
  const noise = [];
  
  function regionQuery(point, points) {
    return points.filter(p => Math.sqrt(Math.pow(p.x - point.x, 2) + Math.pow(p.y - point.y, 2)) <= eps * 100);
  }
  
  for (const point of points) {
    if (visited.has(point.id)) continue;
    visited.add(point.id);
    const neighbors = regionQuery(point, points);
    if (neighbors.length < minPts) {
      noise.push(point);
    } else {
      const cluster = [point];
      const queue = [...neighbors];
      while (queue.length > 0) {
        const q = queue.shift();
        if (visited.has(q.id)) continue;
        visited.add(q.id);
        cluster.push(q);
        const qNeighbors = regionQuery(q, points);
        if (qNeighbors.length >= minPts) queue.push(...qNeighbors);
      }
      clusters.push(cluster);
    }
  }
  
  return { clusters: clusters.map((c, i) => ({ id: i, size: c.length, samples: c.slice(0, 3).map(p => p.log?.message?.substring(0, 50) || '') })), clusterCount: clusters.length, noiseCount: noise.length };
}

// Time series anomaly detection (seasonal decomposition)
function timeSeriesAnomaly(logs, windowSize = 5) {
  const timestamps = logs.filter(l => l.timestamp).map(l => new Date(l.timestamp).getTime()).sort((a, b) => a - b);
  if (timestamps.length < windowSize * 2) return { anomalies: [], message: 'Insufficient data' };
  
  const counts = [];
  const windowMs = (timestamps[timestamps.length - 1] - timestamps[0]) / 10;
  for (let i = 0; i < 10; i++) {
    const start = timestamps[0] + i * windowMs;
    const end = start + windowMs;
    counts.push(timestamps.filter(t => t >= start && t < end).length);
  }
  
  const mean = counts.reduce((a, b) => a + b, 0) / counts.length;
  const std = Math.sqrt(counts.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / counts.length);
  
  const anomalies = counts.map((c, i) => {
    const zScore = std > 0 ? (c - mean) / std : 0;
    return { window: i, count: c, zScore: Math.round(zScore * 100) / 100, isAnomaly: Math.abs(zScore) > 2 };
  }).filter(a => a.isAnomaly);
  
  return { anomalies, mean: Math.round(mean), std: Math.round(std), windowCount: counts.length };
}

// Log correlation analysis (find related logs)
function logCorrelation(logs, timeWindowMs = 5000) {
  const correlations = [];
  const sorted = [...logs].filter(l => l.timestamp).sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
  
  for (let i = 0; i < sorted.length; i++) {
    const group = [sorted[i]];
    for (let j = i + 1; j < sorted.length; j++) {
      const timeDiff = new Date(sorted[j].timestamp) - new Date(sorted[i].timestamp);
      if (timeDiff <= timeWindowMs) {
        group.push(sorted[j]);
      } else break;
    }
    if (group.length > 1) {
      correlations.push({ startTime: group[0].timestamp, count: group.length, levels: [...new Set(group.map(l => l.level))] });
    }
  }
  
  return { correlations: correlations.slice(0, 20), totalGroups: correlations.length };
}

// Generate comprehensive advanced report
function generateAdvancedReport(logs) {
  return {
    anomalyDetection: anomalyDetection(logs),
    isolationForest: isolationForest(logs),
    dbscan: dbscanClustering(logs),
    timeSeries: timeSeriesAnomaly(logs),
    correlation: logCorrelation(logs),
    templates: templateMining(logs),
    rootCause: rootCauseAnalysis(logs)
  };
}

export { anomalyDetection, templateMining, rootCauseAnalysis, isolationForest, dbscanClustering, timeSeriesAnomaly, logCorrelation, generateAdvancedReport };