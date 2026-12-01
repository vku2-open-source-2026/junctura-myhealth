<!-- SPDX-FileCopyrightText: 2026 Junctura Contributors -->
<!-- SPDX-License-Identifier: Apache-2.0 -->

# Đối chiếu MyHealth với Junctura DX-OS 0.3.0

Tài liệu này rà mọi lời gọi DX-OS trong MyHealth theo
[UPGRADE-0.3.md](https://github.com/vku2-open-source-2026/junctura-dxos/blob/main/docs/UPGRADE-0.3.md)
và hai hợp đồng OpenAPI 0.3 (`foundation-api.openapi.json`,
`capability-api-v1.openapi.json`). MyHealth là ứng dụng tự phục vụ của người bệnh:
nó dùng `/v1/me/*` bằng token đăng nhập của chính người bệnh, và ghi hồ sơ tự khai cùng dấu
"không nhận ra" vào hai collection của chính app qua `/v2` bằng credential backend. Ứng dụng
không chạy quy trình, không đọc bản ghi của ứng dụng khác và không lưu dữ liệu nghiệp vụ cục bộ.

## 1. Lời gọi DX-OS Gateway

| Lời gọi | File:dòng | Trạng thái | Lý do |
| --- | --- | --- | --- |
| `GET /v1/me/consents` | `server/gateway.mjs:44` | giữ | Path không đổi giữa 0.2 và 0.3; chỉ `operationId` đổi thành `listConsentsBySubjectId`, không ảnh hưởng lời gọi HTTP. Hợp đồng 0.3 cho phép mỗi đồng thuận có `consumer` hoặc `recipientUnit`; phần hiển thị đã sửa để đọc cả hai. |
| `POST /v1/me/consents` | `server/gateway.mjs:45`, `server/app.mjs:140-159` | sửa | 0.3 bắt buộc header `Idempotency-Key` (UUID) cho mỗi lần cấp; thiếu header trả `400 invalid_request`. Gateway sinh một key mới bằng `randomUUID()` cho từng lần gửi. `ConsentCreatePlanned` vẫn nhận `consumerAppId` cho ứng dụng đang hoạt động (`oneOf` với `recipientUnit`). MyHealth chưa có danh mục đơn vị của từng nơi nên không tự đoán `recipientUnit`; body, path và thời hạn 1–366 ngày giữ nguyên. |
| `POST /v1/me/consents/{consentId}/revoke` | `server/gateway.mjs:46`, `server/app.mjs:161-163` | giữ | Path không đổi; `operationId` đổi thành `revokeConsentBySubjectId`. Response 0.3 vẫn có `revokedAt` và `state`, đúng hình dạng MyHealth đang đọc. |
| `GET /v1/me/data-access` | `server/gateway.mjs:47`, `server/app.mjs:100-104`, `server/overview.mjs:49-61` | sửa | 0.3 gộp sự kiện năng lực và sự kiện ứng dụng trong cùng `entries`; `operationId` đổi thành `listSubjectAccessEvents` và có thêm `nextCursor` (MyHealth vẫn chỉ hiện tối đa 200 dòng đầu và dùng `truncated`). Bản ghi ứng dụng không có `executionId`/`consumer`/`capability`; phải dùng `accessId` làm id, đọc `app`, `action`, `outcome`, và dùng `exceptionalAccess` thay `emergency` (vẫn đọc `emergency` khi gặp dữ liệu 0.2). `purpose` của sự kiện ứng dụng là chuỗi tự do nên nhãn dự phòng hiển thị nguyên giá trị. |
| Xử lý lỗi và transport dùng chung | `server/gateway.mjs:26-41` | sửa | 0.3 trả `{error, requestId}` và dùng thêm 409/412/413/422/423/428/429. Trước đây mọi mã ngoài 400/401/403/404/429 bị đổi thành 503 và mất `error`; nay mọi 4xx được giữ nguyên kèm `error` (nếu có), còn 5xx và lỗi transport vẫn thành 503 để giao diện nói "chưa kết nối được". |
| `POST/DELETE /api/access/:id/flag` (route nội bộ, không phải DX-OS) | `server/app.mjs`, `server/profile.mjs` | sửa | Id nhật ký 0.3 là `capability:<uuid>` hoặc `app:<uuid>` và client mã hoá dấu `:`. Route nhận cả id mới lẫn uuid 0.2; dấu được lưu thành bản ghi `myhealth_flagged_access` theo `entryId`, nên dấu cũ dạng uuid 0.2 vẫn được nhận diện và bỏ được qua quy tắc chuẩn hoá id. |
| `PUT /v2/data-schemas/myhealth_profile`, `.../myhealth_flagged_access` | `server/profile.mjs`, `server/records.mjs` | mới | Khai báo schema hai collection lúc khởi động (`subject` được index); schema dùng tập con `CollectionSchemaWrite` của 0.3. |
| `GET /v2/data/{collection}` | `server/records.mjs` | mới | Đọc bản ghi của chính app theo cursor v2 và lọc `where[subject]=eq:"..."`; dùng credential backend vì tài khoản người bệnh chỉ có login token, không phải bearer ủy quyền/đơn vị của ứng dụng. |
| `POST /v2/data/{collection}` | `server/records.mjs` | mới | Ghi mới (append) với `Idempotency-Key` UUID và body `{data}`; hồ sơ/dấu là append-only, bản mới nhất thắng. |
| Hiển thị đồng thuận theo đơn vị nhận | `server/overview.mjs:67-82` | sửa | 0.3 cho phép đồng thuận không có `consumer` mà có `recipientUnit`; trước đây màn hình sẽ gọi nó "Một ứng dụng chưa đặt tên". Nay hiển thị `Đơn vị <recipientUnit>` và gom nhóm theo đơn vị nhận. |
| Phân loại kết quả truy cập | `server/overview.mjs:36-41` | sửa | Sự kiện ứng dụng 0.3 dùng `outcome` là `success`/`denied`/`failed`, không dùng `state` của năng lực. Đã ánh xạ `success` thành "đã xem", `denied`/`failed` thành "bị chặn hoặc không thành công". |

## 2. Lời gọi định danh (Keycloak trong DX-OS)

| Lời gọi | File:dòng | Trạng thái | Lý do |
| --- | --- | --- | --- |
| `GET {issuer}/protocol/openid-connect/certs` | `server/jwt.mjs:37` | giữ | Lấy JWKS để kiểm chữ ký RS256 của token đăng nhập; 0.3 không đổi endpoint này. |
| `POST {issuer}/protocol/openid-connect/token` (`authorization_code`, `refresh_token`) | `web/src/auth.ts:45-53` | giữ | Client công khai PKCE của giao diện. MyHealth không dùng grant token-exchange cho người dùng; credential backend của app chỉ dùng cho bản ghi của chính app. |
| `GET {issuer}/protocol/openid-connect/auth` và `/logout` | `web/src/auth.ts:21-34` | giữ | Luồng đăng nhập/đăng xuất chuẩn OIDC; 0.3 không đổi. |
| Kiểm tra `iss`, audience/`azp`, `exp`, `nbf`, `kid` | `server/jwt.mjs:50-67` | giữ | Token đăng nhập của người bệnh vẫn do cùng realm cấp; token ủy quyền 0.3 không đi qua đường này vì MyHealth không gọi nó. |

## 3. Bề mặt hợp đồng 0.3 không dùng

Các mục sau có trong 0.3 nhưng MyHealth không gọi; ghi lại để lần sau không hiểu
nhầm là đã bỏ sót.

| Bề mặt | Trạng thái | Lý do |
| --- | --- | --- |
| `POST /v1/token-exchange` | không dùng | MyHealth chỉ gọi `/v1/me/*` bằng token đăng nhập của chính người bệnh; hợp đồng 0.3 yêu cầu đúng login token cho các route này. Bản ghi của chính app dùng credential backend, không cần bearer ủy quyền 60 giây cho người dùng. |
| `/v2/data-masking*`, `/v2/objects*` | không dùng | Ứng dụng chỉ giữ hồ sơ và dấu dạng văn bản nhỏ, không có trường cần masking hay tệp đính kèm. |
| `/v1/workflows/*` và publish BPMN | không dùng | MyHealth không bắt đầu, đọc hay hoàn thành quy trình; không có file BPMN cần tự đăng và không dựa vào quy trình mặc định của Core. |
| `/v1/me/resource-consents*`, `/v1/resource-consent-requests*` | không dùng | MyHealth chỉ đọc bản ghi của chính app, không đọc bản ghi/tệp của ứng dụng khác nên không có đồng thuận tài nguyên để tạo hoặc yêu cầu. |
| `/v1/exceptional-accesses*` và alias deprecated `/v1/emergency-accesses*` | không dùng | Người bệnh chỉ đọc cờ `exceptionalAccess` từ `/v1/me/data-access`; không gọi route rà soát của quản trị và không gửi feedback. |
| `POST /v1/me/data-access/{id}/flag` (mới trong 0.3) | không dùng | MyHealth giữ dấu "không nhận ra" thành bản ghi riêng của app trên Core và chỉ nhận diện id 0.3; chưa chuyển sang báo Core qua route flag để không đổi hành vi/quyền riêng tư trong lần nâng cấp này. |
| `/v1/me/exceptional-accesses/{id}/feedback` | không dùng | Chưa có tính năng phản hồi của người bệnh; không thêm mới trong lần nâng cấp này. |
| `/v1/identity`, `/v1/applications*`, `/v1/directory/*` | không dùng | Danh tính lấy từ token OIDC và danh sách tài khoản demo; MyHealth không quản lý ứng dụng, assignment hay danh mục đơn vị. |
| `/v1/search`, `/v1/events`, `/v1/queues/*`, `/v1/audit-events*`, `/v1/metrics/*` | không dùng | Ứng dụng không tìm kiếm, nghe sự kiện, dùng hàng đợi hay đọc/ghi audit của Core. |

## 4. Checklist kiểm khi có stack thật

Các mục dưới đây không thể xác nhận bằng unit test; orchestrator chạy sau khi
dựng stack DX-OS 0.3.0 cùng junctura-health.

- [ ] Đăng nhập SSO bằng `benhnhan.an`; `/api/config` trả issuer/client của 0.3.
- [ ] `GET /v1/me/consents` trả cả đồng thuận theo ứng dụng (0.2) và theo đơn vị
      nhận (0.3) nếu tenant có; màn hình Đồng thuận không vỡ và hiện `Đơn vị ...`.
- [ ] Cấp một đồng thuận qua MyHealth: body vẫn là `consumerAppId` + `capabilityId`
      + `purposes` + `expiresAt`, kèm `Idempotency-Key` UUID; Junctura trả 201; thu hồi
      trả `revokedAt`.
- [ ] `GET /v1/me/data-access` có ít nhất một sự kiện năng lực và một sự kiện ứng
      dụng; MyHealth hiện đúng `who`, thời gian, `outcome` và cờ cấp cứu.
- [ ] Đánh dấu "không nhận ra" một dòng `capability:...` và một dòng `app:...`;
      tải lại vẫn thấy dấu; bỏ dấu được. Dấu cũ khoá theo uuid 0.2 vẫn hiện.
- [ ] Lỗi 403 (`verified_subject_required`, `consent_missing`) và 409/422 từ
      Junctura được chuyển nguyên mã cho giao diện, không thành 503.
- [ ] 429 có `Retry-After`: giao diện báo thử lại, không coi là mất kết nối.
- [ ] Khởi động MyHealth: `PUT /v2/data-schemas/myhealth_profile` và
      `myhealth_flagged_access` trả 200; khởi động lại vẫn đọc được hồ sơ và dấu đã lưu.
- [ ] Hồ sơ/dấu của hai người bệnh vẫn tách nhau theo `subject`; dấu cũ dạng uuid 0.2
      vẫn hiện trên dòng `capability:...` tương ứng.
- [ ] Không có thư mục `data/`, tệp `.db` hay volume dữ liệu nào được tạo khi chạy.
