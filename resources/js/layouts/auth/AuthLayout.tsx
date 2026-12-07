import type { ReactNode } from 'react';
import illustration from '../../../images/imagine/login-vector.svg';

export default function AuthLayout({ children }: { children: ReactNode }) {
    return (
        <main className="login-page min-h-screen bg-dim_bg text-text_color">
            <div className="mx-auto grid min-h-screen max-w-[1600px] lg:grid-cols-2">
                <div className="hidden flex-col items-center justify-center gap-8 p-16 lg:flex">
                    <img src={illustration} alt="" className="w-full max-w-lg" />
                </div>
                <section className="flex items-center justify-center bg-white px-6 py-12 sm:px-12">
                    <div className="w-full max-w-md">{children}</div>
                </section>
            </div>
        </main>
    );
}
