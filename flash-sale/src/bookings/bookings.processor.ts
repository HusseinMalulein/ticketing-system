import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { Logger } from '@nestjs/common';
import { BookingsService } from './bookings.service';
import { CreateBookingDto } from './dto/create-booking.dto';

@Processor('bookings')
export class BookingsProcessor extends WorkerHost {
    private readonly logger = new Logger(BookingsProcessor.name);

    constructor(private readonly bookingsService: BookingsService) {
        super();
    }

    async process(job: Job<CreateBookingDto & { correlationId: string }, any, string>): Promise<any> {
        const { userId, eventId, correlationId } = job.data;

        this.logger.log({
            msg: `Processing booking`,
            userId,
            eventId,
            correlationId,
        });

        try {
            const booking = await this.bookingsService.book(eventId, userId);

            this.logger.log({
                msg: `Booking successful`,
                bookingId: booking.id,
                correlationId,
            });

            return booking;
        } catch (error) {
            this.logger.error({
                msg: `Booking failed`,
                error: error.message,
                correlationId,
            });
            throw error;
        }
    }
}
