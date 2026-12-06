<!-- SPDX-FileCopyrightText: 2026 Junctura Contributors -->
<!-- SPDX-License-Identifier: Apache-2.0 -->
# Cấu hình MyHealth

Máy chủ đọc tệp cấu hình demo do Junctura Health tạo. Với cùng tên biến, giá trị trong môi trường tiến trình được ưu tiên hơn giá trị trong tệp. Xem [mẫu cấu hình](../.env.example). Bảng ghi giá trị mặc định của mã khi môi trường và tệp demo đều chưa đặt biến.

| Tên | Bắt buộc | Mặc định | Ý nghĩa |
| --- | --- | --- | --- |
| `JUNCTURA_HEALTH_DIR` | Không nếu repo ở vị trí mặc định | `../junctura-health` | Thư mục repo Health, dùng để đọc tài khoản demo và mã ứng dụng |
| `JUNCTURA_MYHEALTH_ENV` | Không | `.junctura/demo/junctura-myhealth.env` trong repo Health | Đường dẫn tệp cấu hình demo được đọc khi khởi động |
| `JUNCTURA_URL` | Có cho đồng thuận, nhật ký và các bản ghi riêng | Không đặt | URL HTTP(S) của Gateway DX-OS. Các API phụ thuộc Gateway trả 503 khi thiếu |
| `JUNCTURA_ISSUER` | Có | Không đặt | Nhà cấp định danh công khai dùng cho đăng nhập và kiểm tra token |
| `JUNCTURA_WEB_CLIENT_ID` | Có | Không đặt | Mã client OIDC của giao diện |
| `JUNCTURA_ISSUER_INTERNAL` | Không | Giá trị `JUNCTURA_ISSUER` | Địa chỉ để máy chủ lấy khóa ký. Token vẫn được kiểm theo nhà cấp công khai |
| `JUNCTURA_CONSOLE_URL`, `JUNCTURA_APP_ID` | Có cả hai để mở nguồn gốc bản ghi | Không đặt | URL HTTP(S) của console và UUID ứng dụng MyHealth |
| `JUNCTURA_APP_CLIENT_ID`, `JUNCTURA_APP_CLIENT_SECRET` | Có cả hai để lưu hồ sơ tự khai và dấu | Không đặt | Thông tin xác thực máy chủ cho các bộ sưu tập riêng của app |
| `HOST` | Không | `127.0.0.1` | Địa chỉ lắng nghe của máy chủ Node.js |
| `PORT`, `WEB_PORT` | Không | `5183` | Cổng máy chủ. Ưu tiên `PORT`, rồi `WEB_PORT`. Lệnh phát triển máy chủ đặt cổng `5193` |
| `MYHEALTH_STATIC_DIR` | Không | `web/dist` | Thư mục giao diện đã build |
| `MYHEALTH_API` | Không | `http://127.0.0.1:5193` | Đích chuyển tiếp `/api` khi chạy Vite, đọc từ môi trường tiến trình Vite |

`JUNCTURA_HEALTH_DIR` và `JUNCTURA_MYHEALTH_ENV` được đọc từ môi trường tiến trình để xác định tệp demo trước khi nạp tệp đó. Xem [cách chuẩn bị dữ liệu mẫu, chạy Vite và cấu hình Docker](CHAY-DEMO.md).

## Chạy và đóng gói

- Node.js 24 dùng `node:http` để phục vụ API JSON và giao diện tĩnh. `npm start` chạy máy chủ với cấu hình trong bảng trên.
- Giao diện dùng React 19, Vite, TypeScript, bộ giao diện `@junctura/health-ui` và thư viện `qrcode` để tạo mã người bệnh.
- `npm ci` và `npm run web:install` cài thư viện từ các lockfile. `npm run build` build giao diện vào `web/dist` và sao chép thông báo giấy phép.
- Xem phiên bản mã nguồn trong [package.json](../package.json), lịch sử trong [CHANGELOG.md](../CHANGELOG.md) và cách chọn gói phát hành trong [hướng dẫn chạy demo](CHAY-DEMO.md#gói-mã-nguồn-phát-hành).
- [Dockerfile](../Dockerfile) đóng gói bản chạy. [Workflow phát hành](../.github/workflows/release.yml) chạy trên GitHub Actions. Xem thư viện, giấy phép và thông báo trong [THIRD-PARTY.md](../THIRD-PARTY.md), [NOTICE](../NOTICE) và [REUSE.toml](../REUSE.toml).
