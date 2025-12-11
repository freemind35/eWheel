import YahooFinance from 'yahoo-finance2';

function cnd(x: number): number {
    const a1 = 0.31938153;
    const a2 = -0.356563782;
    const a3 = 1.781477937;
    const a4 = -1.821255978;
    const a5 = 1.330274429;
    const p = 0.2316419;
    const absX = Math.abs(x);
    const t = 1.0 / (1.0 + p * absX);
    const y = 1.0 - (((((a5 * t + a4) * t) + a3) * t + a2) * t + a1) * t * Math.exp(-x * x / 2.0) / Math.sqrt(2 * Math.PI);
    return x < 0 ? 1.0 - y : y;
}

function calculatePutDelta(S: number, K: number, T: number, r: number, sigma: number): number {
    if (T <= 0 || sigma <= 0) return 0;

    const d1 = (Math.log(S / K) + (r + 0.5 * sigma * sigma) * T) / (sigma * Math.sqrt(T));
    return cnd(d1) - 1.0;
}


const yahooFinance = new YahooFinance();


async function debugOptions() {
    const symbols = ['AAPL', 'GOOGL', 'TSLA', 'MMM', 'AOS'];

    for (const symbol of symbols) {
        console.log(`\nFetching options for ${symbol}...`);

        try {
            const optionsRoot = await yahooFinance.options(symbol, {});
            const expirations = optionsRoot.expirationDates;

            if (!expirations || expirations.length === 0) {
                console.log('No expirations found.');
                continue;
            }

            // Pick an expiration ~30 days out
            const targetDate = new Date();
            targetDate.setDate(targetDate.getDate() + 30);
            const exp = expirations.find(e => e > targetDate);

            if (!exp) {
                console.log('No suitable expiration found.');
                continue;
            }

            console.log(`Fetching chain for expiration: ${exp}`);
            const optionChain = await yahooFinance.options(symbol, { date: exp });
            const options = optionChain.options[0];
            const puts = options.puts;

            console.log(`Found ${puts.length} puts.`);

            // Calculate Delta for each Put and find closest to -0.10
            const stockPrice = optionChain.quote.regularMarketPrice;
            const timeToExpYears = (exp.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24 * 365);
            const riskFreeRate = 0.045;

            console.log(`Stock Price: ${stockPrice}, Time to Exp: ${timeToExpYears.toFixed(4)}`);

            let bestPut = null;
            let minDeltaDiff = 1.0;

            for (const put of puts) {
                const sigma = put.impliedVolatility;
                if (sigma && stockPrice) {
                    const delta = calculatePutDelta(stockPrice, put.strike, timeToExpYears, riskFreeRate, sigma);
                    const diff = Math.abs(Math.abs(delta) - 0.10);

                    if (diff < minDeltaDiff) {
                        minDeltaDiff = diff;
                        bestPut = { ...put, calculatedDelta: delta };
                    }
                }
            }

            if (bestPut) {
                console.log('--- Best Put (Delta ~0.10) ---');
                console.log(`Strike: ${bestPut.strike}`);
                console.log(`Bid: ${bestPut.bid}`);
                console.log(`Ask: ${bestPut.ask}`);
                console.log(`Last: ${bestPut.lastPrice}`);
                console.log(`Delta: ${bestPut.calculatedDelta.toFixed(4)}`);
                console.log(`Mid: ${(((bestPut.bid || 0) + (bestPut.ask || 0)) / 2).toFixed(2)}`);
            } else {
                console.log('No suitable put found.');
            }

        } catch (error) {
            console.error(`Error fetching options for ${symbol}:`, error);
        }
    }
}

debugOptions();
