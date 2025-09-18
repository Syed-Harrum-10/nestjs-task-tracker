import {
  Controller,
  Post,
  Body,
  Get,
  Param,
  Put,
  Delete,
} from '@nestjs/common';
import { ClientProxyFactory, Transport } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';
import { UserDto } from './dto/User';
import { Task } from './dto/Task';

interface User {
  id: number;
  name: string;
  email: string;
  role: string;
}

enum Status {
  todo = 'todo',
  in_progress = 'in_progress',
  done = 'done',
  in_pending = 'in_pending',
}

enum Role {
  USER,
  ADMIN,
}

interface taskDTo {
  id: number;
  title: string;
  description: string;
  status: Status;
  assignedTo: Role;
}

@Controller()
export class ApiGatewayController {
  private authClient = ClientProxyFactory.create({
    transport: Transport.TCP,
    options: { host: 'localhost', port: 3002 },
  });

  private taskClient = ClientProxyFactory.create({
    transport: Transport.TCP,
    options: { host: 'localhost', port: 3003 },
  });

  @Post('user/register')
  async register(@Body() user: UserDto) {
    return firstValueFrom(
      this.authClient.send<User>({ cmd: 'RegisterUser' }, user),
    );
  }

  @Post('user/login')
  async login(@Body() user: UserDto) {
    return firstValueFrom(
      this.authClient.send<User>({ cmd: 'loginUser' }, user),
    );
  }

  @Get('user')
  async getUsers() {
    return firstValueFrom(
      this.authClient.send<User>({ cmd: 'getAllUser' }, {}),
    );
  }

  @Get('user/:id')
  async getUser(@Param('id') id: number) {
    return firstValueFrom(
      this.authClient.send<User>({ cmd: 'getSpecificUser' }, id),
    );
  }

  @Put('user/:id')
  async updateUser(@Param('id') id: number, @Body() user: UserDto) {
    return firstValueFrom(
      this.authClient.send<User>({ cmd: 'updateUser' }, { id, user }),
    );
  }

  @Delete('user/:id')
  async deleteUser(@Param('id') id: number) {
    return firstValueFrom(
      this.authClient.send<User>({ cmd: 'DeleteUser' }, id),
    );
  }

  @Post('task')
  async createTask(@Body() body: taskDTo) {
    return firstValueFrom(
      this.taskClient.send<Task>({ cmd: 'createTask' }, body),
    );
  }

  @Get('task')
  async getTasks() {
    return firstValueFrom(this.taskClient.send<Task>({ cmd: 'getTask' }, {}));
  }

  @Get('task/:id')
  async specificTask(@Param('id') id: number) {
    return firstValueFrom(
      this.taskClient.send<Task>({ cmd: 'getSpecificTask' }, Number(id)),
    );
  }

  @Put('task/:id')
  async updateTask(@Param('id') id: number, @Body() body: taskDTo) {
    return firstValueFrom(
      this.taskClient.send<Task>({ cmd: 'updateTask' }, { ...body, id }),
    );
  }

  @Delete('task/:id')
  async deleteTask(@Param('id') id: number) {
    return firstValueFrom(
      this.taskClient.send<Task>({ cmd: 'deleteTask' }, id),
    );
  }
}
