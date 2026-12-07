<!-- SPDX-FileCopyrightText: 2026 Junctura Contributors -->
<!-- SPDX-License-Identifier: Apache-2.0 -->

# Đóng góp cho Junctura MyHealth

## Quy trình

1. Mở một Issue mới hoặc nhận làm một Issue có sẵn.
2. Tạo nhánh từ `main` và đặt tên theo dạng `feat/<việc>`, `fix/<việc>`, `docs/<việc>` hoặc `chore/<việc>`.
3. Dùng một trong các tiền tố `feat:`, `fix:`, `docs:`, `chore:`, `test:` khi commit theo [Conventional Commits](https://www.conventionalcommits.org/).
4. Trước khi push, chạy `npm run check`, `npm run check:reuse` và `npm test`. Nếu sửa giao diện, chạy thêm `npm run web:test`.
5. Mở Pull Request vào `main`. Viết tiêu đề bằng tiếng Anh theo Conventional Commits và viết mô tả bằng tiếng Việt theo mẫu. Pull Request cần qua CI và được một người khác duyệt.

## Quy tắc bắt buộc

- Thêm header SPDX vào đầu mọi file nguồn, dùng cú pháp comment của từng file.

  <!-- REUSE-IgnoreStart -->
  ```js
  // SPDX-FileCopyrightText: 2026 Junctura Contributors
  // SPDX-License-Identifier: Apache-2.0
  ```
  <!-- REUSE-IgnoreEnd -->

  Với file không hỗ trợ comment (JSON, file dữ liệu), khai báo file đó trong `REUSE.toml`.
- Đừng chép thư viện vào repo. Khai báo thư viện trong `package.json` và commit lockfile. Không commit `node_modules/`.
- Không dùng dữ liệu người bệnh thật. Chỉ dùng dữ liệu giả lập (xem `junctura-health/seed`).
- Đừng commit thông tin bí mật (`.env`, khóa, token). Mô tả các biến môi trường trong `.env.example`.
- MyHealth không lưu bệnh án và luôn lấy thông tin đồng thuận cùng nhật ký truy cập từ Junctura. App ghi phần người bệnh tự khai và dấu "không nhận ra" lên Junctura DX-OS, không lưu cục bộ.
- Hợp đồng năng lực dùng chung nằm trong `junctura-health/contracts`. Khi cần thay đổi hợp đồng, hãy sửa ở đó trước.
- Ghi thay đổi đáng chú ý vào mục `Unreleased` của `CHANGELOG.md`.
- Báo riêng lỗ hổng bảo mật theo hướng dẫn trong [SECURITY.md](SECURITY.md) và không mở Issue công khai. Mọi người tham gia đều phải tuân thủ [Quy tắc ứng xử](CODE_OF_CONDUCT.md).

## Lưu ý khi chạy `npm run check:reuse`

Công cụ `reuse` (6.2.0) dựa vào 2048 byte đầu để đoán bảng mã của file. Với README hoặc các tài liệu khác có nhiều tiếng Việt ngay đầu file, công cụ đôi khi đoán sai bảng mã và báo thiếu header SPDX dù file đã có header. Nếu gặp lỗi này, khai báo file trong `REUSE.toml` như đã làm với `SECURITY.md` và giữ nguyên header.
