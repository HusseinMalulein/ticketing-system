import { Client } from 'pg';

async function checkResults() {
    const client = new Client({
        host: 'localhost',
        port: 5432,
        user: 'user',
        password: 'password',
        database: 'flash_sale',
    });

    try {
        await client.connect();

        const bookingsRes = await client.query('SELECT COUNT(*) FROM bookings');
        const eventRes = await client.query('SELECT available_tickets FROM events WHERE name = $1', ['Taylor Swift Concert']);

        console.log(`\n--- Verification Results ---`);
        console.log(`Total Bookings in DB: ${bookingsRes.rows[0].count}`);
        console.log(`Available Tickets in DB: ${eventRes.rows[0].available_tickets}`);

        if (parseInt(bookingsRes.rows[0].count) > 100) {
            console.log(`\n❌ SUCCESS: Race condition proven! More than 100 tickets sold.`);
        } else {
            console.log(`\n✅ FAIL: No race condition detected (100 or fewer tickets sold).`);
        }
        console.log(`----------------------------\n`);

    } catch (err) {
        console.error('Error connecting to DB:', err);
    } finally {
        await client.end();
    }
}

checkResults();
