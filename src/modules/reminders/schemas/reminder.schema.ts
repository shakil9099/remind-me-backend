import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import { User } from '../../users/schemas/user.schema';

export type ReminderDocument = HydratedDocument<Reminder>;
export type ReminderStatus = 'upcoming' | 'completed' | 'postponed';

@Schema({ timestamps: true, versionKey: false })
export class Reminder {
  @Prop({ type: Types.ObjectId, ref: User.name, required: true, index: true })
  userId: Types.ObjectId;

  @Prop({ required: true, trim: true })
  title: string;

  @Prop({ trim: true })
  description?: string;

  @Prop({ required: true, index: true })
  remindOn: Date;

  @Prop({
    type: String,
    enum: ['upcoming', 'completed', 'postponed'],
    default: 'upcoming',
    index: true,
  })
  status: ReminderStatus;

  @Prop({ type: Date, default: null })
  completedAt?: Date | null;
}

export const ReminderSchema = SchemaFactory.createForClass(Reminder);
ReminderSchema.index({ userId: 1, status: 1, remindOn: 1, completedAt: 1 });
