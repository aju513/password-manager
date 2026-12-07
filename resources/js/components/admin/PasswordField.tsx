import { useState } from 'react';
import { Eye, EyeOff } from 'react-feather';
import { Input } from './FormControls';

export default function PasswordField({
    name,
    label,
    required,
    error,
    existing = false,
}: {
    name: string;
    label: string;
    required?: boolean;
    error?: string;
    existing?: boolean;
}) {
    const [visible, setVisible] = useState(false);
    return (
        <div className="space-y-2">
            <Input
                label={label}
                name={name}
                type={visible ? 'text' : 'password'}
                autoComplete="new-password"
                required={required}
                maxLength={4096}
                error={error}
                hint={existing ? 'Leave blank to keep the saved password.' : undefined}
            />
            <button
                type="button"
                onClick={() => setVisible(!visible)}
                className="inline-flex items-center gap-2 text-xs font-medium text-primary"
            >
                {visible ? <EyeOff size={14} aria-hidden="true" /> : <Eye size={14} aria-hidden="true" />}
                {visible ? 'Hide password' : 'Show password'}
            </button>
        </div>
    );
}
