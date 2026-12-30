# Performance Marketing Portfolio

Website portfolio cá nhân tĩnh (static) xây dựng bằng **Astro**, **Tailwind CSS** và **TypeScript**.

- **Live Demo:** https://nhuphuongntnp.github.io/portfolio/

## Cấu trúc dữ liệu
Nội dung hiển thị được quản lý tập trung qua 2 file JSON:
- `src/data/profile.json` — Thông tin cá nhân, kỹ năng, kinh nghiệm và học vấn.
- `src/data/projects.json` — Danh sách dự án (Case Studies) và chỉ số đo lường.

Mọi thay đổi sau khi đẩy lên nhánh `main` sẽ được GitHub Actions tự động build và deploy lên GitHub Pages.

## Chạy cục bộ & Build
```bash
npm install
npm run dev
```

Build bản production:
```bash
npm run build
```
