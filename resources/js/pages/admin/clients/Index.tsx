import { Head, Link } from '@inertiajs/react';
import { Eye, Edit2, Plus, Briefcase } from 'react-feather';
import AdminLayout from '../../../layouts/admin/AdminLayout';
import DataTable from '../../../components/admin/DataTable';
import { Alert, Badge, Card } from '../../../components/admin/Ui';
import type { ClientRecord } from './types';
type Props = {
    userName: string;
    clients: ClientRecord[];
    canCreate: boolean;
    canUpdate: boolean;
    status?: string | null;
};
export default function Clients({ userName, clients, canCreate, canUpdate, status }: Props) {
    return (
        <AdminLayout userName={userName}>
            <Head title="Clients" />
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold">Clients</h1>
                    <p className="mt-2 text-sm text-gray-500">Client contacts and milestones.</p>
                </div>
                {canCreate && (
                    <Link
                        href="/admin/clients/create"
                        className="inline-flex items-center gap-2 rounded-custom bg-primary px-4 py-3 text-sm font-semibold text-white"
                    >
                        <Plus size={17} aria-hidden="true" />
                        Add client
                    </Link>
                )}
            </div>
            {status && (
                <div className="mb-6">
                    <Alert tone="success">{status}</Alert>
                </div>
            )}
            <Card title="All clients">
                <DataTable
                    rows={clients}
                    caption="Clients"
                    columns={[
                        {
                            key: 'name',
                            label: 'Client',
                            render: (client) => (
                                <div className="flex items-center gap-3">
                                    {client.logo_path ? (
                                        <img
                                            src={`/storage/${client.logo_path}`}
                                            alt=""
                                            className="size-10 shrink-0 rounded-custom border border-gray-100 bg-white object-contain p-1"
                                        />
                                    ) : (
                                        <span className="flex size-10 shrink-0 items-center justify-center rounded-custom bg-primary/10 text-primary">
                                            <Briefcase size={18} aria-hidden="true" />
                                        </span>
                                    )}
                                    <div>
                                        <Link
                                            href={`/admin/clients/${client.id}`}
                                            className="font-semibold text-primary"
                                        >
                                            {client.name}
                                        </Link>
                                        <p className="mt-1 text-xs text-gray-500">{client.contact_person_name}</p>
                                    </div>
                                </div>
                            ),
                        },
                        { key: 'email', label: 'Email' },
                        { key: 'phone', label: 'Phone', render: (client) => client.phone ?? '-' },
                        {
                            key: 'status',
                            label: 'Status',
                            render: (client) => (
                                <Badge tone={client.status === 'active' ? 'success' : 'info'}>
                                    {client.status.replaceAll('_', ' ')}
                                </Badge>
                            ),
                        },
                        { key: 'onboarded_on', label: 'Onboarded on' },
                        {
                            key: 'id',
                            label: 'Actions',
                            sortable: false,
                            searchable: false,
                            render: (client) => (
                                <div className="flex items-center gap-3 whitespace-nowrap">
                                    <Link
                                        href={`/admin/clients/${client.id}`}
                                        aria-label={`View ${client.name}`}
                                        className="inline-flex items-center gap-1.5 rounded bg-primary/10 px-3 py-2 text-xs font-semibold text-primary"
                                    >
                                        <Eye size={14} aria-hidden="true" />
                                        View
                                    </Link>
                                    {canUpdate && (
                                        <Link
                                            href={`/admin/clients/${client.id}/edit`}
                                            aria-label={`Edit ${client.name}`}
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
