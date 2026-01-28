import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
    vus: 100, // Virtual Users
    duration: '10s', // Run for 10 seconds
};

export default function () {
    const url = 'http://localhost:3000/bookings/book';
    const payload = JSON.stringify({
        eventId: 1,
        userId: `user_${Math.floor(Math.random() * 1000000)}`,
    });

    const params = {
        headers: {
            'Content-Type': 'application/json',
        },
    };

    const res = http.post(url, payload, params);

    check(res, {
        'status is 202 or 400': (r) => r.status === 202 || r.status === 400,
    });

    sleep(0.1);
}
