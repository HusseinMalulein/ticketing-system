import { IsNumber, IsString, IsNotEmpty } from 'class-validator';

export class CreateBookingDto {
    @IsNumber()
    @IsNotEmpty()
    eventId: number;

    @IsString()
    @IsNotEmpty()
    userId: string;
}
