// @vitest-environment jsdom
// SPDX-FileCopyrightText: 2026 Junctura Contributors
// SPDX-License-Identifier: Apache-2.0
import { DisplayPrefsProvider, SignInPage, ToastProvider } from "@junctura/health-ui";
import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { Access } from "./Access";
import { App, NAV, currentNav } from "./App";
import { ApiError, flagAccess, getAccess, getConfig, getConsents, getEmergency, getMe, getOptions, getOverview, getProfile, grantConsent, revokeConsent, saveProfile, unflagAccess } from "./api";
import { Consents } from "./Consents";
import { Emergency } from "./Emergency";
import { Landing } from "./Landing";
import { Overview } from "./Overview";
import { Profile } from "./Profile";
import { SessionProvider, type SessionValue } from "./session";
import type { AccessEntry, Consent, ConsentOption, Overview as OverviewData } from "./types";

vi.mock("./api", async importOriginal => ({
  ...(await importOriginal<typeof import("./api")>()),
  getAccess: vi.fn(), getConfig: vi.fn(), getConsents: vi.fn(), getEmergency: vi.fn(), getMe: vi.fn(), getOptions: vi.fn(), getOverview: vi.fn(), getProfile: vi.fn(),
  grantConsent: vi.fn(), revokeConsent: vi.fn(), saveProfile: vi.fn(), flagAccess: vi.fn(), unflagAccess: vi.fn(),
}));
vi.mock("qrcode", () => ({ default: { toDataURL: async () => "data:image/png;base64,AAAA" } }));

// The shared dialog uses the native <dialog>, which jsdom does not implement.
beforeAll(() => {
  HTMLDialogElement.prototype.showModal ??= function showModal(this: HTMLDialogElement) { this.setAttribute("open", ""); };
  HTMLDialogElement.prototype.close ??= function close(this: HTMLDialogElement) { this.removeAttribute("open"); };
});

const session = (extra: Partial<SessionValue> = {}): SessionValue => ({
  settings: { issuer: "https://id.test", clientId: "c" }, me: { username: "benhnhan.an", displayName: "Nguyễn Văn An", role: "patient", patientCode: "P0001" }, expire: () => {}, ...extra,
});
const wrap = (node: React.ReactNode, extra: Partial<SessionValue> = {}) => render(<ToastProvider><SessionProvider value={session(extra)}>{node}</SessionProvider></ToastProvider>);
afterEach(() => { cleanup(); vi.clearAllMocks(); vi.restoreAllMocks(); sessionStorage.clear(); history.replaceState(null, "", "/"); });

const emptyOverview: OverviewData = {
  activeConsents: 0, parties: 0, accessLast30Days: 0, pendingEmergency: 0, lastAccess: null, expiringSoon: [], places: [], daily: [], recent: [], lines: [], flagged: 0,
  month: { month: "2026-11", label: "11/2026", looks: 0, places: 0, previousLooks: 0, blocked: 0, emergency: 0, granted: 0, revoked: 0, topPlace: null, lines: [] },
};

function renderSignedInApp(overview: OverviewData = emptyOverview) {
  const { settings, me } = session();
  sessionStorage.setItem("myhealth.session", JSON.stringify({ accessToken: "test", expiresAt: Date.now() + 60_000 }));
  vi.mocked(getConfig).mockResolvedValue({ ...settings, provenance: null });
  vi.mocked(getMe).mockResolvedValue(me);
  vi.mocked(getOverview).mockResolvedValue(overview);
  vi.spyOn(window, "scrollTo").mockImplementation(() => {});
  render(<DisplayPrefsProvider><ToastProvider><App /></ToastProvider></DisplayPrefsProvider>);
}

const FUTURE = new Date(Date.now() + 60 * 86_400_000).toISOString();
const consent = (patch: Partial<Consent> = {}): Consent => ({
  id: "c1", who: "Bệnh viện Đà Nẵng", what: "Danh sách dị ứng", capabilityId: "urn:x", purposes: [{ value: "treatment", label: "Để điều trị" }],
  createdAt: "2026-11-01T00:00:00.000Z", expiresAt: FUTURE, revokedAt: null, state: "active", ...patch,
});
const option: ConsentOption = { id: "junctura-hospital:allergy-list", consumerAppId: "app-h", consumerName: "Bệnh viện", capabilityId: "urn:y", capabilitySlug: "allergy-list", shares: "Danh sách dị ứng", fromName: "Trạm Y tế",
  purposes: [{ value: "treatment", label: "Để điều trị" }, { value: "dispensing", label: "Để phát thuốc" }], emergencyAccess: true };
const entry = (patch: Partial<AccessEntry> = {}): AccessEntry => ({
  id: "e1", at: new Date(Date.now() - 86_400_000).toISOString(), who: "Bệnh viện Đà Nẵng", provider: "Trạm Y tế", what: "Danh sách dị ứng", purpose: "treatment", purposeLabel: "Để điều trị",
  outcome: "done", emergency: false, review: null, ...patch,
});

describe("consents", () => {
  it("lists what is allowed and what is history, and revokes after confirmation", async () => {
    vi.mocked(getConsents).mockResolvedValue([consent(), consent({ id: "c2", who: "Nhà thuốc", state: "revoked", revokedAt: "2026-11-10T00:00:00.000Z" })]);
    vi.mocked(getOptions).mockResolvedValue([option]);
    vi.mocked(revokeConsent).mockResolvedValue(consent({ state: "revoked" }));
    wrap(<Consents />);
    expect(await screen.findByText("Bệnh viện Đà Nẵng")).toBeTruthy();
    expect(screen.getByText("Lịch sử đồng thuận")).toBeTruthy();
    expect(screen.getAllByText("Đã thu hồi").length).toBeGreaterThan(0);
    await userEvent.click(screen.getByRole("button", { name: /Thu hồi đồng thuận của Bệnh viện Đà Nẵng/ }));
    expect(vi.mocked(revokeConsent)).not.toHaveBeenCalled();
    await userEvent.click(screen.getAllByRole("button", { name: "Thu hồi" }).at(-1)!);
    await waitFor(() => expect(vi.mocked(revokeConsent)).toHaveBeenCalledWith(expect.anything(), "c1"));
  });

  it("revokes every active consent after one confirmation", async () => {
    vi.mocked(getConsents).mockResolvedValue([consent(), consent({ id: "c3", who: "Nhà thuốc" })]);
    vi.mocked(getOptions).mockResolvedValue([option]);
    vi.mocked(revokeConsent).mockClear();
    vi.mocked(revokeConsent).mockResolvedValue(consent({ state: "revoked" }));
    wrap(<Consents />);
    await userEvent.click(await screen.findByRole("button", { name: "Tạm khóa tất cả" }));
    expect(vi.mocked(revokeConsent)).not.toHaveBeenCalled();
    expect(screen.getByText("2 đồng thuận")).toBeTruthy();
    await userEvent.click(screen.getByRole("button", { name: "Thu hồi tất cả" }));
    await waitFor(() => expect(vi.mocked(revokeConsent)).toHaveBeenCalledTimes(2));
    expect(vi.mocked(revokeConsent)).toHaveBeenCalledWith(expect.anything(), "c1");
    expect(vi.mocked(revokeConsent)).toHaveBeenCalledWith(expect.anything(), "c3");
  });

  it("renews a consent that ends soon by granting a new one", async () => {
    const soon = new Date(Date.now() + 5 * 86_400_000).toISOString();
    vi.mocked(getConsents).mockResolvedValue([consent({ who: "Bệnh viện", capabilityId: "urn:y", expiresAt: soon })]);
    vi.mocked(getOptions).mockResolvedValue([option]);
    vi.mocked(grantConsent).mockClear();
    vi.mocked(grantConsent).mockResolvedValue(consent());
    vi.mocked(revokeConsent).mockResolvedValue(consent({ state: "revoked" }));
    wrap(<Consents />);
    await userEvent.click(await screen.findByRole("button", { name: /Gia hạn 90 ngày cho Bệnh viện/ }));
    await waitFor(() => expect(vi.mocked(grantConsent)).toHaveBeenCalledWith(expect.anything(), { optionId: option.id, purposes: ["treatment"], days: 90 }));
    await waitFor(() => expect(vi.mocked(revokeConsent)).toHaveBeenCalledWith(expect.anything(), "c1"));
    expect(vi.mocked(revokeConsent).mock.invocationCallOrder[0]).toBeLessThan(vi.mocked(grantConsent).mock.invocationCallOrder[0]);
  });

  it("leaves the old consent as the only grant when renewal cannot revoke it", async () => {
    const soon = new Date(Date.now() + 5 * 86_400_000).toISOString();
    vi.mocked(getConsents).mockResolvedValue([consent({ whoAppId: option.consumerAppId, capabilityId: option.capabilityId, expiresAt: soon })]);
    vi.mocked(getOptions).mockResolvedValue([option]);
    vi.mocked(revokeConsent).mockRejectedValue(new ApiError(503, "x"));
    wrap(<Consents />);
    await userEvent.click(await screen.findByRole("button", { name: /Gia hạn 90 ngày/ }));
    expect(await screen.findByText(/Chưa gia hạn được vì chưa xác nhận thu hồi/)).toBeTruthy();
    expect(grantConsent).not.toHaveBeenCalled();
    expect(screen.queryByText(/Đã gia hạn/)).toBeNull();
  });

  it("reloads consents and reports an error if the replacement grant fails after revocation", async () => {
    const soon = new Date(Date.now() + 5 * 86_400_000).toISOString();
    const original = consent({ whoAppId: option.consumerAppId, capabilityId: option.capabilityId, expiresAt: soon });
    const revoked = { ...original, state: "revoked" as const };
    vi.mocked(getConsents).mockResolvedValueOnce([original]).mockResolvedValue([revoked]);
    vi.mocked(getOptions).mockResolvedValue([option]);
    vi.mocked(revokeConsent).mockResolvedValue(revoked);
    vi.mocked(grantConsent).mockRejectedValue(new ApiError(503, "x"));
    wrap(<Consents />);
    await userEvent.click(await screen.findByRole("button", { name: /Gia hạn 90 ngày/ }));
    expect(await screen.findByText(/Đã thu hồi đồng thuận cũ nhưng chưa lưu được đồng thuận mới/)).toBeTruthy();
    expect(await screen.findByText("Chưa có nơi nào được phép xem")).toBeTruthy();
  });

  it("reports remaining rights after revoking one of two consents for the same place", async () => {
    const first = consent({ whoAppId: option.consumerAppId, capabilityId: option.capabilityId });
    const second = consent({ ...first, id: "c2", purposes: [{ value: "dispensing", label: "Để phát thuốc" }] });
    vi.mocked(getConsents).mockResolvedValueOnce([first, second]).mockResolvedValue([second]);
    vi.mocked(getOptions).mockResolvedValue([option]);
    vi.mocked(revokeConsent).mockResolvedValue({ ...first, state: "revoked" });
    wrap(<Consents />);
    await userEvent.click((await screen.findAllByRole("button", { name: /Thu hồi đồng thuận của/ }))[0]);
    const dialog = screen.getByRole("dialog", { name: "Thu hồi đồng thuận?" });
    expect(within(dialog).getByText(/vẫn có thể xem dữ liệu theo các đồng thuận khác/)).toBeTruthy();
    await userEvent.click(within(dialog).getByRole("button", { name: "Thu hồi" }));
    expect(await screen.findByText(/Đã thu hồi một đồng thuận.*vẫn có thể xem/)).toBeTruthy();
  });

  it("omits active choices from the grant dialog and describes suggestions by data type", async () => {
    const missing = { ...option, id: "other", capabilityId: "urn:other", shares: "Đơn thuốc" };
    vi.mocked(getConsents).mockResolvedValue([consent({ whoAppId: option.consumerAppId, capabilityId: option.capabilityId })]);
    vi.mocked(getOptions).mockResolvedValue([option, missing]);
    wrap(<Consents />);
    expect(await screen.findByText(/những loại dữ liệu được liệt kê/)).toBeTruthy();
    expect(screen.queryByText(/chưa được xem dữ liệu nào/)).toBeNull();
    await userEvent.click(screen.getByRole("button", { name: "Cho phép thêm" }));
    const select = within(screen.getByLabelText("Nơi và loại dữ liệu"));
    expect(select.getByRole("option", { name: "Bệnh viện xem đơn thuốc" })).toBeTruthy();
    expect(select.queryByRole("option", { name: "Bệnh viện xem danh sách dị ứng" })).toBeNull();
  });

  it("does not offer renewal when the consent has plenty of time", async () => {
    vi.mocked(getConsents).mockResolvedValue([consent({ capabilityId: "urn:y" })]);
    vi.mocked(getOptions).mockResolvedValue([option]);
    wrap(<Consents />);
    await screen.findByText("Bệnh viện Đà Nẵng");
    expect(screen.queryByRole("button", { name: /Gia hạn/ })).toBeNull();
  });

  it("grants every item of a bundle after the person reviews it", async () => {
    const referral = { ...option, id: "junctura-hospital:referral-summary", capabilityId: "urn:ref", capabilitySlug: "referral-summary", shares: "Hồ sơ chuyển tuyến từ trạm y tế", purposes: [{ value: "referral_intake", label: "Để tiếp nhận chuyển tuyến" }] };
    const allergy = { ...option, id: "junctura-hospital:allergy-list", capabilityId: "urn:al" };
    vi.mocked(getConsents).mockResolvedValue([]);
    vi.mocked(getOptions).mockResolvedValue([referral, allergy]);
    vi.mocked(grantConsent).mockClear();
    vi.mocked(grantConsent).mockResolvedValue(consent());
    wrap(<Consents />);
    await userEvent.click(await screen.findByRole("button", { name: /Xem gói Đi khám ở bệnh viện/ }));
    expect(screen.getByText(/Để tiếp nhận chuyển tuyến/)).toBeTruthy();
    expect(vi.mocked(grantConsent)).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole("button", { name: "Đồng ý cho phép" }));
    await waitFor(() => expect(vi.mocked(grantConsent)).toHaveBeenCalledTimes(2));
    expect(vi.mocked(grantConsent)).toHaveBeenCalledWith(expect.anything(), { optionId: "junctura-hospital:referral-summary", purposes: ["referral_intake"], days: 30 });
  });

  it("grants a consent with the chosen purposes and duration", async () => {
    vi.mocked(getConsents).mockResolvedValue([]);
    vi.mocked(getOptions).mockResolvedValue([option]);
    vi.mocked(grantConsent).mockResolvedValue(consent());
    wrap(<Consents />);
    expect(await screen.findByText("Chưa có nơi nào được phép xem")).toBeTruthy();
    await userEvent.click(screen.getAllByRole("button", { name: /Cho phép thêm/ })[0]);
    await userEvent.selectOptions(screen.getByLabelText("Nơi và loại dữ liệu"), option.id);
    await userEvent.click(screen.getByLabelText("Để phát thuốc"));
    await userEvent.selectOptions(screen.getByLabelText("Trong bao lâu"), "180");
    await userEvent.click(screen.getByRole("button", { name: "Đồng ý cho phép" }));
    await waitFor(() => expect(vi.mocked(grantConsent)).toHaveBeenCalledWith(expect.anything(), { optionId: option.id, purposes: ["treatment"], days: 180 }));
  });

  it("offers places that have no consent yet and opens the form with that choice", async () => {
    vi.mocked(getConsents).mockResolvedValue([]);
    vi.mocked(getOptions).mockResolvedValue([option]);
    vi.mocked(grantConsent).mockResolvedValue(consent());
    wrap(<Consents />);
    await userEvent.click(await screen.findByRole("button", { name: /Cho phép Bệnh viện xem danh sách dị ứng/ }));
    expect((screen.getByLabelText("Nơi và loại dữ liệu") as HTMLSelectElement).value).toBe(option.id);
    await userEvent.click(screen.getByRole("button", { name: "Đồng ý cho phép" }));
    await waitFor(() => expect(vi.mocked(grantConsent)).toHaveBeenCalledWith(expect.anything(), { optionId: option.id, purposes: ["treatment", "dispensing"], days: 90 }));
  });

  it("will not send a grant with no purpose chosen", async () => {
    vi.mocked(getConsents).mockResolvedValue([]);
    vi.mocked(getOptions).mockResolvedValue([option]);
    wrap(<Consents />);
    await userEvent.click((await screen.findAllByRole("button", { name: /Cho phép thêm/ }))[0]);
    await userEvent.selectOptions(screen.getByLabelText("Nơi và loại dữ liệu"), option.id);
    await userEvent.click(screen.getByLabelText("Để điều trị"));
    await userEvent.click(screen.getByLabelText("Để phát thuốc"));
    await userEvent.click(screen.getByRole("button", { name: "Đồng ý cho phép" }));
    expect(await screen.findByText("Chọn ít nhất một mục đích.")).toBeTruthy();
    expect(vi.mocked(grantConsent)).not.toHaveBeenCalled();
  });

  it("says plainly when Junctura cannot be reached instead of showing an empty list", async () => {
    vi.mocked(getConsents).mockRejectedValue(new ApiError(503, "x", { error: "junctura-unreachable" }));
    vi.mocked(getOptions).mockResolvedValue([]);
    wrap(<Consents />);
    expect(await screen.findByText(/Chưa kết nối được với Junctura/)).toBeTruthy();
    expect(screen.queryByText("Chưa có nơi nào được phép xem")).toBeNull();
  });

  it("ends the session when the token is no longer accepted", async () => {
    vi.mocked(getConsents).mockRejectedValue(new ApiError(401, "x"));
    vi.mocked(getOptions).mockResolvedValue([]);
    const expire = vi.fn();
    wrap(<Consents />, { expire });
    await waitFor(() => expect(expire).toHaveBeenCalled());
  });
});

describe("who has looked", () => {
  it("shows each access with the place, the purpose and how it ended", async () => {
    vi.mocked(getAccess).mockResolvedValue({ truncated: false, generatedAt: "", entries: [
      entry({ id: "old", at: new Date(Date.now() - 3 * 86_400_000).toISOString(), who: "Nhà thuốc", outcome: "blocked", purposeLabel: "Để phát thuốc" }), entry(),
    ] });
    wrap(<Access />);
    expect(await screen.findByText(/Nhà thuốc xin xem/)).toBeTruthy();
    expect(screen.getByText(/Bệnh viện Đà Nẵng xem danh sách dị ứng/)).toBeTruthy();
    expect(screen.getByText(/Bị chặn hoặc không thành công/)).toBeTruthy();
    expect(screen.getByText(/Nội dung đã xem không được lưu ở đây/)).toBeTruthy();
  });
  it("lets the person mark a look they do not recognise, and shows what to do next", async () => {
    vi.mocked(getAccess).mockResolvedValue({ truncated: false, generatedAt: "", entries: [entry()] });
    vi.mocked(flagAccess).mockResolvedValue({ id: "e1", flagged: true });
    wrap(<Access />);
    await userEvent.click(await screen.findByRole("button", { name: /Tôi không nhận ra lần xem của Bệnh viện Đà Nẵng/ }));
    await waitFor(() => expect(vi.mocked(flagAccess)).toHaveBeenCalledWith(expect.anything(), "e1"));
    expect(await screen.findByText(/Bạn không nhận ra lần xem này/)).toBeTruthy();
    expect(screen.getByRole("link", { name: "Mở Đồng thuận" }).getAttribute("href")).toBe("/dong-thuan");
    expect(screen.getAllByText("Đã đánh dấu").length).toBeGreaterThan(0);
  });
  it("takes the mark back", async () => {
    vi.mocked(getAccess).mockResolvedValue({ truncated: false, generatedAt: "", entries: [entry({ flagged: true })] });
    vi.mocked(unflagAccess).mockResolvedValue({ id: "e1", flagged: false });
    wrap(<Access />);
    await userEvent.click(await screen.findByRole("button", { name: /Bỏ đánh dấu lần xem của Bệnh viện Đà Nẵng/ }));
    await waitFor(() => expect(vi.mocked(unflagAccess)).toHaveBeenCalledWith(expect.anything(), "e1"));
    expect(await screen.findByRole("button", { name: /Tôi không nhận ra lần xem/ })).toBeTruthy();
  });
  it("does not offer the mark on a request that was refused", async () => {
    vi.mocked(getAccess).mockResolvedValue({ truncated: false, generatedAt: "", entries: [entry({ outcome: "blocked" })] });
    wrap(<Access />);
    await screen.findByText(/xin xem/);
    expect(screen.queryByRole("button", { name: /Tôi không nhận ra/ })).toBeNull();
  });
  it("narrows to one place", async () => {
    vi.mocked(getAccess).mockResolvedValue({ truncated: false, generatedAt: "", entries: [entry(), entry({ id: "e2", who: "Nhà thuốc" })] });
    wrap(<Access />);
    await screen.findByText(/Nhà thuốc xem/);
    await userEvent.selectOptions(screen.getByLabelText("Nơi xem"), "Nhà thuốc");
    expect(screen.queryByText(/Bệnh viện Đà Nẵng xem/)).toBeNull();
    expect(screen.getByText(/Nhà thuốc xem/)).toBeTruthy();
  });
  it("tells the person when nobody has looked", async () => {
    vi.mocked(getAccess).mockResolvedValue({ truncated: false, generatedAt: "", entries: [] });
    wrap(<Access />);
    expect(await screen.findByText("Không có lần truy cập nào")).toBeTruthy();
  });
  it("keeps the log visible and explains that marks could not load", async () => {
    history.replaceState(null, "", "/ai-da-xem?flagged=1");
    const log = { truncated: false, generatedAt: "", entries: [entry()], flagsUnavailable: true };
    vi.mocked(getAccess).mockResolvedValue(log);
    wrap(<Access />);
    expect(await screen.findByText("Chưa tải được các lượt đã đánh dấu")).toBeTruthy();
    expect(screen.getByText(/Bệnh viện Đà Nẵng xem/)).toBeTruthy();
    expect((screen.getByRole("checkbox", { name: "Đã đánh dấu" }) as HTMLInputElement).disabled).toBe(true);
  });
});

describe("download the access log", () => {
  it("saves exactly the rows on screen as a CSV file, and is disabled when there are none", async () => {
    const created = vi.fn(() => "blob:x");
    URL.createObjectURL = created;
    URL.revokeObjectURL = vi.fn();
    const click = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {});
    vi.mocked(getAccess).mockResolvedValue({ truncated: false, generatedAt: "", entries: [entry(), entry({ id: "e2", who: "Nhà thuốc" })] });
    wrap(<Access />);
    await userEvent.click(await screen.findByRole("button", { name: "Tải nhật ký (CSV)" }));
    expect(created).toHaveBeenCalledTimes(1);
    const blob = (created.mock.calls[0] as unknown as [Blob])[0];
    expect(blob.type).toMatch(/text\/csv/);
    // jsdom has no Blob.text(), so read it the old way.
    const text = await new Promise<string>(resolve => { const reader = new FileReader(); reader.onload = () => resolve(String(reader.result)); reader.readAsText(blob); });
    expect(text).toContain("Nhà thuốc");
    expect(click).toHaveBeenCalled();
    cleanup();
    vi.mocked(getAccess).mockResolvedValue({ truncated: false, generatedAt: "", entries: [] });
    wrap(<Access />);
    expect((await screen.findByRole("button", { name: "Tải nhật ký (CSV)" }) as HTMLButtonElement).disabled).toBe(true);
    click.mockRestore();
  });
});

describe("emergency", () => {
  it("lists emergency accesses with their review state", async () => {
    const justification = "Người bệnh cần được xử trí khẩn cấp.";
    const withReason = { ...entry({ emergency: true, review: "pending" }), justification };
    vi.mocked(getEmergency).mockResolvedValue([withReason, entry({ id: "e9", who: "Bệnh viện B", emergency: true, review: "unjustified" })]);
    wrap(<Emergency />);
    expect(await screen.findByText("Đang chờ cơ quan quản lý rà soát")).toBeTruthy();
    expect(screen.getByText("Đã rà soát: không hợp lý")).toBeTruthy();
    expect(screen.getAllByText("Lý do truy cập cấp cứu")).toHaveLength(1);
    expect(screen.getByText(justification)).toBeTruthy();
  });
  it("is calm when there is none", async () => {
    vi.mocked(getEmergency).mockResolvedValue([]);
    wrap(<Emergency />);
    expect(await screen.findByText("Chưa có lần truy cập cấp cứu nào")).toBeTruthy();
  });
});

describe("overview", () => {
  it("keeps the consent summary available and retries the access log", async () => {
    vi.mocked(getOverview).mockResolvedValueOnce({
      accessUnavailable: true, activeConsents: 1, parties: 1, expiringSoon: [],
      places: [{ who: "Bệnh viện Đà Nẵng", consents: [consent()] }], lines: [],
    }).mockResolvedValueOnce(emptyOverview);
    wrap(<Overview />);
    expect(await screen.findByText("Chưa tải được nhật ký truy cập")).toBeTruthy();
    expect(screen.getByText("Bệnh viện Đà Nẵng")).toBeTruthy();
    expect(screen.queryByText("Chưa có lần truy cập nào")).toBeNull();

    await userEvent.click(screen.getByRole("button", { name: "Thử lại" }));
    expect(await screen.findByText("Chưa có lần truy cập nào")).toBeTruthy();
  });

  it("flags emergency accesses waiting for review and shows the sentences", async () => {
    vi.mocked(getOverview).mockResolvedValue({ activeConsents: 2, parties: 2, accessLast30Days: 5, pendingEmergency: 1, lastAccess: entry(), expiringSoon: [consent()], places: [{ who: "Bệnh viện Đà Nẵng", consents: [consent()] }], daily: [{ date: "2026-11-19", count: 2, blocked: 1 }, { date: "2026-11-20", count: 0, blocked: 0 }], recent: [entry()], lines: ["Hiện có 2 nơi được phép xem dữ liệu của bạn."],
      flagged: 1, month: { month: "2026-11", label: "11/2026", looks: 3, places: 2, previousLooks: 1, blocked: 1, emergency: 0, granted: 1, revoked: 0, topPlace: { who: "Bệnh viện Đà Nẵng", count: 2 }, lines: ["Tháng 11/2026 có 3 lượt truy cập dữ liệu của bạn từ 2 nơi.", "Nhiều hơn tháng trước (1 lượt)."] } });
    wrap(<Overview />);
    expect(await screen.findByText("1 lần truy cập cấp cứu đang chờ rà soát")).toBeTruthy();
    expect(screen.getByText(/xem lý do ở mục Cấp cứu nếu có/)).toBeTruthy();
    expect(screen.getByRole("link", { name: "Xem chi tiết" }).getAttribute("href")).toBe("/cap-cuu");
    expect(screen.getByText("Hiện có 2 nơi được phép xem dữ liệu của bạn.")).toBeTruthy();
    expect(screen.getByText("Ai đang được xem dữ liệu của bạn")).toBeTruthy();
    expect(screen.getByText("Gần đây")).toBeTruthy();
    expect(screen.getByRole("img", { name: /tổng 2, trong đó 1 bị chặn/ })).toBeTruthy();
  });

  it("reminds the person of looks they marked", async () => {
    const old = new Date(Date.now() - 45 * 86_400_000).toISOString();
    vi.mocked(getAccess).mockResolvedValue({ truncated: false, generatedAt: "", entries: [
      entry({ id: "older", at: old, flagged: true }), entry({ who: "Nhà thuốc" }),
    ] });
    renderSignedInApp({ ...emptyOverview, flagged: 1 });
    await userEvent.click(await screen.findByRole("link", { name: "Xem lại" }));
    expect(await screen.findByText(/Bệnh viện Đà Nẵng xem danh sách dị ứng/)).toBeTruthy();
    const filter = screen.getByRole("checkbox", { name: "Đã đánh dấu" }) as HTMLInputElement;
    expect(filter.checked).toBe(true);
    expect(screen.queryByText(/Nhà thuốc xem/)).toBeNull();
    await userEvent.click(filter);
    expect(screen.getByText(/Nhà thuốc xem/)).toBeTruthy();
  });
  it("continues showing the summary if saved marks could not load", async () => {
    const overview = { ...emptyOverview, flagsUnavailable: true };
    vi.mocked(getOverview).mockResolvedValue(overview);
    wrap(<Overview />);
    expect(await screen.findByText("Chưa tải được các lượt đã đánh dấu")).toBeTruthy();
    expect(screen.getByText("Ai đang được xem dữ liệu của bạn")).toBeTruthy();
  });
  it("tells the month in plain sentences and says it is not made by AI", async () => {
    vi.mocked(getOverview).mockResolvedValue({ activeConsents: 0, parties: 0, accessLast30Days: 0, pendingEmergency: 0, lastAccess: null, expiringSoon: [], places: [], daily: [], recent: [], lines: [],
      flagged: 0, month: { month: "2026-11", label: "11/2026", looks: 0, places: 0, previousLooks: 0, blocked: 0, emergency: 0, granted: 0, revoked: 0, topPlace: null, lines: ["Tháng 11/2026 chưa có ai truy cập dữ liệu của bạn."] } });
    wrap(<Overview />);
    expect(await screen.findByText("Tháng 11/2026 của bạn")).toBeTruthy();
    expect(screen.getByText("Tháng 11/2026 chưa có ai truy cập dữ liệu của bạn.")).toBeTruthy();
    expect(screen.getByText(/không dùng AI/)).toBeTruthy();
  });
});

describe("my information", () => {
  const profile = { contactName: "", contactPhone: "", bloodType: "", note: "", updatedAt: null, patientCode: "P0001", recordId: null };
  const provenance = { consoleUrl: "https://console.example.test/", ownerAppId: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa" };

  it("shows the code to hand to a clinic and saves what the person wrote", async () => {
    vi.mocked(getProfile).mockResolvedValue(profile);
    vi.mocked(saveProfile).mockResolvedValue({ ...profile, contactName: "Lan", updatedAt: "2026-11-20T10:00:00.000Z" });
    wrap(<Profile />);
    expect(await screen.findByText("P0001")).toBeTruthy();
    await userEvent.type(screen.getByLabelText("Người liên hệ khi khẩn cấp"), "Lan");
    await userEvent.click(screen.getByRole("button", { name: "Lưu" }));
    await waitFor(() => expect(vi.mocked(saveProfile)).toHaveBeenCalledWith(expect.anything(), expect.objectContaining({ contactName: "Lan" })));
  });

  it("links to the core profile record and follows the id returned by a save", async () => {
    vi.mocked(getProfile).mockResolvedValue({ ...profile, recordId: "core-profile/1" });
    vi.mocked(saveProfile).mockResolvedValue({ ...profile, recordId: "core-profile/2", updatedAt: "2026-11-20T10:00:00.000Z" });
    wrap(<Profile provenance={provenance} />);
    const link = await screen.findByRole("link", { name: "Xem nguồn gốc của core-profile/1" });
    expect(link.getAttribute("href")).toBe("https://console.example.test/#/lineage?ownerAppId=aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa&collection=myhealth_profile&id=core-profile%2F1");
    await userEvent.click(screen.getByRole("button", { name: "Lưu" }));
    expect((await screen.findByRole("link", { name: "Xem nguồn gốc của core-profile/2" })).getAttribute("href")).toContain("&id=core-profile%2F2");
  });

  it.each([
    { provenance: { ...provenance, consoleUrl: "" }, recordId: "core-profile/1" },
    { provenance: { ...provenance, ownerAppId: "" }, recordId: "core-profile/1" },
    { provenance: null, recordId: "core-profile/1" },
    { provenance, recordId: null },
  ])("hides the provenance link with incomplete settings or no saved record (%#)", async ({ provenance, recordId }) => {
    vi.mocked(getProfile).mockResolvedValue({ ...profile, recordId });
    wrap(<Profile provenance={provenance} />);
    await screen.findByRole("button", { name: "Lưu" });
    expect(screen.queryByRole("link", { name: /Xem nguồn gốc/ })).toBeNull();
  });

  it("shows the server's field messages", async () => {
    vi.mocked(getProfile).mockResolvedValue(profile);
    vi.mocked(saveProfile).mockRejectedValue(new ApiError(422, "x", { error: "invalid", fields: { contactPhone: "Số điện thoại không đúng định dạng." } }));
    wrap(<Profile />);
    await userEvent.click(await screen.findByRole("button", { name: "Lưu" }));
    expect(await screen.findByText("Số điện thoại không đúng định dạng.")).toBeTruthy();
  });
});

describe("public pages and navigation", () => {
  it("restores Đồng thuận after exchanging the SSO callback", async () => {
    const { settings, me } = session();
    history.replaceState(null, "", "/?code=demo-code&state=demo-state");
    sessionStorage.setItem("myhealth.pending", JSON.stringify({ verifier: "v", state: "demo-state", returnTo: "/dong-thuan" }));
    vi.mocked(getConfig).mockResolvedValue({ ...settings, provenance: null });
    vi.mocked(getMe).mockResolvedValue(me);
    vi.mocked(getOptions).mockResolvedValue([]);
    vi.mocked(getConsents).mockResolvedValue([]);
    const exchange = vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response(JSON.stringify({ access_token: "test", expires_in: 60 })));

    render(<DisplayPrefsProvider><ToastProvider><App /></ToastProvider></DisplayPrefsProvider>);

    expect(await screen.findByRole("heading", { name: "Đồng thuận" })).toBeTruthy();
    expect(location.pathname).toBe("/dong-thuan");
    expect(location.search).toBe("");
    expect(exchange).toHaveBeenCalledTimes(1);
    expect(getOverview).not.toHaveBeenCalled();
  });

  it("landing promises what MyHealth is for and starts sign-in", async () => {
    const onSignIn = vi.fn();
    render(<Landing onSignIn={onSignIn} />);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toMatch(/quyết định ai được xem/);
    await userEvent.click(screen.getAllByRole("button", { name: /Đăng nhập/ })[0]);
    expect(onSignIn).toHaveBeenCalled();
  });
  it("sign-in page explains a failed attempt", () => {
    render(<SignInPage product="MyHealth" onSignIn={() => {}} onBack={() => {}} message="Phiên đăng nhập đã hết hạn." />);
    expect(within(document.body).getByText("Phiên đăng nhập đã hết hạn.")).toBeTruthy();
  });
  it("the navigation has the six areas and marks the current one", () => {
    expect(NAV.map(item => item.id)).toEqual(["/", "/ai-da-xem", "/thong-tin", "/dong-thuan", "/cap-cuu", "/cai-dat"]);
    expect(currentNav("/dong-thuan")).toBe("/dong-thuan");
    expect(currentNav("/khong-co")).toBe("");
  });
  it("opens the patient QR from the mobile bar and keeps emergency and settings under More", async () => {
    vi.mocked(getProfile).mockResolvedValue({ contactName: "", contactPhone: "", bloodType: "", note: "", updatedAt: null, patientCode: "P0001", recordId: null });
    renderSignedInApp();
    const mobile = within(await screen.findByRole("navigation", { name: "Điều hướng điện thoại" }));
    expect(mobile.getAllByRole("button").map(button => button.textContent)).toEqual(["Tổng quan", "Ai đã xem", "Của tôi", "Thêm"]);
    await userEvent.click(mobile.getByRole("button", { name: "Của tôi" }));
    expect(await screen.findByRole("img", { name: "Mã QR của mã người bệnh P0001" })).toBeTruthy();
    await userEvent.click(mobile.getByRole("button", { name: "Thêm" }));
    const more = within(screen.getByRole("dialog", { name: "Thêm chức năng" }));
    expect(more.getByRole("button", { name: "Cấp cứu" })).toBeTruthy();
    expect(more.getByRole("button", { name: "Cài đặt" })).toBeTruthy();
  });
});
