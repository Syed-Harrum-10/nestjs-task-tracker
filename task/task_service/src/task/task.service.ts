import {
  BadRequestException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConnectionService } from 'src/connection/connection.service';
import { Status, Role } from './dto/Task';

@Injectable()
export class TaskService {
  constructor(private userConnection: ConnectionService) {}
  async createTask(
    title: string,
    description: string,
    status: Status = Status.in_progress,
    assignedTo: Role = Role.USER,
  ) {
    try {
      return await this.userConnection.task.create({
        data: {
          title,
          description,
          status,
          assignedTo,
        },
      });
    } catch (err: any) {
      throw new UnauthorizedException('Failed to create task', err.message);
    }
  }
  async getTask() {
    const filterUser = await this.userConnection.task.findFirst({
      where: { assignedTo: 'USER' },
    });
    const filterAdmin = await this.userConnection.task.findFirst({
      where: { assignedTo: 'ADMIN' },
    });
    return {
      USERS: filterUser,
      ADMINS: filterAdmin,
    };
  }
  async getSpecificTask(id: number) {
    try {
      const findUser = await this.userConnection.task.findFirst({
        where: { id },
      });
      if (!findUser) {
        throw new BadRequestException('Task not found');
      }
      return findUser;
    } catch (err: any) {
      throw new UnauthorizedException('Failed to get task', err.message);
    }
  }
  async updateTask(
    id: number,
    title: string,
    description: string,
    status: Status = Status.in_progress,
    assignedTo: Role = Role.USER,
  ) {
    try {
      const findTask = await this.userConnection.task.findFirst({
        where: { id: id },
      });
      if (!findTask) {
        throw new BadRequestException('Task not found');
      }
      return await this.userConnection.task.update({
        where: { id: id },
        data: { title, description, status, assignedTo },
      });
    } catch (err: any) {
      throw new UnauthorizedException('Failed to update task', err.message);
    }
  }
  async deleteTask(id: number) {
    try {
      const findTask = await this.userConnection.task.findFirst({
        where: { id: id },
      });
      if (!findTask) {
        throw new BadRequestException('Task not found');
      }
      return await this.userConnection.task.delete({
        where: { id: id },
      });
    } catch (err: any) {
      throw new UnauthorizedException('Failed to delete task', err.message);
    }
  }
}
