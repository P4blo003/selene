// ==============================
// FUNCTIONS
// ==============================

/** Checks whether a folder is another one or is inside it. Windows servers use "\\". */
function isInside(path: string, parentPath: string): boolean {
    const separator = parentPath.includes("\\") ? "\\" : "/";
    const prefix = parentPath.endsWith(separator) ? parentPath : parentPath + separator;

    return path === parentPath || path.startsWith(prefix);
}

/** Finds a folder that shares files with the given one, which would be found twice. */
export function findOverlap(path: string, otherPaths: string[]): string | undefined {
    return otherPaths.find((other) => isInside(path, other) || isInside(other, path));
}
