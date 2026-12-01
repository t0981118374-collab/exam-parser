function createExamParser() {
  'use strict';
  const VERSION = '0.2.0';
  const T_1LC = 'Trắc nghiệm 1 lựa chọn';
  const T_NLC = 'Trắc nghiệm nhiều lựa chọn';
  const T_TF = 'Trắc nghiệm đúng sai';
  const T_SHORT = 'Trắc nghiệm trả lời ngắn';
  // 6 chế độ: {văn bản thường | markdown} x {tự động | tự động + đánh dấu | đánh dấu}
  const MODES = ['auto', 'mixed', 'tag', 'md-auto', 'md-mixed', 'md-tag'];

  const DEFAULT_CONFIG = {
    questionPattern: '^(?:câu|question|q|c)\\s{0,4}(\\d+)\\s{0,4}[:\\.\\-\\s)]',
    optionPattern: '^[ \\t]{0,4}([A-D])[ \\t]{0,4}[:\\.\\)\\-\\s]\\s*(.*)',
    answerPattern: '(?:đáp án|chọn|đáp án đúng|key|answer|ans)[:\\s\\-]*([A-D])',
    explanationPattern: '^(?:giải thích|lời giải|hướng dẫn|explanation)[:\\s\\-]*',
    endPattern: '^(?:\\s*[-=*]*\\s*(?:hết|kết thúc|the end)\\s*[-=*]*|\\-{3,}|\\={3,})\\s*$',
  };

  // ============ MARKDOWN -> VĂN BẢN THƯỜNG ============
  const PH = { esc: '\uE000', tagO1: '\uE001', tagO2: '\uE002', tagC1: '\uE003', tagC2: '\uE004', img1: '\uE010', img2: '\uE011', esc2: '\uE005' };

  function markdownToText(md) {
    let t = String(md).replace(/\r\n?/g, '\n');
    const stash = [];
    // 1. Giữ nguyên ảnh
    t = t.replace(/!\[[^\]\n]*\]\([^)\n]*\)(?:\{[^}\n]*\})?/g, (s) => {
      stash.push(s);
      return PH.img1 + (stash.length - 1) + PH.img2;
    });
    // 2. Thẻ đánh dấu (kể cả khi bị escape kiểu \#\*\<đ\*\#)
    t = t.replace(/\\?#\\?\*\\?<\s*(1lc|nlc|đ|tl)\s*\\?\*\\?#/gi, (_, c) => PH.tagO1 + c.toLowerCase() + PH.tagO2);
    t = t.replace(/\\?#\\?\*\\?\s*(1lc|nlc|đ|tl)\s*\\?>\\?\*\\?#/gi, (_, c) => PH.tagC1 + c.toLowerCase() + PH.tagC2);
    // 3. Ngắt dòng cứng và ký tự escape
    t = t.replace(/\\\n/g, '\n');
    t = t.replace(/\\([\\`*_{}\[\]()#+\-.!|<>~$"'=:,;%&@^])/g, (_, c) => PH.esc + c.charCodeAt(0) + PH.esc2);

    const out = [];
    for (let line of t.split('\n')) {
      if (/^\s*([-*_])(?:\s*\1){2,}\s*$/.test(line)) { out.push('---'); continue; }
      if (/^\s*\+[-=+:]+\+\s*$/.test(line)) continue;
      if (/^\s*\|/.test(line) || /\|\s*$/.test(line)) {
        if (/^[\s|:\-+=]+$/.test(line)) continue;
        line = line.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map((c) => c.trim()).filter(Boolean).join('\t');
      }
      line = line.replace(/^\s{0,3}#{1,6}\s+/, '');
      line = line.replace(/^\s*(?:>\s?)+/, '');
      line = line.replace(/^\s*[-*+]\s+/, '');
      line = line.replace(/\[([^\]]*)\]\([^)]*\)/g, '$1');
      line = line.replace(/\[([^\]]*)\]\{[^}]*\}/g, '$1');
      line = line.replace(/<br\s*\/?>/gi, '\n');
      line = line.replace(/<\/?(?:p|div|span|u|b|i|strong|em|sup|sub|a|font|center|s|strike|mark)\b[^>]*>/gi, '');
      line = line.replace(/`+([^`\n]+)`+/g, '$1');
      for (let k = 0; k < 2; k++) {
        line = line.replace(/\*\*(?=\S)([^\n]*?\S)\*\*/g, '$1');
        line = line.replace(/__(?=[^\s_])([^\n]*?[^\s_])__/g, '$1');
        line = line.replace(/~~(?=\S)([^\n]*?\S)~~/g, '$1');
        line = line.replace(/(^|[^\w*])\*(?=[^\s*])([^*\n]*?[^\s*])\*(?![\w*])/g, '$1$2');
        line = line.replace(/(^|[^\w_])_(?=[^\s_])([^_\n]*?[^\s_])_(?![\w_])/g, '$1$2');
      }
      out.push(line);
    }
    return out.join('\n')
      .replace(new RegExp(PH.tagO1 + '([^' + PH.tagO2 + ']+)' + PH.tagO2, 'g'), '#*<$1*#')
      .replace(new RegExp(PH.tagC1 + '([^' + PH.tagC2 + ']+)' + PH.tagC2, 'g'), '#*$1>*#')
      .replace(new RegExp(PH.img1 + '(\\d+)' + PH.img2, 'g'), (_, n) => stash[+n])
      .replace(new RegExp(PH.esc + '(\\d+)' + PH.esc2, 'g'), (_, n) => String.fromCharCode(+n));
  }

  function looksLikeMarkdown(text) {
    const s = String(text);
    let score = 0;
    if (/^#{1,6}\s+\S/m.test(s)) score++;
    if (/\*\*[^*\n]+\*\*/.test(s)) score++;
    if (/^\s*\|.*\|\s*$/m.test(s)) score++;
    if (/\\[.()*_#]/.test(s)) score++;
    if (/^\s*[-*+]\s+\S/m.test(s)) score++;
    if (/!\[[^\]]*\]\([^)]*\)/.test(s)) score++;
    return score >= 2;
  }

  // ============ CHUẨN HÓA 10 BƯỚC ============
  function normalizeLines(text) {
    let t = String(text);
    t = t.replace(/^\uFEFF/, '');
    t = t.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '');
    t = t.replace(/[\u200B\u200C\u200D\u2060\uFEFF]/g, '');
    t = t.replace(/[\uFFFC\u00AD]/g, '');
    t = t.replace(/\r\n|\r|\u0085|\u2028|\u2029/g, '\n');
    t = t.replace(/[\u00A0\u1680\u2000-\u200A\u202F\u205F\u3000]/g, ' ');
    t = t.replace(/ {2,}/g, ' ');
    t = t.normalize('NFC');
    t = t.replace(/[\u201C\u201D]/g, '"').replace(/[\u2018\u2019]/g, "'").replace(/[\u2010\u2011\u2012\u2013\u2014\u2212]/g, '-');
    return t.split('\n').map((l) => l.trim()).filter((l) => l !== '');
  }

  // ============ QUY TẮC CỐ ĐỊNH ============
  function buildRules(cfg) {
    const mk = (p) => new RegExp(p, 'i');
    return {
      q: mk(cfg.questionPattern), opt: mk(cfg.optionPattern), ans: mk(cfg.answerPattern),
      exp: mk(cfg.explanationPattern), end: mk(cfg.endPattern),
      passage: /^(?:đọc\s+(?:đoạn\s+)?(?:thông\s+tin|văn\s+bản|đoạn\s+trích|dữ\s+liệu|tình\s+huống)\s+(?:sau\s+)?(?:và\s+)?trả\s+lời\s+(?:các\s+)?câu\s+hỏi\s+([\d\s,\-vàđến]+))/i,
      section: /^\s*(PHẦN\s+(?:I[VX]|V?I{0,3}|\d+|[A-Z])|PART\s+(?:I[VX]|V?I{0,3}|\d+)|Phần\s+(?:[1-9]\d*|một|nhất|hai|nhì|ba|bốn|tư|năm|sáu|bảy|tám|chín|mười|I[VX]|V?I{0,3}))(?:\s*\([^)]+\))?[:\.\-\s]+(.*)/i,
      shortAns: /(?:đáp án|đáp số|đáp án đúng|key|answer|ans)[:\.\s\-]+(.*)/i,
      shortLoose: /(?:đáp\s*án|đáp\s*số|kết\s*quả|key|ans|đúng|trả\s*lời|lời\s*giải|đáp\s*án\s*đúng)[:\.\s\-=]+(.*)/i,
      shortSingle: /^(?:[A-D]|đáp án|đáp số)[\.\s\:\-]+\s*(.*)/i,
      shortStrict: /^(?:đáp án đúng|đáp số|đáp án|key|answer)[:\s\-]+(.*)/i,
      titleKw: /(?:đề\s+thi|đề\s+kiểm\s+tra|kiểm\s+tra|kỳ\s+thi|bài\s+thi|khảo\s+sát|thi\s+thử|bài\s+kiểm\s+tra|thi\s+học\s+kỳ|thi\s+giữa\s+kỳ)/i,
      school: /(?:trường|thpt|thcs|tiểu\s+học|đại\s+học|trung\s+học)/i,
      dept: /(?:sở\s+gd|phòng\s+gd|bộ\s+giáo\s+dục)/i,
      tagOpen: /^#\*<(1lc|nlc|đ|tl)\*#(.*)/i,
      tagClose: /^#\*(1lc|nlc|đ|tl)>\*#(.*)/i,
      autoHdr: /^(?:phần|bài|part)\s+(?:[ivx]+|\d+)\b/i,
    };
  }

  const hasAny = (s, ks) => ks.some((k) => s.includes(k));

  function detectTypeOpt(line) {
    const l = line.toLowerCase();
    if (hasAny(l, ['đúng sai', 'đúng/sai', 'đúng hoặc sai', 'đúng hay sai', 'true false', 'true/false'])) return T_TF;
    if (hasAny(l, ['trả lời ngắn', 'điền khuyết', 'điền vào chỗ trống', 'short answer', 'điền số', 'điền kết quả', 'điền từ', 'tự luận', 'tựa luận', 'essay'])) return T_SHORT;
    if (hasAny(l, ['nhiều đáp án', 'chọn nhiều', 'nhiều lựa chọn đúng'])) return T_NLC;
    if (hasAny(l, ['trắc nghiệm', 'lựa chọn'])) return T_1LC;
    return null;
  }
  const isMcq = (t) => t === T_1LC || t === T_NLC;
  const tagType = (c) => ({ nlc: T_NLC, 'đ': T_TF, tl: T_SHORT }[c.toLowerCase()] || T_1LC);

  function estimateLevel(stem) {
    const s = stem.toLowerCase();
    if (hasAny(s, ['biết', 'là gì', 'nêu'])) return 'Nhận biết';
    if (hasAny(s, ['tại sao', 'giải thích', 'phân biệt', 'hiểu'])) return 'Thông hiểu';
    if (hasAny(s, ['tính', 'áp dụng', 'giá trị'])) return 'Vận dụng';
    if (hasAny(s, ['tối ưu', 'so sánh', 'đánh giá'])) return 'Vận dụng cao';
    return 'Thông hiểu';
  }

  // ============ BƯỚC XÁC ĐỊNH PHẦN & LOẠI CÂU HỎI ============
  // Ưu tiên: thẻ đánh dấu > tiêu đề tự động > mặc định 1lc
  function prepare(r, lines, base) {
    const useTag = base !== 'auto', useAuto = base !== 'tag';
    const out = { lines: [], types: [], known: [] };
    let tag = null, autoT = null;
    for (const line of lines) {
      let text = line, m;
      if ((m = r.tagOpen.exec(line))) {
        if (useTag) tag = tagType(m[1]);
        const title = (m[2] || '').split('\t')[0].trim();
        if (!title) continue;
        text = title;
      } else if ((m = r.tagClose.exec(line))) {
        if (useTag) tag = null;
        const rest = (m[2] || '').trim();
        if (!rest) continue;
        text = rest;
      } else if (useAuto && r.autoHdr.test(line) && !r.q.test(line)) {
        const t = detectTypeOpt(line);
        if (t) autoT = t;
      }
      const ty = tag || autoT;
      out.lines.push(text);
      out.types.push(ty || T_1LC);
      out.known.push(!!ty);
    }
    return out;
  }

  // ============ TRÍCH PHƯƠNG ÁN / QUÉT LẠI ============
  function extractOptionsFromLine(r, line) {
    const m = r.opt.exec(line);
    if (!m) return null;
    let curKey = m[1].toUpperCase();
    const rest = m[2] || '';
    const out = [];
    let curStart = 0, mm;
    const re = /(?:[ \t]{3,}|\t)([A-D])[ \t]{0,4}[:\.\)\-\s]\s*/gi;
    while ((mm = re.exec(rest)) !== null) {
      out.push({ key: curKey, content: rest.slice(curStart, mm.index).trim() });
      curKey = mm[1].toUpperCase();
      curStart = mm.index + mm[0].length;
    }
    out.push({ key: curKey, content: rest.slice(curStart).trim() });
    return out;
  }

  const scanLoose = (t) => [...t.matchAll(/([A-Da-d])[\.\)]\s*([\s\S]*?)(?=(?:[ \t]*[A-Da-d][\.\)])|$|\r?\n)/gi)]
    .map((m) => ({ key: m[1].toUpperCase(), content: (m[2] || '').trim() }));
  const scanStrict = (t) => [...t.matchAll(/(?:^[ \t]{0,4}|[ \t]{3,}|\t)([A-Da-d])[\.\)]\s*([\s\S]*?)(?=(?:(?:[ \t]{3,}|\t)[A-Da-d][\.\)])|$|\r?\n)/gi)]
    .map((m) => ({ key: m[1].toUpperCase(), content: (m[2] || '').trim() }));

  const collect = (re, lines) => lines.map((l) => re.exec(l)).filter(Boolean).map((m) => (m[1] || '').trim()).filter((s) => s);

  function extractNumbers(s) {
    const m = /(\d+)\s*(?:-|đến)\s*(\d+)/i.exec(s);
    if (m) {
      const a = +m[1], b = +m[2];
      if (b >= a && b - a < 100) { const o = []; for (let i = a; i <= b; i++) o.push(i); return o; }
    }
    return [...new Set((s.match(/\d+/g) || []).map(Number))];
  }

  // ============ MÁY TRẠNG THÁI ============
  function runMachine(r, lines, types, known) {
    const questions = [], passages = [], warnings = [];
    let cur = null, raw = [], field = 'none', optKey = null;
    let secName = '', secDesc = '', secType = T_1LC, pending = null, activePassage = null;

    function closePending() {
      if (!pending) return null;
      const ps = { id: 'passage_' + (passages.length + 1), headerText: pending.header, text: pending.lines.join('\n'), questionNumbers: pending.nums };
      pending = null;
      passages.push(ps);
      return ps;
    }

    function finalize() {
      field = 'none'; optKey = null;
      if (!cur) return;
      const q = cur; cur = null;
      const rawL = raw; raw = [];
      q.stem = q.stem.trim(); q.explanation = q.explanation.trim();
      q.options.forEach((o) => { o.content = o.content.trim(); });
      const label = 'Câu ' + q.number;
      if (q.questionType === T_SHORT) {
        let found = collect(r.shortAns, rawL);
        if (!found.length) found = collect(r.shortLoose, rawL);
        if (!found.length) found = collect(r.shortSingle, rawL);
        if (!found.length && q.options.length === 1) found = [q.options[0].content];
        if (found.length > 1) {
          const strict = collect(r.shortStrict, rawL);
          if (strict.length) found = strict;
          if (found.length > 1) warnings.push(label + ': có ' + found.length + ' đáp án');
        }
        if (found.length) q.correctAnswer = found[0];
        else if (!q.correctAnswer) warnings.push(label + ': thiếu đáp án');
      } else if (isMcq(q.questionType)) {
        const joined = rawL.join('\n');
        if (q.options.length < 4) {
          const f = scanLoose(joined);
          if (f.length > q.options.length) q.options = f.map((o) => ({ ...o, isCorrect: false }));
        } else if (q.options.length > 4) {
          const f = scanStrict(joined);
          if (f.length && f.length < q.options.length) q.options = f.map((o) => ({ ...o, isCorrect: false }));
        }
        if (q.options.length !== 4) warnings.push(label + ': có ' + q.options.length + ' phương án (cần 4)');
        if (!q.correctAnswer) warnings.push(label + ': thiếu đáp án');
        else {
          const ca = q.correctAnswer.toUpperCase();
          let hit = false;
          q.options.forEach((o) => { if (o.key.toUpperCase() === ca) { o.isCorrect = true; hit = true; } });
          if (!hit) warnings.push(label + ": đáp án '" + ca + "' không khớp phương án nào");
        }
      }
      q.level = estimateLevel(q.stem);
      q.rawText = rawL.join('\n');
      questions.push(q);
    }

    function feed(idx, line) {
      secType = types[idx];
      let m;
      if ((m = r.passage.exec(line))) {
        finalize(); closePending();
        pending = { header: line, nums: extractNumbers(m[1] || ''), lines: [] };
        return;
      }
      if ((m = r.section.exec(line))) {
        finalize();
        secName = (m[1] || '').trim(); secDesc = (m[2] || '').trim();
        return;
      }
      if (r.end.test(line)) { finalize(); return; }
      if ((m = r.q.exec(line))) {
        finalize();
        const ps = closePending();
        if (ps) activePassage = ps;
        const number = m[1] || '';
        const q = {
          id: 'q_regex_' + questions.length, number, stem: line.slice(m.index + m[0].length).trim(),
          options: [], correctAnswer: '', explanation: '', level: '', rawText: '',
          sectionName: secName, questionType: secType, sectionDescription: secDesc,
        };
        if (activePassage && /^\d+$/.test(number)) {
          if (activePassage.questionNumbers.includes(+number)) { q.passageId = activePassage.id; q.passageText = activePassage.text; }
          else activePassage = null;
        }
        if (!known[idx]) warnings.push('Câu ' + number + ': chưa xác định loại phần, dùng mặc định 1lc');
        cur = q; raw = [line]; field = 'stem';
        return;
      }
      if (!cur) { if (pending) pending.lines.push(line); return; }
      raw.push(line);
      if (secType === T_SHORT) {
        if ((m = r.shortAns.exec(line))) { cur.correctAnswer = (m[1] || '').trim(); field = 'none'; return; }
      } else if ((m = r.ans.exec(line))) {
        const rest = line.slice(m.index + m[0].length).replace(/^[\s.:),;\-]+/, '');
        cur.correctAnswer = m[1].toUpperCase();
        if (rest) { cur.explanation = rest; field = 'explanation'; } else field = 'none';
        return;
      }
      if ((m = r.exp.exec(line))) {
        cur.explanation = line.slice(m.index + m[0].length).trim();
        field = 'explanation';
        return;
      }
      const opts = extractOptionsFromLine(r, line);
      if (opts) {
        opts.forEach((o) => cur.options.push({ key: o.key, content: o.content, isCorrect: false }));
        optKey = opts[opts.length - 1].key; field = 'option';
        return;
      }
      if (field === 'option') {
        const o = [...cur.options].reverse().find((x) => x.key === optKey);
        if (o) o.content += '\n' + line;
      } else if (field === 'explanation') {
        cur.explanation += (cur.explanation ? '\n' : '') + line;
      } else cur.stem += '\n' + line;
    }

    lines.forEach((l, i) => feed(i, l));
    finalize();
    return { questions, passages, warnings };
  }

  // ============ HÀM CHÍNH ============
  function parse(text, opts) {
    if (typeof opts === 'string') opts = { mode: opts };
    opts = opts || {};
    const t0 = Date.now();
    const mode = String(opts.mode || 'mixed').toLowerCase();
    if (!MODES.includes(mode)) throw new Error('mode không hợp lệ: ' + mode + ' (' + MODES.join(' | ') + ')');
    const isMd = mode.startsWith('md-');
    const base = isMd ? mode.slice(3) : mode;
    const cfg = Object.assign({}, DEFAULT_CONFIG, opts.config || {});
    const r = buildRules(cfg);

    const src = isMd ? markdownToText(text) : String(text);
    const prep = prepare(r, normalizeLines(src), base);
    const lines = prep.lines;

    let firstIdx = lines.findIndex((l) => r.q.test(l) || r.section.test(l) || r.passage.test(l));
    if (firstIdx < 0) firstIdx = lines.length;
    const header = lines.slice(0, firstIdx);
    let ti = header.findIndex((l) => r.titleKw.test(l));
    if (ti < 0) ti = header.findIndex((l) => l && !r.passage.test(l));
    let examTitle, schoolName, departmentName;
    if (ti >= 0) {
      examTitle = header[ti];
      for (const l of header.slice(ti + 1)) {
        if (schoolName === undefined && r.school.test(l)) schoolName = l;
        if (departmentName === undefined && r.dept.test(l)) departmentName = l;
      }
    }

    const res = runMachine(r, lines, prep.types, prep.known);
    const ok = res.questions.filter((q) => (q.questionType === T_SHORT ? !!q.correctAnswer : q.questionType === T_TF ? q.options.length > 0 : q.options.length === 4 && !!q.correctAnswer)).length;
    const metrics = { totalQuestions: res.questions.length, parsedSuccessfully: ok, warnings: res.warnings, durationMs: Date.now() - t0, mode };
    if (examTitle !== undefined) metrics.examTitle = examTitle;
    if (schoolName !== undefined) metrics.schoolName = schoolName;
    if (departmentName !== undefined) metrics.departmentName = departmentName;
    return { questions: res.questions, passages: res.passages, metrics };
  }

  function normalizeText(text, opts) {
    const md = opts && String(opts.mode || '').startsWith('md-');
    return normalizeLines(md ? markdownToText(text) : text).join('\n');
  }

  return { parse, normalizeText, markdownToText, looksLikeMarkdown, MODES, VERSION, DEFAULT_CONFIG };
}

if (typeof module === 'object' && module.exports) { module.exports = createExamParser(); }
else { (typeof globalThis !== 'undefined' ? globalThis : window).ExamParser = createExamParser(); }
