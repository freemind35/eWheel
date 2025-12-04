import type { NextApiRequest, NextApiResponse } from 'next';
import YahooFinance from 'yahoo-finance2';
const yahooFinance = new YahooFinance();

export default async function handler(
    req: NextApiRequest,
    res: NextApiResponse
) {
    if (req.method !== 'GET') {
        return res.status(405).json({ message: 'Method not allowed' });
    }

    const { symbol } = req.query;

    if (!symbol || typeof symbol !== 'string') {
        return res.status(400).json({ message: 'Symbol is required' });
    }

    try {
        // Fetch last 60 days (approx 2 months)
        // We fetch a bit more to ensure we have enough trading days
        const endDate = new Date();
        const startDate = new Date();
        startDate.setDate(endDate.getDate() - 70);

        const queryOptions = {
            period1: startDate,
            period2: endDate,
            interval: '1d' as const
        };

        const result = await yahooFinance.chart(symbol, queryOptions) as any;
        const quotes = result.quotes;

        // Map to simple format
        const history = quotes.map((q: any) => ({
            date: q.date.toISOString().split('T')[0],
            open: q.open,
            high: q.high,
            low: q.low,
            close: q.close,
            volume: q.volume
        }));

        res.status(200).json({ history });
    } catch (error) {
        console.error(`Failed to fetch history for ${symbol}`, error);
        res.status(500).json({ message: 'Failed to fetch history' });
    }
}
