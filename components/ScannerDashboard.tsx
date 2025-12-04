import { useState } from 'react';
import { ComposedChart, XAxis, YAxis, Tooltip, CartesianGrid, Bar, Cell, ResponsiveContainer, Customized, Line } from 'recharts';

export default function ScannerDashboard() {
    const [filters, setFilters] = useState({
        earningsDays: 10,
        marketCap: 'all', // 'mega', 'large', 'mid', 'small'
        trend: 'all', // 'bullish', 'bearish'
        minIvRank: 0,
    });

    const [scanning, setScanning] = useState(false);
    const [results, setResults] = useState<any[]>([]);
    const [sortConfig, setSortConfig] = useState<{ key: string; direction: 'asc' | 'desc' } | null>(null);
    const [selectedSymbol, setSelectedSymbol] = useState<string | null>(null);
    const [chartData, setChartData] = useState<any[]>([]);
    const [loadingChart, setLoadingChart] = useState(false);

    const CandleStickChart = (props: any) => {
        const { xAxis, yAxis, data } = props;
        if (!xAxis || !yAxis || !data) {
            console.log('Missing props in CandleStickChart:', { xAxis, yAxis, data });
            return null;
        }

        console.log('CandleStickChart rendering with:', { dataLength: data.length, firstDate: data[0]?.date });

        return (
            <g>
                {data.map((entry: any, index: number) => {
                    let x = xAxis.scale(entry.date);
                    // Fallback: use domain index if direct value scaling fails
                    if (x === undefined && xAxis.scale.domain) {
                        const domain = xAxis.scale.domain();
                        if (domain && domain[index]) {
                            x = xAxis.scale(domain[index]);
                        }
                    }

                    // If still undefined, skip
                    if (x === undefined) return null;

                    const bandwidth = xAxis.bandwidth ? xAxis.bandwidth() : 20;
                    const bodyWidth = Math.max(2, bandwidth * 0.6);

                    const openY = yAxis.scale(entry.open);
                    const closeY = yAxis.scale(entry.close);
                    const highY = yAxis.scale(entry.high);
                    const lowY = yAxis.scale(entry.low);

                    const isGreen = entry.close >= entry.open;
                    const color = isGreen ? '#26a69a' : '#ef5350'; // Hardcoded colors for safety

                    const bodyTop = Math.min(openY, closeY);
                    const bodyHeight = Math.max(1, Math.abs(openY - closeY));

                    return (
                        <g key={index}>
                            <line x1={x + bandwidth / 2} y1={highY} x2={x + bandwidth / 2} y2={lowY} stroke={color} strokeWidth={1} />
                            <rect x={x + (bandwidth - bodyWidth) / 2} y={bodyTop} width={bodyWidth} height={bodyHeight} fill={color} stroke={color} />
                        </g>
                    );
                })}
            </g>
        );
    };

    const handleSymbolClick = async (symbol: string) => {
        setSelectedSymbol(symbol);
        setLoadingChart(true);
        setChartData([]);

        try {
            const response = await fetch(`/api/history?symbol=${symbol}`);
            if (response.ok) {
                const data = await response.json();
                setChartData(data.history);
            } else {
                console.error('Failed to fetch history');
            }
        } catch (error) {
            console.error('Error fetching history:', error);
        } finally {
            setLoadingChart(false);
        }
    };

    const closeChart = () => {
        setSelectedSymbol(null);
        setChartData([]);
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
                                        style={{ padding: '1rem', cursor: 'pointer', color: 'var(--accent-primary)', fontWeight: 'bold' }}
                                        onClick={() => handleSymbolClick(result.symbol)}
                                    >
                                        {result.symbol}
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

            {selectedSymbol && (
                <div style={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    backgroundColor: 'rgba(0, 0, 0, 0.7)',
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    zIndex: 1000
                }} onClick={closeChart}>
                    <div style={{
                        backgroundColor: 'var(--bg-secondary)',
                        padding: 'var(--spacing-lg)',
                        borderRadius: 'var(--radius-lg)',
                        width: '90%',
                        maxWidth: '800px',
                        height: '500px',
                        display: 'flex',
                        flexDirection: 'column'
                    }} onClick={e => e.stopPropagation()}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 'var(--spacing-md)' }}>
                            <h3>{selectedSymbol} - 2 Month Chart</h3>
                            <button onClick={closeChart} className="btn" style={{ padding: '4px 8px' }}>X</button>
                        </div>

                        {loadingChart ? (
                            <div style={{ flex: 1, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                                Loading chart...
                            </div>
                        ) : (
                            <div style={{ flex: 1, width: '100%', minHeight: 0 }}>
                                <ResponsiveContainer width="100%" height="100%">
                                    <ComposedChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                                        <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" vertical={false} />
                                        <XAxis
                                            dataKey="date"
                                            tick={{ fill: 'var(--text-secondary)', fontSize: 12 }}
                                            tickFormatter={(val) => val.substring(5)} // Show MM-DD
                                        />
                                        <YAxis
                                            domain={['auto', 'auto']}
                                            tick={{ fill: 'var(--text-secondary)', fontSize: 12 }}
                                            tickFormatter={(val) => `$${val}`}
                                        />
                                        <Tooltip
                                            contentStyle={{ backgroundColor: 'var(--bg-tertiary)', border: '1px solid var(--border-color)' }}
                                            labelStyle={{ color: 'var(--text-primary)' }}
                                            formatter={(value: any, name: any, props: any) => {
                                                if (name === 'high' || name === 'low') return [value, name];
                                                return [value, name];
                                            }}
                                            content={({ active, payload, label }) => {
                                                if (active && payload && payload.length) {
                                                    const data = payload[0].payload;
                                                    return (
                                                        <div style={{ backgroundColor: 'var(--bg-tertiary)', border: '1px solid var(--border-color)', padding: '10px' }}>
                                                            <p style={{ color: 'var(--text-primary)', marginBottom: '5px' }}>{label}</p>
                                                            <p style={{ color: '#26a69a' }}>Open: {data.open}</p>
                                                            <p style={{ color: '#ef5350' }}>Close: {data.close}</p>
                                                            <p style={{ color: 'var(--text-secondary)' }}>High: {data.high}</p>
                                                            <p style={{ color: 'var(--text-secondary)' }}>Low: {data.low}</p>
                                                        </div>
                                                    );
                                                }
                                                return null;
                                            }}
                                        />
                                        <Customized component={<CandleStickChart data={chartData} />} />
                                        {/* Hidden lines to force YAxis domain to include high/low */}
                                        <Line dataKey="high" stroke="none" dot={false} />
                                        <Line dataKey="low" stroke="none" dot={false} />
                                    </ComposedChart>
                                </ResponsiveContainer>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
