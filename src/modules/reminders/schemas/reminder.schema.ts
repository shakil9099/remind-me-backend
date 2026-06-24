import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';
import { User } from '../../users/schemas/user.schema';

export type ReminderDocument = HydratedDocument<Reminder>;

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

  @Prop({ type: Date, default: null })
  completedAt?: Date | null;
}

export const ReminderSchema = SchemaFactory.createForClass(Reminder);
ReminderSchema.index({ userId: 1, remindOn: 1, completedAt: 1 });
