import { Link, usePage } from '@inertiajs/react';
import { Briefcase, CheckSquare, ChevronDown, Globe, Grid, Key, Layers, Shield, Users } from 'react-feather';
export type VaultTab = 'Passwords' | 'Secure notes' | 'Shared vaults';
export const adminSections = {
    clients: 'Clients',
    passwords: 'Password Manager',
    users: 'Users',
    roles: 'Roles',
    taskboard: 'Taskboard',
    domains: 'Domain & Hosting',
} as const;
const items = [
    { section: 'clients', icon: Briefcase },
    { section: 'passwords', icon: Key },
    { section: 'domains', icon: Globe },
] as const;
export default function Sidebar() {
    const { url } = usePage();
    const componentsPage = url.split('?')[0] === '/admin/components';
    const section = componentsPage
        ? 'components'
        : url.split('?')[0].startsWith('/admin/password-managers')
          ? 'passwords'
          : url.split('?')[0].startsWith('/admin/clients')
            ? 'clients'
            : (new URLSearchParams(url.split('?')[1]).get('section') ?? 'dashboard');
    const userSection = ['users', 'roles'].includes(section);
    const linkClass = (active: boolean) =>
        `flex items-center gap-3 rounded-custom px-4 py-3 text-sm ${active ? 'bg-primary/10 font-semibold text-primary' : 'hover:bg-dim_bg'}`;
    return (
        <aside aria-label="Dashboard navigation">
            <nav id="main-sidenav" className="sidenav admin-sidenav" aria-label="Admin navigation">
                <div className="flex flex-col gap-2">
                    <Link
                        href="/admin"
                        aria-current={section === 'dashboard' ? 'page' : undefined}
                        className={linkClass(section === 'dashboard')}
                    >
                        <Grid size={18} aria-hidden="true" />
                        Dashboard
                    </Link>
                    {items.map(({ section: item, icon: Icon }) => (
                        <Link
                            key={item}
                            href={
                                item === 'clients'
                                    ? '/admin/clients'
                                    : item === 'passwords'
                                      ? '/admin/password-managers'
                                      : `/admin?section=${item}`
                            }
                            aria-current={section === item ? 'page' : undefined}
                            className={linkClass(section === item)}
                        >
                            <Icon size={18} aria-hidden="true" />
                            {adminSections[item]}
                        </Link>
                    ))}
                    <details key={String(userSection)} open={userSection} className="group">
                        <summary className={`${linkClass(userSection)} cursor-pointer list-none`}>
                            <Users size={18} aria-hidden="true" />
                            <span className="flex-1">User Management</span>
                            <ChevronDown
                                size={16}
                                aria-hidden="true"
                                className="transition-transform group-open:rotate-180"
                            />
                        </summary>
                        <div className="ml-6 mt-2 flex flex-col gap-1 border-l border-gray-200 pl-3">
                            {(['users', 'roles'] as const).map((item) => (
                                <Link
                                    key={item}
                                    href={`/admin?section=${item}`}
                                    aria-current={section === item ? 'page' : undefined}
                                    className={linkClass(section === item)}
                                >
                                    <Shield size={15} aria-hidden="true" />
                                    {adminSections[item]}
                                </Link>
                            ))}
                        </div>
                    </details>
                    <Link
                        href="/admin?section=taskboard"
                        aria-current={section === 'taskboard' ? 'page' : undefined}
                        className={linkClass(section === 'taskboard')}
                    >
                        <CheckSquare size={18} aria-hidden="true" />
                        Taskboard
                    </Link>
                </div>
                <div className="mt-6 border-t border-gray-100 pt-4">
                    <Link
                        href="/admin/components"
                        aria-current={componentsPage ? 'page' : undefined}
                        className={linkClass(componentsPage)}
                    >
                        <Layers size={18} aria-hidden="true" />
                        Components
                    </Link>
                </div>
            </nav>
        </aside>
    );
}
