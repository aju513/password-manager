import { Form as InertiaForm, Head, Link } from '@inertiajs/react';
import { useState } from 'react';
import AdminLayout from '../../../layouts/admin/AdminLayout';
import { Input, Select, Textarea } from '../../../components/admin/FormControls';
import PasswordField from '../../../components/admin/PasswordField';
import { Alert, Button, Card } from '../../../components/admin/Ui';
import type { SelectOption } from '../../../components/admin/MultiSelect';
import type { PasswordClient, PasswordRecord } from './types';

type Props = {
    userName: string;
    clients: PasswordClient[];
    record: PasswordRecord | null;
    configOptions: SelectOption[];
};

export default function PasswordForm({ userName, clients, record, configOptions }: Props) {
    const [clientId, setClientId] = useState(record ? String(record.client_id) : '');
    const client = clients.find((client) => String(client.id) === clientId);
    const title = record ? 'Edit passwords' : 'Add passwords';
    return (
        <AdminLayout userName={userName}>
            <Head title={title} />
            <div className="mb-6 flex items-center justify-between gap-4">
                <h1 className="text-2xl font-bold">{title}</h1>
                <Link href="/admin/password-managers" className="text-sm font-semibold text-primary">
                    Back to Password Manager
                </Link>
            </div>
            <InertiaForm
                action={record ? `/admin/password-managers/${record.id}` : '/admin/password-managers'}
                method={record ? 'put' : 'post'}
                resetOnSuccess
            >
                {({ errors, processing }) => (
                    <div className="space-y-6">
                        {Object.keys(errors).length > 0 && (
                            <Alert tone="danger">Please correct the highlighted fields.</Alert>
                        )}
                        <Card
                            title="Client"
                            description="Credential fields follow the configurations selected on this client."
                        >
                            {record && <input type="hidden" name="client_id" value={clientId} />}
                            <Select
                                label="Client"
                                name={record ? undefined : 'client_id'}
                                value={clientId}
                                onChange={(event) => setClientId(event.target.value)}
                                required
                                disabled={Boolean(record)}
                                error={errors.client_id}
                            >
                                <option value="">Select a client</option>
                                {clients.map((client) => (
                                    <option key={client.id} value={client.id}>
                                        {client.name}
                                    </option>
                                ))}
                            </Select>
                        </Card>
                        {client && !client.password_configs.length && (
                            <Alert tone="warning">
                                This client has no password configurations. Select services in the client form first.
                            </Alert>
                        )}
                        {errors.entries && <Alert tone="danger">{errors.entries}</Alert>}
                        <div key={clientId} className="space-y-6">
                            {client?.password_configs.map((config, index) => {
                                const saved = record?.entries.find((entry) => entry.config === config);
                                const prefix = `entries[${index}]`;
                                const errorKey = `entries.${index}`;
                                return (
                                    <Card
                                        key={config}
                                        title={configOptions.find((option) => option.value === config)?.label ?? config}
                                    >
                                        <input type="hidden" name={`${prefix}[config]`} value={config} />
                                        {errors[`${errorKey}.config`] && (
                                            <Alert tone="danger">{errors[`${errorKey}.config`]}</Alert>
                                        )}
                                        <div className="grid gap-5 md:grid-cols-2">
                                            <Input
                                                label="Login URL"
                                                name={`${prefix}[url]`}
                                                type="url"
                                                maxLength={2048}
                                                placeholder="https://example.com/login"
                                                defaultValue={saved?.url ?? ''}
                                                error={errors[`${errorKey}.url`]}
                                            />
                                            <Input
                                                label="Username or email"
                                                name={`${prefix}[username]`}
                                                autoComplete="off"
                                                maxLength={255}
                                                required
                                                defaultValue={saved?.username ?? ''}
                                                error={errors[`${errorKey}.username`]}
                                            />
                                            <PasswordField
                                                label="Password"
                                                name={`${prefix}[password]`}
                                                required={!saved?.hasPassword}
                                                existing={saved?.hasPassword}
                                                error={errors[`${errorKey}.password`]}
                                            />
                                            <Textarea
                                                label="Notes"
                                                name={`${prefix}[notes]`}
                                                maxLength={5000}
                                                rows={3}
                                                defaultValue={saved?.notes ?? ''}
                                                error={errors[`${errorKey}.notes`]}
                                            />
                                        </div>
                                    </Card>
                                );
                            })}
                        </div>
                        <div className="flex items-center justify-end gap-4">
                            <Link href="/admin/password-managers" className="text-sm text-gray-500">
                                Cancel
                            </Link>
                            <Button type="submit" solid disabled={processing || !client?.password_configs.length}>
                                {processing ? 'Saving...' : record ? 'Save changes' : 'Create password record'}
                            </Button>
                        </div>
                    </div>
                )}
            </InertiaForm>
        </AdminLayout>
    );
}
