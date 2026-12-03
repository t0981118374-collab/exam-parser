/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
interface ParsedOption {
    key: string;
    content: string;
    isCorrect: boolean;
}
interface PassageContext {
    id: string;
    headerText: string;
    text: string;
    questionNumbers: number[];
}
interface ParsedQuestion {
    id: string;
    number: string;
    stem: string;
    options: ParsedOption[];
    correctAnswer: string;
    explanation: string;
    level?: string;
    rawText?: string;
    sectionName?: string;
    questionType?: string;
    sectionDescription?: string;
    passageId?: string;
    passageText?: string;
}
interface ParserMetrics {
    totalQuestions: number;
    parsedSuccessfully: number;
    warnings: string[];
    durationMs: number;
    tokenCount?: number;
    examTitle?: string;
    schoolName?: string;
    departmentName?: string;
}
interface ParserConfig {
    questionPattern: string;
    optionPattern: string;
    answerPattern: string;
    explanationPattern: string;
    endPattern: string;
}

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

interface LineAnalysis {
    lineNum: number;
    text: string;
    classification: 'question_start' | 'option' | 'answer' | 'explanation' | 'append' | 'ignored';
    assignedToQuestion: string;
    matchDetails: string;
}
declare function analyzeLines(text: string, config: ParserConfig): LineAnalysis[];
declare function parseWithRegex(text: string, config: ParserConfig): {
    questions: ParsedQuestion[];
    passages: PassageContext[];
    metrics: ParserMetrics;
    logs: string[];
};
declare function explainRegexInVietnamese(patternType: 'question' | 'option' | 'answer' | 'explanation' | 'end', pattern: string): {
    translation: string;
    details: string[];
    examples: string[];
};

/**
 * ============================================================================
 * EXAM PARSER & RICH TEXT ENGINE v3.0.0
 * (Pure JS/TS - BBCode + LaTeX + 7 Modes + Adaptive Loop + Custom Strategies)
 * ============================================================================
 * Tính năng hợp nhất:
 *  1. 7 chế độ phân tích: normal, strict, simple, general_loop, custom_loop,
 *     hybrid, hybrid_loop.
 *  2. Cơ chế vòng lặp đa chiến lược (Adaptive Loop) + chấm điểm chất lượng tự động.
 *  3. Cho phép người dùng tự nạp mảng chiến lược customStrategies (transform, run,
 *     postProcess, score, stopIf/accept).
 *  4. Hỗ trợ thẻ BBCode cấu trúc ([part], [q], [passage], [ans], [exp], [code]).
 *  5. Bộ render RichText an toàn XSS (BBCode + Media + KaTeX LaTeX).
 *  6. Chuyển đổi Markdown (Pandoc/Mammoth) có bảo vệ công thức LaTeX & [code].
 * ============================================================================
 */

declare const VERSION = "3.0.0";
declare const T_1LC = "Tr\u1EAFc nghi\u1EC7m 1 l\u1EF1a ch\u1ECDn";
declare const T_NLC = "Tr\u1EAFc nghi\u1EC7m nhi\u1EC1u l\u1EF1a ch\u1ECDn";
declare const T_TF = "Tr\u1EAFc nghi\u1EC7m \u0111\u00FAng sai";
declare const T_SHORT = "Tr\u1EAFc nghi\u1EC7m tr\u1EA3 l\u1EDDi ng\u1EAFn";
type ParserMode = 'normal' | 'strict' | 'simple' | 'general_loop' | 'custom_loop' | 'hybrid' | 'hybrid_loop';
declare const MODES: ParserMode[];
interface V3ParserConfig {
    questionPattern: string;
    optionPattern: string;
    answerPattern: string;
    explanationPattern: string;
    endPattern: string;
    inlineGapPattern?: string;
}
declare const DEFAULT_CONFIG: V3ParserConfig;
/** Alias tương thích ngược với tên cấu hình cũ */
declare const DEFAULT_PARSER_CONFIG: V3ParserConfig;
interface V3ParsedOption {
    key: string;
    content: string;
    isCorrect: boolean;
    contentHtml?: string;
}
interface V3ParsedQuestion {
    id: string;
    number: string;
    stem: string;
    stemHtml?: string;
    options: V3ParsedOption[];
    correctAnswer: string;
    explanation: string;
    explanationHtml?: string;
    level?: string;
    score?: number;
    isValid?: boolean;
    rawText?: string;
    sectionName?: string;
    questionType?: string;
    sectionDescription?: string;
    passageId?: string;
    passageText?: string;
    passageHtml?: string;
}
interface V3PassageContext {
    id: string;
    headerText: string;
    text: string;
    textHtml?: string;
    questionNumbers: number[];
}
interface LoopTraceEntry {
    step: string;
    totalQuestions: number;
    parsedSuccessfully: number;
    warnings: number;
    score: number;
}
interface V3ParserMetrics {
    totalQuestions: number;
    parsedSuccessfully: number;
    warnings: string[];
    durationMs: number;
    totalDurationMs?: number;
    mode?: ParserMode;
    selectedStrategy?: string;
    loopTrace?: LoopTraceEntry[];
    examTitle?: string;
    schoolName?: string;
    departmentName?: string;
}
interface V3ParseResult {
    questions: V3ParsedQuestion[];
    passages: V3PassageContext[];
    metrics: V3ParserMetrics;
    logs: string[];
}
interface ParseCoreRuntimeOptions {
    useBBCode?: boolean;
    strictMode?: boolean;
    localRetry?: boolean;
    allowStarAnswer?: boolean;
    autoFixUnclosed?: boolean;
    tagOnly?: boolean;
    defaultType?: string;
}
interface CustomStrategyHelpers {
    config: V3ParserConfig;
    parseWithConfig: (text: string, configOverride?: Partial<V3ParserConfig>, runtimeOverride?: ParseCoreRuntimeOptions) => V3ParseResult;
    normalizeVietnameseText: typeof normalizeVietnameseText;
    extractOptionsFromLine: typeof extractOptionsFromLine;
    detectQuestionType: typeof detectQuestionType;
}
interface CustomStrategy {
    name?: string;
    priorityBonus?: number;
    config?: Partial<V3ParserConfig>;
    runtime?: ParseCoreRuntimeOptions;
    transform?: (text: string) => string;
    run?: (text: string, helpers: CustomStrategyHelpers) => V3ParseResult;
    postProcess?: (result: V3ParseResult, workText: string) => V3ParseResult | void;
    score?: (result: V3ParseResult) => number;
    stopIf?: (result: V3ParseResult) => boolean;
    accept?: (result: V3ParseResult) => boolean;
}
interface ParseOptions {
    mode?: ParserMode | string;
    markdown?: boolean | 'auto';
    config?: Partial<V3ParserConfig>;
    renderHtml?: boolean;
    allowBBCodeInStrict?: boolean;
    tagOnly?: boolean;
    useBBCode?: boolean;
    strictMode?: boolean;
    localRetry?: boolean;
    allowStarAnswer?: boolean;
    customStrategies?: CustomStrategy[];
}
/**
 * Chuẩn hóa văn bản tiếng Việt qua 10 bước làm sạch ký tự ẩn, NFC, dấu gạch/ngoặc.
 */
declare function normalizeVietnameseText(text: string): string;
/**
 * Dự đoán văn bản đầu vào có phải là định dạng Markdown không.
 */
declare function looksLikeMarkdown(text: string): boolean;
/**
 * Chuyển đổi Markdown sang văn bản thuần tương thích parser,
 * bảo vệ toàn bộ công thức LaTeX ($...$, $$...$$, \[...\], \(...\)), [code]...[/code] và ảnh.
 */
declare function markdownToText(md: string): string;
/**
 * Render văn bản chứa thẻ BBCode + công thức LaTeX thành HTML an toàn (chống XSS).
 * Nếu trang web có sẵn `window.katex`, tự động render công thức Toán học.
 */
declare function renderRichText(src: string): string;
declare const PASSAGE_HEADER_REGEX: RegExp;
declare const SECTION_HEADER_REGEX: RegExp;
declare function extractQuestionNumbersFromPassageHeader(numbersPart: string): number[];
declare function detectQuestionType(text: string): string;
declare function extractOptionsFromLine(line: string, config: V3ParserConfig, allowStarAnswer?: boolean): Array<{
    key: string;
    content: string;
    starred: boolean;
}> | null;
declare function parseCore(text: string, config: V3ParserConfig, runtimeOpts?: ParseCoreRuntimeOptions): V3ParseResult;
declare function runLoopPipeline(text: string, strategies: CustomStrategy[], baseRuntimeOpts?: ParseCoreRuntimeOptions): V3ParseResult;
/**
 * Hàm phân tách đề thi chính thức v3.0.0 (7 chế độ + RichText BBCode + KaTeX).
 * Mặc định chạy chế độ `hybrid_loop`.
 */
declare function parse(text: string, options?: ParseOptions): V3ParseResult;
declare function normalizeText(text: string, options?: {
    markdown?: boolean | 'auto';
}): string;

declare const ExamParser: {
    VERSION: string;
    MODES: ParserMode[];
    DEFAULT_CONFIG: V3ParserConfig;
    DEFAULT_PARSER_CONFIG: V3ParserConfig;
    PASSAGE_HEADER_REGEX: RegExp;
    SECTION_HEADER_REGEX: RegExp;
    parse: typeof parse;
    parseCore: typeof parseCore;
    runLoopPipeline: typeof runLoopPipeline;
    renderRichText: typeof renderRichText;
    normalizeText: typeof normalizeText;
    normalizeVietnameseText: typeof normalizeVietnameseText;
    markdownToText: typeof markdownToText;
    looksLikeMarkdown: typeof looksLikeMarkdown;
    detectQuestionType: typeof detectQuestionType;
    extractOptionsFromLine: typeof extractOptionsFromLine;
    extractQuestionNumbersFromPassageHeader: typeof extractQuestionNumbersFromPassageHeader;
    analyzeLines: typeof analyzeLines;
    parseWithRegex: typeof parseWithRegex;
    explainRegexInVietnamese: typeof explainRegexInVietnamese;
};

export { type CustomStrategy, type CustomStrategyHelpers, DEFAULT_CONFIG, DEFAULT_PARSER_CONFIG, type LineAnalysis, type LoopTraceEntry, MODES, PASSAGE_HEADER_REGEX, type ParseCoreRuntimeOptions, type ParseOptions, type ParserMode, SECTION_HEADER_REGEX, T_1LC, T_NLC, T_SHORT, T_TF, type V3ParseResult, type V3ParsedOption, type V3ParsedQuestion, type V3ParserConfig, type V3ParserMetrics, type V3PassageContext, VERSION, analyzeLines, ExamParser as default, detectQuestionType, explainRegexInVietnamese, extractOptionsFromLine, extractQuestionNumbersFromPassageHeader, looksLikeMarkdown, markdownToText, normalizeText, normalizeVietnameseText, parse, parseCore, parseWithRegex, renderRichText, runLoopPipeline };
