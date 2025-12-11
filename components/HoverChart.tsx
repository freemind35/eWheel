import { useState, useEffect } from 'react';
import { ComposedChart, XAxis, YAxis, CartesianGrid, Bar, ResponsiveContainer } from 'recharts';
import { CandleStickShape } from './CandleStickChart';

interface HoverChartProps {
    symbol: string;
}

export default function HoverChart({ symbol }: HoverChartProps) {
    const [data, setData] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);

    useEffect(() => {
        let mounted = true;
        setLoading(true);
        setError(false);

        fetch(`/api/history?symbol=${symbol}`)
            .then(res => {
                if (!res.ok) throw new Error('Failed to fetch');
                return res.json();
            })
            .then(resData => {
                if (mounted) {
                    setData(resData.history);
                    setLoading(false);
                }
            })
            .catch(err => {
                console.error(err);
                if (mounted) {
                    setError(true);
                    setLoading(false);
                }
            });

        return () => {
            mounted = false;
        };
    }, [symbol]);

    if (loading) return <div style={{
        padding: '10px',
        color: 'var(--text-secondary)',
        fontSize: '0.8rem',
        textAlign: 'center'
    }}>Loading chart...</div>;

    if (error || !data.length) return <div style={{
        padding: '10px',
        color: 'var(--accent-secondary)',
        fontSize: '0.8rem',
        textAlign: 'center'
    }}>Unavailable</div>;

    // Calculate domain for Y-axis to make chart look good
    const minLow = Math.min(...data.map(d => d.low));
    const maxHigh = Math.max(...data.map(d => d.high));
    const padding = (maxHigh - minLow) * 0.1;

    return (
        <div style={{ width: '300px', height: '200px', backgroundColor: 'var(--bg-secondary)', borderRadius: '8px', overflow: 'hidden', boxShadow: '0 4px 6px rgba(0,0,0,0.3)' }}>
            <div style={{ padding: '8px 12px', borderBottom: '1px solid var(--border-color)', fontSize: '0.9rem', fontWeight: 'bold' }}>
                {symbol} - 6 Months
            </div>
            <div style={{ width: '100%', height: '160px' }}>
                <ResponsiveContainer width="100%" height="100%">
                    <ComposedChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" vertical={false} opacity={0.5} />
                        <XAxis
                            dataKey="date"
                            hide
                        />
                        <YAxis
                            domain={[minLow - padding, maxHigh + padding]}
                            hide
                        />
                        {/* 
                          We pass custom props to CandleStickShape to handle scaling manually 
                          since Recharts doesn't pass the YAxis scale to the shape prop.
                          Chart height is 160px, margin top 10, bottom 0 => plotting area ~150px.
                        */}
                        <Bar
                            dataKey="close"
                            shape={(props: any) => <CandleStickShape {...props} domainMin={minLow - padding} domainMax={maxHigh + padding} chartHeight={150} />}
                            isAnimationActive={false}
                        />
                    </ComposedChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
}
