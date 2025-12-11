import type { NextApiRequest, NextApiResponse } from 'next';
import { TastytradeClient } from '@/lib/tastytrade';
import YahooFinance from 'yahoo-finance2';
const yahooFinance = new YahooFinance();
import { calculatePutDelta } from '@/lib/black-scholes';

import { SP500_TICKERS } from '@/lib/sp500';

// Top S&P 500 stocks + some with Dec earnings for testing
const SP500_SUBSET = SP500_TICKERS;


export default async function handler(
    req: NextApiRequest,
    res: NextApiResponse
) {
    if (req.method !== 'POST') {
        return res.status(405).json({ message: 'Method not allowed' });
    }

    const token = req.headers.authorization;
    if (!token) {
        return res.status(401).json({ message: 'Unauthorized' });
    }

    const { filters } = req.body;
    const client = new TastytradeClient(token);

    try {
        // 1. Get Market Metrics (IV Rank, Earnings)
        // Tastytrade API handles batching well for metrics
        const metrics = await client.getMarketMetrics(SP500_SUBSET);

        // 2. Process and Filter
        const results = [];
        const now = new Date();

        for (const item of metrics) {
            const symbol = item.symbol;

            // Filter: Earnings Date
            // API returns kebab-case keys
            const earnings = item.earnings;
            let earningsDate = earnings ? (earnings['expected-report-date'] || earnings['actual-report-date']) : null;

            if (!earningsDate) {
                // If no earnings data is available from API, skip this item or handle as N/A
                // User requested ONLY real data, so we skip if we can't find it
                continue;
            }

            const daysToEarnings = Math.ceil((new Date(earningsDate).getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

            // Filter out past earnings if looking for upcoming
            if (daysToEarnings < 0) {
                continue;
            }

            if (filters.earningsDays && daysToEarnings > filters.earningsDays) {
                continue;
            }

            // Filter: IV Rank
            const ivRank = parseFloat(item['implied-volatility-index-rank'] || item['implied-volatility-rank'] || '0');
            if (filters.minIvRank && (ivRank * 100) < filters.minIvRank) {
                continue;
            }

            // Filter: Market Cap
            // API returns 'market-cap' in bytes/number
            const marketCapValue = item['market-cap'] || 0;
            let marketCap = 'Small';
            if (marketCapValue > 200000000000) marketCap = 'Mega';
            else if (marketCapValue > 10000000000) marketCap = 'Large';
            else if (marketCapValue > 2000000000) marketCap = 'Mid';

            if (filters.marketCap !== 'all' && filters.marketCap.toLowerCase() !== marketCap.toLowerCase()) {
                continue;
            }

            // Filter: Trend (3 Days)
            // Fetch candles from Yahoo Finance
            let trend = 'Neutral';
            let trendCandles = [];

            try {
                const queryOptions = { period1: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000), interval: '1d' as const };
                const result = await yahooFinance.chart(symbol, queryOptions) as any;
                const quotes = result.quotes;

                // We need last 3 completed days
                const last3 = quotes.slice(-3);

                if (last3.length >= 3) {
                    const isBullish = last3.every((c: any) => c.close > c.open);
                    const isBearish = last3.every((c: any) => c.close < c.open);
                    if (isBullish) trend = 'Bullish';
                    if (isBearish) trend = 'Bearish';

                    trendCandles = last3.map((c: any) => ({
                        open: c.open,
                        close: c.close,
                        date: c.date.toISOString().split('T')[0]
                    }));
                }
            } catch (error: any) {
                console.error(`Failed to fetch candles for ${symbol} from Yahoo`, error);
            }

            if (filters.trend !== 'all' && filters.trend.toLowerCase() !== trend.toLowerCase()) {
                continue;
            }

            // ---------------------------------------------------------
            // New Feature: 0.10 Delta Put Mid Price (First exp post-earnings)
            // ---------------------------------------------------------
            let putMidPrice = 'N/A';
            let putStrike = 'N/A';
            let putDelta = 'N/A';
            let putExp = 'N/A';
            let lastPrice = 'N/A';
            let yieldPercent = 'N/A';

            try {
                const earningsDateStr = item.earnings?.['expected-report-date'];
                if (earningsDateStr) {
                    const earningsDateObj = new Date(earningsDateStr);
                    const now = new Date();

                    // Fetch option chain expirations and quote
                    const optionsRoot = await yahooFinance.options(symbol, {});
                    const expirations = optionsRoot.expirationDates;

                    // Get Last Price
                    if (optionsRoot.quote && optionsRoot.quote.regularMarketPrice) {
                        lastPrice = optionsRoot.quote.regularMarketPrice.toFixed(2);
                    }

                    // Find first expiration after earnings date
                    const postEarningsExp = expirations.find((exp: Date) => exp > earningsDateObj);

                    if (postEarningsExp) {
                        putExp = postEarningsExp.toISOString().split('T')[0];

                        // Fetch chain for this expiration
                        const optionChain = await yahooFinance.options(symbol, { date: postEarningsExp });
                        const options = optionChain.options[0];
                        const puts = options.puts;

                        // Calculate Delta for each Put and find closest to -0.10
                        // Need: Stock Price, Strike, Time to Exp, Risk-free Rate, Volatility
                        const stockPrice = optionChain.quote.regularMarketPrice;
                        const timeToExpYears = (postEarningsExp.getTime() - now.getTime()) / (1000 * 60 * 60 * 24 * 365);
                        const riskFreeRate = 0.045; // Approx 4.5%

                        let bestPut = null;
                        let minDeltaDiff = 1.0;

                        for (const put of puts) {
                            // Use Implied Volatility from the option itself if available, else fallback?
                            // Yahoo provides impliedVolatility
                            const sigma = put.impliedVolatility;

                            if (sigma && stockPrice) {
                                const delta = calculatePutDelta(stockPrice, put.strike, timeToExpYears, riskFreeRate, sigma);

                                // We are looking for Delta ~ -0.10 (since it's a Put)
                                // But usually traders say "10 Delta Put" meaning 0.10 absolute value
                                const diff = Math.abs(Math.abs(delta) - 0.10);

                                if (diff < minDeltaDiff) {
                                    minDeltaDiff = diff;
                                    bestPut = { ...put, calculatedDelta: delta };
                                }
                            }
                        }

                        if (bestPut) {
                            const bid = bestPut.bid || 0;
                            const ask = bestPut.ask || 0;
<<<<<<< HEAD
                            const mid = (bid + ask) / 2;
                            putMidPrice = mid.toFixed(2);
                            putStrike = bestPut.strike.toString();
                            putDelta = bestPut.calculatedDelta.toFixed(3);

                            if (lastPrice !== 'N/A') {
                                const last = parseFloat(lastPrice);
                                if (last > 0) {
                                    yieldPercent = ((mid / last) * 100).toFixed(2) + '%';
=======

                            putStrike = bestPut.strike.toString();
                            putDelta = bestPut.calculatedDelta.toFixed(3);

                            if (bid === 0) {
                                putMidPrice = 'No Bid';
                                // Yield remains 'N/A'
                            } else {
                                const mid = (bid + ask) / 2;
                                putMidPrice = mid.toFixed(2);

                                if (lastPrice !== 'N/A') {
                                    const last = parseFloat(lastPrice);
                                    if (last > 0) {
                                        yieldPercent = ((mid / last) * 100).toFixed(2) + '%';
                                    }
>>>>>>> f0e8c5b5cb2a03d032a4638ad962bd73e8ff663b
                                }
                            }
                        }
                    }
                }
            } catch (error) {
                console.error(`Failed to fetch options for ${symbol}`, error);
            }

            results.push({
                symbol: item.symbol,
                last: lastPrice,
                rank: `${(parseFloat(item['implied-volatility-index-rank']) * 100).toFixed(1)}%`,
                iv: `${(parseFloat(item['implied-volatility-index']) * 100).toFixed(1)}%`,
                earningsDate: item.earnings?.['expected-report-date'] ? item.earnings['expected-report-date'].split('T')[0] : 'N/A',
                marketCap: marketCap,
                trend: trend,
                trendCandles: trendCandles,
                ivRank: (parseFloat(item['implied-volatility-index-rank']) * 100).toFixed(1), // Keeping raw number for internal use if needed, but UI uses 'rank'
                putMidPrice: putMidPrice,
                putStrike: putStrike,
                putDelta: putDelta,
                putExp: putExp,
                yield: yieldPercent,
                daysToEarnings: daysToEarnings
            });
        }

        res.status(200).json({ results });
    } catch (error) {
        console.error('Scan error:', error);
        res.status(500).json({ message: 'Scan failed' });
    }
}
