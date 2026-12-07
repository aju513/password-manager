import { Form, Link } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { ChevronDown, LogOut } from 'react-feather';
import Sidebar from '../../components/admin/Sidebar';
import logo from '../../../images/imagine/admin-logo.svg';
import profileImage from '../../../images/imagine/profile-icon.svg';

type Props = { children: ReactNode; userName: string };

export default function AdminLayout({ children, userName }: Props) {
    return (
        <div className="admin-shell min-h-screen bg-[#f1f4f9] text-text_color">
            <header className="admin-navbar fixed inset-x-0 top-0 z-[100] flex h-[70px] items-center justify-between bg-white shadow-custom">
                <Link href="/admin" aria-label="Dashboard" className="ml-6">
                    <img src={logo} alt="Imagine" className="h-12 w-auto max-w-40 sm:max-w-60" />
                </Link>
                <details className="relative mr-3 sm:mr-8">
                    <summary className="flex cursor-pointer list-none items-center gap-3 rounded-custom p-2 text-sm font-semibold">
                        <img src={profileImage} alt="" className="size-10 shrink-0 rounded-full object-cover" />
                        <span className="hidden sm:inline">Hi, {userName}</span>
                        <ChevronDown size={16} aria-hidden="true" />
                        <span className="sr-only">Account menu</span>
                    </summary>
                    <div className="absolute right-0 mt-3 w-48 rounded-custom border border-gray-100 bg-white p-2 shadow-custom">
                        <div className="mb-1 border-b border-gray-100 px-3 py-3">
                            <p className="text-xs text-gray-500">Signed in as</p>
                            <p className="mt-1 truncate text-sm font-semibold">{userName}</p>
                        </div>
                        <Form action="/logout" method="post">
                            {({ processing }) => (
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="flex w-full items-center gap-3 rounded px-3 py-2 text-sm hover:bg-dim_bg disabled:opacity-50"
                                >
                                    <LogOut size={16} aria-hidden="true" />
                                    Logout
                                </button>
                            )}
                        </Form>
                    </div>
                </details>
            </header>
            <Sidebar />
            <main className="admin-main">{children}</main>
        </div>
    );
}
