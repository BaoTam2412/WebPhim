# CineHome — Kiến Trúc Hệ Thống (System Architecture)

## 1. Tổng quan kiến trúc

CineHome áp dụng kiến trúc **Server-First Next.js App Router** triển khai trên **Vercel**, tách bạch hoàn toàn 3 lớp nghiệp vụ độc lập (**Metadata**, **Media Source**, **Subtitle**), phát video trực tiếp từ nguồn hợp pháp đến thiết bị người xem (**Direct-to-Client Streaming**, không proxy/transcode qua Vercel), và bổ sung Supabase (Postgres + RLS + Auth) ở Phase 5.

```mermaid
flowchart TD
    subgraph Clients["Thiết bị gia đình"]
        Desktop["Desktop / Mobile Browser"]
        TV["TCL Smart TV Browser (/diagnostics, /tv)"]
    end

    subgraph Vercel["Vercel — Next.js App Router"]
        RSC["Server Components & Route Handlers"]
        PublicCache["Next.js ISR Cache (Public Metadata Only)"]
        UserDynamic["Dynamic No-Store Layer (Authenticated User Data)"]
        PlayerUI["Client Player (Native Video / Lazy HLS.js + VTT)"]
    end

    subgraph External["Dịch vụ & Nguồn hợp pháp"]
        TMDB["TMDB API v3 (MovieMetadataProvider)"]
        TMDBImg["TMDB Image CDN"]
        SupabaseDB["Supabase Postgres + RLS (Phase 5)"]
        SupabaseAuth["Supabase Auth Invite-Only (Phase 5)"]
        MediaOrigin["Authorized MediaProvider (HLS .m3u8 / MP4)"]
        SubOrigin["Authorized SubtitleProvider (.vtt / .srt)"]
    end

    Desktop --> RSC
    TV --> RSC
    RSC --> PublicCache
    PublicCache -->|"Server-only Token"| TMDB
    RSC --> UserDynamic
    UserDynamic -->|"User JWT (Never Shared Cache)"| SupabaseAuth
    UserDynamic -->|"RLS Scoped Queries"| SupabaseDB

    Desktop -->|"Sized Lazy Images"| TMDBImg
    TV -->|"Sized Lazy Images"| TMDBImg

    PlayerUI -->|"Direct Stream (No Vercel Proxy)"| MediaOrigin
    PlayerUI -->|"WebVTT / Converted SRT"| SubOrigin
```

---

## 2. Cấu trúc thư mục theo từng giai đoạn

```text
WebPhim/
├── .agents/                           # Skill gemini-frontend-design (giữ nguyên)
├── supabase/
│   └── migrations/                    # SQL migrations, unique constraints, indexes, RLS (Phase 5)
├── src/
│   ├── app/
│   │   ├── layout.tsx                 # Root layout, font Be Vietnam Pro, metadata noindex
│   │   ├── globals.css                # Design tokens điện ảnh, quy chuẩn typography & focus
│   │   ├── robots.ts                  # Disallow all crawlers (lưu ý: không thay thế auth)
│   │   ├── page.tsx                   # Trang chủ điện ảnh (Phase 1)
│   │   ├── diagnostics/page.tsx       # Trang chẩn đoán trình duyệt & Smart TV (Phase 1)
│   │   ├── thu-nghiem-phat/page.tsx   # Trang POC phát video & phụ đề công khai hợp pháp (Phase 2)
│   │   ├── tim-kiem/page.tsx          # Tìm kiếm tiếng Việt có dấu / không dấu / tên gốc (Phase 3)
│   │   ├── phim-le/page.tsx           # Danh mục phim lẻ + lọc thể loại qua URL (Phase 3)
│   │   ├── phim-bo/page.tsx           # Danh mục phim bộ + lọc thể loại qua URL (Phase 3)
│   │   ├── phim/[id]/page.tsx         # Chi tiết phim lẻ (Phase 3)
│   │   ├── phim-bo/[id]/page.tsx      # Chi tiết phim bộ, chọn mùa/tập qua URL (Phase 3)
│   │   ├── xem/[type]/[id]/page.tsx   # Trang xem phim chính thức (Phase 3+)
│   │   ├── tv/                        # Giao diện 10-foot UI chuyên biệt Smart TV (Phase 4)
│   │   ├── dang-nhap/page.tsx         # Đăng nhập hộ gia đình invite-only (Phase 5)
│   │   ├── yeu-thich/page.tsx         # Danh sách yêu thích (Phase 5)
│   │   ├── quan-ly/page.tsx           # Quản lý nguồn phát & phụ đề chỉ dành cho Admin (Phase 5)
│   │   └── api/
│   │       └── revalidate/route.ts    # Làm mới cache metadata TMDB (bảo vệ secret token)
│   ├── components/
│   │   ├── layout/                    # SiteHeader, SiteFooter (TMDB attribution)
│   │   ├── catalog/                   # HeroBanner, MediaRow, MediaCard, ConfigRequiredState
│   │   ├── diagnostics/               # DiagnosticsPanel (9 nhóm kiểm tra + log phím remote)
│   │   ├── player/                    # VideoPlayer, SubtitleOverlay, SubtitleControls (Phase 2+)
│   │   └── tv/                        # SpatialFocusProvider, TvRail, TvPlayerControls (Phase 4)
│   ├── lib/
│   │   ├── providers/
│   │   │   ├── contracts.ts           # MovieMetadataProvider, MediaProvider, SubtitleProvider, Sync types
│   │   │   └── sync.ts                # Khung đồng bộ hóa nguồn hợp pháp (Phase 5)
│   │   ├── tmdb/                      # TmdbMetadataProvider, client server-only, Zod schemas
│   │   ├── media/                     # Media adapters (PublicSample ở Phase 2, Supabase ở Phase 5)
│   │   ├── subtitles/                 # SRT->VTT UTF-8 converter, timing offset shifter (Phase 2+)
│   │   ├── search/                    # normalizeVietnamese() & ranking (Phase 3)
│   │   ├── security/                  # SSRF guard (DNS/redirect/private IP/rebinding) (Phase 2/5)
│   │   └── supabase/                  # Server/Browser/Middleware clients (Phase 5)
│   └── types/                         # Shared strict TypeScript types
├── AGENTS.md
├── PLAN.md
├── ARCHITECTURE.md
├── TASKS.md
├── README.md
└── .env.example
```

---

## 3. Kiến trúc Provider mô-đun & Đồng bộ hóa nguồn hợp pháp

### 3.1 Ba giao diện độc lập (`src/lib/providers/contracts.ts`)
1. **`MovieMetadataProvider`**: Cung cấp thông tin danh mục, chi tiết phim lẻ, phim bộ, mùa, tập, thể loại, tìm kiếm (hiện thực đầu tiên: `TmdbMetadataProvider`). Tuyệt đối không trả về luồng phát video.
2. **`MediaProvider`**: Tra cứu danh sách nguồn phát hợp pháp (`MediaSource`) theo định danh chuẩn hóa `(mediaType, tmdbId, seasonNumber, episodeNumber)` hoặc theo khóa định danh riêng của nhà cung cấp (`providerId`, `providerItemId`). Phim/tập chỉ có trạng thái phát được khi `MediaProvider` trả về ít nhất một nguồn hợp lệ đang hoạt động (`isActive === true`).
3. **`SubtitleProvider`**: Tra cứu phụ đề hợp pháp (`SubtitleTrack`) độc lập với nguồn video, hỗ trợ ánh xạ theo từng tập phim bộ (`mediaSourceId` hoặc `(mediaType, tmdbId, seasonNumber, episodeNumber)`), hỗ trợ định dạng `vtt` và `srt` UTF-8.

### 3.2 Phân biệt TMDB Revalidation và Đồng bộ nguồn phát tự động
- **TMDB Catalog Revalidation (Phase 1+):** Chỉ làm mới bộ nhớ đệm (ISR cache) cho thông tin hiển thị (phim thịnh hành, mới phát hành, mô tả, poster) từ TMDB thông qua `next.revalidate` và `POST /api/revalidate`. Không tạo hay cập nhật nguồn phát video.
- **Authorized Provider Synchronization (Phase 5+):** Hạ tầng đồng bộ tự động dành cho nhà cung cấp media/phụ đề hợp pháp được chọn trong tương lai (tuyệt đối không cào web trái phép hay bịa URL), bao gồm:
  - **Đồng bộ gia tăng (Incremental sync):** Lưu mốc `cursor` / `last_synced_at` trong bảng `sync_runs` để chỉ kéo các bản ghi thay đổi.
  - **Khử trùng lặp (Deduplication):** Dùng khóa duy nhất `(provider_name, provider_item_id)` kết hợp ánh xạ `(media_type, tmdb_id, season_number, episode_number)`.
  - **Thử lại có kiểm soát (Retries & Backoff):** Exponential backoff có giới hạn số lần thử cho lỗi mạng tạm thời; ghi nhật ký lỗi không chứa thông tin nhạy cảm.
  - **Kiểm tra khả dụng (Availability checks):** Đánh dấu `is_active = false` hoặc `last_checked_at` khi nguồn hết hạn bản quyền thay vì xóa cứng lịch sử xem của người dùng.

---

## 4. Lớp Metadata TMDB, Tìm kiếm Tiếng Việt & Cô lập Bộ nhớ đệm

### 4.1 Chiến lược ngôn ngữ `vi-VN` + fallback `en-US`
- Mọi yêu cầu TMDB chạy phía server bằng `TMDB_API_READ_ACCESS_TOKEN`, kiểm tra schema runtime (Zod).
- Khi `vi-VN` thiếu mô tả (`overview` rỗng) hoặc tiêu đề chưa dịch, bổ sung dữ liệu từ `en-US` có chọn lọc, đồng thời luôn giữ nguyên `originalTitle`.
- Hiển thị ngày phát hành theo quy ước Việt Nam (`DD/MM/YYYY`).

### 4.2 Chọn Mùa & Tập bằng URL (Phase 3)
- Trên `/phim-bo/[id]` và `/tv/phim-bo/[id]`, trạng thái mùa/tập đang xem được phản ánh trực tiếp trên URL (`?season=1` hoặc `?season=1&episode=3`) để tải lại trang, chia sẻ trong gia đình hoặc quay lại từ trang xem phim không mất ngữ cảnh.

### 4.3 Tìm kiếm Tiếng Việt không dấu (Phase 3)
- Hàm `normalizeVietnamese` chuẩn hóa NFD, bỏ dấu thanh/mũ, chuyển `đ/Đ` -> `d/D`, hỗ trợ khớp cả tiêu đề tiếng Việt lẫn tên gốc.
- Bổ sung kiểm thử tích hợp với TMDB thật (chạy khi môi trường có `TMDB_API_READ_ACCESS_TOKEN`) bên cạnh unit test cố định để kiểm chứng độ chính xác tìm kiếm tiếng Việt không dấu ngoài thực tế.

### 4.4 Cô lập Bộ nhớ đệm cho dữ liệu người dùng đã đăng nhập (Cache Isolation)
- **Dữ liệu công khai (TMDB metadata):** Dùng Next.js ISR cache (`revalidate: 3600` cho trang chủ/thịnh hành, `86400` cho thể loại, `21600` cho chi tiết).
- **Dữ liệu gắn với phiên người dùng (`watch_progress`, `favorites`, `user_preferences`, `/quan-ly`, signed media/subtitle URLs ở Phase 5):**
  - Bắt buộc đánh dấu dynamic / `cache: "no-store"` (không dùng `unstable_cache` hay ISR cache dùng chung giữa các user).
  - Mọi Route Handler trả về dữ liệu riêng tư phải gắn `Cache-Control: private, no-store, max-age=0` và `Vary: Cookie`.

---

## 5. Chẩn đoán Smart TV (`/diagnostics`), Trình phát & Phụ đề

### 5.1 Trang `/diagnostics` (Phase 1)
Chạy nhẹ phía client (không phụ thuộc thư viện nặng) để kiểm tra và hiển thị rõ ràng trên màn hình Desktop, Mobile và TV:
1. Browser User Agent (`navigator.userAgent`)
2. Kích thước Viewport (`innerWidth x innerHeight`), màn hình (`screen.width x screen.height`), `devicePixelRatio`
3. Hỗ trợ phần tử HTML5 `<video>`
4. Native HLS (`canPlayType` cho `application/vnd.apple.mpegurl` và `application/x-mpegURL`)
5. Media Source Extensions (`MediaSource` và `MediaSource.isTypeSupported`)
6. Khả năng codec H.264 (`avc1.42E01E`, `avc1.4D401E`, `avc1.64001F`) và AAC (`mp4a.40.2`)
7. Fullscreen API (`fullscreenEnabled`, `webkitFullscreenEnabled`, `requestFullscreen`)
8. Bộ lắng nghe trực tiếp sự kiện bàn phím & điều khiển từ xa (`key`, `code`, `keyCode` cho mũi tên, Enter/OK, Back/Escape, phím Media)
9. Tương thích JavaScript cơ bản (`fetch`, `Promise`, `AbortController`, `Intl`, `ResizeObserver`, `IntersectionObserver`, `localStorage`, `URL.createObjectURL`, `TextDecoder`, `TextTrack`)

> **Nguyên tắc trung thực:** Trang `/diagnostics` hiển thị cảnh báo rõ rằng kết quả kiểm tra API chỉ phản ánh khả năng trình duyệt khai báo, **không phải bằng chứng** đảm bảo phát video thành công trên thiết bị thực tế.

### 5.2 Chiến lược phát Video & Phụ đề Tiếng Việt (Phase 2+)
- **Capability Detection:** MP4 -> Native `<video>`; HLS `.m3u8` -> Native HLS nếu trình duyệt hỗ trợ tốt -> lazy-load `hls.js` nếu có MSE -> báo lỗi rõ ràng tiếng Việt nếu không hỗ trợ.
- **Phụ đề Tiếng Việt UTF-8:** Hỗ trợ `.vtt` gốc và chuyển đổi `.srt -> .vtt` (xử lý BOM, chuẩn hóa xuống dòng, chuyển `,` thành `.`, làm sạch HTML nguy hiểm), dịch thời gian cue (`timing offset`) bằng Blob VTT và thu hồi `URL.revokeObjectURL` để tránh rò rỉ bộ nhớ.

---

## 6. Thiết kế Cơ sở dữ liệu Supabase, Ràng buộc & Bảo mật (Triển khai ở Phase 5)

> Phần này được thiết kế trước để định hướng kiến trúc nhất quán, **không triển khai sớm trong Phase 1**.

### 6.1 Xử lý chuẩn khóa `season_number` & `episode_number` nullable
Trong Postgres, nhiều giá trị `NULL` không bị coi là trùng nhau trong `UNIQUE` mặc định (trước tùy chọn `NULLS NOT DISTINCT`), dễ gây trùng bản ghi cho **phim lẻ** khi `season_number IS NULL` và `episode_number IS NULL`.

**Giải pháp chuẩn hóa:**
- Lưu `season_number INT NULL` và `episode_number INT NULL` (có ràng buộc `CHECK`: với `media_type = 'movie'` thì cả hai phải `NULL`; với `media_type = 'tv'` thì `season_number >= 0` và `episode_number >= 1`).
- Tạo cột sinh tự động (generated stored columns) hoặc khóa chuẩn hóa `season_key INT GENERATED ALWAYS AS (COALESCE(season_number, -1)) STORED` và `episode_key INT GENERATED ALWAYS AS (COALESCE(episode_number, -1)) STORED` (hoặc `UNIQUE NULLS NOT DISTINCT` trên Postgres 15+ của Supabase).
- Dùng khóa chuẩn hóa này cho **ràng buộc duy nhất (`UNIQUE`)** và **upsert lũy đẳng (`ON CONFLICT ... DO UPDATE`)** trên cả `watch_progress`, `media_sources` và `subtitles`.

### 6.2 Sơ đồ bảng, Ràng buộc duy nhất & Chỉ mục chính

| Bảng | Khóa & Ràng buộc duy nhất (`UNIQUE`) | Chỉ mục (`INDEX`) & Ghi chú |
| :--- | :--- | :--- |
| **`profiles`** | `id uuid PK REFERENCES auth.users(id)` | `role TEXT NOT NULL DEFAULT 'member' CHECK (role IN ('admin','member'))`. Bảo vệ chống tự nâng quyền qua RLS + trigger chặn đổi `role` từ client. |
| **`media_sources`** | `UNIQUE (provider_name, provider_item_id)` *(khi có provider)*; partial/normalized index cho `(media_type, tmdb_id, season_key, episode_key, source_url)` | Index trên `(media_type, tmdb_id, season_key, episode_key) WHERE is_active = true` để tra cứu nguồn phát theo phim hoặc từng tập cực nhanh. |
| **`subtitles`** | `UNIQUE (media_source_id, language_code, label)` hoặc ánh xạ theo `(media_type, tmdb_id, season_key, episode_key, language_code, label)` | Hỗ trợ phụ đề gắn riêng theo từng tập phim bộ (`media_source_id` FK `ON DELETE CASCADE`), lưu `storage_path` riêng tư cho Supabase Storage (tạo signed URL ngắn hạn khi phát). |
| **`watch_progress`** | `UNIQUE (user_id, media_type, tmdb_id, season_key, episode_key)` | Index `(user_id, updated_at DESC)` cho hàng **Xem tiếp**. Hỗ trợ **upsert lũy đẳng**: `ON CONFLICT (user_id, media_type, tmdb_id, season_key, episode_key) DO UPDATE` kèm điều kiện không ghi đè dữ liệu cũ nếu timestamp cũ hơn. |
| **`favorites`** | `UNIQUE (user_id, media_type, tmdb_id)` | Index `(user_id, created_at DESC)` để truy vấn danh sách yêu thích nhanh. |
| **`user_preferences`** | `user_id uuid PK REFERENCES profiles(id)` | Lưu cấu hình phụ đề (cỡ chữ, nền, độ trễ mặc định, ưu tiên tiếng Việt). |
| **`sync_runs`** *(hạ tầng sync)* | `id uuid PK`, index `(provider_name, started_at DESC)` | Lưu `cursor`, trạng thái, số bản ghi thêm/cập nhật/bỏ qua và lỗi tóm tắt cho đồng bộ gia tăng từ nhà cung cấp hợp pháp. |

### 6.3 Bảo vệ chống leo thang đặc quyền `profiles.role`
1. **Row Level Security (RLS):** Chính sách `UPDATE` trên `profiles` chỉ cho phép `auth.uid() = id` và bắt buộc `WITH CHECK (role = (SELECT p.role FROM public.profiles p WHERE p.id = auth.uid()))`.
2. **Database Trigger phòng thủ theo chiều sâu:** Trigger `BEFORE UPDATE ON public.profiles` từ chối mọi thay đổi cột `role` trừ khi thực thi bởi `service_role` / `postgres` admin trong quá trình thiết lập thủ công.
3. **Khởi tạo mặc định an toàn:** Trigger tạo hồ sơ khi có tài khoản mới luôn gán cứng `role = 'member'`, không bao giờ đọc `role` từ `raw_user_meta_data` của client.

### 6.4 Truy cập riêng tư cho Media & Phụ đề (Phase 5)
- Bucket lưu phụ đề trên Supabase Storage đặt ở chế độ **Private** (không public). Server xác thực phiên hộ gia đình rồi cấp **Signed URL ngắn hạn** (ví dụ hiệu lực 15–60 phút) để trình phát tải phụ đề.
- Với nhà cung cấp video hỗ trợ URL có chữ ký (như Cloudflare R2 / S3 presigned URLs hoặc token-signed HLS), lớp `MediaProvider` sinh URL truy cập ngắn hạn theo phiên thay vì phơi bày đường dẫn tĩnh lâu dài.

---

## 7. An ninh & Phòng chống SSRF

1. **Quy tắc `noindex` vs Xác thực:**
   - `src/app/robots.ts` và `X-Robots-Tag: noindex, nofollow` ngăn lập chỉ mục công khai, nhưng **không phải lớp bảo mật hay kiểm soát truy cập**.
   - Trước khi hoàn tất xác thực hộ gia đình ở Phase 5, mọi bản preview triển khai công khai chỉ được phép chứa metadata TMDB và nguồn thử nghiệm công khai hợp pháp.
2. **Phòng chống SSRF toàn diện (khi có yêu cầu fetch URL từ phía server ở Phase 2/5):**
   - Chỉ chấp nhận giao thức `https:` trên production; từ chối thông tin đăng nhập nhúng trong URL (`user:pass@host`) và cổng lạ ngoài `443`.
   - **Phân giải DNS trước khi kết nối (`dns.lookup` với `all: true`):** Kiểm tra **tất cả** địa chỉ IPv4 và IPv6 trả về; chặn tuyệt đối loopback (`127.0.0.0/8`, `::1`), mạng riêng (`10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`, `fc00::/7`), link-local / cloud metadata (`169.254.0.0/16`, `fe80::/10`), carrier-grade NAT (`100.64.0.0/10`), `0.0.0.0/8`, multicast và IPv4-mapped IPv6 (`::ffff:127.0.0.1`).
   - **Kiểm soát Redirect:** Tắt auto-follow redirect (`redirect: "manual"`), tối đa 3 bước chuyển hướng và **chạy lại toàn bộ bước xác thực URL + phân giải DNS** ở mỗi hop redirect.
   - **Chống DNS Rebinding:** Kết nối trực tiếp tới IP đã xác thực (giữ đúng `Host` header và TLS SNI `servername`) hoặc sử dụng custom dispatcher/agent cố định IP vừa kiểm tra trong cùng request, kết hợp timeout ngắn (`5s`) và giới hạn dung lượng phản hồi (tối đa `2 MB` cho file phụ đề).
3. **Bảo vệ khóa bí mật:** Không bao giờ log token, mật khẩu hay cookie; `TMDB_API_READ_ACCESS_TOKEN` và `REVALIDATION_SECRET` chỉ tồn tại ở server; duy trì `.gitignore` ngăn commit `.env*`.
