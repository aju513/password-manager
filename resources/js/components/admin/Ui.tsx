import { useEffect, useId, useRef, type ButtonHTMLAttributes, type ReactNode } from 'react';

export type Tone = 'primary' | 'success' | 'info' | 'warning' | 'danger';
const tones = {
    primary: 'bg-primary/10 text-primary',
    success: 'bg-success/10 text-success',
    info: 'bg-info/10 text-info',
    warning: 'bg-warning/10 text-amber-800',
    danger: 'bg-danger/10 text-danger',
};

export function Button({
    tone = 'primary',
    solid = false,
    children,
    className = '',
    ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { tone?: Tone; solid?: boolean }) {
    return (
        <button
            type="button"
            {...props}
            className={`inline-flex items-center justify-center gap-2 rounded-custom px-4 py-2.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 btn-${tone} ${solid ? 'btn-opacity-full' : ''} ${className}`}
        >
            {children}
        </button>
    );
}
export function Card({
    title,
    description,
    children,
    className = '',
}: {
    title: string;
    description?: string;
    children: ReactNode;
    className?: string;
}) {
    return (
        <section className={`rounded-custom bg-white p-6 shadow-custom ${className}`}>
            <h2 className="text-base font-bold">{title}</h2>
            {description && <p className="mt-1 text-sm text-gray-500">{description}</p>}
            <div className="mt-6">{children}</div>
        </section>
    );
}
export function Badge({ tone = 'primary', children }: { tone?: Tone; children: ReactNode }) {
    return <span className={`inline-flex rounded px-2 py-1 text-xs font-semibold ${tones[tone]}`}>{children}</span>;
}
export function Alert({ tone = 'info', children }: { tone?: Tone; children: ReactNode }) {
    return (
        <div role="status" className={`rounded-custom border border-current/10 px-4 py-3 text-sm ${tones[tone]}`}>
            {children}
        </div>
    );
}
export function Progress({ value, label }: { value: number; label: string }) {
    const progress = Math.max(0, Math.min(100, value));
    return (
        <div>
            <p className="mb-2 flex justify-between text-sm">
                <span>{label}</span>
                <span>{progress}%</span>
            </p>
            <div
                role="progressbar"
                aria-label={label}
                aria-valuenow={progress}
                aria-valuemin={0}
                aria-valuemax={100}
                className="h-2 overflow-hidden rounded-full bg-primary/10"
            >
                <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${progress}%` }} />
            </div>
        </div>
    );
}
export function Tabs({
    items,
    value,
    onChange,
    label,
}: {
    items: string[];
    value: string;
    onChange: (value: string) => void;
    label: string;
}) {
    const id = useId();
    return (
        <div role="tablist" aria-label={label} className="flex gap-5 overflow-x-auto border-b border-gray-100">
            {items.map((item, index) => (
                <button
                    type="button"
                    role="tab"
                    key={item}
                    aria-selected={value === item}
                    tabIndex={value === item ? 0 : -1}
                    id={`${id}-${index}`}
                    onClick={() => onChange(item)}
                    onKeyDown={(event) => {
                        const next =
                            event.key === 'ArrowRight'
                                ? (index + 1) % items.length
                                : event.key === 'ArrowLeft'
                                  ? (index + items.length - 1) % items.length
                                  : event.key === 'Home'
                                    ? 0
                                    : event.key === 'End'
                                      ? items.length - 1
                                      : -1;
                        if (next < 0) return;
                        event.preventDefault();
                        onChange(items[next]);
                        document.getElementById(`${id}-${next}`)?.focus();
                    }}
                    className={`tab whitespace-nowrap px-1 py-3 text-sm font-semibold ${value === item ? 'active' : ''}`}
                >
                    {item}
                </button>
            ))}
        </div>
    );
}
export function Modal({
    open,
    title,
    children,
    onClose,
}: {
    open: boolean;
    title: string;
    children: ReactNode;
    onClose: () => void;
}) {
    const ref = useRef<HTMLDialogElement>(null);
    const titleId = useId();
    useEffect(() => {
        if (open && !ref.current?.open) ref.current?.showModal();
        else if (!open && ref.current?.open) ref.current.close();
    }, [open]);
    return (
        <dialog
            ref={ref}
            aria-labelledby={titleId}
            onCancel={(event) => {
                event.preventDefault();
                onClose();
            }}
            onClick={(event) => {
                if (event.target === event.currentTarget) {
                    const rect = event.currentTarget.getBoundingClientRect();
                    if (
                        event.clientX < rect.left ||
                        event.clientX > rect.right ||
                        event.clientY < rect.top ||
                        event.clientY > rect.bottom
                    )
                        onClose();
                }
            }}
            className="catalog-dialog m-auto w-[min(480px,calc(100%-32px))] rounded-xl bg-white p-6 text-text_color shadow-xl backdrop:bg-black/40"
        >
            <div className="mb-5 flex items-center justify-between gap-4">
                <h2 id={titleId} className="text-lg font-bold">
                    {title}
                </h2>
                <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close dialog"
                    className="rounded px-2 py-1 text-xl hover:bg-dim_bg"
                >
                    ×
                </button>
            </div>
            {children}
        </dialog>
    );
}
