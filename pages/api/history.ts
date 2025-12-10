import type { NextApiRequest, NextApiResponse } from 'next';
import YahooFinance from 'yahoo-finance2';
const yahooFinance = new YahooFinance();

export default async function handler(
    req: NextApiRequest,
    res: NextApiResponse
) {
    const { symbol } = req.query;

    if (!symbol || typeof symbol !== 'string') {
        return res.status(400).json({ error: 'Symbol is required' });
    }

    try {
        const queryOptions = { period1: '2024-01-01', interval: '1d' }; // Default to YTD or similar, adjust as needed
        // Calculate start date for 1 year ago
        const endDate = new Date();
        const startDate = new Date();
        startDate.setFullYear(endDate.getFullYear() - 1);

        const result = await yahooFinance.historical(symbol, {
            period1: startDate,
            period2: endDate,
            interval: '1d',
        });

        const formattedResult = (result as any[]).map((quote: any) => ({
            date: quote.date.toISOString().split('T')[0],
            open: quote.open,
            high: quote.high,
            low: quote.low,
            close: quote.close,
            volume: quote.volume,
        }));

        res.status(200).json({ history: formattedResult });
    } catch (error) {
        console.error('Error fetching history:', error);
        res.status(500).json({ error: 'Failed to fetch history' });
    }
}
