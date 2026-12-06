<!-- SPDX-FileCopyrightText: 2026 Junctura Contributors -->
<!-- SPDX-License-Identifier: Apache-2.0 -->
# Kiểm thử MyHealth

Chạy các lệnh từ thư mục gốc. Dùng `npm ci` để cài thư viện máy chủ và `npm run web:install` để cài thư viện giao diện. Hai bộ kiểm thử dùng dữ liệu giả lập và có thể chạy khi Core đang tắt.

| Lệnh | Phạm vi và điều kiện |
| --- | --- |
| `npm run check` | Cú pháp máy chủ, tiêu đề SPDX, tệp giấy phép và kiểm tra mã thư viện bị chép vào repo |
| `npm run check:storage` | Kiểm tra máy chủ không dùng SQLite hoặc ghi tệp dữ liệu cục bộ |
| `npm run check:reuse` | Kiểm tra REUSE 3.3. Cần lệnh `python` và công cụ cài bằng `python -m pip install -r requirements-reuse.txt` theo [danh sách phụ thuộc](../requirements-reuse.txt) |
| `npm test` | Cấu hình, JWT, cô lập người bệnh, đồng thuận, nhật ký, tổng quan, bản ghi và xử lý lỗi Core |
| `npm run web:test` | Điều hướng, đồng thuận, nhật ký và CSV, cấp cứu, tổng quan, thông tin tự khai |

[Workflow CI](../.github/workflows/ci.yml) chạy các kiểm tra trên, build giao diện và kiểm tra thông báo giấy phép trong ảnh Docker.
