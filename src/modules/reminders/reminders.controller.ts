import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import type { AuthenticatedRequest } from '../auth/guards/jwt-auth.guard';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CreateReminderDto } from './dto/create-reminder.dto';
import { InterpretReminderDto } from './dto/interpret-reminder.dto';
import { RescheduleReminderDto } from './dto/reschedule-reminder.dto';
import { UpdateReminderStatusDto } from './dto/update-reminder-status.dto';
import { RemindersService } from './reminders.service';

@Controller('reminders')
@UseGuards(JwtAuthGuard)
export class RemindersController {
  constructor(private readonly reminders: RemindersService) {}

  @Get('upcoming')
  findUpcoming(@Req() request: AuthenticatedRequest) {
    return this.reminders.findUpcoming(request.user.id);
  }

  @Get('history')
  findHistory(@Req() request: AuthenticatedRequest) {
    return this.reminders.findHistory(request.user.id);
  }

  @Post('interpret')
  interpret(@Body() dto: InterpretReminderDto) {
    return this.reminders.interpret(dto);
  }

  @Post()
  create(@Req() request: AuthenticatedRequest, @Body() dto: CreateReminderDto) {
    return this.reminders.create(request.user.id, dto);
  }

  @Patch(':id')
  reschedule(
    @Req() request: AuthenticatedRequest,
    @Param('id') id: string,
    @Body() dto: RescheduleReminderDto,
  ) {
    return this.reminders.reschedule(
      request.user.id,
      id,
      dto.remindOn,
      dto.status,
    );
  }

  @Patch(':id/status')
  updateStatus(
    @Req() request: AuthenticatedRequest,
    @Param('id') id: string,
    @Body() dto: UpdateReminderStatusDto,
  ) {
    return this.reminders.updateStatus(request.user.id, id, dto.status);
  }

  @Delete(':id')
  remove(@Req() request: AuthenticatedRequest, @Param('id') id: string) {
    return this.reminders.remove(request.user.id, id);
  }
}
