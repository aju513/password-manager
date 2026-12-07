import { Head, usePage } from '@inertiajs/react';
import { Key, Lock, Shield } from 'react-feather';
import AdminLayout from '../../layouts/admin/AdminLayout';
import { useState } from 'react';
import { adminSections, type VaultTab } from '../../components/admin/Sidebar';

const stats = [
    { label: 'Saved passwords', icon: Key },
    { label: 'Secure notes', icon: Lock },
    { label: 'Shared vaults', icon: Shield },
];

export default function Dashboard({ userName }: { userName: string }) {
    const params = new URLSearchParams(usePage().url.split('?')[1]);
    const requestedTab = params.get('tab');
    const section = params.get('section');
    const [activeTab, setActiveTab] = useState<VaultTab>(
        requestedTab === 'Secure notes' || requestedTab === 'Shared vaults' ? requestedTab : 'Passwords',
    );
    if (section && section !== 'passwords' && Object.hasOwn(adminSections, section)) {
        const title = adminSections[section as keyof typeof adminSections];
        return (
            <AdminLayout userName={userName}>
                <Head title={title} />
                <h1 className="text-2xl font-bold">{title}</h1>
                <section className="mt-6 rounded-custom bg-white p-8 shadow-custom">
                    <p className="text-sm text-gray-500">{title} management is not configured yet.</p>
                </section>
            </AdminLayout>
        );
    }
    return (
        <AdminLayout userName={userName}>
            <Head title="Admin overview" />
            <h1 className="text-2xl font-bold">{section === 'passwords' ? 'Password Manager' : 'Dashboard'}</h1>
            <p className="mt-2 text-sm text-slate-500">A home for your passwords and secure information.</p>
            <div className="mt-8 grid gap-6 md:grid-cols-3">
                {stats.map(({ label, icon: Icon }) => (
                    <section key={label} className="rounded-xl bg-white p-6 shadow-custom">
                        <div className="mb-5 flex size-11 items-center justify-center rounded-lg bg-primary/10 text-primary">
                            <Icon size={20} aria-hidden="true" />
                        </div>
                        <p className="text-sm text-slate-500">{label}</p>
                        <p className="mt-2 text-3xl font-bold">0</p>
                    </section>
                ))}
            </div>
            <section className="mt-8 rounded-xl bg-white p-8 shadow-custom">
                <div
                    role="tablist"
                    aria-label="Vault items"
                    className="flex gap-6 overflow-x-auto border-b border-gray-100"
                >
                    {(['Passwords', 'Secure notes', 'Shared vaults'] as const).map((tab) => (
                        <button
                            key={tab}
                            type="button"
                            role="tab"
                            id={`tab-${tab.replaceAll(' ', '-')}`}
                            aria-controls="vault-panel"
                            aria-selected={activeTab === tab}
                            onClick={() => setActiveTab(tab)}
                            tabIndex={activeTab === tab ? 0 : -1}
                            onKeyDown={(event) => {
                                const tabs: VaultTab[] = ['Passwords', 'Secure notes', 'Shared vaults'];
                                const index = tabs.indexOf(tab);
                                const next =
                                    event.key === 'ArrowRight'
                                        ? (index + 1) % 3
                                        : event.key === 'ArrowLeft'
                                          ? (index + 2) % 3
                                          : event.key === 'Home'
                                            ? 0
                                            : event.key === 'End'
                                              ? 2
                                              : -1;
                                if (next < 0) return;
                                event.preventDefault();
                                setActiveTab(tabs[next]);
                                document.getElementById(`tab-${tabs[next].replaceAll(' ', '-')}`)?.focus();
                            }}
                            className={`tab whitespace-nowrap px-1 pb-4 text-sm font-semibold ${activeTab === tab ? 'active' : ''}`}
                        >
                            {tab}
                        </button>
                    ))}
                </div>
                <div
                    id="vault-panel"
                    role="tabpanel"
                    aria-labelledby={`tab-${activeTab.replaceAll(' ', '-')}`}
                    className="flex flex-col items-center gap-3 py-16 text-center"
                >
                    <div className="rounded-full bg-dim_bg p-5 text-primary">
                        <Lock size={28} aria-hidden="true" />
                    </div>
                    <h3 className="mt-2 font-semibold">No {activeTab.toLowerCase()} yet</h3>
                    <p className="max-w-sm text-sm text-slate-500">Your {activeTab.toLowerCase()} will appear here.</p>
                </div>
            </section>
        </AdminLayout>
    );
}
