# CineHome — Kế Hoạch Triển Khai (Implementation Plan)

## 1. Tổng quan dự án

**CineHome** là trang web xem phim cá nhân có phụ đề tiếng Việt dành cho gia đình, hỗ trợ **máy tính (Desktop)**, **điện thoại (Mobile)** và **TCL Smart TV**, triển khai trên **Vercel** với mục tiêu chi phí vận hành tối thiểu.

### Mục tiêu cốt lõi
- Trải nghiệm điện ảnh cao cấp, lấy cảm hứng từ sự tinh gọn của Apple TV+ và tính trực quan của Netflix, mang bản sắc riêng của CineHome.
- Giao diện ưu tiên tiếng Việt (`vi-VN`), giữ nguyên tên gốc của phim, hỗ trợ tìm kiếm tiếng Việt không dấu.
- Tách bạch hoàn toàn 3 lớp: **Metadata phim (`MovieMetadataProvider` / TMDB)**, **Nguồn phát video hợp pháp (`MediaProvider`)** và **Phụ đề tiếng Việt (`SubtitleProvider`)**.
- Ưu tiên kiểm chứng sớm khả năng phát video thực tế và tương thích **TCL Smart TV** ngay từ Phase 1 (`/diagnostics`) và Phase 2 (trình phát POC + phụ đề + preview sớm trên TV thật).
- Phát trực tiếp từ nguồn media hợp pháp (HLS native, HLS.js, MP4) — không proxy hay transcode video qua Vercel serverless.
- Riêng tư hộ gia đình (chặn lập chỉ mục công khai `noindex`, xác thực chỉ mời ở Phase 5, trang quản trị `/quan-ly` dành riêng cho admin, Supabase RLS).

---

## 2. Môi trường phát triển bất biến & Phân quyền vận hành

### Môi trường phát triển được giữ nguyên
- **Hệ điều hành:** Windows
- **Node.js:** `v24.18.0`
- **npm:** `v8.8.0`
- **Git:** `2.51.2`

**Quy tắc bắt buộc về môi trường:**
- Giữ nguyên phiên bản Node.js (`v24.18.0`) và npm (`v8.8.0`), không nâng/hạ cấp.
- Không sửa đổi `PATH`, biến môi trường hệ thống hay cấu hình Windows.
- Không cài gói toàn cục (`-g`) hay chuyển sang trình quản lý gói khác.
- Chỉ cài gói cục bộ trong dự án với các phiên bản ổn định, tương thích lẫn nhau, cố định phiên bản trong `package.json` và duy trì `package-lock.json`.
- Không dùng `--force` hay `--legacy-peer-deps` để che giấu xung đột phụ thuộc. Nếu gặp lỗi tương thích thực sự, phải báo chính xác lỗi, giải thích nguyên nhân, đề xuất phương án và chờ chủ dự án phê duyệt.

### Quyền quản lý Git, GitHub và Vercel
- Chủ dự án trực tiếp thực hiện toàn bộ thao tác `commit`, `push`, tạo nhánh, `merge`, quản lý repo GitHub (`BaoTam2412/WebPhim`) và kết nối/deploy Vercel.
- Agent không tự ý thực hiện các thao tác Git/deploy này; chỉ duy trì `.gitignore` chuẩn để bảo đảm không bao giờ lọt khóa bí mật.

---

## 3. Định hướng thiết kế (Áp dụng `gemini-frontend-design`)

- **Phong cách thẩm mỹ — Phòng chiếu tư gia ("Private Cinema Screening Room"):**
  - Nền chính: Deep Obsidian Ink (`#090B0E`)
  - Bề mặt phụ: Charcoal Slate (`#12161C`) và `#191F28`, viền mảnh `1px` (`rgba(255,255,255,0.08)`)
  - Chữ chính: Warm Alabaster (`#F4F2ED`)
  - Chữ phụ: Cool Ash (`#9AA3AF`) — đạt tương phản WCAG AA (`>= 4.5:1`)
  - Màu nhấn duy nhất: Warm Cinema Amber (`#E5A93C`, hover `#F0BA54`)
- **Typography:**
  - 1 họ font đa năng duy nhất: `Be Vietnam Pro` (`next/font/google`, subset `vietnamese`, `latin`) cho dấu tiếng Việt sắc nét và nhẹ tải cho Smart TV.
  - Dùng `font-variant-numeric: tabular-nums` cho năm, thời lượng, điểm đánh giá và bộ đếm thời gian.
  - Kỷ luật tối đa 3 cỡ chữ phần thân trang (`24px`, `16px`, `14px`), không dùng chữ nhỏ hơn `13px` ở vùng hiển thị đầu tiên.
- **Kỷ luật bố cục & chuyển động:**
  - Header 1 dòng gọn gàng; Hero điện ảnh tràn lên `y = 0`, tách nền sạch khi cuộn trang.
  - Không dùng nhãn trang trí (eyebrow/kicker, badge/chip/pill trang trí chồng lên poster hoặc tiêu đề, đánh số giả `01/02`, chữ `"LIVE"` giả), không chia Hero 50/50 kiểu template, không lồng card trong card.
  - Chuyển động mượt `160ms–220ms cubic-bezier(0.22, 1, 0.36, 1)` chỉ trên `transform` và `opacity` (không dùng `transition-all`), tôn trọng `prefers-reduced-motion`.

---

## 4. Lộ trình triển khai 6 Giai đoạn (Cập nhật ưu tiên kiểm chứng Smart TV sớm)

### Phase 1: Nền tảng dự án, Hệ thống thiết kế, Tích hợp TMDB, Trang chủ điện ảnh & Trang `/diagnostics`
**Mục tiêu:** Xây nền tảng Next.js App Router vững chắc, giao diện điện ảnh trang chủ kết nối dữ liệu TMDB thật và cung cấp công cụ `/diagnostics` nhẹ để kiểm tra năng lực trình duyệt trên Desktop, Mobile và TCL Smart TV.

**Phạm vi công việc:**
- Khởi tạo dự án Next.js App Router, TypeScript (`strict: true`), Tailwind CSS, Lucide React, Zod, ESLint, Vitest với phiên bản tương thích, cố định trong `package.json` và `package-lock.json`.
- Thiết lập `.gitignore`, `.env.example`, `README.md`, `robots.ts` (`Disallow: /`) và metadata `noindex, nofollow`.
- Thiết lập design tokens (`globals.css`), font `Be Vietnam Pro`, bố cục Header 1 dòng và Footer (kèm ghi nhận nguồn TMDB).
- Định nghĩa sẵn các interface mô-đun: `MovieMetadataProvider`, `MediaProvider`, `SubtitleProvider` (phục vụ mở rộng về sau mà chưa tạo DB/Auth sớm).
- Triển khai `TmdbMetadataProvider` chạy phía server: xác thực dữ liệu phản hồi, ưu tiên `vi-VN` kèm fallback `en-US`, giữ tên gốc, tự động làm mới danh mục bằng Next.js ISR (`revalidate`) và Route Handler `/api/revalidate` có bảo vệ secret.
- Xây dựng **Trang chủ điện ảnh (`/`)**: Hero Banner tràn viền + các hàng phim thật từ TMDB (Thịnh hành tuần này, Phim lẻ mới phát hành, Phim bộ nổi bật, Đánh giá cao). Nếu thiếu `TMDB_API_READ_ACCESS_TOKEN`, hiển thị trạng thái hướng dẫn cấu hình `.env.local` rõ ràng bằng tiếng Việt (không crash, không bịa dữ liệu giả).
- Xây dựng **Trang `/diagnostics` nhẹ**: kiểm tra và hiển thị User Agent, kích thước viewport/màn hình, HTML5 `<video>`, Native HLS, Media Source Extensions (MSE), codec H.264 & AAC, Fullscreen API, nhật ký sự kiện bàn phím & phím điều khiển từ xa (D-pad/Enter/Back/Media keys), và các API JavaScript cơ bản. Ghi chú rõ rằng phát hiện năng lực trình duyệt **không phải bằng chứng** đảm bảo phát video thành công ngoài thực tế.

**Tiêu chí nghiệm thu (Acceptance Criteria):**
1. `npm run lint`, `npm run typecheck` (`tsc --noEmit`), `npm test`, và `npm run build` chạy thành công 100%, không dùng `--force`/`--legacy-peer-deps` và không tắt cảnh báo lỗi.
2. Không có API key TMDB hay biến bí mật nào lọt vào bundle phía client.
3. Trang chủ hiển thị đúng dữ liệu TMDB thật (hoặc trạng thái hướng dẫn cấu hình rõ ràng khi chưa đặt `.env.local`), đạt chuẩn thiết kế `gemini-frontend-design` trên cả Desktop (`1440px`) và Mobile (`390x844`).
4. Trang `/diagnostics` hoạt động mượt bằng cả chuột và bàn phím, báo cáo đầy đủ 9 nhóm kiểm tra kèm khuyến cáo trung thực về giới hạn của capability detection.

---

### Phase 2: Chứng minh khả năng phát Video (POC), Phụ đề Tiếng Việt, Chuẩn bị Preview Vercel & Kiểm thử TCL Smart TV thật
**Mục tiêu:** Kiểm chứng thực tế việc phát video HLS/MP4 và hiển thị phụ đề tiếng Việt (WebVTT + SRT) sớm nhất có thể, đồng thời chuẩn bị bản preview sớm để chủ dự án tự kiểm thử trực tiếp trên **TCL Smart TV thật**.

**Phạm vi công việc:**
- Xây dựng `PublicSampleMediaProvider` và `PublicSampleSubtitleProvider` chỉ dùng nguồn mã nguồn mở / Public Domain hợp pháp (không bịa link, không cào dữ liệu trái phép).
- Xây dựng bộ chuyển đổi `SRT -> WebVTT` chuẩn UTF-8 (xử lý BOM, xuống dòng, mốc thời gian, lọc thẻ HTML không an toàn) và hàm dịch độ lệch thời gian phụ đề (`timing offset`).
- Xây dựng trình phát video hoạt động thực tế: tự động phát hiện năng lực (Native HLS -> lazy-load `hls.js` -> Native MP4), hỗ trợ ABR, trạng thái loading/buffering/retry/error, dọn dẹp tài nguyên khi rời trang.
- Hỗ trợ phụ đề tiếng Việt: chọn ngôn ngữ (ưu tiên `vi`), bật/tắt, chỉnh cỡ chữ/nền, chỉnh độ trễ thời gian, nạp file `.srt`/`.vtt` cục bộ từ máy, lưu cài đặt vào `localStorage`, kèm lưu ý trung thực về giới hạn native fullscreen trên một số thiết bị.
- Tạo trang thử nghiệm phát trực tiếp (chỉ chứa nội dung thử nghiệm công khai hợp pháp) phục vụ bản Preview Vercel sớm.
- Lập hướng dẫn kiểm thử trên **TCL Smart TV thật** để chủ dự án đo đạc `/diagnostics`, tốc độ phát HLS/MP4, hiển thị dấu tiếng Việt và phím điều khiển từ xa trên phần cứng thực tế.

**Tiêu chí nghiệm thu (Acceptance Criteria):**
1. Phát ổn định cả nguồn HLS (`.m3u8`) lẫn MP4 hợp pháp trực tiếp từ máy chủ nguồn (không proxy qua Vercel).
2. Hiển thị sắc nét phụ đề tiếng Việt có dấu cho cả `.vtt` gốc và `.srt` đã chuyển đổi; chỉnh cỡ chữ/nền/timing offset hoạt động ngay lập tức.
3. Unit tests cho `SRT -> WebVTT`, dịch timing offset và kiểm tra URL đạt 100%.
4. Bản build sẵn sàng để chủ dự án tự deploy preview lên Vercel (chỉ chứa nội dung thử nghiệm công khai hợp pháp) và kiểm thử thực tế trên TCL Smart TV.

---

### Phase 3: Tìm kiếm, Danh mục Phim, Bộ lọc, Trang Chi tiết Phim lẻ & Phim bộ (Mùa / Tập)
**Mục tiêu:** Hoàn thiện trải nghiệm khám phá nội dung đầy đủ theo ngôn ngữ tiếng Việt và tên gốc.

**Phạm vi công việc:**
- Hàm chuẩn hóa tiếng Việt không dấu (`normalizeVietnamese`) kèm kiểm thử tích hợp TMDB thật cho tìm kiếm tiếng Việt không dấu & tên gốc.
- Trang Tìm kiếm (`/tim-kiem`), trang duyệt Phim lẻ (`/phim-le`), Phim bộ (`/phim-bo`) có bộ lọc thể loại, sắp xếp và phân trang lưu trên URL.
- Trang Chi tiết Phim lẻ (`/phim/[id]`): tiêu đề tiếng Việt + tên gốc, thông tin, diễn viên, trailer chính thức, phim tương tự, khối trạng thái nguồn phát & phụ đề tách biệt hoàn toàn với metadata TMDB.
- Trang Chi tiết Phim bộ (`/phim-bo/[id]`): chọn Mùa và Tập thông qua URL (`?season=...&episode=...` hoặc route rõ ràng), hiển thị danh sách tập kèm trạng thái nguồn phát và phụ đề theo từng tập.

**Tiêu chí nghiệm thu (Acceptance Criteria):**
1. Tìm kiếm hoạt động đúng với từ khóa tiếng Việt có dấu, không dấu và tên gốc; có bài test tích hợp TMDB thực tế (chạy có điều kiện khi có token) bên cạnh unit test.
2. Mọi trạng thái bộ lọc, phân trang, chọn mùa và chọn tập được lưu trên URL (F5 không mất trạng thái).
3. Trang chi tiết xử lý đẹp khi thiếu ảnh nền, thiếu mô tả tiếng Việt hoặc chưa có nguồn phát (không giả lập khả năng xem).

---

### Phase 4: Giao diện riêng cho TCL Smart TV (`/tv`), Điều hướng D-pad & Trình phát thân thiện Remote
**Mục tiêu:** Dựa trên kết quả đo thực tế từ TCL Smart TV ở Phase 2, xây dựng trải nghiệm 10-foot UI chuyên biệt tại `/tv`.

**Phạm vi công việc:**
- Tuyến giao diện riêng `/tv` (Trang chủ, Tìm kiếm, Chi tiết phim lẻ/phim bộ, Trình phát TV) dùng chung tầng dữ liệu `src/lib/`.
- Bộ máy điều hướng không gian D-pad hỗ trợ phím mũi tên, Enter/OK, Back/Escape, viền focus rõ ràng từ xa, tự cuộn vào khung nhìn và khôi phục focus sau khi đóng hộp thoại.
- Trình phát thân thiện điều khiển từ xa (tua nhanh `±10s`, phím tắt phụ đề cỡ lớn cho TV, không dùng hover-only hay touch-only, không dùng animation nặng/blur lớn).
- Xử lý an toàn các API không được hỗ trợ dựa trên dữ liệu thu được từ `/diagnostics` trên TV thật.

**Tiêu chí nghiệm thu (Acceptance Criteria):**
1. Toàn bộ luồng duyệt -> chọn phim/tập -> xem -> chỉnh phụ đề -> quay lại hoạt động 100% chỉ bằng bàn phím/D-pad ở độ phân giải `1920x1080` và `1280x720`.
2. Không xảy ra mất focus khi mở/đóng hộp thoại chọn tập hoặc cài đặt phụ đề.
3. Được chủ dự án kiểm thử xác nhận lại trên TCL Smart TV thật.

---

### Phase 5: Xác thực Supabase, Truy cập riêng tư hộ gia đình, Yêu thích, Xem tiếp, Quản trị `/quan-ly` & Hạ tầng đồng bộ nguồn hợp pháp
**Mục tiêu:** Chuyển CineHome thành hệ thống cá nhân hóa riêng tư cho gia đình với quản lý nguồn phát hợp pháp và nền tảng đồng bộ tự động trong tương lai.

**Phạm vi công việc:**
- Triển khai lược đồ Supabase Postgres + Migrations kèm ràng buộc duy nhất (unique constraints), chỉ mục (indexes), xử lý chuẩn `season_number`/`episode_number` nullable cho phim lẻ, và **Row Level Security (RLS)** bảo vệ chống leo thang đặc quyền `profiles.role`.
- Tích hợp Supabase Auth (`@supabase/ssr`) dạng chỉ mời (invite-only) và bảo vệ các tuyến riêng tư; cô lập bộ nhớ đệm (`no-store` / tách cache theo phiên) cho toàn bộ dữ liệu riêng của người dùng đã đăng nhập.
- Tính năng **Yêu thích (`/yeu-thich`)** và **Xem tiếp (Continue Watching)** sử dụng upsert lũy đẳng (idempotent) cho `watch_progress`, đồng bộ đa thiết bị cùng `user_preferences`.
- Xây dựng trang quản trị **chỉ dành cho Admin (`/quan-ly`)**: thêm/sửa/ẩn nguồn video hợp pháp (theo phim hoặc theo từng tập), tải lên/gắn phụ đề tiếng Việt (truy cập riêng tư bằng signed URL khi provider hỗ trợ), kiểm tra URL & phòng chống SSRF chặt chẽ (DNS, redirect, private IP, DNS rebinding).
- Xây dựng khung hạ tầng đồng bộ hóa từ nhà cung cấp hợp pháp (`ProviderSyncEngine`): hỗ trợ đồng bộ gia tăng (incremental sync), khử trùng lặp (deduplication), cơ chế thử lại (retry), kiểm tra tình trạng khả dụng và lưu mã định danh theo từng provider — tách biệt rõ với cơ chế làm mới danh mục TMDB (revalidation).

**Tiêu chí nghiệm thu (Acceptance Criteria):**
1. Xác minh RLS: thành viên không xem/sửa được dữ liệu của thành viên khác, không thể tự nâng quyền `role = 'admin'`, và không truy cập được `/quan-ly`.
2. Dữ liệu cá nhân (tiến độ xem, yêu thích, cấu hình) không bao giờ bị cache chéo giữa các tài khoản.
3. Upsert tiến độ xem lũy đẳng hoạt động chính xác cho cả phim lẻ (`season/episode` null) và từng tập phim bộ.
4. Admin thêm nguồn hợp pháp + phụ đề tiếng Việt trên `/quan-ly` và xem được ngay trong ứng dụng.

---

### Phase 6: Kiểm toán Bảo mật, Tối ưu Hiệu năng, Kiểm thử hồi quy & Sẵn sàng Production
**Mục tiêu:** Đảm bảo an toàn, hiệu năng thực đo và độ ổn định cao trước khi vận hành chính thức.

**Phạm vi công việc:**
- Kiểm toán bảo mật toàn diện: Security Headers (`next.config.ts`), kiểm tra SSRF, RLS, phân quyền `/quan-ly`, cô lập cache dữ liệu xác thực, kiểm tra không rò rỉ biến môi trường.
- Đo đạc hiệu năng thực tế (Core Web Vitals: LCP, CLS, INP, kích thước bundle) trên bản production build và tối ưu có số liệu chứng minh.
- Kiểm thử hồi quy toàn bộ tính năng trên Desktop, Mobile và khung TV + checklist kiểm thử cuối trên TCL Smart TV thật.
- Hoàn thiện tài liệu vận hành `README.md`; hỗ trợ chủ dự án chuẩn bị cấu hình triển khai chính thức trên Vercel.

**Tiêu chí nghiệm thu (Acceptance Criteria):**
1. Toàn bộ `lint`, `typecheck`, unit/integration tests và `build` đạt 100%.
2. Báo cáo kết quả kiểm toán bảo mật và hiệu năng thực đo minh bạch, không có lỗi nghiêm trọng tồn đọng.
3. Sẵn sàng để chủ dự án tự thực hiện deploy production trên Vercel.

---

## 5. Dịch vụ bên ngoài & Dự toán chi phí vận hành

CineHome hướng tới **chi phí vận hành tối thiểu**, tận dụng các gói miễn phí hợp lý ở giai đoạn đầu, nhưng **không cam kết chắc chắn 0 USD/tháng vĩnh viễn** vì chi phí thực tế phụ thuộc dung lượng lưu trữ video, lưu lượng sử dụng và thay đổi chính sách gói dịch vụ. Không tạo bất kỳ tài nguyên trả phí nào khi chưa có sự đồng ý của chủ dự án.

| Dịch vụ | Vai trò | Gói khởi điểm | Lưu ý chi phí & giới hạn |
| :--- | :--- | :--- | :--- |
| **TMDB API** | Metadata phim, ảnh, mùa/tập, trailer | Miễn phí (Phi thương mại) | Cần tài khoản TMDB và ghi nhận nguồn ở footer. |
| **Vercel** | Hosting Next.js & ISR | Hobby (Miễn phí) | Video phát trực tiếp từ nguồn media (không proxy qua Vercel) nên tiêu thụ băng thông Vercel rất thấp; có giới hạn băng thông/lượt gọi theo chính sách gói Hobby. |
| **Supabase** *(Phase 5)* | Postgres, Auth chỉ mời, lưu phụ đề | Free Tier | 500 MB DB, 1 GB Storage; gói miễn phí tự tạm ngưng nếu không hoạt động liên tục 7 ngày. Nâng gói Pro nếu cần chạy liên tục không pause (chỉ khi chủ dự án duyệt). |
| **GitHub** | Lưu mã nguồn | Free (Private Repo) | Chủ dự án tự quản lý repo `BaoTam2412/WebPhim`. |
| **Lưu trữ / Nguồn Video hợp pháp** | Phát trực tiếp HLS `.m3u8` / MP4 | Chưa chốt nhà cung cấp cuối | Giai đoạn đầu dùng nguồn Public Domain/Open-license để kiểm thử; nếu tự lưu video cá nhân về sau có thể cân nhắc nhà cung cấp hỗ trợ băng thông thấp như Cloudflare R2 (có hạn mức miễn phí nhỏ, vượt mức tính phí theo GB lưu trữ). |

---

## 6. Giới hạn kỹ thuật & Rủi ro minh bạch

1. **TMDB không cung cấp nguồn phát phim hay phụ đề:** Chỉ khi có nguồn media hợp pháp gắn tương ứng, phim/tập mới hiển thị trạng thái phát được.
2. **`noindex` không phải cơ chế xác thực hay kiểm soát truy cập:** Trước Phase 5 (khi chưa bật đăng nhập Supabase), mọi bản preview công khai trên Vercel chỉ được phép chứa metadata TMDB và nội dung thử nghiệm công khai hợp pháp.
3. **Phát hiện năng lực trên `/diagnostics` không đồng nghĩa với phát video thành công:** Trình duyệt TV có thể báo hỗ trợ codec nhưng vẫn gặp lỗi bộ nhớ, CORS hoặc giải mã phần cứng khi chạy video thật — cần kiểm thử thực tế trên TCL TV ở Phase 2.
4. **Không cam kết "0% buffering":** Độ mượt phụ thuộc máy chủ nguồn media, đường truyền mạng gia đình và cấu hình TV.
5. **Native fullscreen & phụ đề:** Một số thiết bị (như iOS Safari hoặc trình duyệt TV dùng trình phát hệ thống khi toàn màn hình) có thể giới hạn việc tùy chỉnh kiểu chữ phụ đề bằng CSS.

---

## 7. Hướng dẫn chuẩn bị thủ công (Theo từng giai đoạn)

- **Phase 1 (để hiển thị phim thật từ TMDB):**
  1. Tạo tài khoản tại `https://www.themoviedb.org/` -> **Settings -> API -> Developer** (mục đích cá nhân).
  2. Sao chép **API Read Access Token** và đặt vào file `.env.local` ở thư mục gốc dự án theo mẫu `.env.example` (không gửi token trong khung chat và không commit `.env.local`).
- **Phase 2 (kiểm thử TCL Smart TV thật):**
  - Chủ dự án tự đẩy nhánh/commit lên GitHub và tạo bản preview trên Vercel, sau đó mở `/diagnostics` và trang thử nghiệm phát video ngay trên trình duyệt của TCL Smart TV.
- **Phase 5 (Supabase):**
  - Tạo dự án Supabase (khuyến nghị khu vực Singapore `ap-southeast-1`), bật Auth dạng chỉ mời (tắt đăng ký công khai), thêm `NEXT_PUBLIC_SUPABASE_URL` và `NEXT_PUBLIC_SUPABASE_ANON_KEY` vào `.env.local` và Vercel Environment Variables.
