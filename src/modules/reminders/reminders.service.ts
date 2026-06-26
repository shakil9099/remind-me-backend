import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import * as chrono from 'chrono-node';
import { CreateReminderDto } from './dto/create-reminder.dto';
import { InterpretReminderDto } from './dto/interpret-reminder.dto';
import {
  Reminder,
  ReminderDocument,
  type ReminderStatus,
} from './schemas/reminder.schema';

type ReminderResponseSource = {
  _id?: Types.ObjectId;
  id?: string;
  title: string;
  description?: string;
  remindOn: Date;
  status?: ReminderStatus;
  completedAt?: Date | null;
};

@Injectable()
export class RemindersService {
  constructor(
    @InjectModel(Reminder.name)
    private readonly reminders: Model<ReminderDocument>,
  ) {}

  private toResponse(reminder: ReminderResponseSource) {
    return {
      id: reminder.id ?? reminder._id?.toString(),
      title: reminder.title,
      description: reminder.description,
      remindOn: reminder.remindOn.toISOString(),
      status: reminder.status ?? 'upcoming',
      completedAt: reminder.completedAt?.toISOString() ?? null,
    };
  }

  async findUpcoming(userId: string) {
    const reminders = await this.reminders
      .find({
        userId: new Types.ObjectId(userId),
        remindOn: { $gt: new Date() },
        $or: [
          { status: { $in: ['upcoming', 'postponed'] } },
          { status: { $exists: false } },
        ],
      })
      .sort({ remindOn: 1 })
      .lean();

    return reminders.map((reminder) => this.toResponse(reminder));
  }

  async findHistory(userId: string) {
    const reminders = await this.reminders
      .find({
        userId: new Types.ObjectId(userId),
        $or: [
          { remindOn: { $lte: new Date() } },
          { status: { $in: ['completed', 'postponed'] } },
          { completedAt: { $ne: null } },
        ],
      })
      .sort({ remindOn: -1 })
      .limit(100)
      .lean();

    return reminders.map((reminder) => this.toResponse(reminder));
  }

  interpret(dto: InterpretReminderDto) {
    const referenceDate = new Date(dto.referenceDate);
    const results = chrono.casual.parse(
      dto.transcript,
      { instant: referenceDate, timezone: dto.timezoneOffsetMinutes },
      { forwardDate: true },
    );
    const result = results[0];
    if (!result) {
      throw new BadRequestException(
        'I could not understand the reminder time. Try saying “next Friday at 9 AM”.',
      );
    }

    const remindOn = result.start.isCertain('hour')
      ? result.start.date()
      : new Date(
          Date.UTC(
            result.start.get('year')!,
            result.start.get('month')! - 1,
            result.start.get('day')!,
            9,
          ) -
            dto.timezoneOffsetMinutes * 60_000,
        );
    if (remindOn <= referenceDate) {
      throw new BadRequestException('The reminder time must be in the future');
    }

    const beforeDate = dto.transcript.slice(0, result.index);
    const afterDate = dto.transcript.slice(result.index + result.text.length);
    const cleanedTitle = `${beforeDate} ${afterDate}`
      .replace(/^(please\s+)?remind\s+(me\s+)?(to|about)?\s*/i, '')
      .replace(/\b(on|at|by|for)\s*$/i, '')
      .replace(/\s+/g, ' ')
      .trim();
    if (!cleanedTitle) {
      throw new BadRequestException(
        'I could not understand what to remind you about',
      );
    }

    return {
      title: cleanedTitle.charAt(0).toUpperCase() + cleanedTitle.slice(1),
      description: `Created from voice: “${dto.transcript.trim()}”`,
      remindOn: remindOn.toISOString(),
    };
  }

  async create(userId: string, dto: CreateReminderDto) {
    const remindOn = new Date(dto.remindOn);
    if (remindOn <= new Date()) {
      throw new BadRequestException('Reminder time must be in the future');
    }
    const reminder = await this.reminders.create({
      userId: new Types.ObjectId(userId),
      title: dto.title,
      description: dto.description,
      remindOn,
      status: 'upcoming',
    });
    return this.toResponse(reminder);
  }

  async reschedule(
    userId: string,
    reminderId: string,
    remindOnValue: string,
    status: Extract<ReminderStatus, 'upcoming' | 'postponed'> = 'upcoming',
  ) {
    if (!Types.ObjectId.isValid(reminderId)) {
      throw new NotFoundException('Reminder not found');
    }

    const remindOn = new Date(remindOnValue);
    if (remindOn <= new Date()) {
      throw new BadRequestException('Reminder time must be in the future');
    }

    const reminder = await this.reminders.findOneAndUpdate(
      {
        _id: new Types.ObjectId(reminderId),
        userId: new Types.ObjectId(userId),
      },
      { $set: { remindOn, status, completedAt: null } },
      { new: true, runValidators: true },
    );

    if (!reminder) {
      throw new NotFoundException('Reminder not found');
    }

    return this.toResponse(reminder);
  }

  async updateStatus(
    userId: string,
    reminderId: string,
    status: ReminderStatus,
  ) {
    if (!Types.ObjectId.isValid(reminderId)) {
      throw new NotFoundException('Reminder not found');
    }

    const reminder = await this.reminders.findOneAndUpdate(
      {
        _id: new Types.ObjectId(reminderId),
        userId: new Types.ObjectId(userId),
      },
      {
        $set: {
          status,
          completedAt: status === 'completed' ? new Date() : null,
        },
      },
      { new: true, runValidators: true },
    );

    if (!reminder) {
      throw new NotFoundException('Reminder not found');
    }

    return this.toResponse(reminder);
  }

  async remove(userId: string, reminderId: string) {
    if (!Types.ObjectId.isValid(reminderId)) {
      throw new NotFoundException('Reminder not found');
    }

    const reminder = await this.reminders.findOneAndDelete({
      _id: new Types.ObjectId(reminderId),
      userId: new Types.ObjectId(userId),
    });

    if (!reminder) {
      throw new NotFoundException('Reminder not found');
    }

    return { success: true };
  }
}
