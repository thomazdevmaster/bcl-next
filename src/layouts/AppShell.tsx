"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";

import { RegistrationUpdateButton } from "@/components/auth/RegistrationUpdateButton";
import { LegalFooterLinks } from "@/components/public/LegalFooterLinks";
import { BrandLogo } from "@/components/shared/BrandLogo";
import { UserAvatar } from "@/components/auth/UserAvatar";
import { needsRegistrationRenewalStatus } from "@/domains/associates/registrationStatus";
import { useMinorsWithoutGuardianAttention } from "@/domains/associates/useMinorsWithoutGuardianAttention";
import { NotificationBellStack } from "@/components/notifications/NotificationBellStack";
import { NotificationInbox } from "@/components/notifications/NotificationInbox";
import { PushPermissionPromptDialog } from "@/components/notifications/PushPermissionPromptDialog";
import { LegalReacceptanceDialog } from "@/components/auth/LegalReacceptanceDialog";
import { useLegalReacceptanceGate } from "@/components/auth/useLegalReacceptanceGate";
import { usePushPermissionOnLogin } from "@/components/notifications/usePushPermissionOnLogin";
import { WhatsAppConsentPromptDialog } from "@/components/notifications/WhatsAppConsentPromptDialog";
import { useWhatsAppConsentOnLogin } from "@/components/notifications/useWhatsAppConsentOnLogin";
import { useMyPendenciesCount } from "@/components/pendencies/useMyPendenciesCount";
import { useUnreadNotifications } from "@/components/notifications/useUnreadNotifications";
import { useTheme } from "@/contexts/ThemeContext";
import { can } from "@/core/auth/permissions";
import { roleLabels } from "@/core/auth/roles";
import {
  type AuthenticatedNavGroup,
  type NavItem,
  getAuthenticatedNavGroups,
  titleForPath,
} from "@/core/navigation/menus";
import { UNREAD_COUNT_CHANGED_EVENT } from "@/domains/notifications/api";
import { PENDENCIES_CHANGED_EVENT } from "@/domains/pendencies/types";

import { useAuth } from "../contexts/AuthContext";

function applyNavBadges(
  groups: AuthenticatedNavGroup[],
  pendingCount: number,
  guardianPendingAttention: boolean,
): AuthenticatedNavGroup[] {
  const decorate = (items: NavItem[]) =>
    items.map((item) => {
      if (item.href === "/minhas-pendencias") {
        return {
          ...item,
          badgeCount: pendingCount > 0 ? pendingCount : null,
        };
      }
      if (item.href === "/gestao/associados") {
        return {
          ...item,
          attentionDot: guardianPendingAttention || undefined,
        };
      }
      return item;
    });
  return groups.map((group) => ({
    ...group,
    items: decorate(group.items),
  }));
}

function formatSidebarCount(count: number): string {
  return count > 99 ? "99+" : String(count);
}

function navItemShowsAttentionDot(item: NavItem): boolean {
  const badge = item.badgeCount != null && item.badgeCount > 0 ? item.badgeCount : 0;
  return Boolean(item.attentionDot && badge === 0);
}

function navItemAriaLabel(item: NavItem): string {
  const badge = item.badgeCount != null && item.badgeCount > 0 ? item.badgeCount : 0;
  if (badge > 0) return `${item.label}, ${badge} pendências`;
  if (item.attentionDot) {
    return `${item.label}, pendência de vínculo com responsável`;
  }
  return item.label;
}

function NavItemLabel({ item, className = "text-sm" }: { item: NavItem; className?: string }) {
  return (
    <span className={`inline-flex min-w-0 items-center gap-2 ${className}`}>
      <span className="truncate">{item.label}</span>
      {navItemShowsAttentionDot(item) ? (
        <span
          className="size-2.5 shrink-0 rounded-full bg-[var(--destructive)]"
          aria-hidden
        />
      ) : null}
    </span>
  );
}

/** Contador sobre o ícone, no mesmo estilo do sino de notificações. */
function SidebarNavIcon({
  icon,
  count = 0,
  attentionDot = false,
  className = "text-2xl",
}: {
  icon: string;
  count?: number;
  attentionDot?: boolean;
  className?: string;
}) {
  return (
    <span
      className="relative inline-flex h-6 w-6 shrink-0 items-center justify-center"
      aria-hidden
    >
      <span className={`material-icons ${className} leading-none`}>{icon}</span>
      {count > 0 ? (
        <span className="absolute -right-2 -top-2 inline-flex min-h-5 min-w-5 items-center justify-center rounded-full border-2 border-[var(--sidebar-bg)] bg-[var(--destructive)] px-1 text-[10px] font-bold leading-none text-white">
          {formatSidebarCount(count)}
        </span>
      ) : attentionDot ? (
        <span className="absolute -right-0.5 -top-0.5 size-2.5 rounded-full border-2 border-[var(--sidebar-bg)] bg-[var(--destructive)]" />
      ) : null}
    </span>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const [desktop, setDesktop] = useState(false);
  const [sidenavCollapsed, setSidenavCollapsed] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [desktopUserMenuOpen, setDesktopUserMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [navSectionsOpen, setNavSectionsOpen] = useState<
    Record<string, boolean>
  >({ secretaria: true, gestao: true });
  const desktopAccountRef = useRef<HTMLButtonElement>(null);
  const desktopNotificationsRef = useRef<HTMLButtonElement>(null);
  const mobileNotificationsRef = useRef<HTMLButtonElement>(null);
  const notificationReturnFocusRef = useRef<HTMLButtonElement | null>(null);
  const pathname = usePathname() ?? "/";
  const router = useRouter();
  const isActiveRoute = (to: string) =>
    pathname === to || (to !== "/" && pathname.startsWith(to));
  const auth = useAuth();
  const { theme, setTheme } = useTheme();
  const {
    count: pendenciesCount,
    refreshCount: refreshPendenciesCount,
  } = useMyPendenciesCount(
    auth.isHydrated &&
      auth.isLoggedIn &&
      can(auth.roles, "pendencies", "read", auth.permissions),
    auth.user?.id,
  );
  const guardianAttentionEnabled =
    auth.isHydrated &&
    auth.isLoggedIn &&
    (can(auth.roles, "associates", "read", auth.permissions) ||
      can(auth.roles, "associates", "update", auth.permissions) ||
      can(auth.roles, "users", "approve", auth.permissions));
  const { hasAttention: guardianPendingAttention } =
    useMinorsWithoutGuardianAttention(guardianAttentionEnabled);
  const navGroups = useMemo(
    () =>
      applyNavBadges(
        getAuthenticatedNavGroups(auth.roles, auth.permissions),
        pendenciesCount,
        guardianPendingAttention,
      ),
    [auth.roles, auth.permissions, pendenciesCount, guardianPendingAttention],
  );
  const {
    count: unreadCount,
    countError: unreadCountError,
    refreshCount: refreshUnreadCount,
    newAlert: newNotificationAlert,
    dismissNewAlert: dismissNewNotificationAlert,
  } = useUnreadNotifications(auth.isHydrated && auth.isLoggedIn, auth.user?.id);
  const legalReaccept = useLegalReacceptanceGate(
    auth.isHydrated && auth.isLoggedIn,
  );
  const postLoginPromptsEnabled =
    auth.isHydrated && auth.isLoggedIn && !legalReaccept.open;
  const whatsAppConsent = useWhatsAppConsentOnLogin(postLoginPromptsEnabled);
  const pushPrompt = usePushPermissionOnLogin(
    postLoginPromptsEnabled && !whatsAppConsent.open,
  );

  const openNotificationsInbox = () => {
    dismissNewNotificationAlert();
    notificationReturnFocusRef.current =
      desktop && !sidenavCollapsed
        ? desktopNotificationsRef.current
        : mobileNotificationsRef.current;
    setDesktopUserMenuOpen(false);
    setNotificationsOpen(true);
  };

  useEffect(() => {
    const handleUnreadCountChange = () => {
      void refreshUnreadCount();
    };
    window.addEventListener(
      UNREAD_COUNT_CHANGED_EVENT,
      handleUnreadCountChange,
    );
    return () =>
      window.removeEventListener(
        UNREAD_COUNT_CHANGED_EVENT,
        handleUnreadCountChange,
      );
  }, [refreshUnreadCount]);

  useEffect(() => {
    const handlePendenciesChange = () => {
      void refreshPendenciesCount();
    };
    window.addEventListener(PENDENCIES_CHANGED_EVENT, handlePendenciesChange);
    return () =>
      window.removeEventListener(PENDENCIES_CHANGED_EVENT, handlePendenciesChange);
  }, [refreshPendenciesCount]);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 960px)");
    const onMediaChange = () => setDesktop(mq.matches);
    const hydrateState = () => {
      setDesktop(mq.matches);
      setSidenavCollapsed(
        window.localStorage.getItem("app.sidenavCollapsed") === "true",
      );
    };
    const stored = window.localStorage.getItem("app.navSections");
    if (stored) {
      try {
        const parsed = JSON.parse(stored) as Record<string, boolean>;
        setNavSectionsOpen((current) => ({ ...current, ...parsed }));
      } catch {
        /* ignore */
      }
    }
    requestAnimationFrame(hydrateState);
    mq.addEventListener("change", onMediaChange);
    return () => mq.removeEventListener("change", onMediaChange);
  }, []);

  useEffect(() => {
    setNavSectionsOpen((current) => {
      let next = current;
      for (const group of navGroups) {
        if (!group.collapsible) continue;
        const activeInGroup = group.items.some((item) => isActiveRoute(item.href));
        if (activeInGroup && !current[group.id]) {
          next = { ...next, [group.id]: true };
        }
      }
      return next === current ? current : next;
    });
  }, [pathname, navGroups]);

  useEffect(() => {
    if (!auth.isHydrated || !auth.isLoggedIn) return;
    if (auth.user?.mustChangePassword && pathname !== "/alterar-senha") {
      router.replace("/alterar-senha");
      return;
    }
    if (
      auth.user?.needsProfileCompletion &&
      pathname !== "/completar-cadastro"
    ) {
      router.replace("/completar-cadastro");
    }
  }, [
    auth.isHydrated,
    auth.isLoggedIn,
    auth.user?.mustChangePassword,
    auth.user?.needsProfileCompletion,
    pathname,
    router,
  ]);

  useEffect(() => {
    if (!moreOpen || desktop) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMoreOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [moreOpen, desktop]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Element;
      if (userMenuOpen && !target.closest(".user-menu")) {
        setUserMenuOpen(false);
      }
      if (desktopUserMenuOpen && !target.closest(".desktop-user-menu")) {
        setDesktopUserMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [userMenuOpen, desktopUserMenuOpen]);

  const contentMargin = desktop ? (sidenavCollapsed ? 56 : 280) : 0;
  const pageTitle = titleForPath(pathname);
  const showRegistrationUpdate =
    auth.user != null &&
    needsRegistrationRenewalStatus(auth.user.registrationStatus);
  const toggleCollapsed = () => {
    const next = !sidenavCollapsed;
    setSidenavCollapsed(next);
    if (next) setDesktopUserMenuOpen(false);
    localStorage.setItem("app.sidenavCollapsed", String(next));
  };
  const toggleDesktopNotifications = () => {
    dismissNewNotificationAlert();
    notificationReturnFocusRef.current = desktopNotificationsRef.current;
    setDesktopUserMenuOpen(false);
    setNotificationsOpen((open) => !open);
  };

  const toggleNavSection = (sectionId: string) => {
    setNavSectionsOpen((current) => {
      const next = { ...current, [sectionId]: !current[sectionId] };
      localStorage.setItem("app.navSections", JSON.stringify(next));
      return next;
    });
  };

  const isNavSectionExpanded = (group: AuthenticatedNavGroup) =>
    sidenavCollapsed || navSectionsOpen[group.id] !== false;

  const NavLink = ({ item }: { item: NavItem }) => {
    const { href, label, icon, badgeCount } = item;
    const badge =
      badgeCount != null && badgeCount > 0 ? badgeCount : 0;
    return (
      <Link
        href={href}
        className={`relative flex items-center gap-3 px-4 py-3 no-underline hover:no-underline transition-colors ${
          isActiveRoute(href)
            ? "bg-[var(--sidebar-active-bg)] font-semibold text-[var(--sidebar-active-fg)]"
            : "text-[var(--sidebar-fg)] hover:bg-[var(--sidebar-hover-bg)]"
        } ${sidenavCollapsed ? "justify-center px-0" : ""}`}
        title={label}
        aria-label={navItemAriaLabel(item)}
        aria-current={isActiveRoute(href) ? "page" : undefined}
      >
        <SidebarNavIcon
          icon={icon}
          count={badge}
          attentionDot={navItemShowsAttentionDot(item)}
        />
        {!sidenavCollapsed ? <NavItemLabel item={item} /> : null}
      </Link>
    );
  };

  const NavGroupHeading = ({
    group,
    isFirst,
    mobile,
  }: {
    group: AuthenticatedNavGroup;
    isFirst: boolean;
    mobile: boolean;
  }) => {
    if (!group.label.trim()) return null;
    if (mobile || !sidenavCollapsed) {
      return (
        <p
          id={`nav-group-${group.id}`}
          className="px-4 py-2 text-[10px] font-semibold uppercase tracking-wider text-[var(--sidebar-muted)]"
        >
          {group.label}
        </p>
      );
    }
    if (isFirst) return null;
    return (
      <div
        className="mx-2 my-1 h-px bg-[var(--sidebar-divider)]"
        role="presentation"
        aria-hidden
      />
    );
  };

  const renderNavItems = (
    group: AuthenticatedNavGroup,
    items: NavItem[],
    onNavigate: (() => void) | undefined,
    mobile: boolean,
    keyPrefix: string,
    subsectionIndent = false,
  ) =>
    items.map((item) =>
      mobile ? (
        <Link
          key={`${keyPrefix}-${item.href}`}
          href={item.href}
          className={`flex min-h-12 items-center gap-3 text-sm no-underline hover:no-underline ${
            subsectionIndent ? "py-2 pl-7 pr-4" : "px-4"
          } ${
            isActiveRoute(item.href)
              ? "bg-[var(--sidebar-active-bg)] font-semibold text-[var(--sidebar-active-fg)]"
              : "text-[var(--sidebar-fg)] hover:bg-[var(--sidebar-hover-bg)]"
          }`}
          aria-label={navItemAriaLabel(item)}
          aria-current={isActiveRoute(item.href) ? "page" : undefined}
          onClick={onNavigate}
        >
          <SidebarNavIcon
            icon={item.icon}
            count={item.badgeCount ?? 0}
            attentionDot={navItemShowsAttentionDot(item)}
            className="text-[24px]"
          />
          <NavItemLabel item={item} />
        </Link>
      ) : subsectionIndent ? (
        <Link
          key={`${keyPrefix}-${item.href}`}
          href={item.href}
          className={`flex items-center gap-3 py-3 pr-4 pl-7 no-underline hover:no-underline transition-colors ${
            sidenavCollapsed ? "justify-center px-0" : ""
          } ${
            isActiveRoute(item.href)
              ? "bg-[var(--sidebar-active-bg)] font-semibold text-[var(--sidebar-active-fg)]"
              : "text-[var(--sidebar-fg)] hover:bg-[var(--sidebar-hover-bg)]"
          }`}
          title={item.label}
          aria-label={navItemAriaLabel(item)}
          aria-current={isActiveRoute(item.href) ? "page" : undefined}
        >
          <SidebarNavIcon
            icon={item.icon}
            count={item.badgeCount ?? 0}
            attentionDot={navItemShowsAttentionDot(item)}
            className="text-2xl"
          />
          {!sidenavCollapsed ? <NavItemLabel item={item} /> : null}
        </Link>
      ) : (
        <NavLink key={`${keyPrefix}-${item.href}`} item={item} />
      ),
    );

  const renderNavGroups = (onNavigate?: () => void, mobile = false) =>
    navGroups.map((group, groupIndex) => {
      const sectionExpanded = isNavSectionExpanded(group);
      const items = group.items;
      const headingId = `nav-group-${group.id}`;
      return (
        <div
          key={group.id}
          role="group"
          aria-labelledby={
            group.label.trim() && (mobile || !sidenavCollapsed)
              ? headingId
              : undefined
          }
        >
          {group.collapsible ? (
            mobile || !sidenavCollapsed ? (
              <button
                type="button"
                id={headingId}
                className="flex min-h-11 w-full items-center justify-between gap-2 px-4 py-2 text-left text-[10px] font-semibold uppercase tracking-wider text-[var(--sidebar-muted)] hover:bg-[var(--sidebar-hover-bg)] hover:text-[var(--sidebar-fg)]"
                aria-expanded={sectionExpanded}
                onClick={() => toggleNavSection(group.id)}
              >
                <span>{group.label}</span>
                <span
                  className="material-icons text-base leading-none"
                  aria-hidden
                >
                  {sectionExpanded ? "expand_less" : "expand_more"}
                </span>
              </button>
            ) : (
              <div
                className="mx-2 my-1 h-px bg-[var(--sidebar-divider)]"
                role="presentation"
                aria-hidden
              />
            )
          ) : (
            <NavGroupHeading
              group={group}
              isFirst={groupIndex === 0}
              mobile={mobile}
            />
          )}
          {desktop &&
          sidenavCollapsed &&
          !mobile &&
          group.id === "public" &&
          auth.isLoggedIn ? (
            <div className="flex justify-center py-1">
              <NotificationBellStack
                buttonRef={desktopNotificationsRef}
                count={unreadCount}
                countError={unreadCountError}
                expanded={notificationsOpen}
                onClick={toggleDesktopNotifications}
                newAlert={newNotificationAlert}
                onDismissNewAlert={dismissNewNotificationAlert}
                onOpenInbox={openNotificationsInbox}
              />
            </div>
          ) : null}
          {sectionExpanded
            ? renderNavItems(
                group,
                items,
                onNavigate,
                mobile,
                group.id,
                group.collapsible && (mobile || !sidenavCollapsed),
              )
            : null}
        </div>
      );
    });

  return (
    <div
      className="relative min-h-screen w-full flex app-shell-container"
      style={{ ["--content-margin" as string]: `${contentMargin}px` }}
    >
      <aside
        className={`fixed left-0 top-0 bottom-0 z-[100] flex flex-col transition-all duration-200 ${
          sidenavCollapsed ? "w-14 min-w-[3.5rem]" : "w-[280px]"
        } ${desktop ? "" : "hidden"}`}
        style={{
          backgroundColor: "var(--sidebar-bg)",
          borderRight: "1px solid var(--sidebar-border)",
        }}
        aria-label="Navegação"
      >
        <div
          className={`flex-shrink-0 ${sidenavCollapsed ? "flex flex-col items-center gap-2 px-1 py-3" : "flex items-center justify-between gap-3 px-4 py-4"}`}
        >
          <div
            className={`flex min-w-0 items-center gap-3 ${sidenavCollapsed ? "justify-center" : ""}`}
          >
            <BrandLogo size={48} priority emphasis />
            {!sidenavCollapsed ? (
              <div className="min-w-0">
                <p className="truncate font-semibold leading-tight text-[var(--sidebar-fg)]">
                  Banda Carmelitana
                </p>
                <p className="truncate text-xs text-[var(--color-brand)]">
                  {roleLabels(auth.roles)}
                </p>
              </div>
            ) : null}
          </div>
          {auth.isLoggedIn && !sidenavCollapsed ? (
            <NotificationBellStack
              buttonRef={desktopNotificationsRef}
              count={unreadCount}
              countError={unreadCountError}
              expanded={notificationsOpen}
              onClick={toggleDesktopNotifications}
              newAlert={newNotificationAlert}
              onDismissNewAlert={dismissNewNotificationAlert}
              onOpenInbox={openNotificationsInbox}
            />
          ) : null}
        </div>
        <nav className="flex-1 overflow-y-auto py-2">{renderNavGroups()}</nav>
        {desktop && auth.user ? (
          <div className="desktop-user-menu relative mx-2 mb-2 border-t border-[var(--sidebar-border)] pt-2">
            <button
              ref={desktopAccountRef}
              type="button"
              className={`flex min-h-11 w-full items-center gap-3 rounded-lg px-2 py-2 text-left hover:bg-[var(--sidebar-hover-bg)] ${
                sidenavCollapsed ? "justify-center" : ""
              }`}
              aria-expanded={desktopUserMenuOpen}
              aria-controls="desktop-user-submenu"
              onClick={() => setDesktopUserMenuOpen((open) => !open)}
            >
              <span className="relative shrink-0">
                <UserAvatar
                  url={auth.user.pictureUrl}
                  name={auth.user.name}
                  className="h-10 w-10 text-[40px] leading-none"
                />
              </span>
              {!sidenavCollapsed ? (
                <>
                  <span className="min-w-0 flex-1 truncate text-sm text-[var(--sidebar-fg)]">
                    {auth.displayName ?? auth.user.name}
                  </span>
                  <span
                    className="material-icons shrink-0 text-xl text-[var(--sidebar-fg)]"
                    aria-hidden
                  >
                    {desktopUserMenuOpen ? "expand_less" : "expand_more"}
                  </span>
                </>
              ) : (
                <span className="sr-only">Conta</span>
              )}
            </button>
            {showRegistrationUpdate && !sidenavCollapsed ? (
              <div className="px-2 pb-2">
                <RegistrationUpdateButton variant="sidebar" />
              </div>
            ) : null}
            {desktopUserMenuOpen && !sidenavCollapsed ? (
              <div
                id="desktop-user-submenu"
                className="mb-1 space-y-0.5 pl-3"
                role="menu"
              >
                <Link
                  href="/profile"
                  role="menuitem"
                  className="flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm text-[var(--sidebar-fg)] no-underline hover:bg-[var(--sidebar-hover-bg)] hover:no-underline"
                  onClick={() => setDesktopUserMenuOpen(false)}
                >
                  <span className="material-icons text-xl" aria-hidden>
                    person
                  </span>
                  Perfil
                </Link>
                <Link
                  href="/configuracoes"
                  role="menuitem"
                  className="flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm text-[var(--sidebar-fg)] no-underline hover:bg-[var(--sidebar-hover-bg)] hover:no-underline"
                  onClick={() => setDesktopUserMenuOpen(false)}
                >
                  <span className="material-icons text-xl" aria-hidden>
                    settings
                  </span>
                  Configurações
                </Link>
                <button
                  type="button"
                  role="menuitem"
                  className="flex min-h-11 w-full items-center gap-3 rounded-lg px-3 text-left text-sm text-[var(--sidebar-fg)] hover:bg-[var(--sidebar-hover-bg)]"
                  onClick={() => {
                    setDesktopUserMenuOpen(false);
                    openNotificationsInbox();
                  }}
                >
                  <span className="material-icons text-xl" aria-hidden>
                    notifications
                  </span>
                  Notificações
                  {unreadCount > 0 ? (
                    <span className="ml-auto rounded-full bg-[var(--destructive)] px-2 py-0.5 text-[10px] font-bold text-white">
                      {unreadCount > 99 ? "99+" : unreadCount}
                    </span>
                  ) : null}
                </button>
                <button
                  type="button"
                  role="menuitem"
                  className="flex min-h-11 w-full items-center gap-3 rounded-lg px-3 text-left text-sm text-[var(--sidebar-fg)] hover:bg-[var(--sidebar-hover-bg)]"
                  onClick={() => {
                    setDesktopUserMenuOpen(false);
                    void auth.logout();
                    router.push("/");
                  }}
                >
                  <span className="material-icons text-xl" aria-hidden>
                    logout
                  </span>
                  Sair
                </button>
              </div>
            ) : null}
            {desktopUserMenuOpen && sidenavCollapsed ? (
              <div
                id="desktop-user-submenu"
                className="absolute bottom-0 left-[calc(100%+0.5rem)] z-[110] min-w-48 rounded-lg border border-[var(--border)] bg-[var(--card)] p-2 shadow-lg"
                role="menu"
              >
                {showRegistrationUpdate ? (
                  <div className="mb-2">
                    <RegistrationUpdateButton variant="menu" />
                  </div>
                ) : null}
                <Link
                  href="/profile"
                  role="menuitem"
                  className="flex min-h-11 items-center gap-3 px-4 text-sm text-[var(--foreground)] no-underline hover:bg-[var(--accent)] hover:no-underline"
                  onClick={() => setDesktopUserMenuOpen(false)}
                >
                  Perfil
                </Link>
                <Link
                  href="/configuracoes"
                  role="menuitem"
                  className="flex min-h-11 items-center gap-3 px-4 text-sm text-[var(--foreground)] no-underline hover:bg-[var(--accent)] hover:no-underline"
                  onClick={() => setDesktopUserMenuOpen(false)}
                >
                  Configurações
                </Link>
                <button
                  type="button"
                  role="menuitem"
                  className="flex min-h-11 w-full items-center gap-3 px-4 text-left text-sm text-[var(--foreground)] hover:bg-[var(--accent)]"
                  onClick={() => {
                    setDesktopUserMenuOpen(false);
                    openNotificationsInbox();
                  }}
                >
                  Notificações
                </button>
                <button
                  type="button"
                  role="menuitem"
                  className="flex min-h-11 w-full items-center gap-3 px-4 text-left text-sm text-[var(--foreground)] hover:bg-[var(--accent)]"
                  onClick={() => {
                    setDesktopUserMenuOpen(false);
                    void auth.logout();
                    router.push("/");
                  }}
                >
                  Sair
                </button>
              </div>
            ) : null}
          </div>
        ) : null}
        {desktop && (
          <div className="flex-shrink-0 px-2 py-3 border-t border-[var(--sidebar-border)] flex items-center justify-between">
            <button
              type="button"
              className="inline-flex items-center justify-center w-10 h-10 rounded-full text-[var(--sidebar-fg)] hover:bg-[var(--sidebar-hover-bg)]"
              onClick={() => setTheme(theme === "light" ? "dark" : "light")}
              aria-label="Alternar tema"
            >
              <span className="material-icons">
                {theme === "light" ? "dark_mode" : "light_mode"}
              </span>
            </button>
            <button
              type="button"
              className="inline-flex items-center justify-center w-10 h-10 rounded-full text-[var(--sidebar-fg)] hover:bg-[var(--sidebar-hover-bg)]"
              onClick={toggleCollapsed}
              aria-label={sidenavCollapsed ? "Expandir menu" : "Recolher menu"}
            >
              <span className="material-icons">
                {sidenavCollapsed ? "chevron_right" : "chevron_left"}
              </span>
            </button>
          </div>
        )}
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        {!desktop && (
          <header className="sticky top-0 z-50 flex h-14 items-center gap-2 border-b border-[var(--app-bar-border)] bg-[var(--app-bar-bg)] px-4 text-[var(--app-bar-fg)]">
            <button
              type="button"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full text-[var(--app-bar-fg)] hover:bg-[var(--app-bar-hover-bg)]"
              aria-label={moreOpen ? "Fechar menu" : "Abrir menu"}
              aria-expanded={moreOpen}
              onClick={() => setMoreOpen((v) => !v)}
            >
              <span className="material-icons">menu</span>
            </button>
            <span className="font-semibold text-base">{pageTitle}</span>
            <span className="flex-1" />
            {auth.isLoggedIn && showRegistrationUpdate ? (
              <RegistrationUpdateButton variant="inline" />
            ) : null}
            {auth.isLoggedIn ? (
              <NotificationBellStack
                buttonRef={mobileNotificationsRef}
                count={unreadCount}
                countError={unreadCountError}
                expanded={notificationsOpen}
                onClick={() => {
                  dismissNewNotificationAlert();
                  notificationReturnFocusRef.current =
                    mobileNotificationsRef.current;
                  setNotificationsOpen((open) => !open);
                }}
                newAlert={newNotificationAlert}
                onDismissNewAlert={dismissNewNotificationAlert}
                onOpenInbox={openNotificationsInbox}
              />
            ) : null}
            <div className="relative user-menu">
              <button
                type="button"
                className="inline-flex h-11 w-11 items-center justify-center rounded-full text-[var(--app-bar-fg)] hover:bg-[var(--app-bar-hover-bg)]"
                aria-label="Conta"
                aria-expanded={userMenuOpen}
                onClick={() => {
                  setNotificationsOpen(false);
                  setUserMenuOpen((v) => !v);
                }}
              >
                <UserAvatar
                  url={auth.user?.pictureUrl}
                  name={auth.user?.name}
                  className="h-9 w-9 text-[28px] leading-none"
                />
              </button>
              {userMenuOpen && (
                <div className="absolute top-full right-0 mt-2 bg-[var(--card)] border border-[var(--border)] rounded-md shadow-lg z-50 min-w-48">
                  <button
                    type="button"
                    className="w-full flex items-center gap-3 px-4 py-3 text-sm"
                    onClick={() => router.push("/profile")}
                  >
                    Perfil
                  </button>
                  <button
                    type="button"
                    className="w-full flex items-center gap-3 px-4 py-3 text-sm"
                    onClick={() => router.push("/configuracoes")}
                  >
                    Configurações
                  </button>
                  <button
                    type="button"
                    className="w-full flex items-center gap-3 px-4 py-3 text-sm"
                    onClick={() => {
                      setUserMenuOpen(false);
                      openNotificationsInbox();
                    }}
                  >
                    Notificações
                  </button>
                  <button
                    type="button"
                    className="w-full flex items-center gap-3 px-4 py-3 text-sm"
                    onClick={() => {
                      void auth.logout();
                      router.push("/");
                    }}
                  >
                    Sair
                  </button>
                </div>
              )}
            </div>
          </header>
        )}

        {!desktop && moreOpen && (
          <div
            className="fixed inset-0 bg-black/40 z-[120]"
            onClick={() => setMoreOpen(false)}
            aria-hidden
          />
        )}

        {!desktop && moreOpen && (
          <aside
            className="fixed top-0 left-0 bottom-0 w-[80%] max-w-[280px] z-[130] flex flex-col"
            style={{ backgroundColor: "var(--sidebar-bg)" }}
          >
            <div className="flex items-center justify-between border-b border-[var(--sidebar-border)] px-4 py-3 pt-[max(0.75rem,env(safe-area-inset-top))] text-[var(--sidebar-fg)]">
              <span className="font-semibold">Menu</span>
              <button
                type="button"
                className="inline-flex h-11 w-11 items-center justify-center"
                aria-label="Fechar menu"
                onClick={() => setMoreOpen(false)}
              >
                <span className="material-icons">close</span>
              </button>
            </div>
            <nav className="overflow-y-auto py-2">
              {renderNavGroups(() => setMoreOpen(false), true)}
            </nav>
          </aside>
        )}

        <main
          className={`flex-1 overflow-x-hidden overflow-y-auto pb-20 ${
            pathname === "/" ? "px-0 pt-0" : "px-4 pt-6"
          } ${desktop ? "ml-[var(--content-margin)]" : ""}`}
        >
          {auth.isLoggedIn &&
          (auth.user?.approvalStatus === "awaiting_approval" ||
            auth.user?.approvalStatus === "pending") ? (
            <div
              className={`mb-4 rounded-xl border border-[var(--border)] bg-[var(--card)] px-4 py-3 text-sm text-[var(--foreground)] ${
                pathname === "/" ? "mx-4 mt-4" : ""
              }`}
              role="status"
            >
              Seu cadastro aguarda autorização da banda. Enquanto isso, você usa o
              sistema apenas com o perfil Amigos.
            </div>
          ) : null}
          {children}
        </main>
        <footer
          className={`border-t border-[var(--border)] bg-[var(--card)] py-6 text-sm text-[var(--muted)] pb-[max(1.5rem,env(safe-area-inset-bottom))] ${
            desktop ? "ml-[var(--content-margin)]" : ""
          }`}
        >
          <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4">
            <p className="font-medium text-[var(--foreground)]">Documentos legais</p>
            <LegalFooterLinks />
          </div>
        </footer>
      </div>
      <NotificationInbox
        open={notificationsOpen && auth.isLoggedIn}
        onClose={() => setNotificationsOpen(false)}
        onUnreadCountRefresh={refreshUnreadCount}
        countError={unreadCountError}
        returnFocusRef={notificationReturnFocusRef}
      />
      <WhatsAppConsentPromptDialog
        open={whatsAppConsent.open}
        busy={whatsAppConsent.busy}
        error={whatsAppConsent.error}
        phone={whatsAppConsent.phone}
        firstName={auth.displayName}
        onPhoneChange={whatsAppConsent.setPhone}
        onAllow={() => {
          void whatsAppConsent.onAllow();
        }}
        onDismiss={whatsAppConsent.onDismiss}
      />
      <PushPermissionPromptDialog
        open={pushPrompt.open}
        busy={pushPrompt.busy}
        error={pushPrompt.error}
        firstName={auth.displayName}
        onAllow={() => {
          void pushPrompt.onAllow();
        }}
        onDismiss={pushPrompt.onDismiss}
      />
      <LegalReacceptanceDialog
        open={legalReaccept.open}
        onResolved={legalReaccept.onResolved}
      />
    </div>
  );
}
