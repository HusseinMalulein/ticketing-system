import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
    vus: 1,
    iterations: 10,
};

export default function () {
    const url = 'http://localhost:3000/bookings/book';
    const payload = JSON.stringify({
        eventId: 1,
        userId: 'user_idempotency_test',
    });

    const params = {
        headers: {
            'Content-Type': 'application/json',
            'X-Idempotency-Key': 'unique_test_key_123',
        },
    };

    const res = http.post(url, payload, params);

    check(res, {
        'status is 202': (r) => r.status === 202,
    });

    // Log the jobId to verify it repeats
    console.log(`Response Job ID: ${res.json().jobId}`);

    sleep(0.5);
}
