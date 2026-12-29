# CineHome

**CineHome** là trang web xem phim cá nhân có phụ đề tiếng Việt dành cho gia đình, hỗ trợ máy tính, điện thoại và TCL Smart TV, xây dựng bằng Next.js App Router và triển khai trên Vercel.

## Công nghệ sử dụng
- **Next.js App Router** (TypeScript `strict: true`)
- **Tailwind CSS** với design tokens phòng chiếu tối & font **Be Vietnam Pro** (hỗ trợ đầy đủ dấu tiếng Việt)
- **Lucide React** và **Zod**
- **TMDB API** cho siêu dữ liệu phim (`vi-VN` kèm fallback `en-US`, chạy phía server)
- **Vitest** cho kiểm thử đơn vị

## Cấu hình biến môi trường (`.env.local`)
1. Sao chép file `.env.example` thành `.env.local` ở thư mục gốc dự án.
2. Lấy **API Read Access Token** (miễn phí cho mục đích cá nhân) tại `https://www.themoviedb.org/settings/api`.
3. Điền token vào `.env.local`:

```env
TMDB_API_READ_ACCESS_TOKEN=chuỗi_token_đọc_tmdb_của_bạn
REVALIDATION_SECRET=chuỗi_bí_mật_tùy_chọn
```

> **Lưu ý bảo mật:** File `.env.local` đã nằm trong `.gitignore`. Không bao giờ commit khóa thật lên GitHub.

## Chạy dự án cục bộ

Cài đặt phụ thuộc cục bộ (không cài gói toàn cục):
```powershell
npm install
```

Chạy máy chủ phát triển:
```powershell
npm run dev
```

Mở trình duyệt tại:
- Trang chủ: `http://localhost:3000`
- Trang chẩn đoán trình duyệt & Smart TV: `http://localhost:3000/diagnostics`

## Các lệnh kiểm tra chất lượng
```powershell
npm run lint       # Kiểm tra ESLint
npm run typecheck  # Kiểm tra kiểu TypeScript (tsc --noEmit)
npm test           # Chạy unit tests bằng Vitest
npm run build      # Kiểm tra bản build production
```

## Tài liệu dự án
- `AGENTS.md` — Quy tắc kỹ thuật và ràng buộc dự án
- `PLAN.md` — Lộ trình 6 giai đoạn và tiêu chí nghiệm thu
- `ARCHITECTURE.md` — Kiến trúc hệ thống, provider mô-đun và thiết kế bảo mật
- `TASKS.md` — Bảng theo dõi tiến độ công việc

## Ghi nhận nguồn
Sản phẩm này sử dụng TMDB API nhưng không được TMDB xác nhận hay chứng nhận.
