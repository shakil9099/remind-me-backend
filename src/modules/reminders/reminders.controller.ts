import { Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import type { AuthenticatedRequest } from '../auth/guards/jwt-auth.guard';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CreateReminderDto } from './dto/create-reminder.dto';
import { InterpretReminderDto } from './dto/interpret-reminder.dto';
import { RemindersService } from './reminders.service';

@Controller('reminders')
@UseGuards(JwtAuthGuard)
export class RemindersController {
  constructor(private readonly reminders: RemindersService) {}

  @Get('upcoming')
  findUpcoming(@Req() request: AuthenticatedRequest) {
    return this.reminders.findUpcoming(request.user.id);
  }

  @Post('interpret')
  interpret(@Body() dto: InterpretReminderDto) {
    return this.reminders.interpret(dto);
  }

  @Post()
  create(@Req() request: AuthenticatedRequest, @Body() dto: CreateReminderDto) {
    return this.reminders.create(request.user.id, dto);
  }
}
