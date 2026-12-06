<!-- SPDX-FileCopyrightText: 2026 Junctura Contributors -->
<!-- SPDX-License-Identifier: Apache-2.0 -->
# Chạy demo MyHealth

## Chuẩn bị Core và dữ liệu mẫu

Chọn các phiên bản tương ứng trong [manifest Suite](https://github.com/vku2-open-source-2026/junctura-health/blob/main/suite.json). Chuẩn bị Core, tài khoản, định danh người bệnh và dữ liệu giả lập theo [hướng dẫn Junctura Suite](https://github.com/vku2-open-source-2026/junctura-health/blob/main/docs/SUITE.md). MyHealth có thể chạy riêng khi Core đã chạy và Health đã chuẩn bị dữ liệu.

Đặt repo `junctura-health` cạnh MyHealth hoặc đặt `JUNCTURA_HEALTH_DIR` thành đường dẫn tới repo đó. MyHealth đọc danh sách tài khoản mẫu từ Health. Bước `demo:setup` của Health tạo `.junctura/demo/junctura-myhealth.env` và các tệp có mã ứng dụng. Một lựa chọn cấp đồng thuận chỉ xuất hiện khi MyHealth đọc được mã của cả ứng dụng cung cấp và ứng dụng nhận trong hợp đồng.

Sau khi làm theo [Bắt đầu nhanh](../README.md#bắt-đầu-nhanh), mở [http://localhost:5183](http://localhost:5183) và đăng nhập bằng `benhnhan.an` (Nguyễn Văn An). Dùng `benhnhan.binh` để xem tình huống cấp cứu. Mật khẩu mẫu nằm trong `.junctura/demo/accounts.env` của Health, hoặc do người chạy bước thiết lập cung cấp qua `DEMO_PASSWORD`. Khi chuyển người bệnh, dùng **Đổi tài khoản** nếu màn hình đăng nhập hiện nút này hoặc **Đăng xuất** trong **Cài đặt** trước khi đăng nhập lại.

## Phát triển giao diện

Sau khi cài thư viện, chạy API trong một cửa sổ lệnh.

```bash
npm run dev:server
```

Chạy giao diện trong cửa sổ khác.

```bash
npm run dev
```

Vite phục vụ giao diện ở `127.0.0.1:5183` và chuyển `/api` sang `http://127.0.0.1:5193` mặc định. Dùng `MYHEALTH_API` để đổi đích chuyển tiếp. Dừng máy chủ chạy bằng `npm start` trước khi mở Vite nếu máy chủ đang chiếm cổng `5183`.

## Docker

Sau khi Core và dữ liệu mẫu đã sẵn sàng, chạy từ thư mục MyHealth.

```bash
docker compose up --build
```

Mở [http://localhost:5183](http://localhost:5183). [Dockerfile](../Dockerfile) build giao diện ở giai đoạn riêng và chạy máy chủ bằng người dùng `node`. [Compose](../compose.yaml) dùng mạng của máy, gắn repo Health chỉ đọc vào `/junctura-health` và lưu bản ghi tại DX-OS. Máy chủ lắng nghe tại `0.0.0.0:5183` trong cấu hình này.

| Biến Compose | Mặc định | Tác dụng |
| --- | --- | --- |
| `JUNCTURA_HEALTH_DIR` | `../junctura-health` | Repo Health trên máy để gắn vào container |
| `JUNCTURA_URL_INTERNAL` | `http://127.0.0.1:8080` | Gateway Core dành cho container, truyền vào máy chủ dưới tên `JUNCTURA_URL` |
| `JUNCTURA_ISSUER_INTERNAL` | `http://127.0.0.1:8080/identity/realms/junctura` | Địa chỉ nhà cấp định danh dùng để lấy khóa ký từ trong container |

## Điện thoại thật

Khi chạy bằng Node.js, đặt `HOST=0.0.0.0` để máy chủ lắng nghe trên mạng nội bộ.

```bash
HOST=0.0.0.0 npm start
```

Đăng nhập PKCE dùng Web Crypto, nên địa chỉ mở trên điện thoại cần một ngữ cảnh an toàn, chẳng hạn HTTPS qua proxy. Đăng ký URL chuyển hướng của địa chỉ đó trong client OIDC MyHealth trên Junctura. MyHealth gửi origin đang mở kèm dấu `/` làm URL chuyển hướng, còn cấu hình demo đăng ký cổng `5183` trên localhost. Nhà cấp định danh công khai cũng phải truy cập được từ điện thoại.

## Gói mã nguồn phát hành

[Workflow phát hành](../.github/workflows/release.yml) đóng gói mã nguồn khi đẩy tag phiên bản `v*`. Chọn phiên bản trong [manifest Suite](https://github.com/vku2-open-source-2026/junctura-health/blob/main/suite.json), rồi tìm gói và tệp SHA-256 tương ứng trên trang [Releases](https://github.com/vku2-open-source-2026/junctura-myhealth/releases). Tên gói có dạng `junctura-myhealth-X.Y.Z.tar.gz`, thư mục giải nén có tên `junctura-myhealth-X.Y.Z`.

Ví dụ với gói có phiên bản `0.6.0`, sau khi tải cả hai tệp, kiểm tra mã băm.

```bash
sha256sum -c junctura-myhealth-0.6.0.tar.gz.sha256
```

Chỉ khi mã băm khớp, giải nén và vào thư mục.

```bash
tar -xzf junctura-myhealth-0.6.0.tar.gz
cd junctura-myhealth-0.6.0
```

Tiếp tục từ bước cài thư viện trong [Bắt đầu nhanh](../README.md#bắt-đầu-nhanh).
