# Performance Marketing Portfolio

Website portfolio cá nhân tĩnh (static) xây dựng bằng **Astro + Tailwind CSS + TypeScript**.

## Chỉnh sửa nội dung
Toàn bộ nội dung hiển thị được đọc từ:
- `src/data/profile.json`
- `src/data/projects.json`

Các trường mẫu hiện đang được gắn nhãn `[DRAFT]` — hãy thay thế bằng thông tin thực tế của bạn trước khi deploy.

## Chạy cục bộ
```bash
npm install
npm run dev
```

Build bản production:
```bash
npm run build
```

---

## Deploy miễn phí

### Cách 1: Cloudflare Pages
1. Đẩy mã nguồn lên GitHub/GitLab.
2. Vào **Cloudflare Dashboard → Workers & Pages → Create → Pages → Connect to Git**.
3. Cấu hình build:
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
4. Nhấn **Save and Deploy**.

### Cách 2: GitHub Pages
1. Đẩy mã nguồn lên GitHub repository.
2. Vào **Settings → Pages → Build and deployment → Source**, chọn **GitHub Actions** (chọn template **Astro** có sẵn của GitHub, hoặc dùng workflow build `npm run build` và upload thư mục `dist/`).
3. Nếu deploy vào subpath (`https://<username>.github.io/<repo>/`), hãy bổ sung `site` và `base` trong `astro.config.mjs`.
