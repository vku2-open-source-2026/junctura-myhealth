<!-- SPDX-FileCopyrightText: 2026 Junctura Contributors -->
<!-- SPDX-License-Identifier: Apache-2.0 -->
# Giao diện và API MyHealth

## Đường dẫn giao diện

| Trang | Địa chỉ | Việc chính |
| --- | --- | --- |
| Trang chào / Tổng quan | `/` | Đăng nhập hoặc xem tình hình truy cập và đồng thuận |
| Đồng thuận | `/dong-thuan` | Cấp, gia hạn, thu hồi và xem lịch sử |
| Ai đã xem | `/ai-da-xem` | Lọc nhật ký, đánh dấu lượt lạ, tải CSV |
| Cấp cứu | `/cap-cuu` | Xem lượt cấp cứu và kết quả rà soát |
| Của tôi | `/thong-tin` | Mở mã QR và sửa thông tin tự khai |
| Cài đặt | `/cai-dat` | Chọn cỡ chữ, chế độ sáng/tối và xem thông tin về dữ liệu ứng dụng lưu |

Giao diện ưu tiên điện thoại, có thanh điều hướng dưới, hỗ trợ bàn phím và dùng chữ lớn mặc định. Xem [hướng dẫn sử dụng và ảnh giao diện](SU-DUNG.md) để biết các thao tác trên từng trang.

## API JSON

| API MyHealth | Việc chính |
| --- | --- |
| `GET /api/config` | Trả cấu hình đăng nhập và nguồn gốc công khai |
| `GET /api/me`, `GET /api/overview` | Trả tài khoản hiện tại và số liệu tổng quan |
| `GET /api/options` | Liệt kê lựa chọn cấp đồng thuận từ hợp đồng Health |
| `GET /api/consents`, `POST /api/consents`, `POST /api/consents/{id}/revoke` | Liệt kê, cấp và thu hồi đồng thuận qua Core |
| `GET /api/access`, `GET /api/emergency` | Trả nhật ký và các lượt truy cập cấp cứu từ Core |
| `GET /api/profile`, `PUT /api/profile` | Đọc và lưu thông tin tự khai |
| `POST /api/access/{id}/flag`, `DELETE /api/access/{id}/flag` | Đánh dấu hoặc bỏ đánh dấu một lượt trong nhật ký của người bệnh |

Các endpoint đọc hỗ trợ cả `GET` và `HEAD`. `/api/config` công khai. Các endpoint còn lại yêu cầu token của tài khoản `patient` trong danh sách MyHealth. Xem [OpenAPI đồng thuận và truy cập của Core](https://github.com/vku2-open-source-2026/junctura-dxos/blob/main/docs/contracts/capability-api-v1.openapi.json), [OpenAPI lưu trữ của Core](https://github.com/vku2-open-source-2026/junctura-dxos/blob/main/docs/contracts/foundation-api.openapi.json) và [hợp đồng năng lực Health](https://github.com/vku2-open-source-2026/junctura-health/tree/main/contracts).

`@junctura/health-contracts` cung cấp các lựa chọn cấp đồng thuận. Máy chủ kiểm tra loại dữ liệu, nơi nhận, mục đích và thời hạn trước khi gửi yêu cầu đến Core. Luồng đồng thuận và nhật ký dùng `/v1/me/consents` và `/v1/me/data-access`.

Máy chủ dùng `@junctura/server-client` với `/v2/data` và `/v2/data-schemas` để lưu thông tin tự khai và dấu “không nhận ra” trong các bộ sưu tập `myhealth_profile` và `myhealth_flagged_access`. MyHealth đăng ký schema khi khởi động và thử lại khi Core tạm thời chưa sẵn sàng. Xem [cấu hình kết nối Core](CONFIGURATION.md).

Khi nhật ký tạm thời không tải được nhưng đồng thuận vẫn đọc được, API tổng quan trả phần dữ liệu đồng thuận kèm `accessUnavailable: true`. Lỗi xác thực từ Core vẫn được trả về cho giao diện.

## Bảo mật và phân quyền

- Chỉ tài khoản `patient` có trong danh sách MyHealth được vào. Máy chủ kiểm tra chữ ký RS256, nhà cấp, thời hạn và client qua `azp` hoặc `aud`. Trình duyệt lưu token trong `sessionStorage`. Người bệnh nhập mật khẩu trên trang Junctura.
- API đồng thuận và nhật ký dùng token người bệnh. Core yêu cầu ánh xạ định danh đã xác minh để đọc nhật ký. Core bảo vệ nhật ký kiểm toán bằng chuỗi băm.
- Máy chủ dùng thông tin xác thực riêng của ứng dụng cho bản ghi tự khai và dấu “không nhận ra”, với dữ liệu tách theo `subject`. Phạm vi lưu trữ của MyHealth giới hạn ở hai loại bản ghi này. MyHealth không có cơ sở dữ liệu, tệp dữ liệu hay volume lưu trữ cục bộ.
- Nhật ký và CSV gồm thông tin về lượt truy cập. Nội dung sức khỏe đã được đọc không có trong các bản này. Dấu “không nhận ra” chỉ hiển thị cho người bệnh.
- Máy chủ gửi chính sách bảo mật nội dung (CSP), đặt `X-Frame-Options: DENY` và `Cache-Control: no-store` cho phản hồi API. Xem cách báo lỗ hổng tại [SECURITY.md](../SECURITY.md).
