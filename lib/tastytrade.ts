export const TASTYTRADE_API_URL = 'https://api.tastytrade.com';

export interface TastytradeSession {
    authToken: string;
    user: {
        email: string;
        username: string;
        externalId: string;
    };
}

export class TastytradeClient {
    private authToken: string | null = null;

    constructor(authToken?: string) {
        if (authToken) {
            this.authToken = authToken;
        }
    }

    async login(username: string, password: string): Promise<TastytradeSession> {
        const response = await fetch(`${TASTYTRADE_API_URL}/sessions`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'User-Agent': 'TastytradeScanner/1.0',
            },
            body: JSON.stringify({
                login: username,
                password: password,
                remember_me: true,
            }),
        });

        if (!response.ok) {
            const text = await response.text();
            console.error('Login failed', response.status, text);
            throw new Error(`Login failed: ${response.status} ${text}`);
        }

        const data = await response.json();
        const sessionToken = data.data['session-token'];
        const user = data.data.user;

        this.authToken = sessionToken;

        return {
            authToken: sessionToken,
            user: user,
        };
    }

    async getMarketMetrics(symbols: string[]) {
        if (!this.authToken) throw new Error('Not authenticated');

        // Tastytrade API usually accepts comma-separated symbols
        const symbolsParam = symbols.join(',');
        const response = await fetch(`${TASTYTRADE_API_URL}/market-metrics?symbols=${symbolsParam}`, {
            headers: {
                'Authorization': this.authToken,
                'Content-Type': 'application/json',
                'User-Agent': 'TastytradeScanner/1.0',
            },
        });

        if (!response.ok) {
            console.error('Failed to fetch market metrics', response.status, await response.text());
            return [];
        }

        const data = await response.json();
        console.log('Market metrics raw response:', JSON.stringify(data).substring(0, 200) + '...');
        return data.data.items;
    }

    async getCandles(symbol: string, startDate: string) {
        if (!this.authToken) throw new Error('Not authenticated');

        // Example endpoint for daily candles
        // API expects start_time in epoch seconds (or fromTime?)
        // Let's try startTime (camelCase) with epoch seconds
        const startTimeEpoch = Math.floor(new Date(startDate).getTime() / 1000);
        const url = `${TASTYTRADE_API_URL}/market-data/candles?symbol=${symbol}&interval=1d&startTime=${startTimeEpoch}`;
        console.log(`Fetching candles: ${url}`);

        const response = await fetch(url, {
            headers: {
                'Authorization': this.authToken,
                'Content-Type': 'application/json',
                'User-Agent': 'TastytradeScanner/1.0',
            },
        });

        if (!response.ok) {
            console.log(`Failed to fetch candles for ${symbol}: ${response.status}`);
            return [];
        }

        const data = await response.json();
        console.log(`Candles for ${symbol}: ${data.data.items ? data.data.items.length : 0}`);
        return data.data.items;
    }

    async getFundamentals(symbol: string) {
        if (!this.authToken) throw new Error('Not authenticated');

        const response = await fetch(`${TASTYTRADE_API_URL}/instruments/${symbol}/fundamentals`, {
            headers: {
                'Authorization': this.authToken,
                'Content-Type': 'application/json',
            },
        });

        if (!response.ok) {
            return null;
        }

        const data = await response.json();
        return data.data;
    }
}
