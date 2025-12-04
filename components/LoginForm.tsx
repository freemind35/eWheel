import { useState } from 'react';
import { TastytradeClient } from '@/lib/tastytrade';
import { useRouter } from 'next/router';

export default function LoginForm() {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const router = useRouter();

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const client = new TastytradeClient();
            const session = await client.login(username, password);

            // Store token in localStorage for now (simple auth)
            localStorage.setItem('tastytrade_token', session.authToken);
            localStorage.setItem('tastytrade_user', JSON.stringify(session.user));

            // Force reload or redirect to trigger state change
            window.location.reload();
        } catch (err) {
            setError('Login failed. Please check your credentials.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="card" style={{ maxWidth: '400px', margin: '100px auto' }}>
            <h2 style={{ marginBottom: 'var(--spacing-lg)', textAlign: 'center' }}>
                Login to Tastytrade
            </h2>

            <form onSubmit={handleLogin}>
                <div style={{ marginBottom: 'var(--spacing-md)' }}>
                    <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', fontSize: '0.9rem' }}>
                        Username / Email
                    </label>
                    <input
                        type="text"
                        className="input"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        required
                    />
                </div>

                <div style={{ marginBottom: 'var(--spacing-lg)' }}>
                    <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', fontSize: '0.9rem' }}>
                        Password
                    </label>
                    <input
                        type="password"
                        className="input"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                    />
                </div>

                {error && (
                    <div style={{ color: 'var(--accent-secondary)', marginBottom: 'var(--spacing-md)', fontSize: '0.9rem' }}>
                        {error}
                    </div>
                )}

                <button
                    type="submit"
                    className="btn btn-primary"
                    style={{ width: '100%' }}
                    disabled={loading}
                >
                    {loading ? 'Connecting...' : 'Connect'}
                </button>
            </form>
        </div>
    );
}
