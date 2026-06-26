import { IsIn } from 'class-validator';
import type { ReminderStatus } from '../schemas/reminder.schema';

export class UpdateReminderStatusDto {
  @IsIn(['upcoming', 'completed', 'postponed'])
  status: ReminderStatus;
}
