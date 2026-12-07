<!-- SPDX-FileCopyrightText: 2026 Junctura Contributors -->
<!-- SPDX-License-Identifier: Apache-2.0 -->
# Chạy demo MyHealth

## Chuẩn bị Core và dữ liệu mẫu

Chọn các phiên bản tương ứng trong [manifest Suite](https://github.com/vku2-open-source-2026/junctura-health/blob/main/suite.json). Làm theo [hướng dẫn Junctura Suite](https://github.com/vku2-open-source-2026/junctura-health/blob/main/docs/SUITE.md) để chuẩn bị Core, tài khoản, định danh người bệnh và dữ liệu giả lập. Khi Core đang chạy và Health đã chuẩn bị xong dữ liệu, bạn có thể chạy riêng MyHealth.

Để MyHealth đọc được danh sách tài khoản mẫu từ Health, đặt repo `junctura-health` cạnh MyHealth hoặc trỏ `JUNCTURA_HEALTH_DIR` tới repo đó. Bước `demo:setup` của Health tạo `.junctura/demo/junctura-myhealth.env` và các tệp chứa mã ứng dụng. MyHealth chỉ hiện lựa chọn cấp đồng thuận khi đọc được mã của cả ứng dụng cung cấp và ứng dụng nhận trong hợp đồng.

Làm theo [Bắt đầu nhanh](../README.md#bắt-đầu-nhanh), rồi mở [http://localhost:5183](http://localhost:5183) và đăng nhập bằng `benhnhan.an` (Nguyễn Văn An). Để xem tình huống cấp cứu, dùng `benhnhan.binh`. Lấy mật khẩu mẫu trong `.junctura/demo/accounts.env` của Health hoặc dùng mật khẩu mà người thiết lập đã cung cấp qua `DEMO_PASSWORD`. Để chuyển sang người bệnh khác, bấm **Đổi tài khoản** nếu nút này xuất hiện trên màn hình đăng nhập, hoặc vào **Cài đặt** và chọn **Đăng xuất**. Sau đó, đăng nhập bằng tài khoản cần dùng.

## Phát triển giao diện

Cài xong thư viện, chạy API trong một cửa sổ lệnh.

```bash
npm run dev:server
```

Chạy giao diện trong cửa sổ khác.

```bash
npm run dev
```

Vite phục vụ giao diện ở `127.0.0.1:5183` và mặc định chuyển tiếp các yêu cầu tới `/api` sang `http://127.0.0.1:5193`. Dùng `MYHEALTH_API` để đổi địa chỉ nhận các yêu cầu này. Nếu máy chủ khởi động bằng `npm start` đang dùng cổng `5183`, hãy dừng máy chủ rồi mới chạy Vite.

## Docker

Khi Core và dữ liệu mẫu đã sẵn sàng, chạy lệnh sau trong thư mục MyHealth.

```bash
docker compose up --build
```

Mở [http://localhost:5183](http://localhost:5183). [Dockerfile](../Dockerfile) build giao diện ở một giai đoạn riêng và chạy máy chủ với tài khoản `node`. [Compose](../compose.yaml) dùng mạng của máy và gắn repo Health vào `/junctura-health` ở chế độ chỉ đọc. Với cấu hình này, máy chủ lắng nghe ở `0.0.0.0:5183` và bản ghi được lưu ở DX-OS.

| Biến Compose | Mặc định | Tác dụng |
| --- | --- | --- |
| `JUNCTURA_HEALTH_DIR` | `../junctura-health` | Repo Health trên máy để gắn vào container |
| `JUNCTURA_URL_INTERNAL` | `http://127.0.0.1:8080` | Gateway Core dành cho container, truyền vào máy chủ dưới tên `JUNCTURA_URL` |
| `JUNCTURA_ISSUER_INTERNAL` | `http://127.0.0.1:8080/identity/realms/junctura` | Địa chỉ nhà cấp định danh dùng để lấy khóa ký từ trong container |

## Điện thoại thật

Nếu chạy MyHealth bằng Node.js, đặt `HOST=0.0.0.0` để máy chủ lắng nghe trên mạng nội bộ.

```bash
HOST=0.0.0.0 npm start
```

Đăng nhập bằng PKCE dùng Web Crypto, nên trình duyệt trên điện thoại cần mở MyHealth trong ngữ cảnh an toàn, chẳng hạn qua proxy có HTTPS. MyHealth lấy origin của trang đang mở rồi thêm dấu `/` để tạo URL chuyển hướng. Đăng ký URL này trong client OIDC MyHealth trên Junctura. Cấu hình demo đăng ký cổng `5183` trên localhost. Điện thoại cũng cần truy cập được nhà cấp định danh công khai.

## Gói mã nguồn phát hành

[Workflow phát hành](../.github/workflows/release.yml) đóng gói mã nguồn khi bạn đẩy tag phiên bản `v*`. Chọn phiên bản trong [manifest Suite](https://github.com/vku2-open-source-2026/junctura-health/blob/main/suite.json), rồi tìm gói và tệp SHA-256 tương ứng trên trang [Releases](https://github.com/vku2-open-source-2026/junctura-myhealth/releases). Gói có tên dạng `junctura-myhealth-X.Y.Z.tar.gz`. Sau khi giải nén, bạn sẽ có thư mục `junctura-myhealth-X.Y.Z`.

Với phiên bản `0.6.0`, tải cả hai tệp rồi chạy lệnh sau để kiểm tra mã băm.

```bash
sha256sum -c junctura-myhealth-0.6.0.tar.gz.sha256
```

Chỉ giải nén gói và vào thư mục vừa tạo khi mã băm khớp.

```bash
tar -xzf junctura-myhealth-0.6.0.tar.gz
cd junctura-myhealth-0.6.0
```

Tiếp tục từ bước cài thư viện trong [Bắt đầu nhanh](../README.md#bắt-đầu-nhanh).
