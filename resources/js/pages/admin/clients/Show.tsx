import { Head, Link } from '@inertiajs/react';
import { Briefcase, Edit2 } from 'react-feather';
import AdminLayout from '../../../layouts/admin/AdminLayout';
import { Badge, Card } from '../../../components/admin/Ui';
import type { SelectOption } from '../../../components/admin/MultiSelect';
import type { ClientRecord } from './types';

type Props = {
    userName: string;
    client: ClientRecord;
    assignedEmployee: string | null;
    canUpdate: boolean;
    passwordConfigOptions: SelectOption[];
};

export default function ClientDetails({ userName, client, assignedEmployee, canUpdate, passwordConfigOptions }: Props) {
    const details = [
        ['Contact person', client.contact_person_name],
        ['Email', client.email],
        ['Phone', client.phone],
        ['Status', client.status.replaceAll('_', ' ')],
        ['Assigned employee', assignedEmployee],
        ['Onboarded on', client.onboarded_on],
        ['Launched on', client.launched_on],
        ['Address', client.address],
    ];
    return (
        <AdminLayout userName={userName}>
            <Head title={client.name} />
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
                <div>
                    <Link href="/admin/clients" className="text-xs text-primary">
                        Back to clients
                    </Link>
                    <h1 className="mt-2 text-2xl font-bold">Client details</h1>
                </div>
                {canUpdate && (
                    <Link
                        href={`/admin/clients/${client.id}/edit`}
                        className="inline-flex items-center gap-2 rounded-custom bg-primary px-4 py-3 text-sm font-semibold text-white"
                    >
                        <Edit2 size={16} aria-hidden="true" />
                        Edit client
                    </Link>
                )}
            </div>
            <div className="space-y-6">
                <Card title={client.name}>
                    <div className="mb-6 flex items-center gap-4">
                        {client.logo_path ? (
                            <img
                                src={`/storage/${client.logo_path}`}
                                alt={`${client.name} logo`}
                                className="size-24 rounded-custom border border-gray-100 bg-white object-contain p-2"
                            />
                        ) : (
                            <span className="flex size-20 items-center justify-center rounded-custom bg-primary/10 text-primary">
                                <Briefcase size={30} aria-hidden="true" />
                            </span>
                        )}
                        <Badge tone={client.status === 'active' ? 'success' : 'info'}>
                            {client.status.replaceAll('_', ' ')}
                        </Badge>
                    </div>
                    <dl className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        {details.map(([label, value]) => (
                            <div key={label}>
                                <dt className="text-xs font-medium text-gray-500">{label}</dt>
                                <dd className="mt-2 whitespace-pre-wrap break-words text-sm">
                                    {value || 'Not provided'}
                                </dd>
                            </div>
                        ))}
                    </dl>
                </Card>
                <Card title="Password configurations">
                    <div className="flex flex-wrap gap-2">
                        {client.password_configs.map((value) => (
                            <Badge key={value}>
                                {passwordConfigOptions.find((option) => option.value === value)?.label ?? value}
                            </Badge>
                        ))}
                        {!client.password_configs.length && (
                            <p className="text-sm text-gray-500">No configurations selected.</p>
                        )}
                    </div>
                </Card>
                <Card title="Internal notes">
                    <p className="whitespace-pre-wrap text-sm">{client.notes || 'No notes added.'}</p>
                </Card>
            </div>
        </AdminLayout>
    );
}
