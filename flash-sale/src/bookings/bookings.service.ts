import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { Booking } from './booking.entity';
import { Event } from '../events/event.entity';

@Injectable()
export class BookingsService {
    constructor(
        @InjectRepository(Booking)
        private bookingRepository: Repository<Booking>,
        @InjectRepository(Event)
        private eventRepository: Repository<Event>,
        private dataSource: DataSource,
    ) { }

    async book(eventId: number, userId: string): Promise<Booking> {
        return this.dataSource.transaction(async (transactionalEntityManager) => {
            // Fetch the event with a PESSIMISTIC_WRITE lock
            // This prevents other transactions from reading or writing this row until this transaction is committed
            const event = await transactionalEntityManager
                .createQueryBuilder(Event, 'event')
                .setLock('pessimistic_write')
                .where('event.id = :id', { id: eventId })
                .getOne();

            if (!event) {
                throw new BadRequestException('Event not found');
            }

            if (event.availableTickets <= 0) {
                throw new BadRequestException('No tickets available');
            }

            // Safe Logic: We hold a lock on the row, so no race condition possible here
            event.availableTickets -= 1;
            await transactionalEntityManager.save(event);

            const booking = transactionalEntityManager.create(Booking, {
                eventId,
                userId,
            });

            return transactionalEntityManager.save(booking);
        });
    }
}
