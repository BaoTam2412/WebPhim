# CineHome — Danh Sách Công Việc (TASKS.md)

> **Quy tắc cập nhật:** Chỉ đánh dấu `[x]` sau khi hạng mục đã hoàn tất triển khai và vượt qua đầy đủ bước kiểm thử theo `AGENTS.md`. Không tự động chuyển sang Phase tiếp theo khi chưa có phê duyệt.

## Trạng thái tổng quan

| Giai đoạn | Mô tả | Trạng thái |
| :--- | :--- | :--- |
| **Phase 0** | Khảo sát môi trường, thống nhất quyết định & cập nhật tài liệu kiến trúc | Hoàn tất |
| **Phase 1** | Nền tảng dự án, Design System, TMDB, Trang chủ điện ảnh & `/diagnostics` | Đang triển khai |
| **Phase 2** | POC phát video (HLS/MP4), Phụ đề tiếng Việt (SRT/VTT), Preview sớm & Test TCL TV thật | Chưa bắt đầu |
| **Phase 3** | Tìm kiếm không dấu, Danh mục, Bộ lọc, Chi tiết phim lẻ & phim bộ (Mùa / Tập qua URL) | Chưa bắt đầu |
| **Phase 4** | Giao diện riêng TCL Smart TV (`/tv`), Điều hướng D-pad & Trình phát thân thiện Remote | Chưa bắt đầu |
| **Phase 5** | Supabase Auth (chỉ mời), Yêu thích, Xem tiếp (upsert lũy đẳng), Quản trị `/quan-ly` & Hạ tầng sync | Chưa bắt đầu |
| **Phase 6** | Kiểm toán bảo mật, Tối ưu hiệu năng, Kiểm thử hồi quy & Sẵn sàng Production | Chưa bắt đầu |

---

## Phase 0: Lập kế hoạch & Thống nhất Kiến trúc
- [x] Đọc đầy đủ `AGENTS.md` và `.agents/skills/gemini-frontend-design/SKILL.md`
- [x] Kiểm tra workspace và môi trường bất biến (Windows, Node v24.18.0, npm v8.8.0, Git 2.51.2)
- [x] Cập nhật thống nhất 4 tài liệu: `AGENTS.md`, `PLAN.md`, `ARCHITECTURE.md`, `TASKS.md`
- [x] Nhận phê duyệt triển khai Phase 1 từ chủ dự án

---

## Phase 1: Nền tảng, Design System, TMDB, Trang chủ & `/diagnostics`
- [x] Khởi tạo Next.js App Router, TypeScript (`strict: true`), Tailwind CSS, Lucide React, Zod, ESLint, Vitest cục bộ (cố định phiên bản trong `package.json` và tạo `package-lock.json`, không dùng `--force`/`--legacy-peer-deps`)
- [x] Tạo `.gitignore`, `.env.example`, `README.md`, `next.config.ts` (TMDB images + headers `noindex`), `src/app/robots.ts`
- [x] Thiết lập design tokens điện ảnh trong `globals.css` và font `Be Vietnam Pro` (`next/font/google`, subset `vietnamese`)
- [x] Định nghĩa các interface provider mô-đun (`MovieMetadataProvider`, `MediaProvider`, `SubtitleProvider`, kiểu đồng bộ tương lai) trong `src/lib/providers/contracts.ts`
- [x] Triển khai lớp TMDB server-only (`src/lib/tmdb/`): validate phản hồi với Zod, ưu tiên `vi-VN` kèm fallback `en-US`, ISR caching và `POST /api/revalidate` có bảo vệ secret
- [x] Xây dựng Header 1 dòng + Footer (kèm ghi nhận nguồn TMDB)
- [x] Xây dựng Trang chủ điện ảnh (`/`): Hero Banner tràn viền + các hàng phim thật từ TMDB + trạng thái hướng dẫn cấu hình `.env.local` rõ ràng nếu thiếu token
- [x] Xây dựng trang `/diagnostics` nhẹ kiểm tra đủ 9 nhóm (UA, viewport, HTML5 video, Native HLS, MSE, H.264/AAC, Fullscreen API, keyboard/remote event logger, JS API cơ bản) kèm cảnh báo trung thực về giới hạn của capability detection
- [x] Viết và chạy unit tests (TMDB mapper/fallback, định dạng ngày Việt Nam, diagnostics capability helpers — 12/12 passed)
- [x] Xác minh tự động Phase 1: `npm run lint`, `npm run typecheck`, `npm test`, `npm run build` đều đạt 100%
- [ ] Kiểm tra trực quan giao diện Desktop (`1440px`) và Mobile (`390x844`) cho `/` và `/diagnostics` *(chưa tự động chụp được vì Chrome chưa bật remote debugging `DevToolsActivePort`; cần bật hoặc kiểm tra trực tiếp trên trình duyệt, đồng thời cần thêm `TMDB_API_READ_ACCESS_TOKEN` vào `.env.local` để kiểm tra giao diện với dữ liệu TMDB thật)*

---

## Phase 2: POC Phát Video, Phụ đề Tiếng Việt, Preview Vercel & Test TCL TV thật
- [ ] Triển khai `PublicSampleMediaProvider` & `PublicSampleSubtitleProvider` dùng nguồn Public Domain / Open-license hợp pháp
- [ ] Xây dựng bộ chuyển đổi `SRT -> WebVTT` (UTF-8) và bộ dịch độ lệch thời gian phụ đề (`timing offset`) + unit tests
- [ ] Xây dựng hàm kiểm tra URL an toàn (phòng chống SSRF cơ bản cho nguồn mẫu) + unit tests
- [ ] Xây dựng trình phát video POC (Native HLS -> lazy-load `hls.js` -> Native MP4, ABR, loading/buffering/retry/error, cleanup)
- [ ] Tích hợp phụ đề tiếng Việt (chọn ngôn ngữ ưu tiên `vi`, bật/tắt, cỡ chữ, nền, timing offset, nạp file `.srt`/`.vtt` cục bộ, lưu `localStorage`)
- [ ] Xây dựng trang thử nghiệm phát video công khai hợp pháp để chuẩn bị bản Preview sớm trên Vercel
- [ ] Lập kịch bản kiểm thử thực tế trên TCL Smart TV cho chủ dự án thực hiện và ghi nhận kết quả

---

## Phase 3: Tìm kiếm, Danh mục, Bộ lọc, Chi tiết Phim lẻ & Phim bộ (Mùa / Tập)
- [ ] Xây dựng hàm `normalizeVietnamese` + unit tests + test tích hợp TMDB thật cho tìm kiếm tiếng Việt không dấu
- [ ] Xây dựng trang Tìm kiếm (`/tim-kiem`), Phim lẻ (`/phim-le`), Phim bộ (`/phim-bo`) với bộ lọc thể loại, sắp xếp và phân trang qua URL
- [ ] Xây dựng trang Chi tiết Phim lẻ (`/phim/[id]`) tách biệt rõ metadata TMDB với trạng thái nguồn phát & phụ đề
- [ ] Xây dựng trang Chi tiết Phim bộ (`/phim-bo/[id]`) với bộ chọn Mùa và Tập gắn trên URL và ánh xạ trạng thái nguồn/phụ đề theo từng tập
- [ ] Xác minh Phase 3 (`lint`, `typecheck`, tests, `build`, kiểm tra trực quan)

---

## Phase 4: Giao diện TCL Smart TV (`/tv`) & Điều hướng Remote (D-pad)
- [ ] Xây dựng khung giao diện 10-foot UI tại `/tv` tối ưu dựa trên kết quả kiểm thử TCL TV thật ở Phase 2
- [ ] Xây dựng Spatial Focus / D-pad Navigation Engine (Arrow keys, Enter/OK, Back/Escape, viền focus rõ ràng, khôi phục focus modal)
- [ ] Xây dựng các trang TV (`/tv`, `/tv/tim-kiem`, `/tv/phim/[id]`, `/tv/phim-bo/[id]`) và trình phát TV thân thiện điều khiển từ xa
- [ ] Xác minh Phase 4 bằng bàn phím ở `1920x1080` & `1280x720`, kèm kiểm thử xác nhận lại trên TCL Smart TV thật

---

## Phase 5: Xác thực Supabase, Yêu thích, Xem tiếp, Quản trị `/quan-ly` & Hạ tầng Sync
- [ ] Viết SQL migrations tạo bảng với unique constraints, indexes, cột chuẩn hóa `season_key`/`episode_key`, RLS và trigger chặn leo thang `profiles.role`
- [ ] Tích hợp Supabase Auth (`@supabase/ssr`) dạng chỉ mời + cô lập cache (`no-store` / `Cache-Control: private, no-store`) cho toàn bộ dữ liệu xác thực
- [ ] Triển khai Yêu thích (`/yeu-thich`), Xem tiếp (upsert lũy đẳng `watch_progress`) và đồng bộ `user_preferences`
- [ ] Triển khai trang quản trị chỉ dành cho Admin (`/quan-ly`) quản lý nguồn video hợp pháp (theo phim/tập), upload phụ đề tiếng Việt (private bucket + signed URLs), phòng chống SSRF đầy đủ (DNS, redirect, private IP, DNS rebinding)
- [ ] Triển khai hạ tầng đồng bộ nguồn hợp pháp (incremental sync, deduplication, retries, availability checks, provider IDs)
- [ ] Xác minh Phase 5 (test RLS, test chống leo thang quyền, test upsert phim lẻ & tập phim bộ, `lint`, `typecheck`, `build`)

---

## Phase 6: Kiểm toán Bảo mật, Hiệu năng, Kiểm thử hồi quy & Production
- [ ] Kiểm toán bảo mật toàn diện (Security Headers, SSRF, RLS, cache isolation, kiểm tra không lộ secret)
- [ ] Đo hiệu năng thực tế (LCP, CLS, INP, bundle size) trên production build cho Desktop, Mobile và khung TV; tối ưu điểm nghẽn thực đo
- [ ] Kiểm thử hồi quy toàn diện và hoàn thiện tài liệu vận hành `README.md`
- [ ] Xác minh cuối (`lint`, `typecheck`, toàn bộ tests, `build`) sẵn sàng để chủ dự án tự deploy production trên Vercel
