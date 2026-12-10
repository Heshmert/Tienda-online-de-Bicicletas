const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function readString(value: unknown, maxLength: number): string | null {
    if (typeof value !== 'string') {
        return null;
    }

    const trimmed = value.trim();
    if (!trimmed || trimmed.length > maxLength) {
        return null;
    }

    return trimmed;
}

export function isValidEmail(value: string): boolean {
    return value.length <= 254 && EMAIL_PATTERN.test(value);
}

export function parsePositiveInteger(value: unknown): number | null {
    const parsed = Number(value);
    if (!Number.isInteger(parsed) || parsed <= 0) {
        return null;
    }
    return parsed;
}
