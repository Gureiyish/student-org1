import type { ImgHTMLAttributes } from 'react';

export default function AppLogoIcon({
    className,
    alt = 'Official SMART ORG Logo',
    ...props
}: ImgHTMLAttributes<HTMLImageElement>) {
    return (
        <img
            src="/images/smart-org-logo.png"
            alt={alt}
            className={`object-contain ${className ?? 'size-8'}`}
            {...props}
        />
    );
}

