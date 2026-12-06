<!-- SPDX-FileCopyrightText: 2026 Junctura Contributors -->
<!-- SPDX-License-Identifier: Apache-2.0 -->
# Junctura MyHealth

**MyHealth giúp người bệnh chọn cơ sở được xem dữ liệu sức khỏe, thu hồi quyền chia sẻ và kiểm tra ai đã truy cập.**

[Bắt đầu nhanh](#bắt-đầu-nhanh) · [Tài liệu](#tài-liệu) · [Tổ chức Junctura](https://github.com/vku2-open-source-2026)

## Tổng quan

Khi dữ liệu sức khỏe nằm ở nhiều cơ sở, người bệnh cần biết nơi nào đang có quyền và nơi nào đã truy cập. MyHealth đưa việc quản lý đồng thuận và xem nhật ký của Junctura DX-OS vào một giao diện dành cho người bệnh.

Phạm vi của ứng dụng gồm đồng thuận, nhật ký truy cập và một số thông tin tự khai. Bản demo dùng dữ liệu giả lập. MyHealth chưa hỗ trợ xem bệnh án, nhắc tiêm chủng, phản hồi lượt cấp cứu hoặc gửi báo cáo lượt truy cập lạ cho cơ sở hay cơ quan quản lý.

| Ai dùng | Làm được gì |
| --- | --- |
| Người bệnh quản lý chia sẻ | Cấp, gia hạn hoặc thu hồi quyền theo nơi nhận, loại dữ liệu và mục đích |
| Người bệnh kiểm tra truy cập | Xem lịch sử, lý do truy cập cấp cứu và kết quả rà soát khi có |
| Người nhà hỗ trợ người bệnh | Cùng xem các lựa chọn đồng thuận và thông tin hiển thị trên điện thoại |

### Vị trí trong Junctura

MyHealth thuộc Tầng 3 cùng Junctura Health và các ứng dụng Clinic, Hospital, Pharmacy, Insurance. Junctura Workspace là ứng dụng dùng chung ở Tầng 2. Các ứng dụng cơ sở gửi yêu cầu truy cập qua Core.

| Tầng | Gọi tới | Được gọi bởi |
| --- | --- | --- |
| Tầng 3 · MyHealth | DX-OS (Core, Tầng 1) cho định danh, đồng thuận, nhật ký và lưu trữ. Dùng hợp đồng, giao diện và cấu hình demo từ Junctura Health | Trình duyệt người bệnh |

## Xem nhanh

Ảnh chụp từ bản demo, dữ liệu là dữ liệu giả lập.

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/06-overview-desktop.png" alt="Tổng quan"><br><sub><b>Tổng quan</b></sub></td>
    <td width="50%"><img src="docs/screenshots/07-consents-desktop.png" alt="Đồng thuận chia sẻ dữ liệu"><br><sub><b>Đồng thuận chia sẻ dữ liệu</b></sub></td>
  </tr>
</table>

## Điểm nổi bật

- Cấp quyền theo thời hạn, dùng gói gợi ý hoặc thu hồi toàn bộ quyền hiện hành.
- Lọc nhật ký theo thời gian và nơi xem, đánh dấu lượt không nhận ra hoặc tải các dòng đang hiển thị thành CSV.
- Xem lý do truy cập cấp cứu và kết quả rà soát do Core trả về.
- Mở mã QR người bệnh và lưu người liên hệ khẩn cấp, nhóm máu cùng ghi chú tự khai.

## Kiến trúc

```mermaid
flowchart LR
    Browser["Trình duyệt người bệnh"] --> MyHealth["MyHealth · Tầng 3"]
    Browser -->|"Đăng nhập OIDC + PKCE"| Core["DX-OS (Core) · Tầng 1"]
    Health["Junctura Health · Tầng 3"] -->|"Hợp đồng và cấu hình demo"| MyHealth
    MyHealth -->|"Đồng thuận, nhật ký và bản ghi tự khai"| Core
    Partners["Clinic, Hospital, Pharmacy, Insurance"] -->|"Yêu cầu dữ liệu"| Core
```

Máy chủ phục vụ giao diện đã build và API JSON. Sau khi đăng nhập, người bệnh chọn nơi nhận, loại dữ liệu, mục đích và thời hạn. MyHealth kiểm tra lựa chọn rồi gửi yêu cầu cấp hoặc thu hồi đồng thuận tới Core. Core xác nhận thay đổi và cung cấp nhật ký cho trang **Ai đã xem**.

- Người bệnh đăng nhập tại Junctura qua OIDC với PKCE. Máy chủ kiểm tra token và danh sách tài khoản `patient`.
- API đồng thuận và nhật ký dùng token của người bệnh. Core kiểm soát quyền và bảo vệ nhật ký kiểm toán.
- Hồ sơ tự khai và dấu “không nhận ra” lưu tại Core theo từng người bệnh. Xem [chi tiết bảo mật và phân quyền](docs/API.md#bảo-mật-và-phân-quyền).

Công nghệ chính gồm Node.js 24, React 19, Vite và TypeScript.

## Bắt đầu nhanh

Cần Git, Node.js 24 và DX-OS (Core) đang chạy với tài khoản và dữ liệu mẫu từ [hướng dẫn chuẩn bị demo](docs/CHAY-DEMO.md#chuẩn-bị-core-và-dữ-liệu-mẫu).

1. Tải mã nguồn và vào thư mục `junctura-myhealth`.

   ```bash
   git clone https://github.com/vku2-open-source-2026/junctura-myhealth.git
   cd junctura-myhealth
   ```

2. Cài thư viện từ lockfile và build giao diện vào `web/dist`.

   ```bash
   npm ci
   npm run web:install
   npm run build
   ```

3. Chạy máy chủ. Với cấu hình mặc định, máy chủ in `Junctura MyHealth listening on http://127.0.0.1:5183`.

   ```bash
   npm start
   ```

Mở [http://localhost:5183](http://localhost:5183) và đăng nhập bằng `benhnhan.an`. Xem [hướng dẫn demo](docs/CHAY-DEMO.md) để lấy mật khẩu mẫu hoặc đổi sang tài khoản có tình huống cấp cứu.

Sau khi cài thư viện, chạy `npm test` để kiểm thử máy chủ bằng dữ liệu giả lập.

## Cấu trúc thư mục

```text
.
├── server/          API, xác thực và kết nối Core
├── web/             Giao diện web và cấu hình Vite
│   ├── src/         Các trang, phiên đăng nhập và kiểm thử giao diện
│   └── scripts/     Sao chép thông báo giấy phép khi build
├── tests/           Kiểm thử máy chủ
├── scripts/         Kiểm tra repo, lưu trữ và REUSE
├── docs/            Hướng dẫn, logo và ảnh demo
├── Dockerfile       Các giai đoạn build và chạy
└── compose.yaml     Cấu hình chạy bằng Docker
```

## Tài liệu

| Tài liệu | Nội dung |
| --- | --- |
| [Cấu hình](docs/CONFIGURATION.md) | Biến môi trường, máy chủ, giao diện và đóng gói |
| [Giao diện và API](docs/API.md) | Đường dẫn, phân quyền và liên kết hợp đồng Core, Health |
| [Kiểm thử](docs/TESTING.md) | Lệnh kiểm tra, bộ kiểm thử và CI |
| [Chạy demo](docs/CHAY-DEMO.md) | Tài khoản mẫu, Vite, Docker, điện thoại và gói phát hành |
| [Sử dụng MyHealth](docs/SU-DUNG.md) | Thao tác và ảnh giao diện |
| [Thay đổi theo phiên bản](CHANGELOG.md) · [Releases](https://github.com/vku2-open-source-2026/junctura-myhealth/releases) · [Đối chiếu DX-OS 0.3.0](docs/UPGRADE-0.3-CHECK.md) | Lịch sử thay đổi, gói phát hành và ghi chú tương thích cũ |
| [Manifest Suite](https://github.com/vku2-open-source-2026/junctura-health/blob/main/suite.json) · [Hướng dẫn Suite](https://github.com/vku2-open-source-2026/junctura-health/blob/main/docs/SUITE.md) | Phiên bản các thành phần và cách dựng hệ thống |
| [Phạm vi ứng dụng](https://github.com/vku2-open-source-2026/junctura-health/blob/main/docs/APPS.md) · [Quy tắc thiết kế](https://github.com/vku2-open-source-2026/junctura-health/blob/main/docs/DESIGN.md) | Kịch bản demo và giao diện dùng chung |
| [Junctura DX-OS](https://github.com/vku2-open-source-2026/junctura-dxos) · [Junctura Workspace](https://github.com/vku2-open-source-2026/junctura-workspace) | Core ở Tầng 1 và ứng dụng dùng chung ở Tầng 2 |

## Đóng góp

Báo lỗi hoặc đề xuất tại [Issues](https://github.com/vku2-open-source-2026/junctura-myhealth/issues). Khi gửi thay đổi, đọc [CONTRIBUTING.md](CONTRIBUTING.md) và [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md).
Báo lỗ hổng theo [SECURITY.md](SECURITY.md).

## Giấy phép

Apache-2.0. Xem [LICENSE](LICENSE) và [NOTICE](NOTICE).
