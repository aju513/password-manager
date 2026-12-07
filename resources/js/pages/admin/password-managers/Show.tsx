import { Head, Link } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';
import { Eye, EyeOff } from 'react-feather';
import AdminLayout from '../../../layouts/admin/AdminLayout';
import { Button, Card } from '../../../components/admin/Ui';
import type { SelectOption } from '../../../components/admin/MultiSelect';
import type { CredentialDetails } from './types';

function Secret({ id, config }: { id: number; config: string }) {
    const [secret, setSecret] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const request = useRef<AbortController | null>(null);
    useEffect(() => () => request.current?.abort(), []);
    async function toggle() {
        if (secret !== null) {
            setSecret(null);
            return;
        }
        setLoading(true);
        setError('');
        const controller = new AbortController();
        request.current = controller;
        try {
            const response = await fetch(
                `/admin/password-managers/${id}/secrets?config=${encodeURIComponent(config)}`,
                {
                    headers: { Accept: 'application/json' },
                    cache: 'no-store',
                    credentials: 'same-origin',
                    signal: controller.signal,
                },
            );
            if (!response.ok) throw new Error('Unable to reveal this password.');
            const data: unknown = await response.json();
            if (!data || typeof data !== 'object' || !('password' in data) || typeof data.password !== 'string')
                throw new Error('Unable to reveal this password.');
            setSecret(data.password);
        } catch {
            if (!controller.signal.aborted) setError('Unable to reveal this password. Please try again.');
        } finally {
            if (!controller.signal.aborted) setLoading(false);
        }
    }
    return (
        <div className="space-y-2">
            <p className="text-xs font-medium text-gray-500">Password</p>
            <div className="flex flex-wrap items-center gap-3">
                <span className="break-all rounded bg-gray-50 px-3 py-2 font-mono text-sm">
                    {secret ?? '************'}
                </span>
                <Button
                    onClick={() => {
                        void toggle();
                    }}
                    disabled={loading}
                >
                    {secret !== null ? <EyeOff size={15} aria-hidden="true" /> : <Eye size={15} aria-hidden="true" />}
                    {loading ? 'Loading...' : secret !== null ? 'Hide' : 'Reveal'}
                </Button>
            </div>
            {error && (
                <p role="alert" className="text-xs text-danger">
                    {error}
                </p>
            )}
        </div>
    );
}

type Props = {
    userName: string;
    record: { id: number; clientName: string; logo_path: string | null; entries: CredentialDetails[] };
    configOptions: SelectOption[];
    canUpdate: boolean;
};

export default function PasswordDetails({ userName, record, configOptions, canUpdate }: Props) {
    return (
        <AdminLayout userName={userName}>
            <Head title={`${record.clientName} passwords`} />
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
                <div>
                    <Link href="/admin/password-managers" className="text-xs text-primary">
                        Back to Password Manager
                    </Link>
                    <h1 className="mt-2 text-2xl font-bold">{record.clientName}</h1>
                </div>
                {canUpdate && (
                    <Link
                        href={`/admin/password-managers/${record.id}/edit`}
                        className="rounded-custom bg-primary px-4 py-3 text-sm font-semibold text-white"
                    >
                        Edit passwords
                    </Link>
                )}
            </div>
            <div className="space-y-6">
                {record.entries.map((entry) => (
                    <Card
                        key={entry.config}
                        title={configOptions.find((option) => option.value === entry.config)?.label ?? entry.config}
                    >
                        <div className="grid gap-6 md:grid-cols-2">
                            <div>
                                <p className="text-xs font-medium text-gray-500">Login URL</p>
                                {entry.url ? (
                                    <a
                                        href={entry.url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="mt-2 block break-all text-sm text-primary underline"
                                    >
                                        {entry.url}
                                    </a>
                                ) : (
                                    <p className="mt-2 text-sm">Not provided</p>
                                )}
                            </div>
                            <div>
                                <p className="text-xs font-medium text-gray-500">Username or email</p>
                                <p className="mt-2 break-all text-sm">{entry.username}</p>
                            </div>
                            <Secret id={record.id} config={entry.config} />
                            <div>
                                <p className="text-xs font-medium text-gray-500">Notes</p>
                                <p className="mt-2 whitespace-pre-wrap text-sm">{entry.notes || 'No notes added.'}</p>
                            </div>
                        </div>
                    </Card>
                ))}
                {!record.entries.length && (
                    <Card title="No active services">
                        <p className="text-sm text-gray-500">
                            Select the required services on the client before managing their passwords.
                        </p>
                    </Card>
                )}
            </div>
        </AdminLayout>
    );
}
