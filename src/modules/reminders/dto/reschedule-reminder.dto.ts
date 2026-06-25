import { IsDateString } from 'class-validator';

export class RescheduleReminderDto {
  @IsDateString()
  remindOn: string;
}
