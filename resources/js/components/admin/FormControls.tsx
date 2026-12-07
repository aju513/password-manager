import {
    useEffect,
    useId,
    useState,
    type InputHTMLAttributes,
    type SelectHTMLAttributes,
    type TextareaHTMLAttributes,
} from 'react';

type FieldProps = { label: string; hint?: string; error?: string };
const control =
    'w-full rounded-custom border border-[#dfe5ef] bg-white px-3 py-2.5 text-sm disabled:cursor-not-allowed disabled:bg-gray-100 disabled:opacity-60';

export function Input({ label, hint, error, id, ...props }: FieldProps & InputHTMLAttributes<HTMLInputElement>) {
    const generated = useId();
    const fieldId = id ?? generated;
    return (
        <div className="space-y-2">
            <label htmlFor={fieldId} className="block text-sm font-medium">
                {label}
                {props.required && <span className="text-danger"> *</span>}
            </label>
            <input
                {...props}
                id={fieldId}
                className={`${control} ${error ? 'error' : ''} ${props.className ?? ''}`}
                aria-invalid={Boolean(error)}
                aria-describedby={hint || error ? `${fieldId}-help` : undefined}
            />
            {(hint || error) && (
                <p
                    id={`${fieldId}-help`}
                    className={`text-xs ${error ? 'text-danger' : 'text-gray-500'}`}
                    role={error ? 'alert' : undefined}
                >
                    {error ?? hint}
                </p>
            )}
        </div>
    );
}

export function Textarea({
    label,
    hint,
    error,
    id,
    ...props
}: FieldProps & TextareaHTMLAttributes<HTMLTextAreaElement>) {
    const generated = useId();
    const fieldId = id ?? generated;
    return (
        <div className="space-y-2">
            <label htmlFor={fieldId} className="block text-sm font-medium">
                {label}
            </label>
            <textarea
                rows={5}
                {...props}
                id={fieldId}
                className={`${control} ${error ? 'error' : ''} ${props.className ?? ''}`}
                aria-invalid={Boolean(error)}
                aria-describedby={hint || error ? `${fieldId}-help` : undefined}
            />
            {(hint || error) && (
                <p id={`${fieldId}-help`} className={`text-xs ${error ? 'text-danger' : 'text-gray-500'}`}>
                    {error ?? hint}
                </p>
            )}
        </div>
    );
}

export function Select({
    label,
    hint,
    error,
    id,
    children,
    ...props
}: FieldProps & SelectHTMLAttributes<HTMLSelectElement>) {
    const generated = useId();
    const fieldId = id ?? generated;
    return (
        <div className="space-y-2">
            <label htmlFor={fieldId} className="block text-sm font-medium">
                {label}
            </label>
            <select
                {...props}
                id={fieldId}
                className={`${control} ${error ? 'error' : ''} ${props.className ?? ''}`}
                aria-invalid={Boolean(error)}
                aria-describedby={hint || error ? `${fieldId}-help` : undefined}
            >
                {children}
            </select>
            {(hint || error) && (
                <p id={`${fieldId}-help`} className={`text-xs ${error ? 'text-danger' : 'text-gray-500'}`}>
                    {error ?? hint}
                </p>
            )}
        </div>
    );
}

export function Checkbox({ label, ...props }: { label: string } & Omit<InputHTMLAttributes<HTMLInputElement>, 'type'>) {
    return (
        <label className="flex items-center gap-2 text-sm">
            <input {...props} type="checkbox" />
            {label}
        </label>
    );
}

export function Radio({ label, ...props }: { label: string } & Omit<InputHTMLAttributes<HTMLInputElement>, 'type'>) {
    return (
        <label className="flex items-center gap-2 text-sm">
            <input {...props} type="radio" className="size-4 accent-primary" />
            {label}
        </label>
    );
}

export function Switch({ label, ...props }: { label: string } & Omit<InputHTMLAttributes<HTMLInputElement>, 'type'>) {
    return (
        <label className="inline-flex items-center gap-3 text-sm">
            <span className="toggle-switch catalog-switch">
                <input {...props} type="checkbox" role="switch" className="toggle-switch__input" aria-label={label} />
                <span
                    className="toggle-switch__slider"
                    data-on-text="Inactive"
                    data-off-text="Active"
                    aria-hidden="true"
                />
            </span>
            {label}
        </label>
    );
}

export function Slider({
    label,
    hint,
    error,
    id,
    value,
    onChange,
    min = 0,
    max = 100,
    ...props
}: FieldProps & InputHTMLAttributes<HTMLInputElement>) {
    const generated = useId();
    const fieldId = id ?? generated;
    return (
        <div className="space-y-3">
            <label htmlFor={fieldId} className="flex justify-between text-sm font-medium">
                {label}
                <output htmlFor={fieldId}>{value}</output>
            </label>
            <input
                {...props}
                id={fieldId}
                type="range"
                min={min}
                max={max}
                value={value}
                onChange={onChange}
                className="w-full accent-primary"
                aria-invalid={Boolean(error)}
                aria-describedby={hint || error ? `${fieldId}-help` : undefined}
            />
            <div className="flex justify-between text-xs text-gray-500">
                <span>{min}</span>
                <span>{max}</span>
            </div>
            {(hint || error) && (
                <p id={`${fieldId}-help`} className={`text-xs ${error ? 'text-danger' : 'text-gray-500'}`}>
                    {error ?? hint}
                </p>
            )}
        </div>
    );
}

export function FileUpload({
    label,
    accept,
    onChange,
    hint,
    error,
    ...props
}: FieldProps & InputHTMLAttributes<HTMLInputElement>) {
    const [names, setNames] = useState<string[]>([]);
    const [image, setImage] = useState<File | null>(null);
    const [preview, setPreview] = useState('');
    useEffect(() => {
        if (!image) {
            setPreview('');
            return;
        }
        const url = URL.createObjectURL(image);
        setPreview(url);
        return () => URL.revokeObjectURL(url);
    }, [image]);
    return (
        <div className="space-y-2">
            <label className="block rounded-custom border-2 border-dashed border-primary/30 bg-primary/5 p-6 text-center text-sm">
                <span className="mb-3 block font-medium">{label}</span>
                <input
                    {...props}
                    type="file"
                    accept={accept}
                    className="max-w-full text-xs file:mr-3 file:rounded file:border-0 file:bg-primary file:px-3 file:py-2 file:text-white"
                    onChange={(event) => {
                        setNames(Array.from(event.target.files ?? []).map((file) => file.name));
                        const file = event.target.files?.[0];
                        setImage(file?.type.startsWith('image/') ? file : null);
                        onChange?.(event);
                    }}
                />
            </label>
            {preview && (
                <img src={preview} alt="Selected image preview" className="max-h-48 rounded-custom object-contain" />
            )}
            {(hint || error) && <p className={`text-xs ${error ? 'text-danger' : 'text-gray-500'}`}>{error ?? hint}</p>}
            <p className="text-xs text-gray-500" aria-live="polite">
                {names.length ? names.join(', ') : 'No files selected'}
            </p>
        </div>
    );
}
