import { Form as InertiaForm, Head, Link } from '@inertiajs/react';
import { useState } from 'react';
import AdminLayout from '../../../layouts/admin/AdminLayout';
import { FileUpload, Input, Select, Textarea } from '../../../components/admin/FormControls';
import MultiSelect, { type SelectOption } from '../../../components/admin/MultiSelect';
import { Alert, Button, Card } from '../../../components/admin/Ui';
import type { ClientRecord } from './types';

type Props = {
    userName: string;
    client: ClientRecord | null;
    employees: { id: number; name: string }[];
    passwordConfigOptions: SelectOption[];
};

export default function ClientForm({ userName, client, employees, passwordConfigOptions }: Props) {
    const [configs, setConfigs] = useState(client?.password_configs ?? []);
    const title = client ? 'Edit client' : 'Add client';
    return (
        <AdminLayout userName={userName}>
            <Head title={title} />
            <div className="mb-6 flex items-center justify-between gap-3">
                <div>
                    <p className="mb-2 text-xs text-gray-500">Clients / {title}</p>
                    <h1 className="text-2xl font-bold">{title}</h1>
                </div>
                <Link href="/admin/clients" className="text-sm font-semibold text-primary">
                    Back to clients
                </Link>
            </div>
            <InertiaForm
                action={client ? `/admin/clients/${client.id}` : '/admin/clients'}
                method={client ? 'put' : 'post'}
            >
                {({ errors, processing }) => (
                    <div className="space-y-6">
                        {Object.keys(errors).length > 0 && (
                            <Alert tone="danger">Please correct the highlighted fields.</Alert>
                        )}
                        <Card title="Client details" description="Company information and primary contact.">
                            <div className="grid gap-5 md:grid-cols-2">
                                <Input
                                    label="Client name"
                                    name="name"
                                    required
                                    maxLength={255}
                                    defaultValue={client?.name ?? ''}
                                    error={errors.name}
                                />
                                <Input
                                    label="Contact person name"
                                    name="contact_person_name"
                                    required
                                    maxLength={255}
                                    defaultValue={client?.contact_person_name ?? ''}
                                    error={errors.contact_person_name}
                                />
                                <Input
                                    label="Email"
                                    name="email"
                                    type="email"
                                    required
                                    maxLength={255}
                                    defaultValue={client?.email ?? ''}
                                    error={errors.email}
                                />
                                <Input
                                    label="Phone"
                                    name="phone"
                                    type="tel"
                                    maxLength={50}
                                    defaultValue={client?.phone ?? ''}
                                    error={errors.phone}
                                />
                                <Select
                                    label="Status"
                                    name="status"
                                    defaultValue={client?.status ?? 'active'}
                                    error={errors.status}
                                >
                                    <option value="prospect">Prospect</option>
                                    <option value="active">Active</option>
                                    <option value="on_hold">On hold</option>
                                    <option value="inactive">Inactive</option>
                                </Select>
                                <Select
                                    label="Assigned employee"
                                    name="assigned_to"
                                    defaultValue={client?.assigned_to ?? ''}
                                    error={errors.assigned_to}
                                >
                                    <option value="">Unassigned</option>
                                    {employees.map((employee) => (
                                        <option key={employee.id} value={employee.id}>
                                            {employee.name}
                                        </option>
                                    ))}
                                </Select>
                                <Input
                                    label="Onboarded on"
                                    name="onboarded_on"
                                    type="date"
                                    required
                                    defaultValue={client?.onboarded_on ?? ''}
                                    error={errors.onboarded_on}
                                />
                                <Input
                                    label="Launched on"
                                    name="launched_on"
                                    type="date"
                                    defaultValue={client?.launched_on ?? ''}
                                    error={errors.launched_on}
                                    hint="Leave blank until launched."
                                />
                            </div>
                        </Card>
                        <Card title="Client logo" description="Upload a PNG, JPEG or WebP image, up to 2 MB.">
                            {client?.logo_path && (
                                <img
                                    src={`/storage/${client.logo_path}`}
                                    alt={`${client.name} current logo`}
                                    className="mb-4 size-24 rounded-custom border border-gray-100 object-contain p-2"
                                />
                            )}
                            <FileUpload
                                label={client?.logo_path ? 'Replace logo' : 'Choose logo'}
                                name="logo"
                                accept="image/png,image/jpeg,image/webp"
                                error={errors.logo}
                                hint={client?.logo_path ? 'Leave empty to keep the current logo.' : undefined}
                            />
                        </Card>
                        <Card title="Password configurations" description="Choose the services used by this client.">
                            <MultiSelect
                                label="Configurations"
                                name="password_configs"
                                options={passwordConfigOptions}
                                value={configs}
                                onChange={setConfigs}
                                error={
                                    errors.password_configs ??
                                    Object.entries(errors).find(([key]) => key.startsWith('password_configs.'))?.[1]
                                }
                            />
                        </Card>
                        <Card title="Additional information">
                            <div className="grid gap-5 md:grid-cols-2">
                                <Textarea
                                    label="Address"
                                    name="address"
                                    maxLength={2000}
                                    defaultValue={client?.address ?? ''}
                                    error={errors.address}
                                />
                                <Textarea
                                    label="Internal notes"
                                    name="notes"
                                    maxLength={10000}
                                    defaultValue={client?.notes ?? ''}
                                    error={errors.notes}
                                />
                            </div>
                        </Card>
                        <div className="flex items-center justify-end gap-4">
                            <Link href="/admin/clients" className="text-sm text-gray-500">
                                Cancel
                            </Link>
                            <Button type="submit" solid disabled={processing}>
                                {processing ? 'Saving…' : client ? 'Save changes' : 'Create client'}
                            </Button>
                        </div>
                    </div>
                )}
            </InertiaForm>
        </AdminLayout>
    );
}
