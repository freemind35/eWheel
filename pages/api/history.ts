import type { NextApiRequest, NextApiResponse } from 'next';
<<<<<<< HEAD
import yahooFinance from 'yahoo-finance2';
=======
import YahooFinance from 'yahoo-finance2';
const yahooFinance = new YahooFinance();
>>>>>>> f0e8c5b5cb2a03d032a4638ad962bd73e8ff663b

export default async function handler(
    req: NextApiRequest,
    res: NextApiResponse
) {
    const { symbol } = req.query;

    if (!symbol || typeof symbol !== 'string') {
        return res.status(400).json({ error: 'Symbol is required' });
    }

    try {
<<<<<<< HEAD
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
=======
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
>>>>>>> f0e8c5b5cb2a03d032a4638ad962bd73e8ff663b
            date: quote.date.toISOString().split('T')[0],
            open: quote.open,
            high: quote.high,
            low: quote.low,
            close: quote.close,
            volume: quote.volume,
        }));

<<<<<<< HEAD
        res.status(200).json({ history });
=======
        res.status(200).json({ history: formattedResult });
>>>>>>> f0e8c5b5cb2a03d032a4638ad962bd73e8ff663b
    } catch (error) {
        console.error('Error fetching history:', error);
        res.status(500).json({ error: 'Failed to fetch history' });
    }
}
