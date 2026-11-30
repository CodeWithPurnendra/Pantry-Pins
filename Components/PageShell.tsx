import type { ReactNode } from "react";

type PageShellProps = {
    children: ReactNode;
    className?: string;
    fullWidth?: boolean;
};

export default function PageShell({
    children,
    className = "",
    fullWidth = false,
}: PageShellProps) {
    return (
        <div
            className={`min-h-[calc(100vh-4rem)] bg-cream transition-opacity duration-150 ${className}`}
        >
            {fullWidth ? (
                children
            ) : (
                <div className="mx-auto max-w-7xl px-4 py-10">{children}</div>
            )}
        </div>
    );
}