import { Controller, Post, Body, Get, Param, HttpCode, HttpStatus, NotFoundException, UseInterceptors, Request } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { BookingsService } from './bookings.service';
import { CreateBookingDto } from './dto/create-booking.dto';
import { IdempotencyInterceptor } from '../common/interceptors/idempotency.interceptor';
import { CorrelationIdInterceptor } from '../common/interceptors/correlation-id.interceptor';

@Controller('bookings')
@UseInterceptors(CorrelationIdInterceptor, IdempotencyInterceptor)
export class BookingsController {
    constructor(
        private readonly bookingsService: BookingsService,
        @InjectQueue('bookings') private readonly bookingsQueue: Queue,
    ) { }

    @Post('book')
    @HttpCode(HttpStatus.ACCEPTED)
    async book(@Body() createBookingDto: CreateBookingDto, @Request() req: any) {
        const correlationId = req.correlationId;
        const job = await this.bookingsQueue.add('process-booking', {
            ...createBookingDto,
            correlationId,
        });
        return {
            message: 'Booking request accepted',
            jobId: job.id,
            correlationId,
        };
    }

    @Get('status/:jobId')
    async getStatus(@Param('jobId') jobId: string) {
        const job = await this.bookingsQueue.getJob(jobId);

        if (!job) {
            throw new NotFoundException('Job not found');
        }

        const state = await job.getState();
        const result = job.returnvalue;
        const reason = job.failedReason;

        return {
            jobId,
            state,
            result,
            reason,
        };
    }
}
