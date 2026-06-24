import {
  IsISO8601,
  IsInt,
  IsNotEmpty,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

export class InterpretReminderDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(500)
  transcript: string;

  @IsISO8601()
  referenceDate: string;

  @IsInt()
  @Min(-840)
  @Max(840)
  timezoneOffsetMinutes: number;
}
