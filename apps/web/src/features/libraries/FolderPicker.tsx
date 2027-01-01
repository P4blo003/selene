// ==============================
// IMPORTS
// ==============================

// External:
import { useContext, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";

// Internal:
import { Alert } from "../../shared/components/Alert.tsx";
import { Button } from "../../shared/components/Button.tsx";
import { DialogActions } from "../../shared/components/DialogButton.tsx";
import { DialogCloseContext } from "../../shared/components/dialogContext.ts";
import { findOverlap } from "./folderPaths.ts";
import type { ServerFolder } from "./libraries.ts";
import { fetchFolder } from "./librariesApi.ts";
import styles from "./FolderPicker.module.css";

// ==============================
// TYPES
// ==============================

interface FolderPickerProps {
    /** Folders that the library already has. */
    chosenPaths: string[];
    onChoose: (path: string) => void;
}

// ==============================
// PICKER
// ==============================

/** Content of a dialog to move through the folders of the server and choose one. */
export function FolderPicker({ chosenPaths, onChoose }: FolderPickerProps) {
    const { t } = useTranslation();
    const close = useContext(DialogCloseContext);

    /** Folder that was opened, or null for the first one. */
    const [path, setPath] = useState<string | null>(null);
    /** The last one stays in sight while the next one loads. */
    const [folder, setFolder] = useState<ServerFolder | null>(null);
    const [hasFailed, setHasFailed] = useState(false);

    const listRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        let isCurrent = true;

        void fetchFolder(path).then((newFolder) => {
            // The user may have opened another one while it loaded.
            if (!isCurrent) {
                return;
            }

            setHasFailed(!newFolder);

            if (newFolder) {
                setFolder(newFolder);
                // The pressed button disappears, so the focus would be lost.
                listRef.current!.scrollTop = 0;
                listRef.current!.focus();
            }
        });

        return () => {
            isCurrent = false;
        };
    }, [path]);

    // The first folder has the whole server inside.
    const isFirst = !folder?.parentPath;
    const overlap = isFirst ? undefined : findOverlap(folder.path, chosenPaths);
    const canChoose = !isFirst && !overlap;

    function handleChoose() {
        if (canChoose) {
            onChoose(folder.path);
            close();
        }
    }

    return (
        <>
            <div className={styles.browser}>
                <div className={styles.header}>
                    <button
                        type="button"
                        className={styles.up}
                        aria-label={t("libraries.parentFolder")}
                        disabled={isFirst}
                        onClick={() => setPath(folder!.parentPath)}
                    >
                        <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true">
                            <path d="M12 19V5M6 11l6-6 6 6" />
                        </svg>
                    </button>
                    <p className={styles.path} aria-live="polite">
                        {folder?.path}
                    </p>
                </div>

                <div
                    ref={listRef}
                    className={styles.list}
                    role="group"
                    aria-label={folder?.path}
                    tabIndex={-1}
                >
                    {folder?.folders.map(({ name, path: childPath }) => (
                        <button
                            key={childPath}
                            type="button"
                            className={styles.folder}
                            onClick={() => setPath(childPath)}
                        >
                            <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true">
                                <path d="M3 7.5a2 2 0 0 1 2-2h4l2 2.5h8a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                            </svg>
                            <span className={styles.name}>{name}</span>
                            <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true">
                                <path d="M9 6l6 6-6 6" />
                            </svg>
                        </button>
                    ))}
                    {folder?.folders.length === 0 && (
                        <p className={styles.empty}>{t("libraries.noSubfolders")}</p>
                    )}
                </div>
            </div>

            {hasFailed && <Alert variant="danger">{t("libraries.errors.folderUnreadable")}</Alert>}
            <p className={styles.note} aria-live="polite">
                {overlap && t("libraries.alreadyIncluded", { path: overlap })}
            </p>

            <DialogActions>
                <Button type="button" variant="secondary" onClick={close}>
                    {t("actions.cancel")}
                </Button>
                <Button type="button" disabled={!canChoose} onClick={handleChoose}>
                    {t("libraries.chooseFolder")}
                </Button>
            </DialogActions>
        </>
    );
}
