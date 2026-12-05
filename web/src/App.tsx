// SPDX-FileCopyrightText: 2026 Junctura Contributors
// SPDX-License-Identifier: Apache-2.0
import { AppShell, Badge, Button, Dialog, ErrorState, PermissionState, SignInPage, Skeleton, type NavItem } from "@junctura/health-ui";
import { ClipboardCheck, Ellipsis, Eye, Home, Settings as Cog, Siren, UserRound } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Access } from "./Access";
import { ApiError, getConfig, getMe } from "./api";
import { buildLogoutUrl, clearSession, completeLogin, loadSession, startLogin } from "./auth";
import { Consents } from "./Consents";
import { Emergency } from "./Emergency";
import { Landing } from "./Landing";
import { Overview } from "./Overview";
import { Profile } from "./Profile";
import { navigate, useLocation } from "./router";
import { NotFound, SessionProvider } from "./session";
import { Settings } from "./Settings";
import type { Me, PublicConfig } from "./types";

type State =
  | { kind: "loading" }
  | { kind: "signed-out"; message?: string; loginFailed?: boolean }
  | { kind: "forbidden" }
  | { kind: "ready"; me: Me }
  | { kind: "error" };

const icon = (Icon: typeof Home) => <Icon aria-hidden className="size-5" />;
export const NAV: NavItem[] = [
  { id: "/", label: "Tổng quan", icon: icon(Home) },
  { id: "/ai-da-xem", label: "Ai đã xem", icon: icon(Eye) },
  { id: "/thong-tin", label: "Của tôi", icon: icon(UserRound) },
  { id: "/dong-thuan", label: "Đồng thuận", icon: icon(ClipboardCheck) },
  { id: "/cap-cuu", label: "Cấp cứu", icon: icon(Siren) },
  { id: "/cai-dat", label: "Cài đặt", icon: icon(Cog) },
];

export const currentNav = (path: string) => NAV.find(item => item.id === path)?.id ?? "";

function MobileNav({ current, onNavigate }: { current: string; onNavigate: (id: string) => void }) {
  const [moreOpen, setMoreOpen] = useState(false);
  const more = NAV.slice(3);
  const tabClass = "flex min-h-14 flex-1 cursor-pointer flex-col items-center justify-center gap-0.5 px-1 text-xs font-medium text-ink-2 aria-[current=page]:text-brand";
  return (
    <>
      <nav aria-label="Điều hướng điện thoại" className="fixed inset-x-0 bottom-0 z-30 flex border-t border-line bg-surface md:hidden print:hidden">
        {NAV.slice(0, 3).map(item => (
          <button key={item.id} type="button" className={tabClass} aria-current={item.id === current ? "page" : undefined} onClick={() => onNavigate(item.id)}>
            {item.icon}{item.label}
          </button>
        ))}
        <button type="button" className={tabClass} aria-haspopup="dialog" aria-expanded={moreOpen} aria-current={more.some(item => item.id === current) ? "page" : undefined} onClick={() => setMoreOpen(true)}>
          {icon(Ellipsis)}Thêm
        </button>
      </nav>
      <Dialog open={moreOpen} title="Thêm chức năng" onClose={() => setMoreOpen(false)}>
        <ul className="space-y-1">{more.map(item => (
          <li key={item.id}>
            <button type="button" className="flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-lg px-3 text-left hover:bg-surface-2 aria-[current=page]:text-brand"
              aria-current={item.id === current ? "page" : undefined} onClick={() => { setMoreOpen(false); onNavigate(item.id); }}>
              {item.icon}{item.label}
            </button>
          </li>
        ))}</ul>
      </Dialog>
    </>
  );
}

export function App() {
  const [config, setConfig] = useState<PublicConfig | null>(null);
  const [state, setState] = useState<State>({ kind: "loading" });
  const { path, search } = useLocation();
  const settings = useMemo(() => (config ? { issuer: config.issuer, clientId: config.clientId } : null), [config]);
  const expire = useCallback(() => { clearSession(); setState({ kind: "signed-out", message: "Phiên đăng nhập đã hết hạn." }); }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const loaded = await getConfig();
        if (cancelled) return;
        setConfig(loaded);
        const oidc = { issuer: loaded.issuer, clientId: loaded.clientId };
        let signedIn = loadSession() !== null;
        const callback = new URLSearchParams(location.search);
        if (callback.has("code") || callback.has("error")) {
          try {
            const returnTo = await completeLogin(oidc, location.search);
            signedIn = returnTo !== null;
            history.replaceState(null, "", returnTo ?? "/");
            dispatchEvent(new PopStateEvent("popstate"));
          } catch {
            if (cancelled) return;
            clearSession();
            history.replaceState(null, "", "/");
            return setState({ kind: "signed-out", message: "Đăng nhập không thành công. Hãy thử lại.", loginFailed: true });
          }
        }
        if (!signedIn) return setState({ kind: "signed-out" });
        const me = await getMe(oidc);
        if (!cancelled) setState({ kind: "ready", me });
      } catch (error) {
        if (cancelled) return;
        if (error instanceof ApiError && error.status === 403) setState({ kind: "forbidden" });
        else if (error instanceof ApiError && error.status === 401) { clearSession(); setState({ kind: "signed-out" }); }
        else setState({ kind: "error" });
      }
    })();
    return () => { cancelled = true; };
  }, []);

  const signOut = () => {
    if (!settings) return;
    const idToken = loadSession()?.idToken;
    clearSession();
    location.assign(buildLogoutUrl(settings, `${location.origin}/`, idToken));
  };

  if (state.kind === "loading") return <div className="mx-auto max-w-3xl p-8"><Skeleton lines={4} /></div>;
  if (state.kind === "error") return <div className="mx-auto max-w-xl p-8"><ErrorState onRetry={() => location.reload()}>Không kết nối được máy chủ MyHealth hoặc Junctura. Thử lại sau.</ErrorState></div>;
  if (state.kind === "forbidden") {
    return (
      <div className="mx-auto flex max-w-xl flex-col items-center gap-4 p-8">
        <PermissionState>Tài khoản này không phải tài khoản người bệnh nên không dùng được MyHealth.</PermissionState>
        <Button variant="secondary" onClick={signOut}>Đổi tài khoản</Button>
      </div>
    );
  }
  if (state.kind === "signed-out") {
    const signIn = () => {
      if (!settings) return;
      startLogin(settings).catch(() => setState({ kind: "signed-out", message: "Không bắt đầu được quá trình đăng nhập. Hãy thử lại." }));
    };
    if (state.message) {
      return <SignInPage signInLabel="Đăng nhập" product="MyHealth" subtitle="Đăng nhập bằng tài khoản Junctura của bạn." onSignIn={signIn} onBack={() => { setState({ kind: "signed-out" }); navigate("/"); }} message={state.message}
        note={state.loginFailed ? <Button variant="secondary" onClick={signOut}>Đổi tài khoản</Button> : "Mật khẩu chỉ nhập trên trang của Junctura."} />;
    }
    return <Landing onSignIn={signIn} />;
  }

  let page;
  if (path === "/") page = <Overview />;
  else if (path === "/dong-thuan") page = <Consents />;
  else if (path === "/ai-da-xem") page = <Access key={search} />;
  else if (path === "/cap-cuu") page = <Emergency />;
  else if (path === "/thong-tin") page = <Profile provenance={config?.provenance} />;
  else if (path === "/cai-dat") page = <Settings />;
  else page = <NotFound />;
  const current = currentNav(path);

  return (
    <SessionProvider value={{ settings: settings!, me: state.me, expire, signOut }}>
      {/* AppShell puts four destinations in its bottom bar before adding the overflow menu. */}
      <div className="[&>div>nav]:hidden">
        <AppShell product="MyHealth" nav={NAV} current={current} onNavigate={navigate}
          status={<Badge tone="neutral">Bản demo · dữ liệu giả lập</Badge>}
          user={{ name: state.me.displayName, role: "Người bệnh" }} onSignOut={signOut}>
          {page}
        </AppShell>
      </div>
      <MobileNav current={current} onNavigate={navigate} />
    </SessionProvider>
  );
}
