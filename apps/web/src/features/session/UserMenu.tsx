// ==============================
// IMPORTS
// ==============================

// External:
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { useTranslation } from "react-i18next";

// Internal:
import type { CurrentUser } from "../../api/generated/selene.ts";
import { Avatar } from "../../shared/components/Avatar.tsx";
import { LiquidPanel } from "../../shared/components/LiquidPanel.tsx";
import { UserMenuContent } from "./UserMenuContent.tsx";
import styles from "./UserMenu.module.css";

// ==============================
// TYPES
// ==============================

interface UserMenuProps {
    user: CurrentUser;
}

// ==============================
// CONSTANTS
// ==============================

/** Size of the avatar, in pixels. */
const BUTTON_SIZE = 40;
const BUTTON_GAP = 10;

// ==============================
// MENU
// ==============================

/** Avatar of the user who is signed in, which opens the menu of the account. */
export function UserMenu({ user }: UserMenuProps) {
    const { t } = useTranslation();

    return (
        // Not modal, so the page does not move when the scroll bar would disappear.
        <DropdownMenu.Root modal={false}>
            <DropdownMenu.Trigger
                className={styles.button}
                aria-label={t("userMenu.label", { username: user.username })}
            >
                <Avatar userId={user.id} username={user.username} />
            </DropdownMenu.Trigger>

            <DropdownMenu.Portal>
                <DropdownMenu.Content
                    className={styles.menu}
                    align="end"
                    sideOffset={BUTTON_GAP}
                    avoidCollisions={false}
                >
                    <LiquidPanel buttonSize={BUTTON_SIZE} buttonGap={BUTTON_GAP}>
                        <UserMenuContent user={user} />
                    </LiquidPanel>
                </DropdownMenu.Content>
            </DropdownMenu.Portal>
        </DropdownMenu.Root>
    );
}
