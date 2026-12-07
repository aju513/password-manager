import { Head, Link } from '@inertiajs/react';
import { Edit2, Eye, Key, Plus } from 'react-feather';
import AdminLayout from '../../../layouts/admin/AdminLayout';
import DataTable from '../../../components/admin/DataTable';
import { Alert, Card } from '../../../components/admin/Ui';

type Row = { id: number; clientName: string; logo_path: string | null; serviceCount: number; updated_at: string };
type Props = { userName: string; records: Row[]; canCreate: boolean; canUpdate: boolean; status?: string | null };

export default function PasswordManagers({ userName, records, canCreate, canUpdate, status }: Props) {
    return (
        <AdminLayout userName={userName}>
            <Head title="Password Manager" />
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold">Password Manager</h1>
                    <p className="mt-2 text-sm text-gray-500">
                        Manage credentials for each client's selected services.
                    </p>
                </div>
                {canCreate && (
                    <Link
                        href="/admin/password-managers/create"
                        className="inline-flex items-center gap-2 rounded-custom bg-primary px-4 py-3 text-sm font-semibold text-white"
                    >
                        <Plus size={17} aria-hidden="true" />
                        Add passwords
                    </Link>
                )}
            </div>
            {status && (
                <div className="mb-6">
                    <Alert tone="success">{status}</Alert>
                </div>
            )}
            <Card title="Client passwords">
                <DataTable
                    rows={records}
                    caption="Client password records"
                    columns={[
                        {
                            key: 'clientName',
                            label: 'Client',
                            render: (record) => (
                                <div className="flex items-center gap-3">
                                    {record.logo_path ? (
                                        <img
                                            src={`/storage/${record.logo_path}`}
                                            alt=""
                                            className="size-10 rounded-custom border border-gray-100 object-contain p-1"
                                        />
                                    ) : (
                                        <span className="flex size-10 items-center justify-center rounded-custom bg-primary/10 text-primary">
                                            <Key size={18} aria-hidden="true" />
                                        </span>
                                    )}
                                    <Link
                                        href={`/admin/password-managers/${record.id}`}
                                        className="font-semibold text-primary"
                                    >
                                        {record.clientName}
                                    </Link>
                                </div>
                            ),
                        },
                        { key: 'serviceCount', label: 'Saved services' },
                        { key: 'updated_at', label: 'Updated', render: (record) => record.updated_at.slice(0, 10) },
                        {
                            key: 'id',
                            label: 'Actions',
                            sortable: false,
                            searchable: false,
                            render: (record) => (
                                <div className="flex gap-3">
                                    <Link
                                        href={`/admin/password-managers/${record.id}`}
                                        aria-label={`View passwords for ${record.clientName}`}
                                        className="inline-flex items-center gap-1.5 rounded bg-primary/10 px-3 py-2 text-xs font-semibold text-primary"
                                    >
                                        <Eye size={14} aria-hidden="true" />
                                        View
                                    </Link>
                                    {canUpdate && (
                                        <Link
                                            href={`/admin/password-managers/${record.id}/edit`}
                                            aria-label={`Edit passwords for ${record.clientName}`}
                                            className="inline-flex items-center gap-1.5 rounded bg-success/10 px-3 py-2 text-xs font-semibold text-success"
                                        >
                                            <Edit2 size={14} aria-hidden="true" />
                                            Edit
                                        </Link>
                                    )}
                                </div>
                            ),
                        },
                    ]}
                />
            </Card>
        </AdminLayout>
    );
}
