import { IsDateString, IsIn, IsOptional } from 'class-validator';
import type { ReminderStatus } from '../schemas/reminder.schema';

export class RescheduleReminderDto {
  @IsDateString()
  remindOn: string;

  @IsOptional()
  @IsIn(['upcoming', 'postponed'])
  status?: Extract<ReminderStatus, 'upcoming' | 'postponed'>;
}
