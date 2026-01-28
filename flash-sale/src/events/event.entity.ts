import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('events')
export class Event {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    name: string;

    @Column({ name: 'total_tickets' })
    totalTickets: number;

    @Column({ name: 'available_tickets' })
    availableTickets: number;
}
