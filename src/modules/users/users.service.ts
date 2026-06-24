import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User, UserDocument } from './schemas/user.schema';

export type GoogleProfile = {
  googleId: string;
  email: string;
  name: string;
  avatarUrl?: string;
};

@Injectable()
export class UsersService {
  constructor(
    @InjectModel(User.name) private readonly users: Model<UserDocument>,
  ) {}

  upsertGoogleUser(profile: GoogleProfile) {
    return this.users.findOneAndUpdate(
      { googleId: profile.googleId },
      { ...profile, lastLoginAt: new Date() },
      { upsert: true, new: true, runValidators: true },
    );
  }
}
