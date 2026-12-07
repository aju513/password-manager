import { Form, Head } from '@inertiajs/react';
import AuthLayout from '../../layouts/auth/AuthLayout';

export default function Login() {
    return (
        <AuthLayout>
            <Head title="Log in" />
            <Form action="/login" method="post" resetOnSuccess={['password']} className="mt-8 space-y-5">
                {({ errors, processing }) => (
                    <>
                        <div>
                            <label htmlFor="login" className="mb-2 block text-sm font-medium">
                                Username or email
                            </label>
                            <input
                                id="login"
                                name="login"
                                type="text"
                                autoComplete="username"
                                required
                                autoFocus
                                aria-invalid={Boolean(errors.login)}
                                aria-describedby={errors.login ? 'login-error' : undefined}
                                className="w-full rounded-lg border border-gray-300 px-4 py-3"
                            />
                            {errors.login && (
                                <p id="login-error" className="mt-2 text-sm text-red-600" role="alert">
                                    {errors.login}
                                </p>
                            )}
                        </div>
                        <div>
                            <label htmlFor="password" className="mb-2 block text-sm font-medium">
                                Password
                            </label>
                            <input
                                id="password"
                                name="password"
                                type="password"
                                autoComplete="current-password"
                                required
                                aria-invalid={Boolean(errors.password)}
                                aria-describedby={errors.password ? 'password-error' : undefined}
                                className="w-full rounded-lg border border-gray-300 px-4 py-3"
                            />
                            {errors.password && (
                                <p id="password-error" className="mt-2 text-sm text-red-600" role="alert">
                                    {errors.password}
                                </p>
                            )}
                        </div>
                        <label className="flex items-center gap-2 text-sm">
                            <input type="checkbox" name="remember" value="1" className="size-4 accent-primary" />
                            Remember me
                        </label>
                        <button
                            type="submit"
                            disabled={processing}
                            className="w-full rounded-lg bg-primary px-4 py-3 font-semibold text-white disabled:opacity-50"
                        >
                            {processing ? 'Logging in…' : 'Log in'}
                        </button>
                    </>
                )}
            </Form>
        </AuthLayout>
    );
}
