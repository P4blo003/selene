// ==============================
// IMPORTS
// ==============================

// External:
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { useLayoutEffect, useRef, useState, type FocusEvent, type KeyboardEvent } from "react";
import { useTranslation } from "react-i18next";
import { Link, useLocation, useNavigate } from "react-router";

// Internal:
import type { CurrentUser } from "../../api/generated/selene.ts";
import { changeLanguage, LANGUAGES } from "../../i18n/i18n.ts";
import { ACCOUNT_PATH } from "../account/paths.ts";
import { DASHBOARD_PATH, isDashboardPath } from "../dashboard/sections.ts";
import { Avatar } from "../../shared/components/Avatar.tsx";
import { getVerticalPath } from "../../shared/whip/whip.ts";
import { createWhipMotion, type WhipMotion } from "../../shared/whip/whipMotion.ts";
import { submitLogout } from "./sessionApi.ts";
import { ThemeSelector } from "./ThemeSelector.tsx";
import styles from "./UserMenuContent.module.css";

// ==============================
// TYPES
// ==============================

interface UserMenuContentProps {
    user: CurrentUser;
}

type View = "main" | "languages";

// ==============================
// CONSTANTS
// ==============================

const HIGHLIGHT_RADIUS = 12;
/** The highlight follows the pointer, so it is faster than the main menu. */
const HIGHLIGHT_SPEED = 2;

// ==============================
// CONTENT
// ==============================

/** Options of the user menu. The languages replace them in the same panel. */
export function UserMenuContent({ user }: UserMenuContentProps) {
    const { t, i18n } = useTranslation();
    const navigate = useNavigate();
    const { pathname } = useLocation();
    const [view, setView] = useState<View>("main");

    const contentRef = useRef<HTMLDivElement>(null);
    const highlightRef = useRef<SVGSVGElement>(null);
    const motionRef = useRef<WhipMotion | null>(null);
    const shouldFocusRef = useRef(false);

    const language = LANGUAGES.find(({ code }) => code === i18n.resolvedLanguage);

    function changeView(newView: View) {
        shouldFocusRef.current = true;
        setView(newView);
    }

    // The option with the focus disappears with its view, so the new one needs it.
    useLayoutEffect(() => {
        if (shouldFocusRef.current) {
            shouldFocusRef.current = false;
            contentRef.current!.querySelector<HTMLElement>("[data-initial-focus]")?.focus();
        }
    }, [view]);

    useLayoutEffect(() => () => motionRef.current?.stop(), []);

    // The pointer also moves the focus, so this covers the mouse and the keyboard.
    function handleFocus(event: FocusEvent) {
        const item = (event.target as HTMLElement).closest<HTMLElement>("[data-highlight]");

        if (!item) {
            hideHighlight();
            return;
        }

        motionRef.current ??= createWhipMotion((shape) => {
            const highlight = highlightRef.current!;
            const path = shape
                ? getVerticalPath(shape, highlight.clientWidth, HIGHLIGHT_RADIUS)
                : "";

            highlight.firstElementChild!.setAttribute("d", path);
        }, HIGHLIGHT_SPEED);

        const span = { start: item.offsetTop, end: item.offsetTop + item.offsetHeight };

        // Hidden, there is no place to come from.
        if (highlightRef.current!.hasAttribute("data-visible")) {
            motionRef.current.moveTo(span);
        } else {
            motionRef.current.jumpTo(span);
        }

        highlightRef.current!.toggleAttribute("data-visible", true);
    }

    function hideHighlight() {
        highlightRef.current!.toggleAttribute("data-visible", false);
    }

    function handleBlur(event: FocusEvent) {
        if (!contentRef.current!.contains(event.relatedTarget)) {
            hideHighlight();
        }
    }

    // The same keys as in a submenu.
    function handleKeyDown(event: KeyboardEvent) {
        if (view === "languages" && event.key === "ArrowLeft") {
            changeView("main");
        }
    }

    async function handleSignOut() {
        // If it fails, the user stays on the page, because the session is still open.
        if (await submitLogout()) {
            await navigate("/login", { replace: true });
        }
    }

    return (
        <div
            ref={contentRef}
            className={styles.content}
            onFocus={handleFocus}
            onBlur={handleBlur}
            onKeyDown={handleKeyDown}
        >
            <svg ref={highlightRef} className={styles.highlight} aria-hidden="true">
                <path />
            </svg>

            {view === "main" ? (
                <>
                    <DropdownMenu.Label className={styles.user}>
                        <Avatar userId={user.id} username={user.username} />
                        <div className={styles.names}>
                            <p className={styles.username}>{user.username}</p>
                            {user.isAdministrator && (
                                <p className={styles.role}>{t("userMenu.administrator")}</p>
                            )}
                        </div>
                    </DropdownMenu.Label>

                    <div className={styles.row}>
                        <span aria-hidden="true">{t("theme.label")}</span>
                        <ThemeSelector />
                    </div>

                    <DropdownMenu.Item
                        className={styles.item}
                        data-highlight
                        data-initial-focus
                        onSelect={(event) => {
                            event.preventDefault();
                            changeView("languages");
                        }}
                        onKeyDown={(event) => {
                            if (event.key === "ArrowRight") {
                                changeView("languages");
                            }
                        }}
                    >
                        {t("language.label")}
                        <span className={styles.value}>{language?.name}</span>
                        <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true">
                            <path d="M9 6l6 6-6 6" />
                        </svg>
                    </DropdownMenu.Item>

                    {pathname !== ACCOUNT_PATH && (
                        <DropdownMenu.Item className={styles.item} data-highlight asChild>
                            <Link to={ACCOUNT_PATH}>{t("account.title")}</Link>
                        </DropdownMenu.Item>
                    )}

                    {user.isAdministrator && !isDashboardPath(pathname) && (
                        <DropdownMenu.Item className={styles.item} data-highlight asChild>
                            <Link to={DASHBOARD_PATH}>{t("dashboard.title")}</Link>
                        </DropdownMenu.Item>
                    )}

                    <DropdownMenu.Separator className={styles.separator} />

                    <DropdownMenu.Item
                        className={styles.item}
                        data-highlight
                        onSelect={() => void handleSignOut()}
                    >
                        {t("session.signOut")}
                    </DropdownMenu.Item>
                </>
            ) : (
                <>
                    <DropdownMenu.Item
                        className={styles.item}
                        data-highlight
                        onSelect={(event) => {
                            event.preventDefault();
                            changeView("main");
                        }}
                        aria-label={t("userMenu.back")}
                    >
                        <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true">
                            <path d="M15 6l-6 6 6 6" />
                        </svg>
                        {t("language.label")}
                    </DropdownMenu.Item>

                    <DropdownMenu.RadioGroup
                        className={styles.group}
                        aria-label={t("language.label")}
                        value={i18n.resolvedLanguage}
                        onValueChange={(code) => void changeLanguage(code)}
                    >
                        {LANGUAGES.map(({ code, name, flag }) => (
                            <DropdownMenu.RadioItem
                                key={code}
                                className={styles.item}
                                value={code}
                                lang={code}
                                data-highlight
                                data-initial-focus={code === i18n.resolvedLanguage || undefined}
                                onSelect={(event) => {
                                    event.preventDefault();
                                    changeView("main");
                                }}
                            >
                                {/* Decorative: the name is next to it. */}
                                <img className={styles.flag} src={flag} alt="" />
                                {name}
                                <DropdownMenu.ItemIndicator asChild>
                                    <svg
                                        className={`${styles.icon} ${styles.check}`}
                                        viewBox="0 0 24 24"
                                        aria-hidden="true"
                                    >
                                        <path d="M5 12.5l4.5 4.5L19 7.5" />
                                    </svg>
                                </DropdownMenu.ItemIndicator>
                            </DropdownMenu.RadioItem>
                        ))}
                    </DropdownMenu.RadioGroup>
                </>
            )}
        </div>
    );
}
