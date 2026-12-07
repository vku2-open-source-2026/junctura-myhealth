<!-- SPDX-FileCopyrightText: 2026 Junctura Contributors -->
<!-- SPDX-License-Identifier: Apache-2.0 -->
# Cấu hình MyHealth

Máy chủ đọc tệp cấu hình demo do Junctura Health tạo. Nếu một biến có mặt ở cả hai nơi, máy chủ lấy giá trị từ môi trường tiến trình. Nếu cả môi trường và tệp demo đều chưa đặt biến, mã dùng giá trị mặc định trong bảng dưới đây. Xem [mẫu cấu hình](../.env.example).

| Tên | Bắt buộc | Mặc định | Ý nghĩa |
| --- | --- | --- | --- |
| `JUNCTURA_HEALTH_DIR` | Không nếu repo ở vị trí mặc định | `../junctura-health` | Thư mục repo Health. Máy chủ đọc tài khoản demo và mã ứng dụng ở đây |
| `JUNCTURA_MYHEALTH_ENV` | Không | `.junctura/demo/junctura-myhealth.env` trong repo Health | Đường dẫn đến tệp cấu hình demo mà máy chủ đọc khi khởi động |
| `JUNCTURA_URL` | Cần cho đồng thuận, nhật ký và các bản ghi riêng | Không đặt | URL HTTP(S) của Gateway DX-OS. Nếu chưa đặt biến này, các API phụ thuộc Gateway trả về 503 |
| `JUNCTURA_ISSUER` | Có | Không đặt | Nhà cấp định danh công khai để đăng nhập và kiểm tra token |
| `JUNCTURA_WEB_CLIENT_ID` | Có | Không đặt | ID client OIDC của giao diện |
| `JUNCTURA_ISSUER_INTERNAL` | Không | Giá trị `JUNCTURA_ISSUER` | Địa chỉ máy chủ dùng để lấy khóa ký. Khi kiểm tra token, máy chủ vẫn dùng nhà cấp định danh công khai |
| `JUNCTURA_CONSOLE_URL`, `JUNCTURA_APP_ID` | Cần cả hai để mở nguồn gốc bản ghi | Không đặt | URL HTTP(S) của console và UUID của ứng dụng MyHealth |
| `JUNCTURA_APP_CLIENT_ID`, `JUNCTURA_APP_CLIENT_SECRET` | Cần cả hai để lưu hồ sơ tự khai và dấu | Không đặt | Thông tin máy chủ dùng để xác thực khi truy cập các bộ sưu tập riêng của ứng dụng |
| `HOST` | Không | `127.0.0.1` | Địa chỉ lắng nghe của máy chủ Node.js |
| `PORT`, `WEB_PORT` | Không | `5183` | Cổng máy chủ. Máy chủ ưu tiên `PORT`, sau đó đến `WEB_PORT`. Lệnh chạy máy chủ khi phát triển đặt cổng `5193` |
| `MYHEALTH_STATIC_DIR` | Không | `web/dist` | Thư mục giao diện đã build |
| `MYHEALTH_API` | Không | `http://127.0.0.1:5193` | Địa chỉ Vite chuyển tiếp yêu cầu `/api` đến. Vite đọc biến này từ môi trường tiến trình của mình |

Trước khi nạp tệp demo, máy chủ đọc `JUNCTURA_HEALTH_DIR` và `JUNCTURA_MYHEALTH_ENV` từ môi trường tiến trình để xác định tệp cần nạp. Xem [cách chuẩn bị dữ liệu mẫu, chạy Vite và cấu hình Docker](DEMO.md).

## Chạy và đóng gói

- Máy chủ chạy trên Node.js 24 và dùng `node:http` để phục vụ API JSON và giao diện tĩnh. Chạy `npm start` để khởi động máy chủ với cấu hình trong bảng trên.
- Giao diện dùng React 19, Vite, TypeScript và bộ giao diện `@junctura/health-ui`. Thư viện `qrcode` tạo mã người bệnh.
- Chạy `npm ci` và `npm run web:install` để cài thư viện theo các lockfile. Lệnh `npm run build` build giao diện vào `web/dist` và sao chép thông báo giấy phép.
- Xem phiên bản mã nguồn trong [package.json](../package.json), lịch sử trong [CHANGELOG.md](../CHANGELOG.md) và cách chọn gói phát hành trong [hướng dẫn chạy demo](DEMO.md#gói-mã-nguồn-phát-hành).
- [Dockerfile](../Dockerfile) đóng gói bản chạy. [Workflow phát hành](../.github/workflows/release.yml) chạy trên GitHub Actions. Xem thư viện, giấy phép và thông báo trong [THIRD-PARTY.md](../THIRD-PARTY.md), [NOTICE](../NOTICE) và [REUSE.toml](../REUSE.toml).
