# Hóa học 8 — Học Kỳ 2 · Đề thi trắc nghiệm tương tác

3 đề thi trắc nghiệm Hóa học lớp 8 học kỳ 2 — tổng hợp **chương trình cũ (SGK Hóa 8)** và phần Hóa trong **chương trình mới (KHTN 8 — GDPT 2018)**. 20 câu mỗi đề, có phản hồi và lời giải ngay sau mỗi câu, có **tooltip tiếng Anh** cho thuật ngữ hóa học (di chuột hoặc chạm để xem).

## Files

```
.
├── index.html      Main page (home, exam, results)
├── styles.css      Teal/emerald lab theme
├── app.js          Quiz logic + auto term-wrap + tooltip
├── exams.js        Question bank (3 exams × 20 questions, Vietnamese)
├── glossary.js     Vietnamese → English chemistry glossary (~75 terms)
└── README.md       This file
```

Plain HTML/CSS/JS — no build step, no dependencies.

## Run locally

Mở `index.html` trong trình duyệt. Hoặc chạy server tĩnh nhỏ:

```bash
python -m http.server 8080
# or
npx serve .
```

Rồi vào http://localhost:8080.

## Deploy lên GitHub Pages

1. Tạo repo GitHub mới (ví dụ `hoa8-hk2-quiz`), Public, tick **Add a README**.
2. Bấm **Add file → Upload files**, kéo thả 5 file (`index.html`, `styles.css`, `app.js`, `exams.js`, `glossary.js`) — KHÔNG kéo cả thư mục `chemistry/`, mà kéo các file bên trong vào.
3. **Commit changes**.
4. Vào **Settings → Pages**: Source = Deploy from a branch, Branch = `main`, folder = `/ (root)`, Save.
5. Đợi ~1 phút → URL: `https://<user>.github.io/hoa8-hk2-quiz/`

## Tính năng đặc biệt: Tooltip thuật ngữ tiếng Anh

Nguyên tắc hoạt động:

- File `glossary.js` chứa danh sách thuật ngữ Việt → Anh (mảng cặp `[vietnamese, english]`, ~75 mục).
- Khi render câu hỏi/đáp án/lời giải, `app.js` quét tự động và bọc mỗi thuật ngữ bằng `<span class="term">`.
- Trên desktop: di chuột → tooltip hiển thị nghĩa tiếng Anh.
- Trên mobile: chạm vào từ → tooltip hiện ra; chạm chỗ khác → biến mất.

### Thêm thuật ngữ mới

Mở `glossary.js`, thêm cặp Việt–Anh mới. Quan trọng: **đặt cụm dài lên trên** — vì matcher sắp xếp theo độ dài và ưu tiên match cụm dài. Ví dụ:

```js
["nồng độ phần trăm", "mass percent (% by mass)"],
["nồng độ mol",       "molar concentration / molarity (mol/L)"],
["nồng độ",           "concentration"],
```

Nếu để `"nồng độ"` lên trên, nó sẽ match trước và bạn sẽ không bao giờ thấy `"nồng độ phần trăm"` được match riêng.

## Nội dung 3 đề

| Đề | Phạm vi | Nội dung chính |
|---|---|---|
| 1 | Phản ứng hóa học · Oxygen & Không khí | Hiện tượng hóa học · Định luật bảo toàn khối lượng · Cân bằng phương trình · Tính chất O₂ · Sự cháy · Oxide |
| 2 | Acid · Base · Muối · Hydrogen & Nước | Định nghĩa & tính chất 3 loại hợp chất · pH · Chỉ thị màu · Tính khử của H₂ · Phản ứng của nước · Phản ứng trao đổi |
| 3 | Dung dịch · Nồng độ · Phân bón hóa học | Dung dịch · Độ tan · C% · CM · Pha loãng · Phân đạm · Phân lân · Phân kali · Bón phân hợp lý |

Mỗi đề có cả câu nhận biết, thông hiểu và một số câu vận dụng (tính theo phương trình, tính nồng độ).

## Customise

- Sửa câu hỏi/đề: chỉnh `exams.js`. Mỗi câu là `{ q, options, correct, explanation }`.
- Thêm thuật ngữ: chỉnh `glossary.js`.
- Đổi màu: chỉnh các CSS variable ở đầu `styles.css` (`--primary`, `--accent`…).

## Disclaimer

Tài liệu ôn tập tham khảo. Không thay thế đề thi chính thức của trường, sở GD&ĐT.
