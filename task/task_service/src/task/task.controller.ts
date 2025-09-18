import { Controller } from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { TaskService } from './task.service';
import { Task } from './dto/Task';

@Controller()
export class TaskController {
  constructor(private readonly taskService: TaskService) {}

  @MessagePattern({ cmd: 'createTask' })
  async createTask(@Payload() task: Task) {
    return this.taskService.createTask(
      task.title,
      task.description,
      task.status,
      task.assignedTo,
    );
  }

  @MessagePattern({ cmd: 'getTask' })
  async getTask(@Payload() _: any) {
    return this.taskService.getTask();
  }

  @MessagePattern({ cmd: 'getSpecificTask' })
  async getSpecificTask(@Payload() id: number) {
    return this.taskService.getSpecificTask(id);
  }

  @MessagePattern({ cmd: 'updateTask' })
  async updateTask(@Payload() task: Task & { id: number }) {
    return this.taskService.updateTask(
      task.id,
      task.title,
      task.description,
      task.status,
      task.assignedTo,
    );
  }

  @MessagePattern({ cmd: 'deleteTask' })
  async deleteTask(@Payload() id: number) {
    return this.taskService.deleteTask(id);
  }
}
