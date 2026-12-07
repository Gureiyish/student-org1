import { useCallback, useSyncExternalStore } from 'react';

export type ResolvedAppearance = 'light' | 'dark';
export type Appearance = ResolvedAppearance | 'system';

export type UseAppearanceReturn = {
    readonly appearance: Appearance;
    readonly resolvedAppearance: ResolvedAppearance;
    readonly updateAppearance: (mode: Appearance) => void;
};

const listeners = new Set<() => void>();

// Initialise from localStorage immediately so the module-level value is
// always correct before any React component mounts.
const getStoredAppearance = (): Appearance => {
    if (typeof window === 'undefined') {
        return 'light';
    }
    return (localStorage.getItem('appearance') as Appearance) || 'light';
};

let currentAppearance: Appearance = getStoredAppearance();

const prefersDark = (): boolean => {
    if (typeof window === 'undefined') {
        return false;
    }
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
};

const setCookie = (name: string, value: string, days = 365): void => {
    if (typeof document === 'undefined') {
        return;
    }
    const maxAge = days * 24 * 60 * 60;
    document.cookie = `${name}=${value};path=/;max-age=${maxAge};SameSite=Lax`;
};

const resolveIsDark = (appearance: Appearance): boolean => {
    if (appearance === 'dark') {
        return true;
    }
    if (appearance === 'system') {
        return prefersDark();
    }
    return false;
};

const applyTheme = (appearance: Appearance): void => {
    if (typeof document === 'undefined') {
        return;
    }
    const isDark = resolveIsDark(appearance);
    document.documentElement.classList.toggle('dark', isDark);
    document.documentElement.style.colorScheme = isDark ? 'dark' : 'light';
};

const subscribe = (callback: () => void) => {
    listeners.add(callback);
    return () => listeners.delete(callback);
};

const notify = (): void => listeners.forEach((listener) => listener());

const getSnapshot = (): Appearance => currentAppearance;

// Server snapshot — always return 'light' to avoid hydration mismatch.
// The real value is applied synchronously via initializeTheme() which
// runs before React paints.
const getServerSnapshot = (): Appearance => 'light';

export function initializeTheme(): void {
    if (typeof window === 'undefined') {
        return;
    }

    // Only default to 'light' when nothing is stored yet.
    if (!localStorage.getItem('appearance')) {
        localStorage.setItem('appearance', 'light');
        setCookie('appearance', 'light');
    }

    currentAppearance = getStoredAppearance();
    applyTheme(currentAppearance);

    // Re-apply when system colour scheme changes (relevant when mode is 'system').
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
        applyTheme(currentAppearance);
        notify();
    });
}

export function useAppearance(): UseAppearanceReturn {
    const appearance: Appearance = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

    const resolvedAppearance: ResolvedAppearance = resolveIsDark(appearance) ? 'dark' : 'light';

    const updateAppearance = useCallback((mode: Appearance): void => {
        currentAppearance = mode;
        localStorage.setItem('appearance', mode);
        setCookie('appearance', mode);
        applyTheme(mode);
        notify();
    }, []);

    return { appearance, resolvedAppearance, updateAppearance } as const;
}
