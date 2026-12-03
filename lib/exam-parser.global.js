/* ExamParser Library (JS thuần - không cần biên dịch) | Sinh từ src/lib/regexParser.ts */
var ExamParser = (() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __name = (target, value) => __defProp(target, "name", { value, configurable: true });
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // src/library/index.ts
  var index_exports = {};
  __export(index_exports, {
    DEFAULT_CONFIG: () => DEFAULT_CONFIG,
    DEFAULT_PARSER_CONFIG: () => DEFAULT_PARSER_CONFIG,
    MODES: () => MODES,
    PASSAGE_HEADER_REGEX: () => PASSAGE_HEADER_REGEX2,
    SECTION_HEADER_REGEX: () => SECTION_HEADER_REGEX2,
    T_1LC: () => T_1LC,
    T_NLC: () => T_NLC,
    T_SHORT: () => T_SHORT,
    T_TF: () => T_TF,
    VERSION: () => VERSION,
    analyzeLines: () => analyzeLines,
    default: () => index_default,
    detectQuestionType: () => detectQuestionType2,
    explainRegexInVietnamese: () => explainRegexInVietnamese,
    extractOptionsFromLine: () => extractOptionsFromLine2,
    extractQuestionNumbersFromPassageHeader: () => extractQuestionNumbersFromPassageHeader2,
    looksLikeMarkdown: () => looksLikeMarkdown,
    markdownToText: () => markdownToText,
    normalizeText: () => normalizeText,
    normalizeVietnameseText: () => normalizeVietnameseText2,
    parse: () => parse,
    parseCore: () => parseCore,
    parseWithRegex: () => parseWithRegex,
    renderRichText: () => renderRichText,
    runLoopPipeline: () => runLoopPipeline
  });

  // src/lib/regexParser.ts
  var PASSAGE_HEADER_REGEX = /^(?:đọc\s+(?:đoạn\s+)?(?:thông\s+tin|văn\s+bản|đoạn\s+trích|dữ\s+liệu|tình\s+huống)\s+(?:sau\s+)?(?:và\s+)?trả\s+lời\s+(?:các\s+)?câu\s+hỏi\s+([\d\s,\-vàđến]+))/i;
  function extractQuestionNumbersFromPassageHeader(numbersPart) {
    const nums = [];
    if (!numbersPart) return nums;
    const rangeMatch = numbersPart.match(/(\d+)\s*(?:-|đến)\s*(\d+)/i);
    if (rangeMatch) {
      const start = parseInt(rangeMatch[1], 10);
      const end = parseInt(rangeMatch[2], 10);
      if (!isNaN(start) && !isNaN(end) && start <= end && end - start < 100) {
        for (let i = start; i <= end; i++) {
          nums.push(i);
        }
        return nums;
      }
    }
    const matches = numbersPart.match(/\d+/g);
    if (matches) {
      for (const m of matches) {
        const val = parseInt(m, 10);
        if (!isNaN(val) && !nums.includes(val)) {
          nums.push(val);
        }
      }
    }
    return nums;
  }
  __name(extractQuestionNumbersFromPassageHeader, "extractQuestionNumbersFromPassageHeader");
  function extractOptionsFromLine(line, config) {
    let firstOptRegex;
    try {
      firstOptRegex = new RegExp(config.optionPattern, "i");
    } catch {
      return null;
    }
    const firstMatch = line.match(firstOptRegex);
    if (!firstMatch) {
      return null;
    }
    const firstKey = firstMatch[1].toUpperCase();
    const restOfLine = firstMatch[2] ? firstMatch[2] : "";
    const results = [];
    results.push({ key: firstKey, content: "" });
    const inlineOptRegex = /(?:[ \t]{3,}|\t)([A-D])[ \t]{0,4}[:\.\)\-\s]\s*/gi;
    let match;
    const matches = [];
    while ((match = inlineOptRegex.exec(restOfLine)) !== null) {
      matches.push({
        key: match[1].toUpperCase(),
        start: match.index,
        end: inlineOptRegex.lastIndex
      });
    }
    if (matches.length === 0) {
      results[0].content = restOfLine.trim();
    } else {
      results[0].content = restOfLine.substring(0, matches[0].start).trim();
      for (let i = 0; i < matches.length; i++) {
        const currentMatch = matches[i];
        const nextMatch = matches[i + 1];
        const contentStart = currentMatch.end;
        const contentEnd = nextMatch ? nextMatch.start : restOfLine.length;
        results.push({
          key: currentMatch.key,
          content: restOfLine.substring(contentStart, contentEnd).trim()
        });
      }
    }
    return results;
  }
  __name(extractOptionsFromLine, "extractOptionsFromLine");
  function detectQuestionType(text) {
    const normalized = text.toLowerCase();
    if (normalized.includes("\u0111\xFAng sai") || normalized.includes("\u0111\xFAng ho\u1EB7c sai") || normalized.includes("\u0111\xFAng hay sai") || normalized.includes("true false") || normalized.includes("true/false")) {
      return "Tr\u1EAFc nghi\u1EC7m \u0111\xFAng sai";
    }
    if (normalized.includes("tr\u1EA3 l\u1EDDi ng\u1EAFn") || normalized.includes("\u0111i\u1EC1n khuy\u1EBFt") || normalized.includes("\u0111i\u1EC1n v\xE0o ch\u1ED7 tr\u1ED1ng") || normalized.includes("short answer") || normalized.includes("\u0111i\u1EC1n s\u1ED1") || normalized.includes("\u0111i\u1EC1n k\u1EBFt qu\u1EA3") || normalized.includes("\u0111i\u1EC1n t\u1EEB") || normalized.includes("t\u1EF1 lu\u1EADn") || normalized.includes("essay")) {
      return "Tr\u1EAFc nghi\u1EC7m tr\u1EA3 l\u1EDDi ng\u1EAFn";
    }
    return "Tr\u1EAFc nghi\u1EC7m nhi\u1EC1u l\u1EF1a ch\u1ECDn";
  }
  __name(detectQuestionType, "detectQuestionType");
  var SECTION_HEADER_REGEX = /^\s*(PHẦN\s+(?:I[VX]|V?I{0,3}|\d+|[A-Z])|PART\s+(?:I[VX]|V?I{0,3}|\d+)|Phần\s+(?:[1-9]\d*|một|nhất|hai|nhì|ba|bốn|tư|năm|sáu|bảy|tám|chín|mười|I[VX]|V?I{0,3}))(?:\s*\([^)]+\))?[:\.\-\s]+(.*)/i;
  function normalizeVietnameseText(text) {
    text = text.replace(/^\uFEFF/, "");
    text = text.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F]/g, "");
    text = text.replace(/[\u200B\u200C\u200D\u2060\uFEFF]/g, "");
    text = text.replace(/[\uFFFC\u00AD]/g, "");
    text = text.replace(/\r\n|\r|\u0085|\u2028|\u2029|\u000B|\u000C/g, "\n");
    text = text.replace(/[\u00A0\u1680\u2000-\u200A\u202F\u205F\u3000]/g, " ");
    text = text.replace(/ {2,}/g, " ");
    text = text.normalize("NFC");
    text = text.replace(/[\u201C\u201D]/g, '"').replace(/[\u2018\u2019]/g, "'").replace(/[\u2010\u2011\u2012\u2013\u2014\u2212]/g, "-");
    text = text.split("\n").map((line) => line.trim()).filter((line) => line !== "").join("\n");
    return text;
  }
  __name(normalizeVietnameseText, "normalizeVietnameseText");
  function analyzeLines(text, config) {
    const normalizedText = normalizeVietnameseText(text);
    const lines = normalizedText.split("\n");
    const analysis = [];
    let qRegex;
    let optRegex;
    let ansRegex;
    let expRegex;
    let endRegex;
    try {
      qRegex = new RegExp(config.questionPattern, "i");
      optRegex = new RegExp(config.optionPattern, "i");
      ansRegex = new RegExp(config.answerPattern, "i");
      expRegex = new RegExp(config.explanationPattern, "i");
      endRegex = new RegExp(config.endPattern || "^(?:h\u1EBFt|k\u1EBFt th\xFAc|the end|ch\xFAc c\xE1c em|gi\xE1o vi\xEAn|\\-{3,}|\\={3,})[:\\s\\-]*", "i");
    } catch (err) {
      return lines.map((line, idx) => ({
        lineNum: idx + 1,
        text: line,
        classification: "ignored",
        assignedToQuestion: "Kh\xF4ng c\xF3",
        matchDetails: `L\u1ED7i Regex: ${err.message}`
      }));
    }
    let currentQuestionNum = "";
    let activeField = null;
    let currentOptionKey = null;
    let currentSectionName = "";
    let currentSectionType = "Tr\u1EAFc nghi\u1EC7m nhi\u1EC1u l\u1EF1a ch\u1ECDn";
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const trimmedLine = line.trim();
      if (!trimmedLine) {
        analysis.push({
          lineNum: i + 1,
          text: line,
          classification: "ignored",
          assignedToQuestion: currentQuestionNum ? `C\xE2u ${currentQuestionNum}` : "B\u1ECF qua",
          matchDetails: "D\xF2ng tr\u1ED1ng - b\u1ECF qua kh\xF4ng g\xE1n n\u1ED9i dung"
        });
        continue;
      }
      const secMatch = line.match(SECTION_HEADER_REGEX);
      if (secMatch) {
        currentSectionName = secMatch[1].trim();
        const currentSectionDescription = secMatch[2] ? secMatch[2].trim() : "";
        currentSectionType = detectQuestionType(line);
        currentQuestionNum = "";
        activeField = null;
        currentOptionKey = null;
        analysis.push({
          lineNum: i + 1,
          text: line,
          classification: "ignored",
          assignedToQuestion: "Kh\xF4ng c\xF3",
          matchDetails: `Ph\xE1t hi\u1EC7n m\u1EE5c l\u1EE5c/ph\u1EA7n m\u1EDBi: "${currentSectionName}" (${currentSectionType}) - N\u1ED9i dung: "${currentSectionDescription}"`
        });
        continue;
      }
      const endMatch = line.match(endRegex);
      if (endMatch) {
        currentQuestionNum = "";
        activeField = null;
        currentOptionKey = null;
        analysis.push({
          lineNum: i + 1,
          text: line,
          classification: "ignored",
          assignedToQuestion: "Kh\xF4ng c\xF3",
          matchDetails: `Ph\xE1t hi\u1EC7n ranh gi\u1EDBi K\u1EBFt th\xFAc / D\xF2ng th\u1EEBa: kh\u1EDBp "${endMatch[0]}" (D\u1EEBng gom d\u1EEF li\u1EC7u cho c\xE2u h\u1ECFi)`
        });
        continue;
      }
      const qMatch = line.match(qRegex);
      if (qMatch) {
        const qNum = qMatch[1] || `${analysis.filter((a) => a.classification === "question_start").length + 1}`;
        currentQuestionNum = qNum;
        activeField = "stem";
        analysis.push({
          lineNum: i + 1,
          text: line,
          classification: "question_start",
          assignedToQuestion: `C\xE2u ${currentQuestionNum}`,
          matchDetails: `Ph\xE1t hi\u1EC7n c\xE2u m\u1EDBi b\u1EB1ng Regex: kh\u1EDBp "${qMatch[0]}" (Nh\xF3m s\u1ED1 c\xE2u: ${qNum})`
        });
        continue;
      }
      if (!currentQuestionNum) {
        analysis.push({
          lineNum: i + 1,
          text: line,
          classification: "ignored",
          assignedToQuestion: "Kh\xF4ng c\xF3",
          matchDetails: "D\xF2ng ti\xEAu \u0111\u1EC1/b\u1ECF qua (ch\u01B0a ph\xE1t hi\u1EC7n b\u1EAFt \u0111\u1EA7u c\xE2u h\u1ECFi n\xE0o)"
        });
        continue;
      }
      const ansMatch = line.match(ansRegex);
      if (ansMatch) {
        const key = ansMatch[1].trim().toUpperCase();
        analysis.push({
          lineNum: i + 1,
          text: line,
          classification: "answer",
          assignedToQuestion: `C\xE2u ${currentQuestionNum}`,
          matchDetails: `Ph\xE1t hi\u1EC7n \u0111\xE1p \xE1n \u0111\xFAng b\u1EB1ng Regex: kh\u1EDBp "${ansMatch[0]}" -> \u0110\xE1p \xE1n \u0111\xFAng: [${key}]`
        });
        const afterAnswerText = line.substring(line.indexOf(ansMatch[0]) + ansMatch[0].length).trim();
        if (afterAnswerText.length > 5) {
          activeField = "explanation";
        } else {
          activeField = null;
        }
        continue;
      }
      const expMatch = line.match(expRegex);
      if (expMatch) {
        analysis.push({
          lineNum: i + 1,
          text: line,
          classification: "explanation",
          assignedToQuestion: `C\xE2u ${currentQuestionNum}`,
          matchDetails: `B\u1EAFt \u0111\u1EA7u ph\u1EA7n gi\u1EA3i th\xEDch b\u1EB1ng Regex: kh\u1EDBp "${expMatch[0]}"`
        });
        activeField = "explanation";
        continue;
      }
      const inlineOptions = extractOptionsFromLine(line, config);
      if (inlineOptions) {
        const keys = inlineOptions.map((o) => o.key);
        analysis.push({
          lineNum: i + 1,
          text: line,
          classification: "option",
          assignedToQuestion: `C\xE2u ${currentQuestionNum}`,
          matchDetails: inlineOptions.length > 1 ? `Ph\xE1t hi\u1EC7n c\xE1c ph\u01B0\u01A1ng \xE1n \u0111\u1ED3ng d\xF2ng: ${inlineOptions.map((o) => `[${o.key}]: ${o.content}`).join(" | ")}` : `Ph\xE1t hi\u1EC7n ph\u01B0\u01A1ng \xE1n b\u1EB1ng Regex: kh\u1EDBp nh\xE3n [${keys[0]}]`
        });
        currentOptionKey = keys[keys.length - 1];
        activeField = "option";
        continue;
      }
      let matchDetails = "";
      if (activeField === "stem") {
        matchDetails = "N\u1ED1i ti\u1EBFp n\u1ED9i dung c\xE2u h\u1ECFi (ch\u01B0a kh\u1EDBp d\u1EA5u hi\u1EC7u ph\u01B0\u01A1ng \xE1n hay \u0111\xE1p \xE1n)";
      } else if (activeField === "option" && currentOptionKey) {
        matchDetails = `N\u1ED1i ti\u1EBFp n\u1ED9i dung c\u1EE7a ph\u01B0\u01A1ng \xE1n [${currentOptionKey}]`;
      } else if (activeField === "explanation") {
        matchDetails = "N\u1ED1i ti\u1EBFp n\u1ED9i dung ph\u1EA7n gi\u1EA3i th\xEDch/l\u1EDDi gi\u1EA3i";
      } else {
        matchDetails = "N\u1ED1i ti\u1EBFp n\u1ED9i dung c\xE2u h\u1ECFi (m\u1EB7c \u0111\u1ECBnh)";
      }
      analysis.push({
        lineNum: i + 1,
        text: line,
        classification: "append",
        assignedToQuestion: `C\xE2u ${currentQuestionNum}`,
        matchDetails
      });
    }
    return analysis;
  }
  __name(analyzeLines, "analyzeLines");
  function parseWithRegex(text, config) {
    const startTime = Date.now();
    const normalizedText = normalizeVietnameseText(text);
    const lines = normalizedText.split("\n");
    const questions = [];
    const passages = [];
    const warnings = [];
    const logs = [];
    let activePassage = null;
    let pendingPassageBuffer = null;
    let qRegex;
    let optRegex;
    let ansRegex;
    let expRegex;
    let endRegex;
    try {
      qRegex = new RegExp(config.questionPattern, "i");
      optRegex = new RegExp(config.optionPattern, "i");
      ansRegex = new RegExp(config.answerPattern, "i");
      expRegex = new RegExp(config.explanationPattern, "i");
      endRegex = new RegExp(config.endPattern || "^(?:h\u1EBFt|k\u1EBFt th\xFAc|the end|ch\xFAc c\xE1c em|gi\xE1o vi\xEAn|\\-{3,}|\\={3,})[:\\s\\-]*", "i");
    } catch (err) {
      return {
        questions: [],
        passages: [],
        metrics: {
          totalQuestions: 0,
          parsedSuccessfully: 0,
          warnings: [`L\u1ED7i bi\u1EC3u th\u1EE9c ch\xEDnh quy (Regex Error): ${err.message}`],
          durationMs: Date.now() - startTime
        },
        logs: []
      };
    }
    let currentQuestion = null;
    let activeField = null;
    let currentOptionKey = null;
    let currentRawText = [];
    let currentSectionName = "";
    let currentSectionType = "Tr\u1EAFc nghi\u1EC7m nhi\u1EC1u l\u1EF1a ch\u1ECDn";
    let currentSectionDescription = "";
    const finalizeQuestion = /* @__PURE__ */ __name(() => {
      if (currentQuestion) {
        currentQuestion.rawText = currentRawText.join("\n");
        currentQuestion.stem = currentQuestion.stem.trim();
        currentQuestion.explanation = currentQuestion.explanation.trim();
        currentQuestion.options = currentQuestion.options.map((opt) => ({
          ...opt,
          content: opt.content.trim()
        }));
        if (currentQuestion.questionType === "Tr\u1EAFc nghi\u1EC7m tr\u1EA3 l\u1EDDi ng\u1EAFn") {
          let foundAnswers = [];
          const shortAnsRegex = /(?:đáp án|đáp số|đáp án đúng|key|answer|ans)[:\.\s\-]+(.*)/i;
          for (const rawLine of currentRawText) {
            const match = rawLine.match(shortAnsRegex);
            if (match) {
              const ansVal = match[1].trim();
              if (ansVal && !foundAnswers.includes(ansVal)) {
                foundAnswers.push(ansVal);
              }
            }
          }
          if (foundAnswers.length === 0) {
            const looseShortAnsRegex = /(?:đáp\s*án|đáp\s*số|kết\s*quả|key|ans|đúng|trả\s*lời|lời\s*giải|đáp\s*án\s*đúng)[:\.\s\-\=]+(.*)/i;
            for (const rawLine of currentRawText) {
              const match = rawLine.match(looseShortAnsRegex);
              if (match) {
                const ansVal = match[1].trim();
                if (ansVal && !foundAnswers.includes(ansVal)) {
                  foundAnswers.push(ansVal);
                }
              }
            }
          }
          if (foundAnswers.length === 0) {
            const singleOptRegex = /^(?:[A-D]|đáp án|đáp số)[\.\s\:\-]+\s*(.*)/i;
            for (const rawLine of currentRawText) {
              const match = rawLine.match(singleOptRegex);
              if (match) {
                const ansVal = match[1].trim();
                if (ansVal && !foundAnswers.includes(ansVal)) {
                  foundAnswers.push(ansVal);
                }
              }
            }
          }
          if (foundAnswers.length === 0 && currentQuestion.options.length === 1) {
            const singleOpt = currentQuestion.options[0];
            const ansVal = singleOpt.content ? singleOpt.content.trim() : singleOpt.key;
            if (ansVal) {
              foundAnswers.push(ansVal);
            }
          }
          if (foundAnswers.length > 1) {
            const strictShortAnsRegex = /^(?:đáp án đúng|đáp số|đáp án|key|answer)[:\s\-]+(.*)/i;
            const filteredAnswers = [];
            for (const rawLine of currentRawText) {
              const match = rawLine.match(strictShortAnsRegex);
              if (match) {
                const ansVal = match[1].trim();
                if (ansVal && !filteredAnswers.includes(ansVal)) {
                  filteredAnswers.push(ansVal);
                }
              }
            }
            if (filteredAnswers.length > 0) {
              foundAnswers = filteredAnswers;
            }
          }
          if (foundAnswers.length === 1) {
            currentQuestion.correctAnswer = foundAnswers[0];
            if (currentQuestion.options.length > 0) {
              currentQuestion.options.forEach((opt) => {
                if (opt.content.trim() === currentQuestion.correctAnswer || opt.key === currentQuestion.correctAnswer) {
                  opt.isCorrect = true;
                }
              });
            }
          } else if (foundAnswers.length > 1) {
            currentQuestion.correctAnswer = foundAnswers[0];
            warnings.push(`C\xE2u ${currentQuestion.number}: Ph\xE1t hi\u1EC7n nhi\u1EC1u h\u01A1n 1 \u0111\xE1p \xE1n kh\u1EA3 thi cho c\xE2u h\u1ECFi ng\u1EAFn n\xE0y: ${foundAnswers.join(", ")}.`);
            if (currentQuestion.options.length > 0) {
              currentQuestion.options.forEach((opt) => {
                if (foundAnswers.includes(opt.content.trim()) || foundAnswers.includes(opt.key)) {
                  opt.isCorrect = true;
                }
              });
            }
          } else {
            if (currentQuestion.correctAnswer) {
              foundAnswers.push(currentQuestion.correctAnswer);
            } else {
              warnings.push(`C\xE2u ${currentQuestion.number}: Kh\xF4ng t\xECm th\u1EA5y \u0111\xE1p \xE1n h\u1EE3p l\u1EC7 cho lo\u1EA1i c\xE2u h\u1ECFi ng\u1EAFn n\xE0y.`);
            }
          }
        } else {
          if (currentQuestion.options.length < 4) {
            const fallbackOptions = [];
            for (const rawLine of currentRawText) {
              let isOptionLine = false;
              try {
                const optReg = new RegExp(config.optionPattern, "i");
                const hasAnyOptionMarker = /([A-Da-d])[\.\)]/i.test(rawLine);
                if (optReg.test(rawLine) || hasAnyOptionMarker) {
                  isOptionLine = true;
                }
              } catch {
              }
              if (isOptionLine) {
                const looseRegex = /([A-Da-d])[\.\)]\s*([\s\S]*?)(?=(?:[ \t]*[A-Da-d][\.\)])|$|\r?\n)/gi;
                let match;
                while ((match = looseRegex.exec(rawLine)) !== null) {
                  const key = match[1].toUpperCase();
                  const content = match[2].trim();
                  const existing = fallbackOptions.find((o) => o.key === key);
                  if (!existing) {
                    fallbackOptions.push({
                      key,
                      content,
                      isCorrect: false
                    });
                  } else {
                    existing.content = (existing.content + " " + content).trim();
                  }
                }
              }
            }
            if (fallbackOptions.length > 0) {
              currentQuestion.options = fallbackOptions;
            }
          } else if (currentQuestion.options.length > 4) {
            const strictOptions = [];
            for (const rawLine of currentRawText) {
              let isOptionLine = false;
              try {
                const optReg = new RegExp(config.optionPattern, "i");
                const hasStrictOptionMarker = /(?:^[ \t]{0,4}|[ \t]{3,}|\t)([A-Da-d])[\.\)]/i.test(rawLine);
                if (optReg.test(rawLine) || hasStrictOptionMarker) {
                  isOptionLine = true;
                }
              } catch {
              }
              if (isOptionLine) {
                const strictRegex = /(?:^[ \t]{0,4}|[ \t]{3,}|\t)([A-Da-d])[\.\)]\s*([\s\S]*?)(?=(?:(?:[ \t]{3,}|\t)[A-Da-d][\.\)])|$|\r?\n)/gi;
                let match;
                while ((match = strictRegex.exec(rawLine)) !== null) {
                  const key = match[1].toUpperCase();
                  const content = match[2].trim();
                  const existing = strictOptions.find((o) => o.key === key);
                  if (!existing) {
                    strictOptions.push({
                      key,
                      content,
                      isCorrect: false
                    });
                  } else {
                    existing.content = (existing.content + " " + content).trim();
                  }
                }
              }
            }
            if (strictOptions.length > 0) {
              currentQuestion.options = strictOptions;
            }
          }
          if (currentQuestion.options.length === 0) {
            warnings.push(`C\xE2u ${currentQuestion.number}: Kh\xF4ng t\xECm th\u1EA5y ph\u01B0\u01A1ng \xE1n l\u1EF1a ch\u1ECDn (A, B, C, D) n\xE0o.`);
          } else if (currentQuestion.options.length !== 4) {
            warnings.push(`C\xE2u ${currentQuestion.number}: C\xF3 ${currentQuestion.options.length} ph\u01B0\u01A1ng \xE1n (\u0110\u1EC1 thi ti\xEAu chu\u1EA9n th\u01B0\u1EDDng c\xF3 4 ph\u01B0\u01A1ng \xE1n).`);
          }
          if (!currentQuestion.correctAnswer) {
            warnings.push(`C\xE2u ${currentQuestion.number}: Ch\u01B0a x\xE1c \u0111\u1ECBnh \u0111\u01B0\u1EE3c \u0111\xE1p \xE1n \u0111\xFAng.`);
          } else {
            const matchingOption = currentQuestion.options.find(
              (o) => o.key.toUpperCase() === currentQuestion.correctAnswer.toUpperCase()
            );
            if (matchingOption) {
              matchingOption.isCorrect = true;
            } else {
              warnings.push(
                `C\xE2u ${currentQuestion.number}: \u0110\xE1p \xE1n \u0111\xFAng "${currentQuestion.correctAnswer}" kh\xF4ng tr\xF9ng kh\u1EDBp v\u1EDBi ph\u01B0\u01A1ng \xE1n hi\u1EC7n c\xF3 (${currentQuestion.options.map((o) => o.key).join(", ")}).`
              );
            }
          }
        }
        const lowercaseStem = currentQuestion.stem.toLowerCase();
        if (lowercaseStem.includes("bi\u1EBFt") || lowercaseStem.includes("l\xE0 g\xEC") || lowercaseStem.includes("n\xEAu")) {
          currentQuestion.level = "Nh\u1EADn bi\u1EBFt";
        } else if (lowercaseStem.includes("t\u1EA1i sao") || lowercaseStem.includes("gi\u1EA3i th\xEDch") || lowercaseStem.includes("ph\xE2n bi\u1EC7t") || lowercaseStem.includes("hi\u1EC3u")) {
          currentQuestion.level = "Th\xF4ng hi\u1EC3u";
        } else if (lowercaseStem.includes("t\xEDnh") || lowercaseStem.includes("\xE1p d\u1EE5ng") || lowercaseStem.includes("gi\xE1 tr\u1ECB")) {
          currentQuestion.level = "V\u1EADn d\u1EE5ng";
        } else if (lowercaseStem.includes("t\u1ED1i \u01B0u") || lowercaseStem.includes("so s\xE1nh") || lowercaseStem.includes("\u0111\xE1nh gi\xE1")) {
          currentQuestion.level = "V\u1EADn d\u1EE5ng cao";
        } else {
          currentQuestion.level = "Th\xF4ng hi\u1EC3u";
        }
        questions.push(currentQuestion);
      }
    }, "finalizeQuestion");
    let firstContentIdx = -1;
    for (let idx = 0; idx < lines.length; idx++) {
      const line = lines[idx];
      const trimmed = line.trim();
      if (!trimmed) continue;
      if (line.match(qRegex) || line.match(SECTION_HEADER_REGEX) || trimmed.match(PASSAGE_HEADER_REGEX)) {
        firstContentIdx = idx;
        logs.push(`DEBUG: Found first content index at line ${idx}: "${trimmed}"`);
        break;
      }
    }
    const headerLinesBound = firstContentIdx !== -1 ? firstContentIdx : lines.length;
    const headerLines = lines.slice(0, headerLinesBound);
    let examTitle = "";
    let schoolName = "";
    let departmentName = "";
    const examTitleKeywords = /(?:đề\s+thi|đề\s+kiểm\s+tra|kiểm\s+tra|kỳ\s+thi|bài\s+thi|khảo\s+sát|thi\s+thử|bài\s+kiểm\s+tra|thi\s+học\s+kỳ|thi\s+giữa\s+kỳ)/i;
    let titleLineIdx = -1;
    for (let idx = 0; idx < headerLines.length; idx++) {
      const trimmed = headerLines[idx].trim();
      if (!trimmed) continue;
      if (examTitleKeywords.test(trimmed)) {
        examTitle = trimmed;
        titleLineIdx = idx;
        break;
      }
    }
    if (!examTitle) {
      for (let idx = 0; idx < headerLines.length; idx++) {
        const trimmed = headerLines[idx].trim();
        if (trimmed && !PASSAGE_HEADER_REGEX.test(trimmed)) {
          examTitle = trimmed;
          titleLineIdx = idx;
          break;
        }
      }
    }
    if (titleLineIdx !== -1) {
      const schoolRegex = /(?:trường|thpt|thcs|tiểu\s+học|đại\s+học|trung\s+học)/i;
      const departmentRegex = /(?:sở\s+gd|phòng\s+gd|bộ\s+giáo\s+dục)/i;
      for (let idx = titleLineIdx + 1; idx < headerLines.length; idx++) {
        const trimmed = headerLines[idx].trim();
        if (!trimmed) continue;
        if (!schoolName && schoolRegex.test(trimmed)) {
          schoolName = trimmed;
        } else if (!departmentName && departmentRegex.test(trimmed)) {
          departmentName = trimmed;
        }
      }
    }
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const trimmedLine = line.trim();
      if (!trimmedLine) continue;
      const passageMatch = trimmedLine.match(PASSAGE_HEADER_REGEX);
      if (passageMatch) {
        logs.push(`DEBUG: Found passage header: ${line}`);
        if (pendingPassageBuffer && pendingPassageBuffer.lines.length > 0) {
          const text2 = pendingPassageBuffer.lines.join("\n").trim();
          if (text2) {
            const pContext = {
              id: pendingPassageBuffer.id,
              headerText: pendingPassageBuffer.headerText,
              text: text2,
              questionNumbers: pendingPassageBuffer.questionNumbers
            };
            passages.push(pContext);
          }
        }
        const qNums = extractQuestionNumbersFromPassageHeader(passageMatch[1] || "");
        const passageId = `passage_${passages.length + 1}`;
        pendingPassageBuffer = {
          id: passageId,
          headerText: line.trim(),
          questionNumbers: qNums,
          lines: []
        };
        continue;
      } else {
        if (line.toLowerCase().includes("\u0111\u1ECDc") && line.toLowerCase().includes("tr\u1EA3 l\u1EDDi")) {
          logs.push(`DEBUG: Possible passage header line not matched: ${line}`);
        }
      }
      const secMatch = line.match(SECTION_HEADER_REGEX);
      if (secMatch) {
        finalizeQuestion();
        currentQuestion = null;
        activeField = null;
        currentOptionKey = null;
        currentSectionName = secMatch[1].trim();
        currentSectionDescription = secMatch[2] ? secMatch[2].trim() : "";
        currentSectionType = detectQuestionType(line);
        continue;
      }
      const endMatch = line.match(endRegex);
      if (endMatch) {
        finalizeQuestion();
        currentQuestion = null;
        activeField = null;
        continue;
      }
      const qMatch = line.match(qRegex);
      if (qMatch) {
        finalizeQuestion();
        if (pendingPassageBuffer) {
          const passageText = pendingPassageBuffer.lines.join("\n").trim();
          const pContext = {
            id: pendingPassageBuffer.id,
            headerText: pendingPassageBuffer.headerText,
            text: passageText,
            questionNumbers: pendingPassageBuffer.questionNumbers
          };
          passages.push(pContext);
          activePassage = pContext;
          pendingPassageBuffer = null;
        }
        const qNum = qMatch[1] || `${questions.length + 1}`;
        const qNumInt = parseInt(qNum, 10);
        const stemText = line.trim();
        let assignedPassageId = void 0;
        let assignedPassageText = void 0;
        if (activePassage) {
          if (!isNaN(qNumInt) && activePassage.questionNumbers.includes(qNumInt)) {
            logs.push(`DEBUG: Assigning passage ${activePassage.id} to question ${qNumInt}`);
            assignedPassageId = activePassage.id;
            assignedPassageText = activePassage.text;
          } else {
            logs.push(`DEBUG: Question ${qNumInt} not in passage ${activePassage.id} scope, resetting`);
            activePassage = null;
          }
        }
        currentQuestion = {
          id: `q_regex_${Date.now()}_${questions.length}_${Math.random().toString(36).substring(2, 7)}`,
          number: qNum,
          stem: stemText,
          options: [],
          correctAnswer: "",
          explanation: "",
          sectionName: currentSectionName || void 0,
          questionType: currentSectionType || void 0,
          sectionDescription: currentSectionDescription || void 0,
          passageId: assignedPassageId,
          passageText: assignedPassageText
        };
        currentRawText = [line];
        activeField = "stem";
        continue;
      }
      if (!currentQuestion) {
        if (pendingPassageBuffer) {
          pendingPassageBuffer.lines.push(line);
        }
        continue;
      }
      currentRawText.push(line);
      if (currentSectionType === "Tr\u1EAFc nghi\u1EC7m tr\u1EA3 l\u1EDDi ng\u1EAFn") {
        const shortAnsRegex = /(?:đáp án|đáp số|đáp án đúng|key|answer|ans)[:\.\s\-]+(.*)/i;
        const shortAnsMatch = line.match(shortAnsRegex);
        if (shortAnsMatch) {
          currentQuestion.correctAnswer = shortAnsMatch[1].trim();
          const afterAnswerText = line.substring(line.indexOf(shortAnsMatch[0]) + shortAnsMatch[0].length).trim();
          if (afterAnswerText.length > 5) {
            currentQuestion.explanation = afterAnswerText;
            activeField = "explanation";
          } else {
            activeField = null;
          }
          continue;
        }
      }
      const ansMatch = line.match(ansRegex);
      if (ansMatch) {
        currentQuestion.correctAnswer = ansMatch[1].trim().toUpperCase();
        const afterAnswerText = line.substring(line.indexOf(ansMatch[0]) + ansMatch[0].length).trim();
        if (afterAnswerText.length > 5) {
          currentQuestion.explanation = afterAnswerText;
          activeField = "explanation";
        } else {
          activeField = null;
        }
        continue;
      }
      const expMatch = line.match(expRegex);
      if (expMatch) {
        const expText = line.substring(line.indexOf(expMatch[0]) + expMatch[0].length).trim();
        currentQuestion.explanation = expText;
        activeField = "explanation";
        continue;
      }
      const inlineOptions = extractOptionsFromLine(line, config);
      if (inlineOptions) {
        for (const opt of inlineOptions) {
          const key = opt.key;
          const content = opt.content;
          const existingOpt = currentQuestion.options.find((o) => o.key === key);
          if (!existingOpt) {
            currentQuestion.options.push({
              key,
              content,
              isCorrect: false
            });
          } else {
            existingOpt.content = (existingOpt.content + " " + content).trim();
          }
          currentOptionKey = key;
        }
        activeField = "option";
        continue;
      }
      if (activeField === "stem") {
        currentQuestion.stem += "\n" + trimmedLine;
      } else if (activeField === "option" && currentOptionKey) {
        const opt = currentQuestion.options.find((o) => o.key === currentOptionKey);
        if (opt) {
          opt.content += " " + trimmedLine;
        }
      } else if (activeField === "explanation") {
        currentQuestion.explanation += "\n" + trimmedLine;
      } else {
        currentQuestion.stem += "\n" + trimmedLine;
      }
    }
    finalizeQuestion();
    if (pendingPassageBuffer && pendingPassageBuffer.lines.length > 0) {
      const passageText = pendingPassageBuffer.lines.join("\n").trim();
      if (passageText) {
        passages.push({
          id: pendingPassageBuffer.id,
          headerText: pendingPassageBuffer.headerText,
          text: passageText,
          questionNumbers: pendingPassageBuffer.questionNumbers
        });
      }
    }
    const durationMs = Date.now() - startTime;
    const metrics = {
      totalQuestions: questions.length,
      parsedSuccessfully: questions.filter((q) => q.options.length > 0 && q.correctAnswer).length,
      warnings,
      durationMs,
      examTitle: examTitle || void 0,
      schoolName: schoolName || void 0,
      departmentName: departmentName || void 0
    };
    return { questions, passages, metrics, logs };
  }
  __name(parseWithRegex, "parseWithRegex");
  function explainRegexInVietnamese(patternType, pattern) {
    const details = [];
    let translation = "";
    let examples = [];
    if (pattern.includes("^")) {
      details.push("`^` : B\u1EAFt bu\u1ED9c k\xFD t\u1EF1/t\u1EEB kh\xF3a n\xE0y ph\u1EA3i n\u1EB1m \u1EDF ngay \u0111\u1EA7u d\xF2ng (kh\xF4ng cho ph\xE9p k\xFD t\u1EF1 kh\xE1c \u0111\u1EE9ng tr\u01B0\u1EDBc).");
    } else {
      details.push("`Kh\xF4ng c\xF3 ^` : C\u1EE5m t\u1EEB c\xF3 th\u1EC3 n\u1EB1m \u1EDF b\u1EA5t k\u1EF3 \u0111\xE2u tr\xEAn d\xF2ng, k\u1EC3 c\u1EA3 \u1EDF gi\u1EEFa hay cu\u1ED1i d\xF2ng.");
    }
    if (pattern.includes("\\s*")) {
      details.push("`\\s*` : Cho ph\xE9p c\xF3 kho\u1EA3ng tr\u1EAFng (d\u1EA5u c\xE1ch, Tab) xu\u1EA5t hi\u1EC7n 0 ho\u1EB7c nhi\u1EC1u l\u1EA7n \u1EDF v\u1ECB tr\xED n\xE0y.");
    }
    if (pattern.includes("\\s{0,4}")) {
      details.push("`\\s{0,4}` : Cho ph\xE9p t\u1ED1i \u0111a t\u1EEB 0 \u0111\u1EBFn 4 kho\u1EA3ng tr\u1EAFng (gi\xFAp nh\u1EADn di\u1EC7n t\u1ED1t c\xE1c tr\u01B0\u1EDDng h\u1EE3p g\xF5 nh\u1EA7m 1-2 d\u1EA5u c\xE1ch m\xE0 kh\xF4ng s\u1EE3 r\xF2 r\u1EC9 d\xF2ng).");
    }
    if (pattern.includes("\\s+")) {
      details.push("`\\s+` : B\u1EAFt bu\u1ED9c ph\u1EA3i c\xF3 \xEDt nh\u1EA5t 1 ho\u1EB7c nhi\u1EC1u kho\u1EA3ng tr\u1EAFng (d\u1EA5u c\xE1ch/Tab) t\u1EA1i v\u1ECB tr\xED n\xE0y.");
    }
    if (pattern.includes("(\\d+)")) {
      details.push("`(\\d+)` : Nh\xF3m b\u1EAFt d\u1EEF li\u1EC7u s\u1ED1 nguy\xEAn (nh\u01B0 s\u1ED1 c\xE2u h\u1ECFi: 1, 2, 3...) d\xF9ng \u0111\u1EC3 nh\u1EADn d\u1EA1ng s\u1ED1 th\u1EE9 t\u1EF1 c\xE2u.");
    }
    if (pattern.includes("([A-D])")) {
      details.push("`([A-D])` : Nh\xF3m b\u1EAFt ch\xEDnh x\xE1c m\u1ED9t ch\u1EEF c\xE1i vi\u1EBFt hoa trong kho\u1EA3ng t\u1EEB A \u0111\u1EBFn D l\xE0m k\xFD t\u1EF1 \u0111\u1EA1i di\u1EC7n ph\u01B0\u01A1ng \xE1n.");
    }
    if (pattern.includes("[\\.\\)]") || pattern.includes("[\\.\\)\\-\\s]")) {
      details.push("`[.\\)]` ho\u1EB7c `[.\\)-\\s]` : B\u1EAFt bu\u1ED9c theo sau b\u1EDFi k\xFD t\u1EF1 ph\xE2n t\xE1ch nh\u01B0 d\u1EA5u ch\u1EA5m `.`, d\u1EA5u \u0111\xF3ng ngo\u1EB7c \u0111\u01A1n `)` ho\u1EB7c kho\u1EA3ng tr\u1EAFng.");
    }
    if (pattern.includes("(?:")) {
      details.push('`(?:...)` : Kh\u1EDBp m\u1ED9t nh\xF3m c\xE1c t\u1EEB thay th\u1EBF, ng\u0103n c\xE1ch b\u1EB1ng d\u1EA5u g\u1EA1ch \u0111\u1EE9ng `|` (V\xED d\u1EE5: c\xE2u | question ngh\u0129a l\xE0 kh\u1EDBp "c\xE2u" ho\u1EB7c "question").');
    }
    if (patternType === "question") {
      translation = 'Qu\xE9t t\xECm d\xF2ng b\u1EAFt \u0111\u1EA7u m\u1ED9t "C\xE2u h\u1ECFi m\u1EDBi" (V\xED d\u1EE5: C\xE2u 1, C2, Question 12...)';
      examples = ["C\xE2u 1:", "Question 12.", "C5 -", "q 10)"];
      if (pattern.includes("c\xE2u|question|q|c")) {
        details.push('`(?:c\xE2u|question|q|c)` : Kh\u1EDBp c\xE1c t\u1EEB ti\u1EBFng Vi\u1EC7t ho\u1EB7c ti\u1EBFng Anh ch\u1EC9 c\xE2u h\u1ECFi: "c\xE2u", "question", "q", "c".');
      }
    } else if (patternType === "option") {
      translation = 'Qu\xE9t t\xECm d\xF2ng b\u1EAFt \u0111\u1EA7u c\u1EE7a m\u1ED9t "Ph\u01B0\u01A1ng \xE1n l\u1EF1a ch\u1ECDn" (A., B., C., D. ho\u1EB7c A), B)...)';
      examples = ["A.", "B)", "  C. Ph\u01B0\u01A1ng \xE1n", "D - N\u1ED9i dung"];
      if (pattern.includes("[A-D]")) {
        details.push("`([A-D])` : Nh\u1EADn di\u1EC7n ph\u01B0\u01A1ng \xE1n t\u1EEB A \u0111\u1EBFn D vi\u1EBFt hoa \u0111\u1EC3 ph\xE2n bi\u1EC7t tr\xE1nh nh\u1EA7m l\u1EABn.");
      }
    } else if (patternType === "answer") {
      translation = 'Qu\xE9t t\xECm d\xF2ng khai b\xE1o "\u0110\xE1p \xE1n ch\xEDnh x\xE1c" (V\xED d\u1EE5: \u0110\xE1p \xE1n: A, Ch\u1ECDn B, Key: C...)';
      examples = ["\u0110\xE1p \xE1n: A", "Ch\u1ECDn: B", "Key: C", "\u0110\xE1p \xE1n \u0111\xFAng l\xE0 D"];
      if (pattern.includes("\u0111\xE1p \xE1n|ch\u1ECDn|\u0111\xE1p \xE1n \u0111\xFAng|key|answer|ans")) {
        details.push("`(?:\u0111\xE1p \xE1n|ch\u1ECDn|\u0111\xE1p \xE1n \u0111\xFAng|key|answer|ans)` : Nh\u1EADn d\u1EA1ng c\xE1c t\u1EEB ch\u1EC9 \u0111\xE1p \xE1n ch\xEDnh x\xE1c trong v\u0103n b\u1EA3n.");
      }
    } else if (patternType === "explanation") {
      translation = 'Qu\xE9t t\xECm d\xF2ng \u0111\xE1nh d\u1EA5u b\u1EAFt \u0111\u1EA7u "Ph\u1EA7n Gi\u1EA3i th\xEDch/L\u1EDDi gi\u1EA3i" c\u1EE7a c\xE2u h\u1ECFi';
      examples = ["Gi\u1EA3i th\xEDch:", "L\u1EDDi gi\u1EA3i:", "H\u01B0\u1EDBng d\u1EABn gi\u1EA3i:", "Explanation -"];
      if (pattern.includes("gi\u1EA3i th\xEDch|l\u1EDDi gi\u1EA3i|h\u01B0\u1EDBng d\u1EABn|explanation")) {
        details.push("`(?:gi\u1EA3i th\xEDch|l\u1EDDi gi\u1EA3i|h\u01B0\u1EDBng d\u1EABn|explanation)` : Nh\u1EADn d\u1EA1ng c\xE1c t\u1EEB kh\xF3a m\u1EDF \u0111\u1EA7u cho \u0111o\u1EA1n v\u0103n b\u1EA3n l\u1EDDi gi\u1EA3i th\xEDch.");
      }
    } else if (patternType === "end") {
      translation = 'Qu\xE9t t\xECm d\xF2ng \u0111\xE1nh d\u1EA5u "K\u1EBFt th\xFAc \u0111\u1EC1 thi" ho\u1EB7c "Th\xF4ng tin r\xE1c \u1EDF cu\u1ED1i \u0111\u1EC1" (ng\u0103n d\xF2ng th\u1EEBa h\xFAt v\xE0o c\xE2u cu\u1ED1i)';
      examples = ["--- H\u1EBET ---", "Ch\xFAc c\xE1c em thi t\u1ED1t!", "Tr\u01B0\u1EDFng b\u1ED9 m\xF4n", "Gi\xE1o vi\xEAn bi\xEAn so\u1EA1n: ..."];
      if (pattern.includes("h\u1EBFt|k\u1EBFt th\xFAc|the end")) {
        details.push('`(?:h\u1EBFt|k\u1EBFt th\xFAc|the end)` : Nh\u1EADn d\u1EA1ng t\u1EEB b\xE1o k\u1EBFt th\xFAc nh\u01B0 "H\u1EBFt", "K\u1EBFt th\xFAc", "The End" \u0111\u1EC3 d\u1EEBng h\xFAt v\u0103n b\u1EA3n.');
      }
    }
    return { translation, details, examples };
  }
  __name(explainRegexInVietnamese, "explainRegexInVietnamese");

  // src/library/index.ts
  var VERSION = "3.0.0";
  var T_1LC = "Tr\u1EAFc nghi\u1EC7m 1 l\u1EF1a ch\u1ECDn";
  var T_NLC = "Tr\u1EAFc nghi\u1EC7m nhi\u1EC1u l\u1EF1a ch\u1ECDn";
  var T_TF = "Tr\u1EAFc nghi\u1EC7m \u0111\xFAng sai";
  var T_SHORT = "Tr\u1EAFc nghi\u1EC7m tr\u1EA3 l\u1EDDi ng\u1EAFn";
  var MODES = [
    "normal",
    "strict",
    "simple",
    "general_loop",
    "custom_loop",
    "hybrid",
    "hybrid_loop"
  ];
  var DEFAULT_CONFIG = {
    questionPattern: "^(?:c\xE2u|question|q|c)\\s{0,4}(\\d+)\\s{0,4}[:\\.\\-\\s)]",
    optionPattern: "^[ \\t]{0,4}([A-Da-d])[ \\t]{0,4}[:\\.\\)\\-\\s]\\s*(.*)",
    answerPattern: "(?:\u0111\xE1p\\s*\xE1n|ch\u1ECDn|\u0111\xE1p\\s*\xE1n\\s*\u0111\xFAng|key|answer|ans)[:\\s\\-]*([A-Da-d](?:\\s*[,;&]\\s*[A-Da-d])*)",
    explanationPattern: "^(?:gi\u1EA3i\\s*th\xEDch|l\u1EDDi\\s*gi\u1EA3i|h\u01B0\u1EDBng\\s*d\u1EABn(?:\\s*gi\u1EA3i)?|explanation)[:\\s\\-]*",
    endPattern: "^(?:\\s*[-=*]*\\s*(?:h\u1EBFt|k\u1EBFt\\s*th\xFAc|the\\s*end)\\s*[-=*]*|\\-{3,}|\\={3,})\\s*$"
  };
  var DEFAULT_PARSER_CONFIG = DEFAULT_CONFIG;
  function normalizeVietnameseText2(text) {
    let t = String(text ?? "");
    t = t.replace(/^\uFEFF/, "");
    t = t.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F]/g, "");
    t = t.replace(/[\u200B\u200C\u200D\u2060\uFEFF]/g, "");
    t = t.replace(/[\uFFFC\u00AD]/g, "");
    t = t.replace(/\r\n|\r|\u0085|\u2028|\u2029/g, "\n");
    t = t.replace(/[\u00A0\u1680\u2000-\u200A\u202F\u205F\u3000]/g, " ");
    t = t.replace(/ {2,}/g, " ");
    t = t.normalize("NFC");
    t = t.replace(/[\u201C\u201D]/g, '"').replace(/[\u2018\u2019]/g, "'").replace(/[\u2010\u2011\u2012\u2013\u2014\u2212]/g, "-");
    return t.split("\n").map((l) => l.trim()).filter((l) => l !== "").join("\n");
  }
  __name(normalizeVietnameseText2, "normalizeVietnameseText");
  function findInlineMathEnd(s, i) {
    const a = s[i + 1];
    if (!a || /\s/.test(a) || a === "$") return -1;
    for (let j = i + 1; j < s.length; j++) {
      const c = s[j];
      if (c === "\n") return -1;
      if (c === "\\") {
        j++;
        continue;
      }
      if (c === "$") {
        if (/\s/.test(s[j - 1])) return -1;
        if (/\d/.test(s[j + 1] || "")) return -1;
        return j;
      }
    }
    return -1;
  }
  __name(findInlineMathEnd, "findInlineMathEnd");
  function looksLikeMarkdown(text) {
    const s = String(text || "");
    let score = 0;
    if (/^#{1,6}\s+\S/m.test(s)) score++;
    if (/\*\*[^*\n]+\*\*/.test(s)) score++;
    if (/^\s*\|.*\|\s*$/m.test(s)) score++;
    if (/^\s*[-*+]\s+\S/m.test(s)) score++;
    if (/!\[[^\]]*\]\([^)]*\)/.test(s)) score++;
    return score >= 2;
  }
  __name(looksLikeMarkdown, "looksLikeMarkdown");
  function markdownToText(md) {
    let t = String(md || "").replace(/\r\n?/g, "\n");
    const stash = [];
    const save = /* @__PURE__ */ __name((s) => {
      stash.push(s);
      return "\uE010" + (stash.length - 1) + "\uE011";
    }, "save");
    t = t.replace(/\[code\][\s\S]*?\[\/code\]/gi, save);
    t = t.replace(/\$\$[\s\S]*?\$\$/g, save);
    t = t.replace(/\\\[[\s\S]*?\\\]/g, save);
    t = t.replace(/\\\([\s\S]*?\\\)/g, save);
    t = t.replace(/!\[[^\]\n]*\]\([^)\n]*\)(?:\{[^}\n]*\})?/g, save);
    let protectedMath = "";
    for (let i = 0; i < t.length; i++) {
      if (t[i] === "\\" && t[i + 1] === "$") {
        protectedMath += "\\$";
        i++;
        continue;
      }
      if (t[i] === "$") {
        const j = findInlineMathEnd(t, i);
        if (j > 0) {
          protectedMath += save(t.slice(i, j + 1));
          i = j;
          continue;
        }
      }
      protectedMath += t[i];
    }
    t = protectedMath;
    t = t.replace(/\\\n/g, "\n");
    t = t.replace(
      /\\([\\`*_{}\[\]()#+\-.!|<>~$"'=:,;%&@^])/g,
      (_, c) => "\uE000" + c.charCodeAt(0) + "\uE005"
    );
    const out = [];
    for (let line of t.split("\n")) {
      if (/^\s*([-*_])(?:\s*\1){2,}\s*$/.test(line)) {
        out.push("---");
        continue;
      }
      if (/^\s*\+[-=+:]+\+\s*$/.test(line)) continue;
      if (/^\s*\|/.test(line) || /\|\s*$/.test(line)) {
        if (/^[\s|:\-+=]+$/.test(line)) continue;
        line = line.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((c) => c.trim()).filter(Boolean).join("	");
      }
      line = line.replace(/^\s{0,3}#{1,6}\s+/, "");
      line = line.replace(/^\s*(?:>\s?)+/, "");
      line = line.replace(/^\s*[-*+]\s+/, "");
      line = line.replace(/\[([^\]]*)\]\([^)]*\)/g, "$1");
      line = line.replace(/\[([^\]]*)\]\{[^}]*\}/g, "$1");
      line = line.replace(/<br\s*\/?>/gi, "\n");
      line = line.replace(
        /<\/?(?:p|div|span|u|b|i|strong|em|sup|sub|a|font|center|s|strike|mark)\b[^>]*>/gi,
        ""
      );
      line = line.replace(/`+([^`\n]+)`+/g, "$1");
      for (let k = 0; k < 2; k++) {
        line = line.replace(/\*\*(?=\S)([^\n]*?\S)\*\*/g, "$1");
        line = line.replace(/__(?=[^\s_])([^\n]*?[^\s_])__/g, "$1");
        line = line.replace(/~~(?=\S)([^\n]*?\S)~~/g, "$1");
        line = line.replace(/(^|[^\w*])\*(?=[^\s*])([^*\n]*?[^\s*])\*(?![\w*])/g, "$1$2");
        line = line.replace(/(^|[^\w_])_(?=[^\s_])([^_\n]*?[^\s_])_(?![\w_])/g, "$1$2");
      }
      out.push(line);
    }
    return out.join("\n").replace(/\uE010(\d+)\uE011/g, (_, idx) => stash[Number(idx)] ?? "").replace(/\uE000(\d+)\uE005/g, (_, code) => String.fromCharCode(Number(code)));
  }
  __name(markdownToText, "markdownToText");
  var ESC_MAP = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  };
  var esc = /* @__PURE__ */ __name((s) => String(s).replace(/[&<>"']/g, (c) => ESC_MAP[c]), "esc");
  function safeUrl(u, allowMail) {
    if (typeof u !== "string") return null;
    u = u.trim();
    if (!u || /[\u0000-\u0020\u007f<>"'`\\]/.test(u) || u.startsWith("//")) return null;
    const m = /^([a-z][a-z0-9+.\-]*):/i.exec(u);
    if (m) {
      const sc = m[1].toLowerCase();
      if (sc === "http" || sc === "https") return u;
      if (sc === "mailto" && allowMail) return u;
      return null;
    }
    return u;
  }
  __name(safeUrl, "safeUrl");
  var dimOk = /* @__PURE__ */ __name((v) => typeof v === "string" && /^(auto|\d{1,4}(\.\d+)?(%|px))$/i.test(v.trim()), "dimOk");
  function sizeStyle(a, dw, dh) {
    const p = [];
    const w = dimOk(a.w) ? a.w.trim() : dw;
    const h = dimOk(a.h) ? a.h.trim() : dh;
    if (w && w !== "auto") p.push("width:" + w);
    if (h && h !== "auto") p.push("height:" + h);
    return p.length ? ' style="' + p.join(";") + '"' : "";
  }
  __name(sizeStyle, "sizeStyle");
  var boolAttr = /* @__PURE__ */ __name((v, d) => v === void 0 ? d : /^(true|1|yes)$/i.test(v), "boolAttr");
  var INLINE_TAGS = ["b", "i", "u", "s", "center", "color", "size", "link"];
  var MEDIA_TAGS = ["img", "video", "audio", "pdf"];
  var RT_OPEN = new RegExp(
    "\\[(" + [...INLINE_TAGS, ...MEDIA_TAGS, "youtube"].join("|") + `)((?:\\s+[a-zA-Z_][\\w-]*\\s*=\\s*(?:"[^"]*"|'[^']*'))*)\\s*\\]`,
    "iy"
  );
  var RT_CLOSE = new RegExp("\\[/(" + [...INLINE_TAGS, ...MEDIA_TAGS].join("|") + ")\\]", "iy");
  function parseAttrs(s) {
    const o = /* @__PURE__ */ Object.create(null);
    if (!s) return o;
    s.replace(/([a-zA-Z_][\w-]*)\s*=\s*(?:"([^"]*)"|'([^']*)')/g, (_, k, a, b) => {
      const key = k.toLowerCase();
      if (!(key in o)) o[key] = a !== void 0 ? a : b;
      return "";
    });
    return o;
  }
  __name(parseAttrs, "parseAttrs");
  function tokenizeRichText(s) {
    const T = [];
    let buf = "";
    const flush = /* @__PURE__ */ __name(() => {
      if (buf) {
        T.push({ t: "text", v: buf });
        buf = "";
      }
    }, "flush");
    const lower = s.toLowerCase();
    const math = /* @__PURE__ */ __name((tex, disp, raw) => {
      flush();
      T.push({ t: "math", tex, disp, raw });
    }, "math");
    let i = 0;
    while (i < s.length) {
      const c = s[i];
      if (c === "\\") {
        const n = s[i + 1];
        if (n === "$") {
          buf += "$";
          i += 2;
          continue;
        }
        if (n === "[" || n === "(") {
          const j = s.indexOf(n === "[" ? "\\]" : "\\)", i + 2);
          if (j > i + 2) {
            math(s.slice(i + 2, j), n === "[", s.slice(i, j + 2));
            i = j + 2;
            continue;
          }
        }
        buf += c;
        i++;
        continue;
      }
      if (c === "$") {
        if (s[i + 1] === "$") {
          const j2 = s.indexOf("$$", i + 2);
          if (j2 > i + 2) {
            math(s.slice(i + 2, j2), true, s.slice(i, j2 + 2));
            i = j2 + 2;
            continue;
          }
          buf += "$$";
          i += 2;
          continue;
        }
        const j = findInlineMathEnd(s, i);
        if (j > 0) {
          math(s.slice(i + 1, j), false, s.slice(i, j + 1));
          i = j + 1;
          continue;
        }
        buf += "$";
        i++;
        continue;
      }
      if (c === "[") {
        if (lower.startsWith("[code]", i)) {
          const j = lower.indexOf("[/code]", i + 6);
          if (j >= 0) {
            flush();
            T.push({ t: "code", v: s.slice(i + 6, j) });
            i = j + 7;
            continue;
          }
        }
        RT_OPEN.lastIndex = i;
        let m = RT_OPEN.exec(s);
        if (m) {
          flush();
          T.push({ t: "open", tag: m[1].toLowerCase(), attrs: parseAttrs(m[2]), raw: m[0] });
          i += m[0].length;
          continue;
        }
        RT_CLOSE.lastIndex = i;
        m = RT_CLOSE.exec(s);
        if (m) {
          flush();
          T.push({ t: "close", tag: m[1].toLowerCase(), raw: m[0] });
          i += m[0].length;
          continue;
        }
      }
      buf += c;
      i++;
    }
    flush();
    return T;
  }
  __name(tokenizeRichText, "tokenizeRichText");
  function pairRichTokens(T) {
    const st = [];
    T.forEach((t, i) => {
      if (t.t === "open" && t.tag !== "youtube") st.push(i);
      else if (t.t === "close") {
        for (let k = st.length - 1; k >= 0; k--) {
          const openTok = T[st[k]];
          if (openTok.t === "open" && openTok.tag === t.tag) {
            openTok.end = i;
            t.paired = true;
            st.length = k;
            break;
          }
        }
      }
    });
  }
  __name(pairRichTokens, "pairRichTokens");
  function renderMath(t) {
    const katex = typeof globalThis !== "undefined" && globalThis.katex ? globalThis.katex : null;
    if (!katex || !t.tex.trim()) return null;
    try {
      return katex.renderToString(t.tex, {
        displayMode: t.disp,
        throwOnError: true,
        trust: false,
        strict: "ignore",
        maxSize: 20,
        maxExpand: 200
      });
    } catch {
      return null;
    }
  }
  __name(renderMath, "renderMath");
  var SAFE_COLORS = /* @__PURE__ */ new Set([
    "red",
    "blue",
    "green",
    "yellow",
    "orange",
    "purple",
    "pink",
    "black",
    "white",
    "gray",
    "grey",
    "brown",
    "cyan",
    "magenta",
    "navy",
    "teal",
    "maroon",
    "olive",
    "silver",
    "lime",
    "aqua"
  ]);
  function isValidColor(c) {
    if (/^#[0-9a-f]{3,8}$/i.test(c)) return true;
    const lc = c.toLowerCase();
    if (lc === "transparent" || lc === "inherit" || lc === "currentcolor") return false;
    if (typeof CSS !== "undefined" && typeof CSS.supports === "function") {
      return /^[a-z]{3,20}$/i.test(c) && CSS.supports("color", c);
    }
    return SAFE_COLORS.has(lc);
  }
  __name(isValidColor, "isValidColor");
  function buildRichTag(t, kids) {
    const a = t.attrs;
    switch (t.tag) {
      case "b":
        return { h: "<strong>" + kids() + "</strong>" };
      case "i":
        return { h: "<em>" + kids() + "</em>" };
      case "u":
        return { h: "<u>" + kids() + "</u>" };
      case "s":
        return { h: "<s>" + kids() + "</s>" };
      case "center":
        return { h: '<div class="center">' + kids() + "</div>", b: true };
      case "color": {
        const c = (a.c || a.color || "").trim();
        if (!isValidColor(c)) return null;
        return { h: '<span style="color:' + esc(c) + '">' + kids() + "</span>" };
      }
      case "size": {
        const v = (a.v || a.size || "").trim();
        if (!/^\d{1,3}$/.test(v) || +v < 8 || +v > 100) return null;
        return { h: '<span style="font-size:' + +v + 'px">' + kids() + "</span>" };
      }
      case "link": {
        const u = safeUrl(a.href, true);
        if (!u) return null;
        return { h: '<a href="' + esc(u) + '" target="_blank" rel="noopener noreferrer nofollow">' + kids() + "</a>" };
      }
      case "img":
      case "video":
      case "audio":
      case "pdf": {
        const u = safeUrl(a.src);
        if (!u) return null;
        if (t.tag === "pdf" && !/^[^?#]+\.pdf([?#].*)?$/i.test(u)) return null;
        const capH = a.caption ? esc(a.caption) : kids();
        const cap = capH.trim() ? "<figcaption>" + capH + "</figcaption>" : "";
        const altText = a.caption ? esc(a.caption) : esc(capH.replace(/<[^>]*>/g, "").trim());
        let el;
        if (t.tag === "img") {
          el = '<img src="' + esc(u) + '" alt="' + altText + '" loading="lazy" referrerpolicy="no-referrer"' + sizeStyle(a) + ">";
        } else if (t.tag === "video") {
          const ap = boolAttr(a.autoplay, false);
          el = '<video src="' + esc(u) + '"' + (boolAttr(a.controls, true) ? " controls" : "") + (ap ? " autoplay muted loop" : "") + ' playsinline preload="metadata"' + sizeStyle(a) + "></video>";
        } else if (t.tag === "audio") {
          const ap = boolAttr(a.autoplay, false);
          el = '<audio src="' + esc(u) + '"' + (boolAttr(a.controls, true) ? " controls" : "") + (ap ? " autoplay" : "") + ' preload="metadata"' + sizeStyle(a) + "></audio>";
        } else {
          el = '<iframe src="' + esc(u) + '" loading="lazy" referrerpolicy="no-referrer"' + sizeStyle(a, "100%", "500px") + "></iframe>";
        }
        return { h: '<figure class="m">' + el + cap + "</figure>", b: true };
      }
      case "youtube": {
        const id = a.id || "";
        if (!/^[A-Za-z0-9_-]{11}$/.test(id)) return null;
        const st = dimOk(a.w) && a.w !== "auto" ? ' style="width:' + a.w.trim() + '"' : ' style="width:100%"';
        return {
          h: '<figure class="m"><div class="yt"' + st + '><iframe src="https://www.youtube-nocookie.com/embed/' + id + '" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen loading="lazy" referrerpolicy="strict-origin-when-cross-origin" sandbox="allow-scripts allow-same-origin allow-presentation allow-popups"></iframe></div></figure>',
          b: true
        };
      }
    }
    return null;
  }
  __name(buildRichTag, "buildRichTag");
  function renderRichRange(T, from, to) {
    let out = "", strip = false;
    const text = /* @__PURE__ */ __name((s) => {
      if (strip && s[0] === "\n") s = s.slice(1);
      strip = false;
      out += esc(s);
    }, "text");
    const block = /* @__PURE__ */ __name((h) => {
      if (out.endsWith("\n")) out = out.slice(0, -1);
      out += h;
      strip = true;
    }, "block");
    for (let i = from; i < to; i++) {
      const t = T[i];
      if (t.t === "text") text(t.v);
      else if (t.t === "code") {
        if (t.v.includes("\n")) block("<pre><code>" + esc(t.v) + "</code></pre>");
        else {
          strip = false;
          out += "<code>" + esc(t.v) + "</code>";
        }
      } else if (t.t === "math") {
        const h = renderMath(t);
        if (h === null) text(t.raw);
        else if (t.disp) block(h);
        else {
          strip = false;
          out += h;
        }
      } else if (t.t === "open") {
        const hasEnd = t.end !== void 0;
        const isMedia = MEDIA_TAGS.includes(t.tag);
        const isVoid = t.tag === "youtube";
        if (!hasEnd && !isMedia && !isVoid) {
          text(t.raw);
          continue;
        }
        const endIdx = t.end;
        const r = buildRichTag(t, () => hasEnd ? renderRichRange(T, i + 1, endIdx) : "");
        if (r === null) {
          text(t.raw);
          if (hasEnd) {
            out += renderRichRange(T, i + 1, endIdx);
            const endTok = T[endIdx];
            if ("raw" in endTok) text(endTok.raw);
            i = endIdx;
          }
          continue;
        }
        if (r.b) block(r.h);
        else {
          strip = false;
          out += r.h;
        }
        if (hasEnd) i = endIdx;
      } else if (t.t === "close") {
        if (!t.paired) text(t.raw);
      }
    }
    return out;
  }
  __name(renderRichRange, "renderRichRange");
  function renderRichText(src) {
    const T = tokenizeRichText(String(src ?? ""));
    pairRichTokens(T);
    return renderRichRange(T, 0, T.length);
  }
  __name(renderRichText, "renderRichText");
  var PASSAGE_HEADER_REGEX2 = /^(?:đọc\s+(?:đoạn\s+)?(?:thông\s+tin|văn\s+bản|đoạn\s+trích|dữ\s+liệu|tình\s+huống)\s+(?:sau\s+)?(?:và\s+)?trả\s+lời\s+(?:các\s+)?câu\s+hỏi\s+([\d\s,\-vàđến]+))/i;
  var SECTION_HEADER_REGEX2 = /^\s*(PHẦN\s+(?:I[VX]|V?I{0,3}|\d+|[A-Z])|PART\s+(?:I[VX]|V?I{0,3}|\d+)|Phần\s+(?:[1-9]\d*|một|nhất|hai|nhì|ba|bốn|tư|năm|sáu|bảy|tám|chín|mười|I[VX]|V?I{0,3}))(?:\s*\([^)]+\))?[:\.\-\s]+(.*)/i;
  function extractQuestionNumbersFromPassageHeader2(numbersPart) {
    const nums = [];
    if (!numbersPart) return nums;
    const rangeMatch = numbersPart.match(/(\d+)\s*(?:-|đến)\s*(\d+)/i);
    if (rangeMatch) {
      const start = parseInt(rangeMatch[1], 10);
      const end = parseInt(rangeMatch[2], 10);
      if (!isNaN(start) && !isNaN(end) && start <= end && end - start < 100) {
        for (let i = start; i <= end; i++) nums.push(i);
        return nums;
      }
    }
    const matches = numbersPart.match(/\d+/g);
    if (matches) {
      for (const m of matches) {
        const val = parseInt(m, 10);
        if (!isNaN(val) && !nums.includes(val)) nums.push(val);
      }
    }
    return nums;
  }
  __name(extractQuestionNumbersFromPassageHeader2, "extractQuestionNumbersFromPassageHeader");
  function detectQuestionType2(text) {
    const s = String(text || "").toLowerCase();
    if (/(?:đúng[\s\/\-]*(?:hoặc|hay)?[\s\/\-]*sai|true[\s\/\-]*false)/.test(s)) return T_TF;
    if (/(?:trả lời ngắn|điền khuyết|điền vào chỗ trống|short answer|điền số|điền kết quả|điền từ|tự luận|essay)/.test(s)) return T_SHORT;
    if (/(?:nhiều đáp án|chọn nhiều|nhiều lựa chọn đúng)/.test(s)) return T_NLC;
    return T_1LC;
  }
  __name(detectQuestionType2, "detectQuestionType");
  function normalizeTypeCode(code) {
    if (!code) return null;
    const c = code.trim().toLowerCase();
    if (["1lc", "mcq", "single", "tracnghiem"].includes(c)) return T_1LC;
    if (["nlc", "multi", "multiple", "nhieuluachon"].includes(c)) return T_NLC;
    if (["tf", "ds", "dungsai", "\u0111s", "truefalse"].includes(c)) return T_TF;
    if (["short", "tln", "traloingan", "dienkhuyet", "tuluan"].includes(c)) return T_SHORT;
    return null;
  }
  __name(normalizeTypeCode, "normalizeTypeCode");
  function extractOptionsFromLine2(line, config, allowStarAnswer = false) {
    let firstOptRegex;
    try {
      firstOptRegex = new RegExp(config.optionPattern, "i");
    } catch {
      return null;
    }
    let workLine = line;
    let firstStarred = false;
    if (allowStarAnswer && /^[ \t]*\*\s*[A-Da-d][\.\)\:\-]/.test(workLine)) {
      workLine = workLine.replace(/^([ \t]*)\*\s*/, "$1");
      firstStarred = true;
    }
    const firstMatch = workLine.match(firstOptRegex);
    if (!firstMatch) return null;
    const firstKey = firstMatch[1];
    const restOfLine = firstMatch[2] || "";
    const results = [{ key: firstKey, content: "", starred: firstStarred }];
    const inlineSep = config.inlineGapPattern || "(?:[ \\t]{3,}|\\t)";
    const inlineOptRegex = new RegExp(
      inlineSep + (allowStarAnswer ? "(\\*?)" : "()") + "([A-Da-d])[ \\t]{0,4}[:\\.\\)\\-\\s]\\s*",
      "gi"
    );
    let match;
    const matches = [];
    while ((match = inlineOptRegex.exec(restOfLine)) !== null) {
      matches.push({
        starred: Boolean(match[1]),
        key: match[2],
        start: match.index,
        end: inlineOptRegex.lastIndex
      });
    }
    if (matches.length === 0) {
      results[0].content = restOfLine.trim();
    } else {
      results[0].content = restOfLine.substring(0, matches[0].start).trim();
      for (let i = 0; i < matches.length; i++) {
        const cur = matches[i];
        const next = matches[i + 1];
        results.push({
          key: cur.key,
          content: restOfLine.substring(cur.end, next ? next.start : restOfLine.length).trim(),
          starred: cur.starred
        });
      }
    }
    return results;
  }
  __name(extractOptionsFromLine2, "extractOptionsFromLine");
  function retryOptionsLocal(rawLines, qType, allowStarAnswer) {
    const joined = rawLines.join("\n");
    const isTF = qType === T_TF;
    const strategies = [
      {
        name: "LOCAL_STRICT_INLINE",
        re: /(?:^[ \t]{0,4}|[ \t]{2,}|\t)(\*?)([A-Da-d])[\.\)]\s*([\s\S]*?)(?=(?:(?:[ \t]{2,}|\t)\*?[A-Da-d][\.\)])|$|\r?\n)/g
      },
      {
        name: "LOCAL_LOOSE",
        re: /(?:^[ \t]*|[ \t]+)(\*?)([A-Da-d])[\.\:\)]\s*([\s\S]*?)(?=(?:[ \t]+\*?[A-Da-d][\.\:\)])|$|\r?\n)/g
      }
    ];
    let best = null;
    for (const st of strategies) {
      const found = [];
      let m;
      st.re.lastIndex = 0;
      while ((m = st.re.exec(joined)) !== null) {
        const key = isTF ? m[2].toLowerCase() : m[2].toUpperCase();
        const starred = allowStarAnswer && m[1] === "*";
        const content = (m[3] || "").trim();
        if (!found.some((x) => x.key === key)) {
          found.push({ key, content, isCorrect: starred, _starred: starred });
        }
      }
      const unique = new Set(found.map((x) => x.key));
      if (unique.size === 4 && found.length === 4) {
        return { options: found, strategy: st.name };
      }
      if (!best || found.length > best.options.length) {
        best = { options: found, strategy: st.name };
      }
    }
    return best;
  }
  __name(retryOptionsLocal, "retryOptionsLocal");
  function parseCorrectAnswers(ansStr, qType) {
    const s = String(ansStr || "").trim();
    if (!s) return [];
    if (qType === T_NLC) {
      return [...new Set(s.toUpperCase().match(/[A-D]/g) || [])];
    }
    if (qType === T_1LC) {
      const m = /[A-D]/i.exec(s);
      return m ? [m[0].toUpperCase()] : [];
    }
    return [s];
  }
  __name(parseCorrectAnswers, "parseCorrectAnswers");
  var BB_PART_OPEN = /^\[part((?:\s+[a-z_]+\s*=\s*(?:"[^"]*"|'[^']*'))*)\s*\](.*)$/i;
  var BB_PART_CLOSE = /^\[\/part\]\s*(.*)$/i;
  var BB_Q_OPEN = /^\[q((?:\s+[a-z_]+\s*=\s*(?:"[^"]*"|'[^']*'))*)\s*\](.*)$/i;
  var BB_Q_CLOSE = /^\[\/q\]\s*(.*)$/i;
  var BB_PASSAGE_OPEN = /^\[passage((?:\s+[a-z_]+\s*=\s*(?:"[^"]*"|'[^']*'))*)\s*\](.*)$/i;
  var BB_PASSAGE_CLOSE = /^\[\/passage\]\s*(.*)$/i;
  var BB_ANS_INLINE = /^\[ans\]([\s\S]*?)\[\/ans\]$/i;
  var BB_ANS_OPEN = /^\[ans\](.*)$/i;
  var BB_ANS_CLOSE = /^(.*)\[\/ans\]$/i;
  var BB_EXP_INLINE = /^\[exp\]([\s\S]*?)\[\/exp\]$/i;
  var BB_EXP_OPEN = /^\[exp\](.*)$/i;
  var BB_EXP_CLOSE = /^(.*)\[\/exp\]$/i;
  function parseCore(text, config, runtimeOpts = {}) {
    const startTime = Date.now();
    const useBBCode = Boolean(runtimeOpts.useBBCode);
    const strictMode = Boolean(runtimeOpts.strictMode);
    const localRetry = runtimeOpts.localRetry !== false;
    const allowStarAnswer = Boolean(runtimeOpts.allowStarAnswer);
    const autoFixUnclosed = runtimeOpts.autoFixUnclosed !== false;
    const keepEmptyLines = false;
    const normalizedText = normalizeVietnameseText2(text);
    const lines = normalizedText.split("\n");
    const questions = [];
    const passages = [];
    const warnings = [];
    const logs = [];
    let qRegex, ansRegex, expRegex, endRegex;
    try {
      qRegex = new RegExp(config.questionPattern, "i");
      new RegExp(config.optionPattern, "i");
      ansRegex = new RegExp(config.answerPattern, "i");
      expRegex = new RegExp(config.explanationPattern, "i");
      endRegex = new RegExp(config.endPattern || DEFAULT_CONFIG.endPattern, "i");
    } catch (err) {
      return {
        questions: [],
        passages: [],
        metrics: {
          totalQuestions: 0,
          parsedSuccessfully: 0,
          warnings: ["L\u1ED7i Regex: " + err.message],
          durationMs: Date.now() - startTime
        },
        logs: []
      };
    }
    let currentQuestion = null;
    let activeField = null;
    let currentOptionKey = null;
    let currentRawText = [];
    let currentSectionName = "";
    let currentSectionType = runtimeOpts.defaultType || T_1LC;
    let currentSectionDescription = "";
    let bbPartType = null;
    let bbBlockMode = null;
    let pendingPassageBuffer = null;
    let activePassage = null;
    let inCodeBlock = false;
    function estimateLevel(stem) {
      const s = stem.toLowerCase();
      if (/(?:tối ưu|so sánh|đánh giá|chứng minh)/.test(s)) return "V\u1EADn d\u1EE5ng cao";
      if (/(?:tính|áp dụng|giá trị|tìm x)/.test(s)) return "V\u1EADn d\u1EE5ng";
      if (/(?:tại sao|giải thích|phân biệt|ý nghĩa)/.test(s)) return "Th\xF4ng hi\u1EC3u";
      if (/(?:biết|là gì|nêu|kể tên)/.test(s)) return "Nh\u1EADn bi\u1EBFt";
      return "Th\xF4ng hi\u1EC3u";
    }
    __name(estimateLevel, "estimateLevel");
    function finalizeQuestion(closedByTag = false) {
      if (!currentQuestion) return;
      const q = currentQuestion;
      currentQuestion = null;
      activeField = null;
      currentOptionKey = null;
      if (q._explicitTag && !closedByTag && strictMode) {
        warnings.push(
          `C\xE2u ${q.number || questions.length + 1}: M\u1EDF th\u1EBB [q] nh\u01B0ng thi\u1EBFu th\u1EBB \u0111\xF3ng [/q] (ch\u1EBF \u0111\u1ED9 kh\u1EAFt khe).`
        );
        q._hasError = true;
      }
      q.rawText = currentRawText.join("\n");
      q.stem = q.stem.trim();
      q.explanation = q.explanation.trim();
      q.options = q.options.map((o) => ({
        key: o.key,
        content: o.content.trim(),
        isCorrect: Boolean(o.isCorrect)
      }));
      if (!q.correctAnswer && q._starredKeys && q._starredKeys.length > 0) {
        q.correctAnswer = q._starredKeys.join(", ");
      }
      if (q.questionType === T_SHORT) {
        if (!q.correctAnswer) {
          const shortPatterns = [
            /(?:đáp án đúng|đáp số|đáp án|key|answer|ans)[:\.\s\-]+(.*)/i,
            /(?:kết quả|trả lời)[:\.\s\-=]+(.*)/i
          ];
          for (const pat of shortPatterns) {
            for (const rl of currentRawText) {
              const m = rl.match(pat);
              if (m && m[1].trim()) {
                q.correctAnswer = m[1].trim();
                break;
              }
            }
            if (q.correctAnswer) break;
          }
        }
        if (!q.correctAnswer) {
          warnings.push(`C\xE2u ${q.number || questions.length + 1}: Ch\u01B0a c\xF3 \u0111\xE1p \xE1n tr\u1EA3 l\u1EDDi ng\u1EAFn.`);
        }
      } else if (q.questionType === T_TF) {
        if (localRetry && (q.options.length < 4 || q.options.length > 4)) {
          const retried = retryOptionsLocal(currentRawText, T_TF, allowStarAnswer);
          if (retried && (q.options.length < 4 && retried.options.length > q.options.length || q.options.length > 4 && retried.options.length <= 4 && retried.options.length > 0)) {
            q.options = retried.options.map((o) => ({
              key: o.key.toLowerCase(),
              content: o.content,
              isCorrect: o.isCorrect
            }));
            logs.push(`RETRY [C\xE2u ${q.number}]: D\xF9ng ${retried.strategy} -> ${q.options.length} \xFD \u0110\xFAng/Sai`);
          }
        }
        if (q.options.length === 0) {
          warnings.push(`C\xE2u ${q.number || questions.length + 1}: Kh\xF4ng t\xECm th\u1EA5y c\xE1c \xFD a, b, c, d cho c\xE2u \u0110\xFAng/Sai.`);
        }
        if (!q.correctAnswer) {
          warnings.push(`C\xE2u ${q.number || questions.length + 1}: Thi\u1EBFu \u0111\xE1p \xE1n \u0110\xFAng/Sai (v\xED d\u1EE5: a-\u0110, b-S...).`);
        }
      } else {
        if (localRetry && !strictMode) {
          if (q.options.length < 4) {
            const retried = retryOptionsLocal(currentRawText, q.questionType || T_1LC, allowStarAnswer);
            if (retried && retried.options.length > q.options.length) {
              q.options = retried.options.map((o) => ({
                key: o.key.toUpperCase(),
                content: o.content,
                isCorrect: o.isCorrect
              }));
              if (!q.correctAnswer) {
                const starred = retried.options.filter((o) => o._starred).map((o) => o.key.toUpperCase());
                if (starred.length) q.correctAnswer = starred.join(", ");
              }
              logs.push(`RETRY [C\xE2u ${q.number}]: Qu\xE9t l\u1EA1i b\u1EB1ng ${retried.strategy} -> ${q.options.length} ph\u01B0\u01A1ng \xE1n`);
            }
          } else if (q.options.length > 4) {
            const retried = retryOptionsLocal(currentRawText, q.questionType || T_1LC, allowStarAnswer);
            if (retried && retried.options.length > 0 && retried.options.length <= 4) {
              q.options = retried.options.map((o) => ({
                key: o.key.toUpperCase(),
                content: o.content,
                isCorrect: o.isCorrect
              }));
              logs.push(`RETRY [C\xE2u ${q.number}]: Thu g\u1ECDn b\u1EB1ng ${retried.strategy} -> ${q.options.length} ph\u01B0\u01A1ng \xE1n`);
            }
          }
        }
        if (q.options.length === 0) {
          warnings.push(`C\xE2u ${q.number || questions.length + 1}: Kh\xF4ng t\xECm th\u1EA5y ph\u01B0\u01A1ng \xE1n (A, B, C, D).`);
        } else if (q.options.length !== 4) {
          warnings.push(`C\xE2u ${q.number || questions.length + 1}: C\xF3 ${q.options.length} ph\u01B0\u01A1ng \xE1n (chu\u1EA9n l\xE0 4).`);
        }
        if (!q.correctAnswer) {
          warnings.push(`C\xE2u ${q.number || questions.length + 1}: Ch\u01B0a c\xF3 \u0111\xE1p \xE1n \u0111\xFAng.`);
        } else {
          const validKeys = parseCorrectAnswers(q.correctAnswer, q.questionType || T_1LC);
          let hit = 0;
          q.options.forEach((opt) => {
            if (validKeys.includes(opt.key.toUpperCase())) {
              opt.isCorrect = true;
              hit++;
            }
          });
          if (hit === 0) {
            warnings.push(`C\xE2u ${q.number || questions.length + 1}: \u0110\xE1p \xE1n "${q.correctAnswer}" kh\xF4ng kh\u1EDBp ph\u01B0\u01A1ng \xE1n n\xE0o.`);
          }
        }
      }
      q.level = estimateLevel(q.stem);
      q.isValid = !q._hasError && Boolean(q.stem) && (q.questionType === T_SHORT ? Boolean(q.correctAnswer) : q.questionType === T_TF ? q.options.length > 0 && Boolean(q.correctAnswer) : q.options.length === 4 && q.options.some((o) => o.isCorrect));
      delete q._explicitTag;
      delete q._starredKeys;
      delete q._hasError;
      questions.push(q);
    }
    __name(finalizeQuestion, "finalizeQuestion");
    function closePendingPassage() {
      if (!pendingPassageBuffer) return null;
      const textBody = pendingPassageBuffer.lines.join("\n").trim();
      if (!textBody) {
        pendingPassageBuffer = null;
        return null;
      }
      const pContext = {
        id: pendingPassageBuffer.id,
        headerText: pendingPassageBuffer.headerText,
        text: textBody,
        questionNumbers: pendingPassageBuffer.questionNumbers
      };
      passages.push(pContext);
      pendingPassageBuffer = null;
      return pContext;
    }
    __name(closePendingPassage, "closePendingPassage");
    let firstContentIdx = lines.findIndex(
      (l) => qRegex.test(l) || SECTION_HEADER_REGEX2.test(l) || PASSAGE_HEADER_REGEX2.test(l) || useBBCode && (BB_PART_OPEN.test(l) || BB_Q_OPEN.test(l) || BB_PASSAGE_OPEN.test(l))
    );
    if (firstContentIdx < 0) firstContentIdx = lines.length;
    const headerLines = lines.slice(0, firstContentIdx);
    let examTitle, schoolName, departmentName;
    let titleIdx = headerLines.findIndex(
      (l) => /(?:đề\s+thi|đề\s+kiểm\s+tra|kiểm\s+tra|kỳ\s+thi|bài\s+thi|khảo\s+sát|thi\s+thử)/i.test(l)
    );
    if (titleIdx < 0) titleIdx = headerLines.findIndex((l) => l && !PASSAGE_HEADER_REGEX2.test(l));
    if (titleIdx >= 0) {
      examTitle = headerLines[titleIdx];
      for (const hl of headerLines.slice(titleIdx + 1)) {
        if (!schoolName && /(?:trường|thpt|thcs|tiểu\s+học|đại\s+học)/i.test(hl)) schoolName = hl;
        else if (!departmentName && /(?:sở\s+gd|phòng\s+gd|bộ\s+giáo\s+dục)/i.test(hl)) departmentName = hl;
      }
    }
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      if (!line && !keepEmptyLines) continue;
      if (/\[code\]/i.test(line) && !/\[\/code\]/i.test(line)) inCodeBlock = true;
      if (inCodeBlock) {
        if (currentQuestion) {
          currentRawText.push(line);
          if (activeField === "explanation") currentQuestion.explanation += "\n" + line;
          else if (activeField === "option" && currentOptionKey) {
            const opt = currentQuestion.options.find((o) => o.key === currentOptionKey);
            if (opt) opt.content += "\n" + line;
          } else currentQuestion.stem += "\n" + line;
        }
        if (/\[\/code\]/i.test(line)) inCodeBlock = false;
        continue;
      }
      if (useBBCode) {
        let bm;
        if (bbBlockMode === "passage") {
          if (bm = BB_PASSAGE_CLOSE.exec(line)) {
            closePendingPassage();
            activePassage = passages[passages.length - 1] || null;
            bbBlockMode = null;
            continue;
          }
          if (pendingPassageBuffer) pendingPassageBuffer.lines.push(line);
          continue;
        }
        if (bbBlockMode === "ans" && currentQuestion) {
          if (bm = BB_ANS_CLOSE.exec(line)) {
            currentQuestion.correctAnswer = (currentQuestion.correctAnswer + "\n" + bm[1]).trim();
            bbBlockMode = null;
            activeField = null;
          } else {
            currentQuestion.correctAnswer += (currentQuestion.correctAnswer ? "\n" : "") + line;
          }
          currentRawText.push(line);
          continue;
        }
        if (bbBlockMode === "exp" && currentQuestion) {
          if (bm = BB_EXP_CLOSE.exec(line)) {
            currentQuestion.explanation = (currentQuestion.explanation + "\n" + bm[1]).trim();
            bbBlockMode = null;
            activeField = "explanation";
          } else {
            currentQuestion.explanation += (currentQuestion.explanation ? "\n" : "") + line;
          }
          currentRawText.push(line);
          continue;
        }
        if (bm = BB_PASSAGE_OPEN.exec(line)) {
          finalizeQuestion();
          closePendingPassage();
          const attrs = parseAttrs(bm[1]);
          pendingPassageBuffer = {
            id: "passage_" + (passages.length + 1),
            headerText: attrs.title || "\u0110o\u1EA1n v\u0103n \u0111\u1ECDc hi\u1EC3u",
            questionNumbers: attrs.nums ? extractQuestionNumbersFromPassageHeader2(attrs.nums) : [],
            lines: bm[2] ? [bm[2].trim()] : []
          };
          bbBlockMode = "passage";
          continue;
        }
        if (bm = BB_PART_OPEN.exec(line)) {
          finalizeQuestion();
          const attrs = parseAttrs(bm[1]);
          bbPartType = normalizeTypeCode(attrs.type) || detectQuestionType2(bm[2] || "") || T_1LC;
          if (attrs.name) currentSectionName = attrs.name;
          if (bm[2] && bm[2].trim()) currentSectionDescription = bm[2].trim();
          currentSectionType = bbPartType;
          continue;
        }
        if (bm = BB_PART_CLOSE.exec(line)) {
          finalizeQuestion();
          bbPartType = null;
          currentSectionType = runtimeOpts.defaultType || T_1LC;
          continue;
        }
        if (bm = BB_Q_OPEN.exec(line)) {
          if (currentQuestion && !autoFixUnclosed && strictMode) {
            currentQuestion._hasError = true;
          }
          finalizeQuestion(false);
          const p = closePendingPassage();
          if (p) activePassage = p;
          const attrs = parseAttrs(bm[1]);
          const qType = normalizeTypeCode(attrs.type) || bbPartType || currentSectionType || T_1LC;
          currentQuestion = {
            id: `q_${Date.now()}_${questions.length}`,
            number: attrs.num || String(questions.length + 1),
            stem: bm[2] ? bm[2].trim() : "",
            options: [],
            correctAnswer: "",
            explanation: "",
            score: attrs.score ? parseFloat(attrs.score) : 1,
            sectionName: currentSectionName || void 0,
            questionType: qType,
            sectionDescription: currentSectionDescription || void 0,
            _explicitTag: true,
            _starredKeys: []
          };
          if (activePassage && (activePassage.questionNumbers.length === 0 || activePassage.questionNumbers.includes(+currentQuestion.number))) {
            currentQuestion.passageId = activePassage.id;
            currentQuestion.passageText = activePassage.text;
          }
          currentRawText = [line];
          activeField = "stem";
          continue;
        }
        if (bm = BB_Q_CLOSE.exec(line)) {
          finalizeQuestion(true);
          continue;
        }
        if (currentQuestion) {
          if (bm = BB_ANS_INLINE.exec(line)) {
            currentQuestion.correctAnswer = bm[1].trim();
            currentRawText.push(line);
            activeField = null;
            continue;
          }
          if (bm = BB_ANS_OPEN.exec(line)) {
            currentQuestion.correctAnswer = bm[1].trim();
            currentRawText.push(line);
            bbBlockMode = "ans";
            continue;
          }
          if (bm = BB_EXP_INLINE.exec(line)) {
            currentQuestion.explanation = bm[1].trim();
            currentRawText.push(line);
            activeField = "explanation";
            continue;
          }
          if (bm = BB_EXP_OPEN.exec(line)) {
            currentQuestion.explanation = bm[1].trim();
            currentRawText.push(line);
            bbBlockMode = "exp";
            continue;
          }
        }
      }
      let m;
      if (m = PASSAGE_HEADER_REGEX2.exec(line)) {
        finalizeQuestion();
        closePendingPassage();
        pendingPassageBuffer = {
          id: "passage_" + (passages.length + 1),
          headerText: line,
          questionNumbers: extractQuestionNumbersFromPassageHeader2(m[1] || ""),
          lines: []
        };
        continue;
      }
      if (m = SECTION_HEADER_REGEX2.exec(line)) {
        finalizeQuestion();
        currentSectionName = m[1].trim();
        currentSectionDescription = (m[2] || "").trim();
        currentSectionType = bbPartType || detectQuestionType2(line);
        continue;
      }
      if (endRegex.test(line)) {
        finalizeQuestion();
        continue;
      }
      if (!runtimeOpts.tagOnly && (m = qRegex.exec(line))) {
        const qNum = m[1] || String(questions.length + 1);
        const stemStart = line.slice(m.index + m[0].length).trim();
        if (currentQuestion && currentQuestion._explicitTag && !currentQuestion.stem && currentQuestion.options.length === 0) {
          currentQuestion.number = qNum;
          currentQuestion.stem = stemStart || line;
          currentRawText.push(line);
          activeField = "stem";
          continue;
        }
        finalizeQuestion(false);
        const ps = closePendingPassage();
        if (ps) activePassage = ps;
        const qType = bbPartType || currentSectionType || T_1LC;
        let pId, pText;
        if (activePassage) {
          if (activePassage.questionNumbers.length === 0 || activePassage.questionNumbers.includes(+qNum)) {
            pId = activePassage.id;
            pText = activePassage.text;
          } else {
            activePassage = null;
          }
        }
        currentQuestion = {
          id: `q_${Date.now()}_${questions.length}`,
          number: qNum,
          stem: stemStart || line,
          options: [],
          correctAnswer: "",
          explanation: "",
          sectionName: currentSectionName || void 0,
          questionType: qType,
          sectionDescription: currentSectionDescription || void 0,
          passageId: pId,
          passageText: pText,
          _starredKeys: []
        };
        currentRawText = [line];
        activeField = "stem";
        continue;
      }
      if (!currentQuestion) {
        if (pendingPassageBuffer) pendingPassageBuffer.lines.push(line);
        continue;
      }
      currentRawText.push(line);
      if (currentQuestion.questionType === T_SHORT) {
        const shortM = /(?:đáp\s*án|đáp\s*số|đáp\s*án\s*đúng|key|answer|ans)[:\.\s\-]+(.*)/i.exec(line);
        if (shortM) {
          currentQuestion.correctAnswer = shortM[1].trim();
          activeField = null;
          continue;
        }
      }
      if (currentQuestion.questionType === T_TF) {
        const tfAnsM = /^(?:đáp\s*án|key|ans)[:\s\-]+(.*)/i.exec(line);
        if (tfAnsM) {
          currentQuestion.correctAnswer = tfAnsM[1].trim();
          activeField = null;
          continue;
        }
      }
      if (m = ansRegex.exec(line)) {
        currentQuestion.correctAnswer = m[1].trim().toUpperCase();
        const after = line.slice(m.index + m[0].length).replace(/^[\s.:),;\-]+/, "").trim();
        if (after.length > 5) {
          currentQuestion.explanation = after;
          activeField = "explanation";
        } else {
          activeField = null;
        }
        continue;
      }
      if (m = expRegex.exec(line)) {
        currentQuestion.explanation = line.slice(m.index + m[0].length).trim();
        activeField = "explanation";
        continue;
      }
      const inlineOpts = extractOptionsFromLine2(line, config, allowStarAnswer);
      if (inlineOpts) {
        const isTF = currentQuestion.questionType === T_TF;
        const validOpts = strictMode && !isTF ? inlineOpts.filter((o) => /^[A-D]$/.test(o.key)) : inlineOpts;
        if (validOpts.length > 0) {
          for (const opt of validOpts) {
            const k = isTF ? opt.key.toLowerCase() : opt.key.toUpperCase();
            if (opt.starred) currentQuestion._starredKeys?.push(k);
            const existing = currentQuestion.options.find((o) => o.key === k);
            if (!existing) {
              currentQuestion.options.push({ key: k, content: opt.content, isCorrect: opt.starred });
            } else {
              existing.content = (existing.content + " " + opt.content).trim();
            }
            currentOptionKey = k;
          }
          activeField = "option";
          continue;
        }
      }
      if (activeField === "option" && currentOptionKey) {
        const opt = currentQuestion.options.find((o) => o.key === currentOptionKey);
        if (opt) opt.content += " " + line;
      } else if (activeField === "explanation") {
        currentQuestion.explanation += (currentQuestion.explanation ? "\n" : "") + line;
      } else {
        currentQuestion.stem += (currentQuestion.stem ? "\n" : "") + line;
      }
    }
    finalizeQuestion(false);
    closePendingPassage();
    const parsedSuccessfully = questions.filter((q) => q.isValid).length;
    return {
      questions,
      passages,
      metrics: {
        totalQuestions: questions.length,
        parsedSuccessfully,
        warnings,
        durationMs: Date.now() - startTime,
        examTitle,
        schoolName,
        departmentName
      },
      logs
    };
  }
  __name(parseCore, "parseCore");
  function scoreResult(res, priorityBonus = 0) {
    const qs = res.questions || [];
    if (qs.length === 0) return -1e3;
    const validCount = res.metrics.parsedSuccessfully || 0;
    const warnCount = (res.metrics.warnings || []).length;
    return validCount * 30 + qs.length * 10 - warnCount * 6 + priorityBonus;
  }
  __name(scoreResult, "scoreResult");
  var GENERAL_LOOP_STRATEGIES = [
    {
      name: "PASS_1_CHUAN",
      priorityBonus: 15,
      config: { ...DEFAULT_CONFIG },
      runtime: { localRetry: true, allowStarAnswer: true }
    },
    {
      name: "PASS_2_MO_RONG_SO_CAU",
      // Hỗ trợ "Bài 1:", "1.", "1)", "C1."
      priorityBonus: 8,
      config: {
        ...DEFAULT_CONFIG,
        questionPattern: "^(?:(?:c\xE2u|b\xE0i|question|q|c)\\s{0,4}(\\d+)|(\\d{1,3}))\\s{0,3}[:\\.\\)]\\s*",
        inlineGapPattern: "(?:[ \\t]{2,}|\\t)"
      },
      runtime: { localRetry: true, allowStarAnswer: true }
    },
    {
      name: "PASS_3_DON_GIAN_NOI_LONG",
      // Đề thô, dính dòng, dấu cách đơn
      priorityBonus: 0,
      config: {
        ...DEFAULT_CONFIG,
        questionPattern: "^(?:(?:c\xE2u|b\xE0i|question|q|c)?\\s{0,4}(\\d{1,3}))\\s{0,3}[:\\.\\)\\-]\\s*",
        optionPattern: "^[ \\t]*([A-Da-d])[ \\t]{0,3}[:\\.\\)\\-]\\s*(.*)",
        inlineGapPattern: "(?:[ \\t]+|\\t)",
        answerPattern: "(?:\u0111\xE1p\\s*\xE1n|\u0111\xE1p\\s*s\u1ED1|ch\u1ECDn|key|ans|\u0111\xFAng)[:\\s\\-=]*([A-Da-d](?:\\s*[,;&]\\s*[A-Da-d])*)"
      },
      runtime: { localRetry: true, allowStarAnswer: true }
    }
  ];
  function fixQuestionNumbers(res) {
    res.questions.forEach((q, idx) => {
      if (!q.number || q.number === "undefined") {
        const m = /\d+/.exec(q.rawText || "");
        q.number = m ? m[0] : String(idx + 1);
      }
    });
    return res;
  }
  __name(fixQuestionNumbers, "fixQuestionNumbers");
  function runLoopPipeline(text, strategies, baseRuntimeOpts = {}) {
    let bestResult = null;
    let bestScore = -Infinity;
    const loopTrace = [];
    for (let idx = 0; idx < strategies.length; idx++) {
      const st = strategies[idx];
      const stName = st.name || `CUSTOM_STEP_${idx + 1}`;
      let workText = text;
      if (typeof st.transform === "function") {
        workText = st.transform(workText);
      }
      let res;
      const mergedCfg = { ...DEFAULT_CONFIG, ...st.config || {} };
      const mergedRuntime = { ...baseRuntimeOpts, ...st.runtime || {} };
      if (typeof st.run === "function") {
        res = st.run(workText, {
          config: mergedCfg,
          parseWithConfig: /* @__PURE__ */ __name((t, c, r) => fixQuestionNumbers(parseCore(t, { ...mergedCfg, ...c || {} }, { ...mergedRuntime, ...r || {} })), "parseWithConfig"),
          normalizeVietnameseText: normalizeVietnameseText2,
          extractOptionsFromLine: extractOptionsFromLine2,
          detectQuestionType: detectQuestionType2
        });
      } else {
        res = fixQuestionNumbers(parseCore(workText, mergedCfg, mergedRuntime));
      }
      if (typeof st.postProcess === "function") {
        res = st.postProcess(res, workText) || res;
      }
      const score = typeof st.score === "function" ? st.score(res) : scoreResult(res, st.priorityBonus || 0);
      loopTrace.push({
        step: stName,
        totalQuestions: res.questions.length,
        parsedSuccessfully: res.metrics.parsedSuccessfully,
        warnings: res.metrics.warnings.length,
        score
      });
      if (score > bestScore) {
        bestScore = score;
        bestResult = res;
        bestResult.metrics.selectedStrategy = stName;
      }
      const userAccepted = typeof st.stopIf === "function" ? st.stopIf(res) : typeof st.accept === "function" ? st.accept(res) : false;
      const autoPerfect = !st.stopIf && !st.accept && res.questions.length > 0 && res.metrics.parsedSuccessfully === res.questions.length && res.metrics.warnings.length === 0;
      if (userAccepted || autoPerfect) {
        bestResult = res;
        bestResult.metrics.selectedStrategy = stName;
        break;
      }
    }
    if (!bestResult) {
      bestResult = parseCore(text, DEFAULT_CONFIG, baseRuntimeOpts);
    }
    bestResult.metrics.loopTrace = loopTrace;
    return bestResult;
  }
  __name(runLoopPipeline, "runLoopPipeline");
  function parse(text, options = {}) {
    const startTime = Date.now();
    const raw = String(text ?? "");
    const mode = String(options.mode || "hybrid_loop").toLowerCase();
    if (!MODES.includes(mode)) {
      throw new Error(`Mode kh\xF4ng h\u1EE3p l\u1EC7: "${mode}". C\xE1c mode h\u1ED7 tr\u1EE3: ${MODES.join(" | ")}`);
    }
    const useMarkdown = options.markdown === "auto" ? looksLikeMarkdown(raw) : Boolean(options.markdown);
    const preparedText = useMarkdown ? markdownToText(raw) : raw;
    const userConfig = { ...DEFAULT_CONFIG, ...options.config || {} };
    let result;
    switch (mode) {
      case "normal":
        result = parseCore(preparedText, userConfig, {
          useBBCode: false,
          strictMode: false,
          localRetry: true,
          allowStarAnswer: false
        });
        break;
      case "strict":
        result = parseCore(
          preparedText,
          {
            ...userConfig,
            questionPattern: options.config?.questionPattern || "^(?:c\xE2u|question)\\s{1,4}(\\d+)\\s*[:\\.]",
            optionPattern: options.config?.optionPattern || "^[ \\t]{0,4}([A-Da-d])[\\.)][ \\t]+(.*)"
          },
          {
            useBBCode: Boolean(options.allowBBCodeInStrict),
            tagOnly: Boolean(options.tagOnly),
            strictMode: true,
            localRetry: false,
            autoFixUnclosed: false,
            allowStarAnswer: false
          }
        );
        break;
      case "simple":
        result = fixQuestionNumbers(
          parseCore(
            preparedText,
            {
              ...userConfig,
              questionPattern: options.config?.questionPattern || "^(?:(?:c\xE2u|b\xE0i|q)?\\s{0,4}(\\d{1,3}))\\s{0,2}[:\\.\\)\\-]\\s*",
              optionPattern: options.config?.optionPattern || "^[ \\t]*([A-Da-d])[ \\t]{0,3}[:\\.\\)\\-]\\s*(.*)",
              inlineGapPattern: "(?:[ \\t]+|\\t)"
            },
            {
              useBBCode: false,
              strictMode: false,
              localRetry: true,
              allowStarAnswer: true
            }
          )
        );
        break;
      case "general_loop":
        result = runLoopPipeline(preparedText, GENERAL_LOOP_STRATEGIES, {
          useBBCode: false,
          strictMode: false,
          localRetry: true,
          allowStarAnswer: true
        });
        break;
      case "custom_loop": {
        const strategies = Array.isArray(options.customStrategies) ? options.customStrategies : [];
        if (strategies.length === 0) {
          throw new Error('Mode "custom_loop" y\xEAu c\u1EA7u truy\u1EC1n v\xE0o m\u1EA3ng options.customStrategies.');
        }
        result = runLoopPipeline(preparedText, strategies, {
          useBBCode: Boolean(options.useBBCode),
          strictMode: Boolean(options.strictMode),
          localRetry: options.localRetry !== false,
          allowStarAnswer: options.allowStarAnswer !== false
        });
        break;
      }
      case "hybrid":
        result = parseCore(preparedText, userConfig, {
          useBBCode: true,
          strictMode: false,
          localRetry: false,
          autoFixUnclosed: true,
          allowStarAnswer: true
        });
        break;
      case "hybrid_loop": {
        const hybridStrategies = GENERAL_LOOP_STRATEGIES.map((st, idx) => ({
          ...st,
          name: "HYBRID_" + st.name,
          config: idx === 0 ? userConfig : st.config,
          runtime: { ...st.runtime, useBBCode: true, autoFixUnclosed: true }
        }));
        if (Array.isArray(options.customStrategies) && options.customStrategies.length > 0) {
          hybridStrategies.push(...options.customStrategies);
        }
        result = runLoopPipeline(preparedText, hybridStrategies, {
          useBBCode: true,
          strictMode: false,
          localRetry: true,
          autoFixUnclosed: true,
          allowStarAnswer: true
        });
        break;
      }
    }
    if (options.renderHtml !== false) {
      result.passages.forEach((p) => {
        p.textHtml = renderRichText(p.text);
      });
      result.questions.forEach((q) => {
        q.stemHtml = renderRichText(q.stem);
        q.explanationHtml = renderRichText(q.explanation);
        if (q.passageText) q.passageHtml = renderRichText(q.passageText);
        q.options.forEach((o) => {
          o.contentHtml = renderRichText(o.content);
        });
      });
    }
    result.metrics.mode = mode;
    result.metrics.totalDurationMs = Date.now() - startTime;
    return result;
  }
  __name(parse, "parse");
  function normalizeText(text, options = {}) {
    const raw = String(text ?? "");
    const useMarkdown = options.markdown === "auto" ? looksLikeMarkdown(raw) : Boolean(options.markdown);
    return normalizeVietnameseText2(useMarkdown ? markdownToText(raw) : raw);
  }
  __name(normalizeText, "normalizeText");
  var ExamParser = {
    VERSION,
    MODES,
    DEFAULT_CONFIG,
    DEFAULT_PARSER_CONFIG,
    PASSAGE_HEADER_REGEX: PASSAGE_HEADER_REGEX2,
    SECTION_HEADER_REGEX: SECTION_HEADER_REGEX2,
    parse,
    parseCore,
    runLoopPipeline,
    renderRichText,
    normalizeText,
    normalizeVietnameseText: normalizeVietnameseText2,
    markdownToText,
    looksLikeMarkdown,
    detectQuestionType: detectQuestionType2,
    extractOptionsFromLine: extractOptionsFromLine2,
    extractQuestionNumbersFromPassageHeader: extractQuestionNumbersFromPassageHeader2,
    analyzeLines,
    parseWithRegex,
    explainRegexInVietnamese
  };
  var index_default = ExamParser;
  return __toCommonJS(index_exports);
})();
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
