import { useState, type ReactNode } from 'react';
import { Button } from './Ui';

export type Column<T> = {
    key: keyof T & string;
    label: string;
    render?: (row: T) => ReactNode;
    sortable?: boolean;
    searchable?: boolean;
};
export default function DataTable<T extends { id: string | number }>({
    rows,
    columns,
    caption,
    pageSize = 5,
}: {
    rows: T[];
    columns: Column<T>[];
    caption: string;
    pageSize?: number;
}) {
    const [search, setSearch] = useState('');
    const [page, setPage] = useState(1);
    const [sort, setSort] = useState<{ key: keyof T & string; descending: boolean } | null>(null);
    const filtered = rows.filter((row) =>
        columns.some(
            ({ key, searchable = true }) => searchable && String(row[key]).toLowerCase().includes(search.toLowerCase()),
        ),
    );
    if (sort)
        filtered.sort(
            (a, b) =>
                String(a[sort.key]).localeCompare(String(b[sort.key]), undefined, { numeric: true }) *
                (sort.descending ? -1 : 1),
        );
    const size = Math.max(1, pageSize);
    const pages = Math.max(1, Math.ceil(filtered.length / size));
    const current = Math.min(page, pages);
    return (
        <div className="space-y-4">
            <label className="flex max-w-xs flex-col gap-2 text-sm font-medium">
                Search table
                <input
                    type="search"
                    value={search}
                    onChange={(event) => {
                        setSearch(event.target.value);
                        setPage(1);
                    }}
                    className="rounded-custom border border-gray-200 px-3 py-2"
                    placeholder="Search items…"
                />
            </label>
            <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                    <caption className="sr-only">{caption}</caption>
                    <thead className="bg-[#f1f4f9] text-[#74849e]">
                        <tr>
                            {columns.map(({ key, label, sortable = true }) => (
                                <th
                                    key={key}
                                    scope="col"
                                    aria-sort={
                                        sortable
                                            ? sort?.key === key
                                                ? sort.descending
                                                    ? 'descending'
                                                    : 'ascending'
                                                : 'none'
                                            : undefined
                                    }
                                >
                                    {sortable ? (
                                        <button
                                            type="button"
                                            className="w-full px-4 py-3 text-left font-semibold"
                                            onClick={() =>
                                                setSort({
                                                    key,
                                                    descending: sort?.key === key ? !sort.descending : false,
                                                })
                                            }
                                        >
                                            {label}{' '}
                                            <span aria-hidden="true">
                                                {sort?.key === key ? (sort.descending ? '↓' : '↑') : '↕'}
                                            </span>
                                        </button>
                                    ) : (
                                        <span className="block px-4 py-3 font-semibold">{label}</span>
                                    )}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {filtered.slice((current - 1) * size, current * size).map((row) => (
                            <tr key={row.id} className="border-b border-gray-100 hover:bg-gray-50">
                                {columns.map(({ key, render }) => (
                                    <td key={key} className="px-4 py-4">
                                        {render ? render(row) : String(row[key])}
                                    </td>
                                ))}
                            </tr>
                        ))}
                        {!filtered.length && (
                            <tr>
                                <td colSpan={columns.length} className="p-8 text-center text-gray-500">
                                    No matching items.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-gray-500">
                <p aria-live="polite">
                    {filtered.length} results · Page {current} of {pages}
                </p>
                <div className="flex gap-2">
                    <Button disabled={current === 1} onClick={() => setPage(current - 1)}>
                        Previous
                    </Button>
                    <Button disabled={current === pages} onClick={() => setPage(current + 1)}>
                        Next
                    </Button>
                </div>
            </div>
        </div>
    );
}
