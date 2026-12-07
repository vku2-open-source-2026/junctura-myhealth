<!-- SPDX-FileCopyrightText: 2026 Junctura Contributors -->
<!-- SPDX-License-Identifier: Apache-2.0 -->

<div align="center">

<img src="docs/assets/logo.svg" alt="Junctura" width="88" height="88">

# Junctura MyHealth

**Sổ sức khỏe của người bệnh. Bạn chọn ai được xem dữ liệu của mình, biết ai đã xem và có thể thu hồi quyền bất cứ lúc nào.**

[![Checks](https://github.com/vku2-open-source-2026/junctura-myhealth/actions/workflows/ci.yml/badge.svg)](https://github.com/vku2-open-source-2026/junctura-myhealth/actions/workflows/ci.yml)
[![License: Apache-2.0](https://img.shields.io/badge/license-Apache--2.0-blue.svg)](LICENSE)
[![REUSE compliant](https://img.shields.io/badge/REUSE-compliant-18877A.svg)](REUSE.toml)
![Node.js 24](https://img.shields.io/badge/Node.js-24-5FA04E.svg)

[Giới thiệu](#giới-thiệu) · [Giao diện](#giao-diện) · [Kiến trúc](#kiến-trúc) · [Bắt đầu nhanh](#bắt-đầu-nhanh) · [Cấu hình](#cấu-hình) · [Tài liệu](#tài-liệu)

</div>

---

## Giới thiệu

Dữ liệu sức khỏe của một người nằm rải rác ở trạm y tế, bệnh viện, nhà thuốc và cơ quan bảo hiểm. Người bệnh thường không biết nơi nào giữ dữ liệu gì hay ai đã xem. Khi đã đồng ý trên giấy, họ cũng không có cách rút lại.

**Junctura MyHealth** là app dành cho người bệnh trong Gói Y tế [Junctura Health](https://github.com/vku2-open-source-2026/junctura-health) ở **Tầng 3**. Lõi của hệ sinh thái là [Junctura DX-OS](https://github.com/vku2-open-source-2026/junctura-dxos) (Tầng 1). Trong MyHealth, người bệnh có thể:

- Chọn nơi được xem, loại dữ liệu, mục đích sử dụng và thời hạn.
- Xem các yêu cầu truy cập gần đây, gồm cả yêu cầu bị chặn và lượt truy cập cấp cứu.
- Thu hồi quyền bằng một lần bấm. Quyền hết hiệu lực ngay.

MyHealth không lưu bệnh án. Junctura (Tầng 1) lưu đồng thuận và nhật ký truy cập, đồng thời bảo vệ chúng bằng nhật ký chuỗi băm. MyHealth hiển thị thông tin đó và gửi yêu cầu của người bệnh. Trên Junctura DX-OS, app chỉ lưu thông tin tự khai (liên hệ khẩn cấp, nhóm máu, ghi chú) và mã của các lượt xem người bệnh đánh dấu "không nhận ra". MyHealth không có cơ sở dữ liệu, tệp dữ liệu hay volume cục bộ.

> Bản demo dùng dữ liệu giả lập, không có thông tin của người thật.

### Ai dùng và dùng để làm gì

| Vai trò | Việc chính |
| --- | --- |
| **Người bệnh** (`patient`) | Cấp và thu hồi đồng thuận, kiểm tra ai đã xem dữ liệu, xem lượt truy cập cấp cứu và tự khai thông tin khẩn cấp |
| **Người nhà** | Dùng cùng giao diện với tài khoản của người bệnh. Giao diện có chữ lớn, mỗi màn hình dành cho một việc |

Tài khoản nhân viên (Clinic, Hospital, Pharmacy, Insurance) không truy cập được MyHealth.

## Tính năng nổi bật

**Đồng thuận**

- Người bệnh cho phép một nơi xem một loại dữ liệu (hồ sơ chuyển tuyến, dị ứng, tiêm chủng, đơn thuốc, chi phí) theo mục đích đã chọn, trong thời hạn từ 30 ngày đến 1 năm.
- Mục "Đang cho phép" nhóm các đồng thuận theo nơi và hiển thị số ngày còn lại. Khi còn dưới 14 ngày, mục này báo bằng cả màu và chữ. Mục "Có thể bạn muốn cho phép" gợi ý những nơi chưa có quyền xem dữ liệu. Bấm vào một gợi ý để mở sẵn biểu mẫu. Mục "Lịch sử đồng thuận" liệt kê các đồng thuận đã hết hạn hoặc đã thu hồi.
- Nút **Tạm khóa tất cả** thu hồi toàn bộ đồng thuận đang có sau một bước xác nhận. Hộp xác nhận ghi rõ số đồng thuận và số nơi.
- Nút **Gia hạn** chỉ hiện nếu đồng thuận còn hiệu lực, còn tối đa 14 ngày và vẫn có lựa chọn tương ứng. MyHealth thu hồi quyền cũ rồi cấp lại quyền trong 90 ngày. Nếu cấp lại thất bại, quyền cũ vẫn bị thu hồi. Người bệnh có thể cấp lại quyền.
- **Gói cho phép nhanh** ("Đi khám ở bệnh viện", "Mua thuốc ở nhà thuốc", "Thanh toán bảo hiểm y tế") liệt kê từng mục để người bệnh xem lại trước khi đồng ý. Gói bỏ qua các mục đã được cho phép.
- Hộp xác nhận giải thích việc thu hồi ảnh hưởng thế nào. Khi người bệnh xác nhận thu hồi, hệ thống chặn truy cập của nơi đó ngay.
- Trước khi gửi yêu cầu, máy chủ kiểm tra nơi và mục đích theo hợp đồng, đồng thời kiểm tra thời hạn từ 1 đến 365 ngày.

**Ai đã xem dữ liệu của tôi**

- MyHealth tải một trang nhật ký từ Core. Nếu Core trả bản rút gọn, MyHealth báo rằng màn hình chỉ hiện 200 lượt gần nhất. Mỗi dòng ghi nơi xem, thời điểm, loại dữ liệu, mục đích và kết quả (đã xem, đang xử lý, bị chặn). Nhật ký nhóm các lượt theo ngày (giờ Việt Nam) và thống kê số lượt truy cập, số nơi, số lượt bị chặn và số lượt cấp cứu. Người bệnh có thể lọc theo nơi xem hoặc theo thời gian (7 ngày, 30 ngày). Chọn **Tất cả** ở bộ lọc thời gian để xem mọi lượt đã tải.
- Nhật ký ghi nhận lượt truy cập và không kèm nội dung đã xem.
- Để đánh dấu một lượt đã xem, bấm **Tôi không nhận ra lần này**. Dòng đó hiện nhãn "Đã đánh dấu" và có liên kết sang Đồng thuận để người bệnh có thể thu hồi quyền của nơi đã xem. Người bệnh cũng có thể bỏ đánh dấu. Màn hình Tổng quan hiện số lượt đã đánh dấu. Dấu này chỉ để nhắc người bệnh trong Sổ sức khỏe. MyHealth không báo cho nơi đã xem và không sửa nhật ký của Junctura.
- Nút **Tải nhật ký (CSV)** xuất các dòng đang hiện theo bộ lọc, với thời gian theo giờ Việt Nam. Người bệnh có thể mở tệp bằng Excel để lưu lại hoặc dùng khi khiếu nại. Tệp không chứa nội dung đã xem.

**Cấp cứu**

- Khi tính mạng người bệnh bị đe dọa, nơi khám có thể xin xem dữ liệu dù chưa có đồng thuận và phải nêu lý do. MyHealth giải thích quy trình ba bước, liệt kê các lượt này và cho biết trạng thái rà soát (chờ, hợp lý, không hợp lý).

**Tổng quan và thông tin của tôi**

- Màn hình Tổng quan tóm tắt tháng này bằng vài câu dễ hiểu. Bản tóm tắt cho biết số lượt truy cập, nơi xem nhiều nhất, so sánh với tháng trước và thống kê số lượt bị chặn, lượt cấp cứu, lần cho phép và lần thu hồi. Màn hình cũng hiện số nơi đang có quyền xem, biểu đồ truy cập 14 ngày có mô tả bằng chữ bên cạnh mã màu, thẻ theo từng nơi kèm hạn đồng thuận, năm lượt truy cập gần nhất và cảnh báo khi có lượt cấp cứu chờ rà soát. MyHealth dùng quy tắc cố định để viết phần tóm tắt và các câu giải thích, không dùng AI.
- Người bệnh có thể tự khai người liên hệ khẩn cấp, nhóm máu và ghi chú. MyHealth hiển thị mã người bệnh dưới dạng QR để đưa cho nơi khám.

**Thiết kế cho người lớn tuổi**

- Giao diện ưu tiên điện thoại, có thanh điều hướng ở dưới, chữ lớn mặc định và vùng chạm rộng. Người dùng có thể chọn chế độ sáng hoặc tối và thao tác bằng bàn phím. Giao diện dùng [`@junctura/health-ui`](https://www.npmjs.com/package/@junctura/health-ui).

## Giao diện

Ảnh chụp từ bản demo với dữ liệu giả lập.

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/06-overview-desktop.png" alt="Tổng quan"><br><sub><b>Tổng quan</b>: số nơi đang được xem, biểu đồ lượt truy cập 14 ngày, thẻ theo từng nơi, các lần gần đây</sub></td>
    <td width="50%"><img src="docs/screenshots/07-consents-desktop.png" alt="Đồng thuận"><br><sub><b>Đồng thuận</b>: gom theo nơi, tạm khóa tất cả, gia hạn, gói nhanh, lịch sử</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/screenshots/08-access-desktop.png" alt="Ai đã xem"><br><sub><b>Ai đã xem</b>: nhóm theo ngày, lọc theo thời gian và nơi</sub></td>
    <td width="50%"><img src="docs/screenshots/09-grant-dialog-desktop.png" alt="Cho phép một nơi xem dữ liệu"><br><sub><b>Cho phép</b>: chọn nơi, mục đích, thời hạn</sub></td>
  </tr>
</table>

<table>
  <tr>
    <td width="25%"><img src="docs/screenshots/01-overview-phone.png" alt="Tổng quan trên điện thoại"><br><sub><b>Tổng quan</b></sub></td>
    <td width="25%"><img src="docs/screenshots/02-consents-phone.png" alt="Đồng thuận trên điện thoại"><br><sub><b>Đồng thuận</b>, thu hồi</sub></td>
    <td width="25%"><img src="docs/screenshots/03-access-phone.png" alt="Ai đã xem trên điện thoại"><br><sub><b>Ai đã xem</b></sub></td>
    <td width="25%"><img src="docs/screenshots/05-profile-phone.png" alt="Thông tin của tôi trên điện thoại"><br><sub><b>Thông tin của tôi</b>, mã QR</sub></td>
  </tr>
</table>

## Kiến trúc

```mermaid
flowchart TB
  subgraph BROWSER["Trình duyệt người bệnh"]
    SPA["Giao diện<br/>React 19 · health-ui"]
  end

  subgraph MYHEALTH["Junctura MyHealth · Tầng 3 · Node.js 24"]
    API["API người bệnh<br/>OIDC · chỉ vai trò patient"]
    GW["Cổng Junctura<br/>chuyển token của chính người bệnh"]
    STORE["Bản ghi của app<br/>myhealth_profile · myhealth_flagged_access"]
  end

  WS["Junctura Workspace · Tầng 2<br/>dùng chung, trung lập ngành"]
  J["Junctura DX-OS · Tầng 1<br/>định danh · đồng thuận · nhật ký truy cập · chuỗi băm"]
  APPS["Clinic · Hospital · Pharmacy · Insurance"]

  SPA --> API
  API --> STORE
  API --> GW
  GW -- "/v1/me/consents · /v1/me/data-access" --> J
  STORE -- "/v2/data · /v2/data-schemas" --> J
  APPS -- "xin dữ liệu" --> J
  SPA -. đăng nhập PKCE .-> J
  WS -.-> J
```

Hệ thống có ba tầng.

- **Tầng 1** là lõi `junctura-dxos`.
- **Tầng 2** là `junctura-workspace`, ứng dụng dùng chung, không phụ thuộc vào ngành cụ thể và chạy theo gói ngành.
- **Tầng 3** gồm Gói Y tế `junctura-health` và các app ngành `clinic`, `hospital`, `pharmacy`, `insurance`, `myhealth`.

Khi gọi API đồng thuận hoặc nhật ký truy cập, MyHealth chuyển tiếp token của người bệnh đang đăng nhập. Junctura chỉ trả thông tin của người đó. Để đọc và ghi hồ sơ tự khai cùng dấu "không nhận ra" qua `/v2/data`, MyHealth dùng credential backend của chính app. Mỗi bản ghi có `subject` của người bệnh nên dữ liệu được tách theo từng người. MyHealth không gọi trực tiếp app khác hoặc đọc cơ sở dữ liệu của các app đó.

### Thu hồi đồng thuận có tác dụng thế nào

```mermaid
sequenceDiagram
  participant P as Người bệnh
  participant M as MyHealth
  participant J as Junctura
  participant H as Hospital
  P->>M: Thu hồi đồng thuận của Hospital
  M->>J: POST /v1/me/consents/{id}/revoke (token người bệnh)
  J-->>M: Đồng thuận ở trạng thái revoked
  H->>J: Xin dữ liệu của người bệnh
  J-->>H: Bị chặn (không còn đồng ý)
  P->>M: Mở "Ai đã xem"
  M->>J: GET /v1/me/data-access
  J-->>M: Lần xin của Hospital, kết quả: bị chặn
```

### Những gì người bệnh có thể cho phép

MyHealth lấy danh sách từ [hợp đồng năng lực dùng chung](https://github.com/vku2-open-source-2026/junctura-health/tree/main/contracts) (`@junctura/health-contracts`). Mỗi cặp loại dữ liệu và nơi yêu cầu truy cập là một lựa chọn.

| Loại dữ liệu | Nơi xem | Mục đích |
| --- | --- | --- |
| Hồ sơ chuyển tuyến | Bệnh viện | Tiếp nhận chuyển tuyến |
| Tóm tắt trước khi khám | Bệnh viện | Điều trị |
| Danh sách dị ứng | Bệnh viện, Nhà thuốc | Điều trị, phát thuốc |
| Lịch sử tiêm chủng | Bệnh viện | Điều trị |
| Kiểm tra đơn thuốc | Nhà thuốc | Phát thuốc |
| Đối chiếu chi phí điều trị | Bảo hiểm y tế | Giám định chi phí |

### Mô hình bảo mật

| Lớp | Cơ chế |
| --- | --- |
| Xác thực | Người bệnh đăng nhập qua Junctura (OpenID Connect, PKCE). Máy chủ kiểm tra chữ ký RS256, nhà cấp, `azp` và hạn của token. Chỉ tài khoản có vai trò `patient` của app này mới vào được. Các tài khoản khác nhận 403 |
| Cô lập giữa người bệnh | Yêu cầu về đồng thuận và nhật ký dùng token của người bệnh. Hồ sơ và dấu là bản ghi của app và luôn được lọc theo `subject`. API không có tham số để chọn người khác |
| Kiểm tra đầu vào | Máy chủ kiểm tra nơi, mục đích và thời hạn trước khi gửi. Junctura chỉ nhận yêu cầu hợp lệ |
| Không lộ nội dung | Nhật ký truy cập chỉ có ai, khi nào, loại dữ liệu, mục đích, kết quả |
| Báo lỗi kết nối | Khi Junctura không phản hồi, MyHealth báo "chưa kết nối được" và không hiện danh sách rỗng |
| Lưu trữ | MyHealth không dùng SQLite, tệp dữ liệu hay volume. App lưu thông tin tự khai và mã lượt xem đã đánh dấu trên Junctura DX-OS (`myhealth_profile`, `myhealth_flagged_access`) qua `/v2/data` và khai báo schema khi khởi động |
| Bí mật | MyHealth giữ credential backend của app để ghi dữ liệu của app. Token người bệnh chỉ được chuyển tiếp và không được lưu. Người bệnh chỉ nhập mật khẩu trên trang của Junctura |
| Tiêu đề bảo mật | CSP chỉ cho phép nguồn của app và nhà cấp định danh. Máy chủ đặt `X-Frame-Options: DENY` và không lưu phản hồi API vào cache |

## Bắt đầu theo vai

Trong **Đồng thuận**, người bệnh xem các mục đích chia sẻ, cấp hoặc thu hồi quyền và tra lịch sử. Màn hình **Tổng quan** lấy dữ liệu đồng thuận từ Core và báo khi chưa tải được nhật ký.

Core cần có ánh xạ định danh đã xác minh thì người bệnh mới xem được nhật ký truy cập. Sau khi đổi người bệnh, bấm **Đổi tài khoản** hoặc đăng xuất rồi đăng nhập lại.

Chọn phiên bản app trong [manifest Suite](https://github.com/vku2-open-source-2026/junctura-health/blob/main/suite.json). Tải gói mã nguồn và tệp `.sha256` từ [Releases](https://github.com/vku2-open-source-2026/junctura-myhealth/releases). Dùng `sha256sum -c` với tệp checksum để kiểm tra gói trước khi giải nén. Trong thư mục đã giải nén, chạy các lệnh cài đặt và build bên dưới. Sau đó làm theo [hướng dẫn Suite](https://github.com/vku2-open-source-2026/junctura-health/blob/main/docs/SUITE.md) để chuẩn bị Core và dữ liệu giả lập.

## Bắt đầu nhanh

Cần Git và Node.js 24 (xem `.node-version`). Để chạy cả hệ thống, bạn cần thêm Docker. Khởi động [Junctura DX-OS 0.6.0](https://github.com/vku2-open-source-2026/junctura-dxos) bằng `npm run local:up` và chạy `npm run demo:setup` trong [junctura-health](https://github.com/vku2-open-source-2026/junctura-health). Theo mặc định, hai repo nằm cạnh thư mục MyHealth. Nếu dùng vị trí khác, đặt `JUNCTURA_HEALTH_DIR`.

```sh
git clone https://github.com/vku2-open-source-2026/junctura-myhealth.git
cd junctura-myhealth
npm ci                # cài thư viện máy chủ từ lockfile
npm run web:install   # cài thư viện giao diện từ lockfile
npm run build         # build giao diện vào web/dist
npm start             # chạy máy chủ
```

Nếu dùng bản phát hành, tải `junctura-myhealth-0.6.0.tar.gz` và `junctura-myhealth-0.6.0.tar.gz.sha256` từ [Releases](https://github.com/vku2-open-source-2026/junctura-myhealth/releases). Kiểm tra bằng `sha256sum -c junctura-myhealth-0.6.0.tar.gz.sha256`, rồi giải nén bằng `tar -xzf junctura-myhealth-0.6.0.tar.gz`. Vào thư mục `junctura-myhealth-0.6.0` và chạy các lệnh trên, bắt đầu từ `npm ci`.

Mở <http://localhost:5183> và đăng nhập bằng `benhnhan.an` (Nguyễn Văn An). Lấy mật khẩu demo trong `.junctura/demo/accounts.env` của junctura-health. Dùng tài khoản `benhnhan.binh` để xem kịch bản cấp cứu.

**Xem trên điện thoại.** Đặt `HOST=0.0.0.0` để MyHealth lắng nghe trên mạng nội bộ. Khi mở app bằng IP nội bộ, dùng HTTPS để trình duyệt có ngữ cảnh an toàn cho đăng nhập PKCE. Đăng ký URL chuyển hướng tương ứng trong Junctura. Xem [hướng dẫn dùng điện thoại thật](docs/DEMO.md#điện-thoại-thật).

**Chạy bằng Docker.** Khởi động Junctura DX-OS 0.6.0 trên máy bạn bằng `npm run local:up` và chạy `demo:setup` trong junctura-health. Sau đó chạy lệnh Docker:

```sh
docker compose up --build
```

Mở <http://localhost:5183>. Compose build image nhiều giai đoạn từ [`Dockerfile`](Dockerfile) và chạy container với quyền người dùng thường. Compose gắn thư mục junctura-health ở chế độ chỉ đọc và dùng mạng của máy để gọi DX-OS tại `127.0.0.1:8080`. Mọi bản ghi nằm trên Junctura DX-OS nên container không cần volume dữ liệu. Nếu junctura-health nằm ở nơi khác, đặt `JUNCTURA_HEALTH_DIR` trước khi chạy.

**Phát triển giao diện.** Chạy `npm run dev:server` để mở API ở cổng 5193 và `npm run dev` để mở giao diện ở cổng 5183. Giao diện tự chuyển yêu cầu `/api` sang cổng 5193.

### Lệnh thường dùng

| Lệnh | Tác dụng |
| --- | --- |
| `npm start` | Chạy máy chủ và giao diện đã build |
| `npm run build` | Build giao diện vào `web/dist` |
| `npm run dev:server` · `npm run dev` | Chạy API và giao diện ở chế độ phát triển |
| `npm run check` | Kiểm tra header SPDX, tệp giấy phép, không đóng gói thư viện |
| `npm run check:storage` | Kiểm tra mã chạy trong `server/` để phát hiện việc dùng SQLite hoặc ghi tệp dữ liệu |
| `npm run check:reuse` | Kiểm tra tuân thủ REUSE 3.3 (cần `pip install -r requirements-reuse.txt`) |
| `npm test` · `npm run web:test` | Kiểm thử máy chủ và giao diện, theo thứ tự |

## Cấu hình

Máy chủ đọc cấu hình kết nối từ `.junctura/demo/junctura-myhealth.env` do `demo:setup` tạo. Xem [`.env.example`](.env.example) để biết mẫu. Nếu thiếu biến, máy chủ báo rõ tên biến đó. Khi một biến có cả trong môi trường và trong tệp, máy chủ ưu tiên giá trị trong môi trường.

| Biến | Ý nghĩa | Mặc định |
| --- | --- | --- |
| `JUNCTURA_HEALTH_DIR` | Vị trí repo junctura-health (tài khoản demo, mã ứng dụng) | `../junctura-health` |
| `JUNCTURA_URL` | Địa chỉ Gateway của Junctura DX-OS. Nếu thiếu biến này, API đồng thuận và nhật ký trả 503 | từ file demo |
| `JUNCTURA_ISSUER`, `JUNCTURA_WEB_CLIENT_ID` | Nhà cấp định danh và client đăng nhập (PKCE) của giao diện | từ file demo |
| `JUNCTURA_CONSOLE_URL` | Địa chỉ HTTP(S) công khai của console Junctura để mở màn hình nguồn gốc | không đặt |
| `JUNCTURA_APP_ID` | UUID của ứng dụng MyHealth trong Junctura | không đặt |
| `JUNCTURA_ISSUER_INTERNAL` | Địa chỉ để MyHealth lấy khóa xác thực khi không truy cập được địa chỉ công khai (ví dụ khi app chạy trong container). MyHealth vẫn kiểm tra token theo địa chỉ công khai | bằng `JUNCTURA_ISSUER` |
| `JUNCTURA_APP_CLIENT_ID`, `JUNCTURA_APP_CLIENT_SECRET` | Credential backend của chính app, chỉ dùng cho hai collection `myhealth_*` trên `/v2/data` | từ file demo |
| `PORT`, `HOST` | Địa chỉ lắng nghe của giao diện và API | `5183`, `127.0.0.1` |

Để lưu hồ sơ và dấu trên Junctura DX-OS, MyHealth cần credential backend của app. Tệp do `demo:setup` tạo đã có sẵn credential này. Khi gọi `/v1/me/*`, app chỉ dùng token của người bệnh. MyHealth đọc mã ứng dụng của những nơi có thể được cấp quyền từ `junctura-health/.junctura/demo/*.env`. Nếu chưa chạy `demo:setup`, màn hình "Cho phép" báo chưa có lựa chọn và MyHealth không tự đoán mã.

## Công nghệ

| Thành phần | Công nghệ |
| --- | --- |
| Máy chủ | Node.js 24 (không dùng framework), [`@junctura/health-contracts`](https://www.npmjs.com/package/@junctura/health-contracts) |
| Lưu trữ | Junctura DX-OS `/v2/data` qua [`@junctura/server-client`](https://www.npmjs.com/package/@junctura/server-client) (`myhealth_profile`, `myhealth_flagged_access`) |
| Giao diện | React 19, Vite, TypeScript, [`@junctura/health-ui`](https://www.npmjs.com/package/@junctura/health-ui), `qrcode` (MIT) |
| Tầng 1 | MyHealth dùng API của Junctura DX-OS cho định danh, đồng thuận và nhật ký truy cập, không tự triển khai lại |
| Đóng gói, CI | npm, Docker, GitHub Actions |

Dự án khai báo thư viện bên thứ ba trong `package.json` và `package-lock.json`. Các thư viện được cài từ registry, không chép mã nguồn vào repo. Xem phiên bản và giấy phép trong [THIRD-PARTY.md](THIRD-PARTY.md).

## Tài liệu

Xem tài liệu chi tiết về [API](docs/API.md), [Cấu hình](docs/CONFIGURATION.md) và [Kiểm thử](docs/TESTING.md).

| | |
| --- | --- |
| [CONTRIBUTING.md](CONTRIBUTING.md) | Quy trình đóng góp, quy tắc bắt buộc |
| [CHANGELOG.md](CHANGELOG.md) | Lịch sử thay đổi |
| [SECURITY.md](SECURITY.md) | Cách báo lỗ hổng bảo mật |
| [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) | Quy tắc ứng xử |
| [THIRD-PARTY.md](THIRD-PARTY.md) | Thư viện bên thứ ba và giấy phép |
| [`.env.example`](.env.example) | Mẫu biến môi trường |
| [Tính năng từng ứng dụng](https://github.com/vku2-open-source-2026/junctura-health/blob/main/docs/APPS.md) | Phạm vi MyHealth và kịch bản demo |
| [Quy tắc thiết kế](https://github.com/vku2-open-source-2026/junctura-health/blob/main/docs/DESIGN.md) | An toàn hiển thị, giao diện dùng chung |
| [Junctura DX-OS](https://github.com/vku2-open-source-2026/junctura-dxos) | Tầng 1 (định danh, đồng thuận, nhật ký) |

## Cấu trúc thư mục

```text
server/         API, cổng Junctura, danh mục đồng thuận, tổng quan, store DX-OS
web/            giao diện React (web/src)
tests/          kiểm thử máy chủ
scripts/        kiểm tra cú pháp và REUSE
docs/           logo, ảnh chụp màn hình
Dockerfile      ảnh container (build nhiều giai đoạn)
compose.yaml    chạy MyHealth bằng Docker
```

## Kiểm thử

```sh
npm run check         # header SPDX, giấy phép, không đóng gói thư viện
npm run check:storage # không SQLite, không ghi tệp dữ liệu trong server/
npm run check:reuse   # REUSE 3.3
npm test              # máy chủ: xác thực, cô lập người bệnh, đồng thuận, nhật ký, tự khai, lỗi Junctura
npm run web:test      # giao diện: đồng thuận, ai đã xem, cấp cứu, thông tin, trang chào
```

GitHub Actions chạy các lệnh này ở mỗi Pull Request.

## Đóng góp

Dự án hoan nghênh mọi đóng góp. Gửi báo lỗi và đề xuất qua [Issues](https://github.com/vku2-open-source-2026/junctura-myhealth/issues). Với lỗ hổng bảo mật, làm theo [SECURITY.md](SECURITY.md). Trước khi gửi Pull Request, đọc [CONTRIBUTING.md](CONTRIBUTING.md) và [Quy tắc ứng xử](CODE_OF_CONDUCT.md). Viết commit theo chuẩn Conventional Commits và tuyệt đối không commit tệp `.env` hoặc khóa bí mật. Xem lịch sử thay đổi trong [CHANGELOG.md](CHANGELOG.md).

## Giấy phép

Junctura MyHealth là phần mềm tự do, phát hành theo [Apache License 2.0](LICENSE), giấy phép nguồn mở được OSI phê chuẩn. Copyright 2026 Junctura Contributors. Bạn được dùng, sửa và phân phối lại phần mềm, kể cả cho mục đích thương mại. Khi làm vậy, bạn cần giữ thông báo bản quyền và giấy phép, đồng thời ghi rõ các thay đổi. Giấy phép cũng cấp quyền sử dụng bằng sáng chế liên quan. Phần mềm không kèm bảo hành.

<!-- REUSE-IgnoreStart -->
- Mỗi tệp mã nguồn đều ghi giấy phép bằng tiêu đề [SPDX](https://spdx.dev/) (`SPDX-License-Identifier: Apache-2.0`); các tệp không chứa được chú thích (JSON, dữ liệu) được khai báo trong [REUSE.toml](REUSE.toml). Dự án tuân thủ chuẩn [REUSE 3.3](https://reuse.software/), kiểm tra bằng `reuse lint`.
<!-- REUSE-IgnoreEnd -->
- Xem toàn văn giấy phép trong [LICENSE](LICENSE) và thông báo bản quyền trong [NOTICE](NOTICE).
- Mỗi thành phần bên thứ ba giữ giấy phép nguồn mở riêng. Dự án khai báo các thành phần này trong `package.json` và cài từ registry, không chép hoặc sửa mã nguồn. Xem danh sách, phiên bản và giấy phép trong [THIRD-PARTY.md](THIRD-PARTY.md).
