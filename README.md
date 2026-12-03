# Exam Parser & Rich Text Engine (v3.0.0)

Thư viện JavaScript thuần (không cần biên dịch lại trên trình duyệt) hợp nhất:
- **7 chế độ phân tích** (`normal`, `strict`, `simple`, `general_loop`, `custom_loop`, `hybrid`, `hybrid_loop`).
- **Vòng lặp đa chiến lược (Adaptive Loop)** tự chấm điểm chất lượng & quét lại cục bộ câu thiếu/thừa phương án.
- **Logic tùy biến `custom_loop`** cho phép tự nạp `transform`, `run`, `postProcess`, `score`, `stopIf`.
- **Thẻ BBCode cấu trúc** (`[part]`, `[q]`, `[passage]`, `[ans]`, `[exp]`, `[code]`) + nhận diện tự động.
- **Bộ render RichText an toàn XSS** (`renderRichText`: BBCode + Media + KaTeX LaTeX), đã bảo vệ công thức Toán khỏi xung đột Markdown và chặn URL độc hại.

---

## 1. Cấu trúc gói tải về

```text
exam-parser-lib/
├── lib/
│   ├── exam-parser.global.js   # Dùng trực tiếp trên Web qua thẻ <script> (gắn window.ExamParser)
│   ├── exam-parser.esm.js      # Dùng cho ES Module (import ... from ...)
│   ├── exam-parser.cjs         # Dùng cho Node.js (require(...))
│   └── exam-parser.d.ts        # Khai báo kiểu TypeScript
├── demo.html                   # Trang chạy thử 7 chế độ + xem trước HTML RichText
└── README.md                   # Tài liệu hướng dẫn này
```

---

## 2. 7 chế độ phân tích (`mode`)

| Mã `mode` | Tên chế độ | Cơ chế hoạt động |
|---|---|---|
| `normal` | Thông thường | Quét 1 lượt theo Regex chuẩn (`Câu 1:`, `A.`, `Đáp án:`), có quét lại cục bộ nhẹ. |
| `strict` | Khắt khe | Quét nghiêm ngặt, không tự đoán mò; mở `[q]` bắt buộc có `[/q]`, sai chuẩn đánh dấu `isValid: false`. |
| `simple` | Đơn giản | Nhận `1.`, `1)`, `Bài 1:`, `a.`, `a)`, `A-`, hỗ trợ dấu `*` đánh dấu đáp án đúng (`*A.`). |
| `general_loop` | Tổng quát vòng lặp | Không dùng thẻ; tự chạy vòng lặp từ chuẩn đến mở rộng, tự chấm điểm chọn kết quả tốt nhất. |
| `custom_loop` | Logic vòng lặp tùy biến | Tự nạp mảng `options.customStrategies` gồm `config`, `transform`, `run`, `postProcess`, `stopIf`. |
| `hybrid` | Hỗn hợp | Kết hợp thẻ BBCode cấu trúc + nhận diện tự động (1 lượt). |
| `hybrid_loop` *(mặc định)* | Hỗn hợp vòng lặp | **Mạnh nhất:** Thẻ BBCode ưu tiên tuyệt đối; phần còn lại được chạy vòng lặp cứu dữ liệu. |

---

## 3. Cách sử dụng nhanh

### A. Nhúng trực tiếp trên Web thuần (Không cần biên dịch)

```html
<script src="./lib/exam-parser.global.js"></script>
<script>
  // 1. Đề copy từ Word lộn xộn -> tự lặp tìm cấu trúc tốt nhất
  const res1 = ExamParser.parse(wordText, { mode: 'general_loop' });

  // 2. Đề có trộn thẻ BBCode [part], [q], [img], công thức $...$ -> bản mạnh nhất
  const res2 = ExamParser.parse(mixedText, { mode: 'hybrid_loop', markdown: 'auto' });

  console.log(res2.metrics.selectedStrategy, res2.metrics.loopTrace);
  console.log(res2.questions);
</script>
```

### B. ES Module & Node.js

```js
// ES Module:
import ExamParser, { parse, renderRichText } from './lib/exam-parser.esm.js';

// Node.js (CommonJS):
const ExamParser = require('./lib/exam-parser.cjs');
```

### C. Chế độ `custom_loop` (Tự viết logic & vòng lặp)

```js
const resCustom = ExamParser.parse(rawText, {
  mode: 'custom_loop',
  customStrategies: [
    // VÒNG 1: Thử logic chuẩn, dừng nếu ra >= 5 câu sạch 100%
    {
      name: 'Vong_1_De_Chuan',
      config: {
        questionPattern: '^Câu\\s+(\\d+):',
        optionPattern: '^([A-D])\\.\\s*(.*)'
      },
      stopIf: (res) => res.questions.length >= 5 && res.metrics.warnings.length === 0
    },
    // VÒNG 2: Tiền xử lý văn bản trước khi phân tách
    {
      name: 'Vong_2_Tien_Xu_Ly',
      transform: (text) => text.replace(/^Bài\s+(\d+)\./gm, 'Câu $1:'),
      config: { questionPattern: '^Câu\\s+(\\d+):' },
      accept: (res) => res.metrics.parsedSuccessfully > 0
    },
    // VÒNG 3: Hàm bóc tách tự viết hoàn toàn
    {
      name: 'Vong_3_Ham_Tu_Viet',
      run: (text, helpers) => helpers.parseWithConfig(text, {
        questionPattern: '^(\\d+)\\)',
        optionPattern: '^([a-d])\\)\\s*(.*)'
      })
    }
  ]
});
```

---

## 4. Thẻ BBCode cấu trúc & RichText

- **Cấu trúc đề:** `[part type="1lc|nlc|tf|short" name="PHẦN I"]...[/part]`, `[passage title="..." nums="1, 2"]...[/passage]`, `[q num="1" type="tf" score="1.0"]...[/q]`, `[ans]...[/ans]`, `[exp]...[/exp]`.
- **Định dạng & Media an toàn XSS:** `[b]`, `[i]`, `[u]`, `[s]`, `[center]`, `[color c="red"]`, `[size v="16"]`, `[link href="https://..."]`, `[img src="..." w="300px" caption="..."]`, `[video src="..."]`, `[audio src="..."]`, `[pdf src="...pdf"]`, `[youtube id="..."]`, `[code]...[/code]`.
- **LaTeX:** `$...$`, `$$...$$`, `\(...\)`, `\[...\]` (nếu trang có nhúng `KaTeX`, `renderRichText` tự động render an toàn với `trust: false`, `maxSize: 20`).

---

## 5. Nâng cấp & Mở rộng

- Mã nguồn thư viện v3.0.0 nằm tại `src/library/index.ts`.
- Engine phân tích dòng & debug trực quan cho giao diện thử nghiệm nằm tại `src/lib/regexParser.ts`.
