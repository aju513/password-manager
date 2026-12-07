import { Head } from '@inertiajs/react';
import { lazy, Suspense, useState } from 'react';
import AdminLayout from '../../layouts/admin/AdminLayout';
import {
    Input,
    Textarea,
    Select,
    Checkbox,
    Radio,
    Switch,
    Slider,
    FileUpload,
} from '../../components/admin/FormControls';
import { Alert, Badge, Button, Card, Modal, Progress, Tabs, type Tone } from '../../components/admin/Ui';
import DataTable from '../../components/admin/DataTable';

const RichTextEditor = lazy(() => import('../../components/admin/RichTextEditor'));
const tones: Tone[] = ['primary', 'success', 'info', 'warning', 'danger'];
const sections = ['Forms', 'Feedback', 'Data & navigation'];
const rows = Array.from({ length: 12 }, (_, index) => ({
    id: index + 1,
    name: ['Personal vault', 'Work account', 'Travel documents'][index % 3],
    category: ['Passwords', 'Secure notes', 'Shared vaults'][index % 3],
    status: index % 3 ? 'Active' : 'Draft',
}));

export default function Components({ userName }: { userName: string }) {
    const [section, setSection] = useState('Forms');
    const [description, setDescription] = useState('');
    const [html, setHtml] = useState('<p>Write and format your <strong>content</strong> here.</p>');
    const [enabled, setEnabled] = useState(true);
    const [checked, setChecked] = useState(true);
    const [visibility, setVisibility] = useState('private');
    const [strength, setStrength] = useState(65);
    const [passwordLength, setPasswordLength] = useState(16);
    const [modal, setModal] = useState(false);
    const [toast, setToast] = useState(false);
    const [tab, setTab] = useState('Overview');
    const [query, setQuery] = useState('');
    const [tags, setTags] = useState<string[]>(['Personal']);
    return (
        <AdminLayout userName={userName}>
            <Head title="Admin components" />
            <div className="mb-7 flex flex-wrap items-start justify-between gap-4">
                <div>
                    <p className="mb-2 text-xs text-gray-500">Admin / Components</p>
                    <h1 className="text-2xl font-bold">Components</h1>
                    <p className="mt-2 text-sm text-gray-500">
                        The admin's reusable controls and interaction patterns. Try each example below.
                    </p>
                </div>
                <Badge>Component library</Badge>
            </div>
            <div className="mb-6 rounded-custom bg-white px-6 shadow-custom">
                <Tabs items={sections} value={section} onChange={setSection} label="Component categories" />
            </div>
            {section === 'Forms' && (
                <div className="grid gap-6 xl:grid-cols-2">
                    <Card title="Text inputs" description="Labels, hints, required fields, disabled and error states.">
                        <div className="grid gap-5 sm:grid-cols-2">
                            <Input label="Name" placeholder="Enter a name" required />
                            <Input label="Email" type="email" placeholder="name@example.com" />
                            <Input
                                label="Password"
                                type="password"
                                autoComplete="new-password"
                                placeholder="Enter a password"
                            />
                            <Input label="Website" type="url" placeholder="https://example.com" />
                            <Input label="Quantity" type="number" min={0} defaultValue={1} />
                            <Input label="Read only" value="Generated automatically" readOnly />
                            <Input label="Disabled field" disabled value="Unavailable" />
                            <Input
                                label="Validation error"
                                defaultValue="invalid-email"
                                error="Enter a valid email address."
                            />
                        </div>
                    </Card>
                    <Card title="Textarea" description="Plain text with a character limit and live counter.">
                        <Textarea
                            label="Description"
                            placeholder="Add a short description…"
                            value={description}
                            maxLength={320}
                            onChange={(event) => setDescription(event.target.value)}
                            hint={`${description.length} / 320 characters`}
                        />
                        <div className="mt-5">
                            <Textarea
                                label="Disabled textarea"
                                disabled
                                defaultValue="This field cannot be edited."
                                rows={3}
                            />
                        </div>
                    </Card>
                    <Card
                        title="Selects & multiple choices"
                        description="Single selection, searchable options, and multiple selection."
                    >
                        <div className="space-y-5">
                            <Select label="Category" defaultValue="">
                                <option value="" disabled>
                                    Select category
                                </option>
                                <option>Personal</option>
                                <option>Work</option>
                                <option>Travel</option>
                            </Select>
                            <Input
                                label="Search options"
                                type="search"
                                value={query}
                                onChange={(event) => setQuery(event.target.value)}
                                placeholder="Filter tags…"
                            />
                            <Select
                                label="Tags"
                                multiple
                                size={4}
                                value={tags}
                                onChange={(event) =>
                                    setTags(Array.from(event.target.selectedOptions).map((option) => option.value))
                                }
                                hint="Use Ctrl or Command to select multiple tags."
                            >
                                {['Personal', 'Work', 'Travel', 'Finance', 'Social']
                                    .filter(
                                        (option) =>
                                            option.toLowerCase().includes(query.toLowerCase()) || tags.includes(option),
                                    )
                                    .map((option) => (
                                        <option key={option}>{option}</option>
                                    ))}
                            </Select>
                            <div className="flex flex-wrap gap-2">
                                {tags.map((tag) => (
                                    <Badge key={tag}>{tag}</Badge>
                                ))}
                            </div>
                        </div>
                    </Card>
                    <Card title="Checkboxes, radios & status switch">
                        <div className="space-y-6">
                            <fieldset className="space-y-3">
                                <legend className="mb-3 text-sm font-medium">Checkboxes</legend>
                                <Checkbox
                                    label="Allow notifications"
                                    checked={checked}
                                    onChange={(event) => setChecked(event.target.checked)}
                                />
                                <Checkbox label="Unchecked option" />
                                <Checkbox label="Disabled option" disabled />
                            </fieldset>
                            <fieldset className="space-y-3">
                                <legend className="mb-3 text-sm font-medium">Visibility</legend>
                                {['private', 'shared'].map((value) => (
                                    <Radio
                                        key={value}
                                        label={value === 'private' ? 'Private' : 'Shared'}
                                        name="visibility"
                                        value={value}
                                        checked={visibility === value}
                                        onChange={() => setVisibility(value)}
                                    />
                                ))}
                            </fieldset>
                            <Switch
                                label="Account status"
                                checked={enabled}
                                onChange={(event) => setEnabled(event.target.checked)}
                            />
                        </div>
                    </Card>
                    <Card title="Sliders & dates">
                        <div className="space-y-6">
                            <Slider
                                label="Password length"
                                min={8}
                                max={64}
                                value={passwordLength}
                                onChange={(event) => setPasswordLength(Number(event.target.value))}
                            />
                            <Slider
                                label="Security score"
                                value={Math.round(strength)}
                                onChange={(event) => setStrength(Number(event.target.value))}
                            />
                            <Input label="Date" type="date" />
                            <Input label="Date and time" type="datetime-local" />
                            <Input label="Accent color" type="color" defaultValue="#3b71ca" />
                        </div>
                    </Card>
                    <Card
                        title="File & image uploads"
                        description="Choose local files. These examples do not upload or save anything."
                    >
                        <div className="space-y-6">
                            <FileUpload label="Choose an image" accept="image/*" />
                            <FileUpload label="Choose documents" accept=".pdf,.txt,.csv" multiple />
                        </div>
                    </Card>
                    <Card
                        title="CKEditor"
                        description="Rich text with headings, formatting, links, lists, quotes and tables."
                        className="xl:col-span-2"
                    >
                        <Suspense
                            fallback={
                                <p role="status" className="p-8 text-sm text-gray-500">
                                    Loading editor…
                                </p>
                            }
                        >
                            <RichTextEditor label="Content" name="content" value={html} onChange={setHtml} />
                        </Suspense>
                        <details className="mt-4 text-sm">
                            <summary className="cursor-pointer font-medium text-primary">View HTML output</summary>
                            <pre className="mt-3 max-h-48 overflow-auto whitespace-pre-wrap rounded bg-gray-50 p-4 text-xs">
                                {html}
                            </pre>
                        </details>
                    </Card>
                </div>
            )}
            {section === 'Feedback' && (
                <div className="grid gap-6 xl:grid-cols-2">
                    <Card title="Buttons" description="Soft, solid, disabled and loading states.">
                        <div className="flex flex-wrap gap-3">
                            {tones.map((tone) => (
                                <Button key={tone} tone={tone} onClick={() => setToast(true)}>
                                    {tone}
                                </Button>
                            ))}
                        </div>
                        <div className="mt-4 flex flex-wrap gap-3">
                            {tones.map((tone) => (
                                <Button key={tone} tone={tone} solid onClick={() => setToast(true)}>
                                    {tone}
                                </Button>
                            ))}
                        </div>
                        <div className="mt-4 flex flex-wrap gap-3">
                            <Button disabled>Disabled</Button>
                            <Button disabled>
                                <span
                                    className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent"
                                    aria-hidden="true"
                                />
                                Saving…
                            </Button>
                        </div>
                    </Card>
                    <Card title="Badges">
                        <div className="flex flex-wrap gap-3">
                            {tones.map((tone) => (
                                <Badge key={tone} tone={tone}>
                                    {tone}
                                </Badge>
                            ))}
                        </div>
                    </Card>
                    <Card title="Alerts">
                        <div className="space-y-3">
                            <Alert tone="success">Your changes have been saved.</Alert>
                            <Alert tone="info">Your account information is up to date.</Alert>
                            <Alert tone="warning">Review the details before continuing.</Alert>
                            <Alert tone="danger">Something went wrong. Please try again.</Alert>
                        </div>
                    </Card>
                    <Card title="Progress & loading">
                        <div className="space-y-6">
                            <Progress label="Profile completeness" value={75} />
                            <Progress label="Import progress" value={40} />
                            <div role="status" aria-label="Loading content" className="animate-pulse space-y-3">
                                <div className="h-4 w-2/3 rounded bg-gray-100" />
                                <div className="h-4 rounded bg-gray-100" />
                                <div className="h-4 w-1/2 rounded bg-gray-100" />
                            </div>
                        </div>
                    </Card>
                    <Card title="Dialogs & notifications">
                        <div className="flex flex-wrap gap-3">
                            <Button solid onClick={() => setModal(true)}>
                                Open dialog
                            </Button>
                            <Button onClick={() => setToast(true)}>Show notification</Button>
                        </div>
                    </Card>
                    <Card title="Tooltips & disclosure">
                        <details className="rounded-custom border border-gray-200 p-4">
                            <summary className="cursor-pointer text-sm font-semibold">
                                How are passwords stored?
                            </summary>
                            <p className="mt-3 text-sm text-gray-500">
                                Use this disclosure pattern for help text and frequently asked questions.
                            </p>
                        </details>
                        <p className="mt-5 text-sm">
                            <abbr
                                title="A short label explaining an action"
                                className="cursor-help text-primary underline decoration-dotted"
                            >
                                Hover for a tooltip
                            </abbr>
                        </p>
                    </Card>
                </div>
            )}
            {section === 'Data & navigation' && (
                <div className="space-y-6">
                    <Card title="Tabs">
                        <Tabs
                            items={['Overview', 'Details', 'Activity']}
                            value={tab}
                            onChange={setTab}
                            label="Example tabs"
                        />
                        <div className="rounded-b-custom bg-gray-50 p-6 text-sm">
                            {tab === 'Overview'
                                ? 'Overview content and summary.'
                                : tab === 'Details'
                                  ? 'Detailed information for this item.'
                                  : 'Recent activity appears here.'}
                        </div>
                    </Card>
                    <Card title="Data table" description="Search, sort by column, and paginate through sample records.">
                        <DataTable
                            rows={rows}
                            caption="Sample vault records"
                            columns={[
                                { key: 'name', label: 'Name' },
                                { key: 'category', label: 'Category' },
                                {
                                    key: 'status',
                                    label: 'Status',
                                    render: (row) => (
                                        <Badge tone={row.status === 'Active' ? 'success' : 'warning'}>
                                            {row.status}
                                        </Badge>
                                    ),
                                },
                            ]}
                        />
                    </Card>
                    <Card title="Empty state">
                        <div className="py-8 text-center">
                            <p className="text-lg font-semibold">No items yet</p>
                            <p className="mt-2 text-sm text-gray-500">
                                Your records will appear here once you add them.
                            </p>
                        </div>
                    </Card>
                </div>
            )}
            <Modal open={modal} title="Confirm changes" onClose={() => setModal(false)}>
                <p className="text-sm text-gray-500">This is a demonstration dialog. No records will be changed.</p>
                <div className="mt-6 flex justify-end gap-3">
                    <Button onClick={() => setModal(false)}>Cancel</Button>
                    <Button
                        solid
                        onClick={() => {
                            setModal(false);
                            setToast(true);
                        }}
                    >
                        Confirm
                    </Button>
                </div>
            </Modal>
            {toast && (
                <div
                    className="fixed right-6 bottom-6 z-[150] flex max-w-sm items-center gap-4 rounded-custom border border-success/20 bg-white p-4 text-sm shadow-xl"
                    role="status"
                >
                    <span className="text-success">Demo action completed.</span>
                    <button
                        type="button"
                        onClick={() => setToast(false)}
                        aria-label="Dismiss notification"
                        className="rounded px-2 py-1 hover:bg-dim_bg"
                    >
                        ×
                    </button>
                </div>
            )}
        </AdminLayout>
    );
}
