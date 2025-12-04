
import { TastytradeClient } from './lib/tastytrade';

async function test() {
    const client = new TastytradeClient();
    try {
        await client.login('freemind35', 'arachide35');
        console.log('Logged in');

        const symbol = 'AAPL';
        const response = await fetch(`https://api.tastytrade.com/option-chains/${symbol}/nested`, {
            headers: {
                'Authorization': client['authToken']!,
                'Content-Type': 'application/json',
                'User-Agent': 'TastytradeScanner/1.0',
            }
        });

        if (!response.ok) {
            console.error('Failed', response.status, await response.text());
            return;
        }

        const data = await response.json();
        console.log('Keys:', Object.keys(data.data));
        if (data.data.items && data.data.items.length > 0) {
            console.log('First exp:', data.data.items[0].expiration_date);
            console.log('First strike:', JSON.stringify(data.data.items[0].strikes[0], null, 2));
        }

    } catch (e) {
        console.error(e);
    }
}

test();
