import { useId, useState } from 'react';
import { ChevronDown } from 'react-feather';

export type SelectOption = { value: string; label: string };

export default function MultiSelect({
    label,
    name,
    options,
    value,
    onChange,
    error,
}: {
    label: string;
    name: string;
    options: SelectOption[];
    value: string[];
    onChange: (value: string[]) => void;
    error?: string;
}) {
    const id = useId();
    const [search, setSearch] = useState('');
    return (
        <div className="space-y-2">
            <span id={`${id}-label`} className="block text-sm font-medium">
                {label}
            </span>
            {value.map((item) => (
                <input key={item} type="hidden" name={`${name}[]`} value={item} />
            ))}
            <details className="relative rounded-custom border border-[#dfe5ef] bg-white">
                <summary
                    aria-labelledby={`${id}-label`}
                    aria-describedby={error ? `${id}-error` : `${id}-hint`}
                    className="flex cursor-pointer list-none items-center justify-between gap-3 px-3 py-3 text-sm"
                >
                    <span>
                        {value.length
                            ? options
                                  .filter((option) => value.includes(option.value))
                                  .map((option) => option.label)
                                  .join(', ')
                            : 'Select configurations'}
                    </span>
                    <ChevronDown size={16} aria-hidden="true" />
                </summary>
                <div className="absolute inset-x-0 top-full z-20 mt-1 rounded-custom border border-gray-200 bg-white p-3 shadow-lg">
                    <input
                        type="search"
                        aria-label={`Search ${label}`}
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        placeholder="Search configurations…"
                        className="mb-3 w-full rounded border border-gray-200 p-2 text-sm"
                    />
                    <div className="max-h-60 space-y-1 overflow-auto">
                        {options
                            .filter((option) => option.label.toLowerCase().includes(search.toLowerCase()))
                            .map((option) => (
                                <label
                                    key={option.value}
                                    className="flex cursor-pointer items-center gap-3 rounded px-2 py-2 text-sm hover:bg-dim_bg"
                                >
                                    <input
                                        type="checkbox"
                                        checked={value.includes(option.value)}
                                        onChange={(event) =>
                                            onChange(
                                                event.target.checked
                                                    ? [...value, option.value]
                                                    : value.filter((item) => item !== option.value),
                                            )
                                        }
                                    />
                                    {option.label}
                                </label>
                            ))}
                    </div>
                </div>
            </details>
            {error ? (
                <p id={`${id}-error`} role="alert" className="text-xs text-danger">
                    {error}
                </p>
            ) : (
                <p id={`${id}-hint`} className="text-xs text-gray-500">
                    Select one or more services. Credentials are managed separately.
                </p>
            )}
        </div>
    );
}
