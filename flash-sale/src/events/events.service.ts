import { Injectable, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Event } from './event.entity';

@Injectable()
export class EventsService implements OnModuleInit {
    constructor(
        @InjectRepository(Event)
        private eventRepository: Repository<Event>,
    ) { }

    async onModuleInit() {
        const eventCount = await this.eventRepository.count();
        if (eventCount === 0) {
            await this.eventRepository.save({
                name: 'Taylor Swift Concert',
                totalTickets: 100,
                availableTickets: 100,
            });
            console.log('Seeded event: Taylor Swift Concert with 100 tickets');
        }
    }

    async findOne(id: number): Promise<Event | null> {
        return this.eventRepository.findOne({ where: { id } });
    }
}
