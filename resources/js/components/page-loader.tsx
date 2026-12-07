import { router } from '@inertiajs/react';
import { useEffect, useState } from 'react';

export interface PageLoaderProps {
    visible?: boolean;
    title?: string;
    subtitle?: string;
}

export function PageLoader({
    visible: controlledVisible,
    title = 'SMART ORG.',
    subtitle = 'Student Portal 2026–2027',
}: PageLoaderProps = {}) {
    const isControlled = controlledVisible !== undefined;

    const [entryVisible, setEntryVisible] = useState(!isControlled);
    const [entryFadeOut, setEntryFadeOut] = useState(false);
    const [isLoggingOut, setIsLoggingOut] = useState(false);

    // Initial system entry timer (uncontrolled mode only)
    useEffect(() => {
        if (isControlled) {
            return;
        }

        const timer = setTimeout(() => {
            setEntryFadeOut(true);
            const hideTimer = setTimeout(() => setEntryVisible(false), 500);
            return () => clearTimeout(hideTimer);
        }, 1600);

        return () => clearTimeout(timer);
    }, [isControlled]);

    // Global logout detection (uncontrolled mode only)
    useEffect(() => {
        if (isControlled) {
            return;
        }

        const handleLogoutStart = () => {
            setIsLoggingOut(true);
        };

        window.addEventListener('app:logout-start', handleLogoutStart);

        const unStart = router.on('start', (event) => {
            const visit = event.detail.visit;
            if (
                !visit.prefetch &&
                (visit.url.pathname === '/logout' || visit.url.pathname.endsWith('/logout'))
            ) {
                setIsLoggingOut(true);
            }
        });

        const unFinish = router.on('finish', () => {
            setIsLoggingOut(false);
        });

        return () => {
            window.removeEventListener('app:logout-start', handleLogoutStart);
            unStart();
            unFinish();
        };
    }, [isControlled]);

    const showControlled = isControlled && controlledVisible;
    const showLogout = !isControlled && isLoggingOut;
    const showEntry = !isControlled && entryVisible;

    if (!showControlled && !showLogout && !showEntry) {
        return null;
    }

    const displayTitle = showLogout ? 'SMART ORG.' : title;
    const displaySubtitle = showLogout ? 'Logging out...' : subtitle;
    const isFading = !showControlled && !showLogout && entryFadeOut;

    return (
        <div
            className="page-loader-backdrop"
            style={{ opacity: isFading ? 0 : 1 }}
            aria-label="Loading"
            role="status"
        >
            <div className="page-loader-card">
                {/* Animated orbital rings — mimic the logo globe */}
                <div className="page-loader-rings" aria-hidden="true">
                    <div className="page-loader-ring ring-1" />
                    <div className="page-loader-ring ring-2" />
                    <div className="page-loader-ring ring-3" />
                </div>

                {/* Logo */}
                <div className="page-loader-logo-wrap">
                    <img
                        src="/images/smart-org-logo.png"
                        alt="SMART ORG"
                        className="page-loader-logo"
                    />
                </div>

                {/* Brand text */}
                <div className="page-loader-brand">
                    <span className="page-loader-title">{displayTitle}</span>
                    <span className="page-loader-subtitle">{displaySubtitle}</span>
                </div>

                {/* Pulse dots */}
                <div className="page-loader-dots" aria-hidden="true">
                    <span className="page-loader-dot dot-1" />
                    <span className="page-loader-dot dot-2" />
                    <span className="page-loader-dot dot-3" />
                </div>
            </div>
        </div>
    );
}

