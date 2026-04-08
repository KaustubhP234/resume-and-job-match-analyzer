// ── NLP Utilities ──────────────────────────────────────────────────────────

const STOP_WORDS = new Set([
  'and','the','for','are','with','that','have','this','from','your',
  'will','been','also','more','its','their','you','our','not','but',
  'can','all','has','was','they','use','using','used','work','team',
  'ability','strong','experience','skills','knowledge','understanding',
  'based','about','able','must','each','into','over','such','than',
  'then','when','where','who','how','what','which','some','any','out',
]);

const SECTION_HEADERS = [
  'summary','objective','profile','experience','work history',
  'skills','technical skills','education','certifications',
  'projects','achievements','awards','languages','interests',
];

const ATS_POWER_WORDS = [
  'achieved','improved','increased','reduced','led','managed',
  'developed','designed','implemented','delivered','built',
  'launched','optimized','automated','collaborated','mentored',
  'spearheaded','streamlined','generated','coordinated','resolved',
  'established','initiated','transformed','accelerated','enhanced',
];

// ── Token cleaner ──────────────────────────────────────────────────────────
function cleanTokens(text) {
  const words = text.toLowerCase().match(/\b[a-zA-Z][a-zA-Z+#.]{2,}\b/g) || [];
  return words.filter(w => !STOP_WORDS.has(w));
}

// ── TF-IDF cosine similarity ───────────────────────────────────────────────
function cosineSimilarity(text1, text2) {
  if (!text1.trim() || !text2.trim()) return 0;

  const t1 = cleanTokens(text1);
  const t2 = cleanTokens(text2);

  const vocab = new Set([...t1, ...t2]);
  const tf = (tokens, word) => tokens.filter(t => t === word).length / tokens.length;

  let dot = 0, mag1 = 0, mag2 = 0;
  for (const word of vocab) {
    const v1 = tf(t1, word);
    const v2 = tf(t2, word);
    dot  += v1 * v2;
    mag1 += v1 * v1;
    mag2 += v2 * v2;
  }
  const denom = Math.sqrt(mag1) * Math.sqrt(mag2);
  return denom === 0 ? 0 : Math.round((dot / denom) * 10000) / 100;
}

// ── Section splitter ───────────────────────────────────────────────────────
function splitSections(text) {
  const sections = {};
  let current = 'Summary';
  sections[current] = [];

  for (const line of text.split('\n')) {
    const ll = line.trim().toLowerCase();
    const matched = SECTION_HEADERS.find(h => ll.includes(h) && ll.length < 40);
    if (matched) {
      current = matched.charAt(0).toUpperCase() + matched.slice(1);
      sections[current] = [];
    } else {
      (sections[current] = sections[current] || []).push(line.trim());
    }
  }
  return Object.fromEntries(
    Object.entries(sections).map(([k, v]) => [k, v.join(' ').trim()]).filter(([, v]) => v)
  );
}

// ── Keyword analysis ──────────────────────────────────────────────────────
function keywordAnalysis(resumeText, jobText) {
  const resumeTokens = new Set(cleanTokens(resumeText));
  const jobTokens    = cleanTokens(jobText);

  const freq = {};
  for (const t of jobTokens) freq[t] = (freq[t] || 0) + 1;

  const matched = [...resumeTokens].filter(t => freq[t]);
  const missingRanked = Object.entries(freq)
    .filter(([w]) => !resumeTokens.has(w))
    .sort((a, b) => b[1] - a[1])
    .slice(0, 20)
    .map(([word, f]) => ({ word, freq: f }));

  return {
    matched,
    missingRanked,
    matchRate: Math.round(matched.length / Math.max(Object.keys(freq).length, 1) * 100),
  };
}

// ── ATS scorer ────────────────────────────────────────────────────────────
function atsScore(text) {
  let score = 0;
  const details = {};
  const lower = text.toLowerCase();
  const words = text.split(/\s+/);

  // Word count
  const wc = words.length;
  if (wc >= 300 && wc <= 900) { score += 20; details['Word Count'] = { icon: '✅', note: `${wc} words – ideal` }; }
  else { score += 5; details['Word Count'] = { icon: '⚠️', note: `${wc} words – aim for 400–800` }; }

  // Email
  const hasEmail = /[\w.\-+]+@[\w\-]+\.\w+/.test(text);
  score += hasEmail ? 15 : 0;
  details['Contact Email'] = hasEmail ? { icon: '✅', note: 'Detected' } : { icon: '❌', note: 'Missing' };

  // Phone
  const hasPhone = /\d{10}/.test(text);
  score += hasPhone ? 10 : 0;
  details['Phone Number'] = hasPhone ? { icon: '✅', note: 'Detected' } : { icon: '❌', note: 'Missing' };

  // Action verbs
  const foundPower = ATS_POWER_WORDS.filter(w => lower.includes(w));
  const pwScore = Math.min(25, foundPower.length * 3);
  score += pwScore;
  details['Action Verbs'] = {
    icon: pwScore > 15 ? '✅' : '⚠️',
    note: `${foundPower.length} found: ${foundPower.slice(0, 5).join(', ')}`,
  };

  // Sections
  const foundSec = SECTION_HEADERS.filter(h => lower.includes(h));
  const secScore = Math.min(20, foundSec.length * 4);
  score += secScore;
  details['Resume Sections'] = {
    icon: secScore >= 16 ? '✅' : '⚠️',
    note: `Found: ${foundSec.map(s => s.charAt(0).toUpperCase() + s.slice(1)).join(', ')}`,
  };

  // Formatting
  const hasTables = text.includes('|') || text.includes('│');
  score += hasTables ? 0 : 10;
  details['ATS Formatting'] = hasTables
    ? { icon: '⚠️', note: 'Table-like structure detected – ATS may misparse' }
    : { icon: '✅', note: 'Clean text formatting' };

  return { total: Math.min(score, 100), details };
}

// ── Extract basic contact ─────────────────────────────────────────────────
function extractContactInfo(text) {
  const lines = text.split('\n').map(l => l.trim()).filter(Boolean);
  return {
    name:     lines[0] || '',
    email:    (text.match(/[\w.\-+]+@[\w\-]+\.\w+/) || [])[0] || '',
    phone:    (text.match(/(?:\+91[\s-]?)?[6-9]\d{9}|\+\d[\d\s\-]{9,}/) || [])[0] || '',
    linkedin: (text.match(/linkedin\.com\/in\/[\w\-]+/i) || [])[0] || '',
    github:   (text.match(/github\.com\/[\w\-]+/i) || [])[0] || '',
  };
}

// ── Top keywords from text ────────────────────────────────────────────────
function topKeywords(text, n = 8) {
  const freq = {};
  for (const t of cleanTokens(text)) freq[t] = (freq[t] || 0) + 1;
  return Object.entries(freq).sort((a, b) => b[1] - a[1]).slice(0, n).map(([w]) => w);
}

module.exports = {
  cosineSimilarity,
  splitSections,
  keywordAnalysis,
  atsScore,
  extractContactInfo,
  topKeywords,
};
