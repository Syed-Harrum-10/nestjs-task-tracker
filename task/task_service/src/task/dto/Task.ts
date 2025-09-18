import { IsString, IsEnum } from 'class-validator';

export enum Status {
  todo = 'todo',
  in_progress = 'in_progress',
  done = 'done',
}

export enum Role {
  USER = 'USER',
  ADMIN = 'ADMIN',
}

export class Task {
  @IsString()
  title: string;

  @IsString()
  description: string;

  @IsEnum(Status)
  status: Status;

  @IsEnum(Role)
  assignedTo: Role;
}
