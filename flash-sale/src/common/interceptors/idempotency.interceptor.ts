import {
    Injectable,
    NestInterceptor,
    ExecutionContext,
    CallHandler,
    BadRequestException,
    Inject,
} from '@nestjs/common';
import { Observable, of } from 'rxjs';
import { tap } from 'rxjs/operators';
import { Redis } from 'ioredis';

@Injectable()
export class IdempotencyInterceptor implements NestInterceptor {
    constructor(@Inject('REDIS_CLIENT') private readonly redis: Redis) { }

    async intercept(
        context: ExecutionContext,
        next: CallHandler,
    ): Promise<Observable<any>> {
        const request = context.switchToHttp().getRequest();
        const key = request.headers['x-idempotency-key'];

        // Only apply to POST requests
        if (request.method !== 'POST' || !key) {
            return next.handle();
        }

        const cachedResponse = await this.redis.get(`idempotency:${key}`);
        if (cachedResponse) {
            console.log(`Idempotency hit for key: ${key}`);
            return of(JSON.parse(cachedResponse));
        }

        return next.handle().pipe(
            tap(async (data) => {
                // Cache the response for 24 hours
                await this.redis.set(
                    `idempotency:${key}`,
                    JSON.stringify(data),
                    'EX',
                    86400,
                );
            }),
        );
    }
}
