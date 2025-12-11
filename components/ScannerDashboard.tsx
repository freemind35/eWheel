import { useState } from 'react';
import HoverChart from './HoverChart';

export default function ScannerDashboard() {
    const [filters, setFilters] = useState({
        earningsDays: 10,
        marketCap: 'all', // 'mega', 'large', 'mid', 'small'
        trend: 'all', // 'bullish', 'bearish'
        minIvRank: 0,
    });

    const [scanning, setScanning] = useState(false);
    const [results, setResults] = useState<any[]>([]);
<<<<<<< HEAD
    const [sortConfig, setSortConfig] = useState<{ key: string; direction: 'asc' | 'desc' } | null>(null);

    // Hover state
    const [hoveredSymbol, setHoveredSymbol] = useState<string | null>(null);
    const [cursorPos, setCursorPos] = useState({ x: 0, y: 0 });

    const handleMouseEnter = (e: React.MouseEvent, symbol: string) => {
        setHoveredSymbol(symbol);
        updateCursorPos(e);
    };

    const handleMouseMove = (e: React.MouseEvent) => {
        if (hoveredSymbol) {
            updateCursorPos(e);
        }
    };

    const handleMouseLeave = () => {
        setHoveredSymbol(null);
    };

    const updateCursorPos = (e: React.MouseEvent) => {
        // Offset to avoid covering the cursor
        setCursorPos({ x: e.clientX + 15, y: e.clientY + 15 });
    };

    const requestSort = (key: string) => {
        let direction: 'asc' | 'desc' = 'asc';
        if (sortConfig && sortConfig.key === key && sortConfig.direction === 'asc') {
            direction = 'desc';
        }
        setSortConfig({ key, direction });
    };

    const sortedResults = [...results].sort((a, b) => {
        if (!sortConfig) return 0;

        let aValue = a[sortConfig.key];
        let bValue = b[sortConfig.key];

        if (sortConfig.key === 'last' || sortConfig.key === 'yield') {
            // Remove % and $ signs and parse as float
            const parseValue = (val: any) => {
                if (typeof val === 'string') {
                    return parseFloat(val.replace(/[^0-9.-]+/g, ""));
                }
                return val;
            };
            aValue = parseValue(aValue);
            bValue = parseValue(bValue);
        } else if (sortConfig.key === 'earningsDate') {
            aValue = new Date(aValue).getTime();
            bValue = new Date(bValue).getTime();
        }

        if (aValue < bValue) {
            return sortConfig.direction === 'asc' ? -1 : 1;
        }
        if (aValue > bValue) {
            return sortConfig.direction === 'asc' ? 1 : -1;
        }
        return 0;
    });
=======
    const [hoveredSymbol, setHoveredSymbol] = useState<string | null>(null);
>>>>>>> f0e8c5b5cb2a03d032a4638ad962bd73e8ff663b

    const handleScan = async () => {
        setScanning(true);
        setResults([]);

        try {
            const token = localStorage.getItem('tastytrade_token');
            const response = await fetch('/api/scan', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': token || '',
                },
                body: JSON.stringify({ filters }),
            });

            if (!response.ok) {
                throw new Error('Scan failed');
            }

            const data = await response.json();
            setResults(data.results);
        } catch (error) {
            console.error('Scan error:', error);
            // Fallback for demo if API fails (e.g. invalid token in dev)
            // setResults([...mockResults]); 
            alert('Scan failed. Please check console or try again.');
        } finally {
            setScanning(false);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('tastytrade_token');
        localStorage.removeItem('tastytrade_user');
        window.location.reload();
    };

    return (
        <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--spacing-lg)' }}>
                <h2>Scanner Dashboard</h2>
                <button onClick={handleLogout} className="btn" style={{ backgroundColor: 'var(--bg-tertiary)', color: 'var(--text-secondary)' }}>
                    Logout
                </button>
            </div>

            <div className="card" style={{ marginBottom: 'var(--spacing-lg)' }}>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 'var(--spacing-md)' }}>
                    <div>
                        <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', fontSize: '0.9rem' }}>
                            Earnings Within (Days)
                        </label>
                        <input
                            type="number"
                            className="input"
                            value={filters.earningsDays}
                            onChange={(e) => setFilters({ ...filters, earningsDays: parseInt(e.target.value) })}
                        />
                    </div>

                    <div>
                        <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', fontSize: '0.9rem' }}>
                            Market Cap
                        </label>
                        <select
                            className="input"
                            value={filters.marketCap}
                            onChange={(e) => setFilters({ ...filters, marketCap: e.target.value })}
                        >
                            <option value="all">All</option>
                            <option value="mega">Mega ($200B+)</option>
                            <option value="large">Large ($10B-$200B)</option>
                            <option value="mid">Mid ($2B-$10B)</option>
                            <option value="small">Small (&lt;$2B)</option>
                        </select>
                    </div>

                    <div>
                        <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', fontSize: '0.9rem' }}>
                            3-Day Trend
                        </label>
                        <select
                            className="input"
                            value={filters.trend}
                            onChange={(e) => setFilters({ ...filters, trend: e.target.value })}
                        >
                            <option value="all">All</option>
                            <option value="bullish">Bullish (3 Green)</option>
                            <option value="bearish">Bearish (3 Red)</option>
                        </select>
                    </div>

                    <div>
                        <label style={{ display: 'block', marginBottom: 'var(--spacing-xs)', fontSize: '0.9rem' }}>
                            Min IV Rank
                        </label>
                        <input
                            type="number"
                            className="input"
                            value={filters.minIvRank}
                            onChange={(e) => setFilters({ ...filters, minIvRank: parseInt(e.target.value) })}
                        />
                    </div>
                </div>

                <div style={{ marginTop: 'var(--spacing-md)', textAlign: 'right' }}>
                    <button onClick={handleScan} className="btn btn-primary" disabled={scanning}>
                        {scanning ? 'Scanning...' : 'Start Scan'}
                    </button>
                </div>
            </div>

            {results.length > 0 && (
                <div className="card">
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr style={{ borderBottom: '1px solid var(--border-color)', textAlign: 'left' }}>
                                <th style={{ padding: '1rem', textAlign: 'left', borderBottom: '1px solid var(--border-color)' }}>Symbol</th>
<<<<<<< HEAD
                                <th
                                    style={{ padding: '1rem', textAlign: 'left', borderBottom: '1px solid var(--border-color)', cursor: 'pointer', userSelect: 'none' }}
                                    onClick={() => requestSort('last')}
                                >
                                    Last {sortConfig?.key === 'last' ? (sortConfig.direction === 'asc' ? '▲' : '▼') : ''}
                                </th>
                                <th style={{ padding: '1rem', textAlign: 'left', borderBottom: '1px solid var(--border-color)' }}>Iv Rank</th>
                                <th style={{ padding: '1rem', textAlign: 'left', borderBottom: '1px solid var(--border-color)' }}>IV</th>
                                <th
                                    style={{ padding: '1rem', textAlign: 'left', borderBottom: '1px solid var(--border-color)', cursor: 'pointer', userSelect: 'none' }}
                                    onClick={() => requestSort('earningsDate')}
                                >
                                    Earnings Date {sortConfig?.key === 'earningsDate' ? (sortConfig.direction === 'asc' ? '▲' : '▼') : ''}
                                </th>
                                <th style={{ padding: '1rem', textAlign: 'left', borderBottom: '1px solid var(--border-color)' }}>Market Cap</th>
                                <th style={{ padding: '1rem', textAlign: 'left', borderBottom: '1px solid var(--border-color)' }}>Trend</th>
                                <th style={{ padding: '1rem', textAlign: 'left', borderBottom: '1px solid var(--border-color)' }}>0.10 Delta Put Mid</th>
                                <th
                                    style={{ padding: '1rem', textAlign: 'left', borderBottom: '1px solid var(--border-color)', cursor: 'pointer', userSelect: 'none' }}
                                    onClick={() => requestSort('yield')}
                                >
                                    Yield % {sortConfig?.key === 'yield' ? (sortConfig.direction === 'asc' ? '▲' : '▼') : ''}
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            {sortedResults.map((result, index) => (
                                <tr key={index} style={{ borderBottom: '1px solid var(--border-color)' }}>
                                    <td
                                        style={{ padding: '1rem', fontWeight: 'bold', cursor: 'pointer', color: 'var(--text-primary)' }}
                                        onMouseEnter={(e) => handleMouseEnter(e, result.symbol)}
                                        onMouseMove={handleMouseMove}
                                        onMouseLeave={handleMouseLeave}
                                    >
                                        <span style={{ borderBottom: '1px dashed var(--text-secondary)' }}>
                                            {result.symbol}
                                        </span>
=======
                                <th style={{ padding: '1rem', textAlign: 'left', borderBottom: '1px solid var(--border-color)' }}>Last</th>
                                <th style={{ padding: '1rem', textAlign: 'left', borderBottom: '1px solid var(--border-color)' }}>Iv Rank</th>
                                <th style={{ padding: '1rem', textAlign: 'left', borderBottom: '1px solid var(--border-color)' }}>IV</th>
                                <th style={{ padding: '1rem', textAlign: 'left', borderBottom: '1px solid var(--border-color)' }}>Earnings Date</th>
                                <th style={{ padding: '1rem', textAlign: 'left', borderBottom: '1px solid var(--border-color)' }}>Market Cap</th>
                                <th style={{ padding: '1rem', textAlign: 'left', borderBottom: '1px solid var(--border-color)' }}>Trend</th>
                                <th style={{ padding: '1rem', textAlign: 'left', borderBottom: '1px solid var(--border-color)' }}>0.10 Delta Put Mid</th>
                                <th style={{ padding: '1rem', textAlign: 'left', borderBottom: '1px solid var(--border-color)' }}>Yield %</th>
                            </tr>
                        </thead>
                        <tbody>
                            {results.map((result, index) => (
                                <tr key={index} style={{ borderBottom: '1px solid var(--border-color)' }}>
                                    <td style={{ padding: '1rem', position: 'relative' }}>
                                        <div
                                            style={{ cursor: 'pointer', display: 'inline-block' }}
                                            onMouseEnter={() => setHoveredSymbol(result.symbol)}
                                            onMouseLeave={() => setHoveredSymbol(null)}
                                        >
                                            {result.symbol}
                                            {hoveredSymbol === result.symbol && (
                                                <div
                                                    className="hover-chart-tooltip"
                                                    style={{
                                                        position: 'absolute',
                                                        top: '100%',
                                                        left: '0',
                                                        zIndex: 100,
                                                        marginTop: '5px'
                                                    }}
                                                >
                                                    <HoverChart symbol={result.symbol} />
                                                </div>
                                            )}
                                        </div>
>>>>>>> f0e8c5b5cb2a03d032a4638ad962bd73e8ff663b
                                    </td>
                                    <td style={{ padding: '1rem' }}>{result.last}</td>
                                    <td style={{ padding: '1rem' }}>
                                        {(() => {
                                            const rankVal = parseFloat(result.ivRank);
                                            // Interpolate Hue from 120 (Green) to 0 (Red)
                                            const hue = Math.max(0, Math.min(120, 120 - (rankVal * 1.2)));
                                            const color = `hsl(${hue}, 100%, 45%)`;

                                            return (
                                                <div style={{
                                                    position: 'relative',
                                                    width: '40px',
                                                    height: '40px',
                                                    borderRadius: '50%',
                                                    background: `conic-gradient(${color} ${result.ivRank}%, var(--bg-tertiary) 0)`,
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center'
                                                }}>
                                                    <div style={{
                                                        width: '32px',
                                                        height: '32px',
                                                        borderRadius: '50%',
                                                        backgroundColor: 'var(--bg-secondary)',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'center',
                                                        fontSize: '0.75rem',
                                                        fontWeight: 'bold',
                                                        color: color
                                                    }}>
                                                        {Math.round(rankVal)}
                                                    </div>
                                                </div>
                                            );
                                        })()}
                                    </td>
                                    <td style={{ padding: '1rem' }}>{result.iv}</td>
                                    <td style={{ padding: '1rem' }}>
                                        {result.earningsDate}
                                        {result.daysToEarnings !== undefined && (
                                            <span style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginLeft: '4px' }}>
                                                ({result.daysToEarnings} days)
                                            </span>
                                        )}
                                    </td>
                                    <td style={{ padding: '1rem' }}>{result.marketCap}</td>
                                    <td style={{ padding: '1rem' }}>
                                        <div style={{ display: 'flex', gap: '2px', alignItems: 'flex-end', height: '20px' }}>
                                            {result.trendCandles && result.trendCandles.length > 0 ? (
                                                result.trendCandles.map((candle: any, i: number) => {
                                                    const isGreen = candle.close >= candle.open;
                                                    return (
                                                        <div
                                                            key={i}
                                                            title={`Date: ${candle.date}\nOpen: ${candle.open}\nClose: ${candle.close}`}
                                                            style={{
                                                                width: '6px',
                                                                height: '100%',
                                                                backgroundColor: isGreen ? 'var(--accent-primary)' : 'var(--accent-secondary)',
                                                                opacity: 0.8,
                                                                borderRadius: '1px'
                                                            }}
                                                        />
                                                    );
                                                })
                                            ) : (
                                                <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>N/A</span>
                                            )}
                                        </div>
                                    </td>
                                    <td style={{ padding: '1rem' }}>
                                        {result.putMidPrice !== 'N/A' ? (
                                            <div style={{ display: 'flex', flexDirection: 'column' }}>
                                                <span style={{ fontWeight: 'bold' }}>${result.putMidPrice}</span>
                                                <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                                                    Strike: {result.putStrike} | Delta: {result.putDelta}
                                                </span>
                                                <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                                                    Exp: {result.putExp}
                                                </span>
                                            </div>
                                        ) : (
                                            <span style={{ color: 'var(--text-secondary)' }}>N/A</span>
                                        )}
                                    </td>
                                    <td style={{ padding: '1rem', fontWeight: 'bold', color: 'var(--accent-primary)' }}>
                                        {result.yield}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
<<<<<<< HEAD

            {hoveredSymbol && (
                <div
                    style={{
                        position: 'fixed',
                        top: cursorPos.y,
                        left: cursorPos.x,
                        zIndex: 2000,
                        pointerEvents: 'none', // Allow clicking through if needed, though usually on overlay it absorbs.
                        // But we want this to follow mouse or stay near. 
                        // If we use 'onMouseMove' on the cell, we can update position.
                    }}
                >
                    <HoverChart symbol={hoveredSymbol} />
                </div>
            )}
        </div>
    );
}

=======
        </div>
    );
}
>>>>>>> f0e8c5b5cb2a03d032a4638ad962bd73e8ff663b
