
import type { NextApiRequest, NextApiResponse } from 'next';
import { TastytradeClient } from '@/lib/tastytrade';
import fs from 'fs';
import path from 'path';

const LOG_FILE = path.join(process.cwd(), 'debug.log');

function log(message: string) {
    const timestamp = new Date().toISOString();
    fs.appendFileSync(LOG_FILE, `[${timestamp}] ${message}\n`);
}

export default async function handler(
    req: NextApiRequest,
    res: NextApiResponse
) {
    const client = new TastytradeClient();
    try {
        await client.login('freemind35', 'arachide35');
        console.log('Logged in');

        const symbol = 'AAPL';
        // Fetch nested option chain
        const response = await fetch(`https://api.tastytrade.com/option-chains/${symbol}/nested`, {
            headers: {
                'Authorization': client['authToken']!,
                'Content-Type': 'application/json',
                'User-Agent': 'TastytradeScanner/1.0',
            }
        });

        if (!response.ok) {
            throw new Error(`Failed: ${response.status} ${await response.text()}`);
        }

        const data = await response.json();
        log(`Data keys: ${Object.keys(data).join(', ')}`);
        if (data.data) {
            log(`Data.data keys: ${Object.keys(data.data).join(', ')}`);
            if (data.data.items) {
                log(`Items count: ${data.data.items.length}`);
                if (data.data.items.length > 0) {
                    log(`First item keys: ${Object.keys(data.data.items[0]).join(', ')}`);
                    log(`First item sample: ${JSON.stringify(data.data.items[0], null, 2)}`);
                }
            } else {
                log('No items in data.data');
                log(`Full data.data: ${JSON.stringify(data.data)}`);
            }
        } else {
            log('No data property');
        }

        const items = data.data?.items;

        // Log first expiration and its strikes
        if (items && items.length > 0) {
            console.log('First exp:', items[0].expiration_date);
            console.log('First strike sample:', JSON.stringify(items[0].strikes[0], null, 2));
        }

        res.status(200).json({ success: true, sample: items[0] });

    } catch (error: any) {
        console.error(error);
        res.status(500).json({ success: false, error: error.message });
    }
}
