import Head from 'next/head';
import { useEffect, useState } from 'react';
import LoginForm from '@/components/LoginForm';
import ScannerDashboard from '@/components/ScannerDashboard';

export default function Home() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check for token in localStorage
    const token = localStorage.getItem('tastytrade_token');
    if (token) {
      setIsAuthenticated(true);
    }
    setLoading(false);
  }, []);

  if (loading) {
    return (
      <main className="container" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <div style={{ color: 'var(--text-secondary)' }}>Loading...</div>
      </main>
    );
  }

  return (
    <>
      <Head>
        <title>eWheel Scanner</title>
        <meta name="description" content="S&P 500 Earnings & IV Rank Scanner" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>
      <main className="container" style={{ paddingBottom: 'var(--spacing-xl)' }}>
        <div style={{ marginTop: 'var(--spacing-xl)', marginBottom: 'var(--spacing-xl)', textAlign: 'center' }}>
          <h1 style={{ fontSize: '2.5rem', background: 'linear-gradient(to right, var(--text-primary), var(--text-secondary))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            eWheel Scanner
          </h1>
        </div>

        {isAuthenticated ? (
          <ScannerDashboard />
        ) : (
          <LoginForm />
        )}
      </main>
    </>
  );
}
