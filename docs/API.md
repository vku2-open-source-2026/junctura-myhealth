<!-- SPDX-FileCopyrightText: 2026 Junctura Contributors -->
<!-- SPDX-License-Identifier: Apache-2.0 -->
# Giao diện và API MyHealth

## Đường dẫn giao diện

| Trang | Địa chỉ | Việc chính |
| --- | --- | --- |
| Trang chào / Tổng quan | `/` | Đăng nhập hoặc xem tổng quan về truy cập và đồng thuận |
| Đồng thuận | `/dong-thuan` | Cấp, gia hạn, thu hồi và xem lịch sử |
| Ai đã xem | `/ai-da-xem` | Lọc nhật ký, đánh dấu lượt truy cập lạ và tải CSV |
| Cấp cứu | `/cap-cuu` | Xem lượt cấp cứu và kết quả rà soát |
| Của tôi | `/thong-tin` | Mở mã QR và sửa thông tin tự khai |
| Cài đặt | `/cai-dat` | Chỉnh cỡ chữ, chọn chế độ sáng hoặc tối và xem ứng dụng lưu dữ liệu gì |

MyHealth ưu tiên giao diện trên điện thoại. Thanh điều hướng nằm ở dưới cùng và chữ mặc định có cỡ lớn. Bạn cũng có thể thao tác bằng bàn phím. Xem cách dùng từng trang trong [hướng dẫn sử dụng và ảnh giao diện](USAGE.md).

## API JSON

| API MyHealth | Việc chính |
| --- | --- |
| `GET /api/config` | Trả về cấu hình đăng nhập và origin công khai |
| `GET /api/me`, `GET /api/overview` | Trả về tài khoản hiện tại và số liệu tổng quan |
| `GET /api/options` | Liệt kê các lựa chọn khi cấp đồng thuận theo hợp đồng Health |
| `GET /api/consents`, `POST /api/consents`, `POST /api/consents/{id}/revoke` | Liệt kê, cấp và thu hồi đồng thuận qua Core |
| `GET /api/access`, `GET /api/emergency` | Trả về nhật ký và các lượt truy cập cấp cứu từ Core |
| `GET /api/profile`, `PUT /api/profile` | Đọc và lưu thông tin tự khai |
| `POST /api/access/{id}/flag`, `DELETE /api/access/{id}/flag` | Đánh dấu hoặc bỏ đánh dấu một lượt truy cập trong nhật ký của người bệnh |

Các endpoint đọc hỗ trợ cả `GET` và `HEAD`. Ai cũng có thể gọi `/api/config`. Với các endpoint còn lại, bạn cần token của tài khoản `patient` có trong danh sách MyHealth. Xem [OpenAPI đồng thuận và truy cập của Core](https://github.com/vku2-open-source-2026/junctura-dxos/blob/main/docs/contracts/capability-api-v1.openapi.json), [OpenAPI lưu trữ của Core](https://github.com/vku2-open-source-2026/junctura-dxos/blob/main/docs/contracts/foundation-api.openapi.json) và [hợp đồng năng lực Health](https://github.com/vku2-open-source-2026/junctura-health/tree/main/contracts).

`@junctura/health-contracts` cung cấp các lựa chọn khi cấp đồng thuận. Trước khi gửi yêu cầu đến Core, máy chủ kiểm tra loại dữ liệu, nơi nhận, mục đích và thời hạn. Máy chủ dùng `/v1/me/consents` cho đồng thuận và `/v1/me/data-access` cho nhật ký.

Để lưu dữ liệu, máy chủ dùng `@junctura/server-client` để gọi `/v2/data` và `/v2/data-schemas`. Thông tin tự khai nằm trong collection `myhealth_profile`, còn dấu “không nhận ra” nằm trong collection `myhealth_flagged_access`. MyHealth đăng ký schema khi khởi động và thử đăng ký lại nếu Core tạm thời chưa sẵn sàng. Xem [cấu hình kết nối Core](CONFIGURATION.md).

Nếu API tổng quan đọc được dữ liệu đồng thuận nhưng tạm thời không tải được nhật ký, API trả về dữ liệu đồng thuận kèm `accessUnavailable: true`. API vẫn chuyển lỗi xác thực từ Core về giao diện.

## Bảo mật và phân quyền

- Chỉ tài khoản `patient` có trong danh sách MyHealth mới truy cập được. Máy chủ kiểm tra chữ ký RS256, bên cấp token và thời hạn của token. Để kiểm tra client, máy chủ dùng `azp` hoặc `aud`. Trình duyệt lưu token trong `sessionStorage`. Người bệnh nhập mật khẩu trên trang Junctura.
- API đồng thuận và nhật ký dùng token của người bệnh. Để đọc nhật ký, Core yêu cầu ánh xạ định danh đã xác minh. Nhật ký kiểm toán được Core bảo vệ bằng chuỗi băm.
- Máy chủ dùng thông tin xác thực riêng của ứng dụng để lưu bản ghi tự khai và dấu “không nhận ra”. Dữ liệu được tách theo `subject`. MyHealth chỉ lưu hai loại bản ghi này và không dùng cơ sở dữ liệu, tệp dữ liệu hay volume lưu trữ cục bộ.
- Nhật ký và CSV ghi thông tin về lượt truy cập, không chứa nội dung sức khỏe mà người truy cập đã đọc. Chỉ người bệnh mới thấy dấu “không nhận ra”.
- Máy chủ gửi chính sách bảo mật nội dung (CSP). Với phản hồi API, máy chủ đặt `X-Frame-Options: DENY` và `Cache-Control: no-store`. Xem cách báo lỗ hổng trong [SECURITY.md](../SECURITY.md).
