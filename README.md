<!-- SPDX-FileCopyrightText: 2026 Junctura Contributors -->
<!-- SPDX-License-Identifier: Apache-2.0 -->

# Junctura MyHealth

**Cổng dành cho người bệnh (Tầng 3) của Junctura Health.** Người bệnh cho phép nơi khác xem từng loại dữ liệu, thu hồi quyền và kiểm tra ai đã hỏi dữ liệu, kể cả lượt bị từ chối hoặc truy cập theo ngoại lệ cấp cứu.

[Thử bản demo](https://myhealth.junctura.studio/) · [Bản phát hành v0.3.0](https://github.com/vku2-open-source-2026/junctura-myhealth/releases/tag/v0.3.0) · [Changelog](CHANGELOG.md) · [Báo lỗi](https://github.com/vku2-open-source-2026/junctura-myhealth/issues)

> Chỉ dùng dữ liệu giả lập. MyHealth không phải bệnh án đầy đủ, công cụ chẩn đoán hay dịch vụ cấp cứu. Tính năng trên `main`, bản phát hành và bản đang deploy có thể khác nhau.

## Nên xem gì trước?

| Màn hình | Việc có thể thử bằng tài khoản giả lập |
| --- | --- |
| **Đồng thuận** | Xem quyền đang hiệu lực và lịch sử. Mở gói **Đi khám ở bệnh viện** để xem từng quyền, mục đích và thời hạn trước khi xác nhận. |
| **Ai đã xem** | Lọc lịch sử theo nơi/thời gian và xem kết quả từng lần truy cập. Đánh dấu “không nhận ra” là ghi chú riêng, không gửi khiếu nại. |
| **Cấp cứu** | Xem các lượt ngoại lệ được ghi nhận và trạng thái hậu kiểm khi Core cung cấp; người bệnh không duyệt hậu kiểm. |
| **Của tôi** | Xem thông tin tự khai hoặc mã định danh của mình; không phải nơi lưu lại toàn bộ hồ sơ từ các cơ sở khác. |

![Màn hình Đồng thuận của MyHealth với dữ liệu giả lập](docs/screenshots/07-consents-desktop.png)

Đăng nhập bằng **tài khoản người bệnh được cấp cho MyHealth**. Để thử vai khác hoặc đổi người bệnh, đăng xuất khỏi phiên Junctura trước khi đăng nhập lại.

## MyHealth dùng gì từ lõi?

- **Junctura SSO** xác thực người dùng. MyHealth kiểm tra tài khoản thuộc vai người bệnh; đăng nhập thành công vào Junctura không tự động cấp quyền vào MyHealth.
- **[DX-OS](https://github.com/vku2-open-source-2026/junctura-dxos)** giữ quyền đồng thuận và nhật ký. MyHealth gọi các API này theo danh tính người đang đăng nhập. Việc thu hồi chặn lần truy cập mới nếu không còn quyền phù hợp khác, không xóa những gì bên nhận đã xem trước đó.
- **Thông tin tự khai và lượt xem đánh dấu** nằm trong bản ghi của MyHealth trên Core. Ứng dụng không có DB nghiệp vụ riêng; credential backend dùng cho dữ liệu của app, không dùng thay cho danh tính người bệnh khi cấp quyền và đọc nhật ký.
- **Clinic, Hospital, Pharmacy và Insurance** dùng các quyền đó khi xin dữ liệu qua Core; không lấy cả bệnh án từ MyHealth. Xem [gói ngành Health](https://github.com/vku2-open-source-2026/junctura-health).

## Dựng từ mã nguồn

**Cần:** Git, Node.js 24 và DX-OS local; Docker Compose để dựng Core. Đặt `junctura-myhealth`, `junctura-health` và `junctura-dxos` cạnh nhau. Xem [hướng dẫn Suite](https://github.com/vku2-open-source-2026/junctura-health/blob/main/docs/SUITE.md) để dựng cả bộ theo phiên bản ghim; các release độc lập có thể khác phiên bản trong Suite.

1. Dựng DX-OS và chuẩn bị dữ liệu mẫu trong môi trường thử nghiệm theo [hướng dẫn demo Health](https://github.com/vku2-open-source-2026/junctura-health/blob/main/demo/README.md).
2. Trong repo MyHealth, chọn tag hoặc commit muốn kiểm tra, rồi chạy:

```sh
npm ci
npm run web:install
npm run build
npm start
```

3. Mở <http://localhost:5183>. MyHealth đọc cấu hình từ `.junctura/demo/junctura-myhealth.env` của repo Health. Nếu Health ở thư mục khác, đặt `JUNCTURA_HEALTH_DIR`; xem [mẫu cấu hình](.env.example). Dùng tài khoản giả lập Health tạo cục bộ; không commit mật khẩu hoặc secret.

**Từ gói phát hành:** tải `junctura-myhealth-0.3.0.tar.gz` và file `.sha256` tương ứng trong [Releases](https://github.com/vku2-open-source-2026/junctura-myhealth/releases/tag/v0.3.0), đối chiếu checksum rồi giải nén và chạy chuỗi lệnh trên.

**Compose:** `docker compose up --build` chạy riêng app cạnh Core. [Compose](compose.yaml) dùng mạng host để app đến Core qua loopback; trên Docker Desktop cần hỗ trợ và bật host networking. [Dockerfile](Dockerfile) dựng ảnh từ lockfile; dữ liệu nghiệp vụ không nằm trong container app.

## Kiểm thử

Sau hai bước cài thư viện ở trên:

```sh
npm run check
npm run check:storage
npm test
npm run web:test
npm run build
```

Kiểm tra giấy phép với `npm run check:reuse` sau khi cài gói trong [requirements-reuse.txt](requirements-reuse.txt). Xem [tham chiếu kỹ thuật](https://github.com/vku2-open-source-2026/junctura-myhealth/blob/691fe33c4ccd3ac7350431416d7706fbf0c31cca/README.md) để tra API, bảo mật, cấu hình và các màn hình.

## Đóng góp và giấy phép

Đọc [CONTRIBUTING.md](CONTRIBUTING.md), báo lỗi qua [Issues](https://github.com/vku2-open-source-2026/junctura-myhealth/issues) hoặc báo lỗ hổng theo [SECURITY.md](SECURITY.md). Xem [phụ thuộc bên thứ ba](THIRD-PARTY.md), [LICENSE Apache-2.0](LICENSE), [NOTICE](NOTICE) và [REUSE](REUSE.toml).
