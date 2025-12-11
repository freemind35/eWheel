import type { NextApiRequest, NextApiResponse } from 'next';
import yahooFinance from 'yahoo-finance2';

export default async function handler(
    req: NextApiRequest,
    res: NextApiResponse
) {
    const { symbol } = req.query;

    if (!symbol || typeof symbol !== 'string') {
        return res.status(400).json({ error: 'Symbol is required' });
    }

    try {
        const endDate = new Date();
        const startDate = new Date();
        startDate.setMonth(startDate.getMonth() - 6);

        // @ts-ignore: yahoo-finance2 types can be tricky
        const yf = new yahooFinance();

        // Use chart() as historical() is deprecated
        const queryOptions = { period1: startDate.toISOString().split('T')[0] };
        // @ts-ignore
        const result = await yf.chart(symbol, queryOptions);

        // result.quotes contains the historical data
        const history = result.quotes.map((quote: any) => ({
            date: quote.date.toISOString().split('T')[0],
            open: quote.open,
            high: quote.high,
            low: quote.low,
            close: quote.close,
            volume: quote.volume,
        }));

        res.status(200).json({ history });
    } catch (error) {
        console.error('Error fetching history:', error);
        res.status(500).json({ error: 'Failed to fetch history' });
    }
}
