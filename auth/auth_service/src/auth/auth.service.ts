import {
  Injectable,
  BadRequestException,
  ConflictException,
  UnauthorizedException,
  NotFoundException,
} from '@nestjs/common';
import { ConnectionService } from 'src/connection/connection.service';
import { hash, compare } from 'bcrypt';

enum UserRole {
  USER = 'USER',
  ADMIN = 'ADMIN',
}

@Injectable()
export class AuthService {
  constructor(private authConnection: ConnectionService) {}

  async register(
    name: string,
    email: string,
    password: string,
    role: UserRole = UserRole.USER,
  ) {
    if (!name?.trim() || !email?.trim() || !password?.trim()) {
      throw new BadRequestException(
        'All fields are required and cannot be empty',
      );
    }

    if (!email.includes('@') || !email.includes('.')) {
      throw new BadRequestException('Please provide a valid email address');
    }

    if (password.length < 8) {
      throw new BadRequestException(
        'Password must be at least 8 characters long',
      );
    }

    const existingUser = await this.authConnection.auth.findFirst({
      where: { email: email.toLowerCase().trim() },
    });

    if (existingUser) {
      throw new ConflictException('User with this email already exists');
    }

    try {
      const hashedPassword = await hash(password, 12);

      const user = await this.authConnection.auth.create({
        data: {
          name: name.trim(),
          email: email.toLowerCase().trim(),
          password: hashedPassword,
          role: role,
        },
      });

      const { password: _, ...userWithoutPassword } = user;
      return userWithoutPassword;
    } catch (error: any) {
      throw new BadRequestException(
        'Failed to create user. Please try again.',
        error.message,
      );
    }
  }

  async login(email: string, password: string, role: UserRole) {
    if (!email.trim() || !password.trim() || !role.trim()) {
      throw new BadRequestException('Email password and role are required');
    }

    try {
      const findUser = await this.authConnection.auth.findFirst({
        where: { email: email.toLowerCase().trim() },
      });

      if (!findUser) {
        throw new UnauthorizedException('Invalid email or password');
      }

      const comparePassword = await compare(password, findUser.password);
      if (!comparePassword) {
        throw new UnauthorizedException('Invalid email or password');
      }
      if (findUser.role !== role) {
        throw new UnauthorizedException('Role is invalid');
      }
      const { password: _, ...userWithoutPassword } = findUser;
      return userWithoutPassword;
    } catch (error: any) {
      if (error instanceof UnauthorizedException) {
        throw error;
      }
      throw new BadRequestException('Failed to login user. Please try again.');
    }
  }

  async getUsers() {
    try {
      const users = await this.authConnection.auth.findMany({
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          createdAt: true,
          updateAt: true,
        },
      });

      if (users.length === 0) {
        throw new NotFoundException('No users found');
      }

      return users;
    } catch (error: any) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new BadRequestException(
        'Failed to get all users. Please try again.',
      );
    }
  }

  async findSpecificUser(id: number) {
    try {
      const findUser = await this.authConnection.auth.findFirst({
        where: { id: id },
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          createdAt: true,
          updateAt: true,
        },
      });

      if (!findUser) {
        throw new NotFoundException('User not found');
      }

      return findUser;
    } catch (error: any) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new BadRequestException(
        'Failed to get specific user. Please try again.',
      );
    }
  }

  async updateUser(
    id: number,
    name: string,
    email: string,
    password: string,
    role: UserRole,
  ) {
    if (!name?.trim() || !email?.trim() || !password?.trim()) {
      throw new BadRequestException(
        'All fields are required and cannot be empty',
      );
    }

    if (!email.includes('@') || !email.includes('.')) {
      throw new BadRequestException('Please provide a valid email address');
    }

    if (password.length < 8) {
      throw new BadRequestException(
        'Password must be at least 8 characters long',
      );
    }

    try {
      const findUser = await this.authConnection.auth.findFirst({
        where: { id: id },
      });

      if (!findUser) {
        throw new NotFoundException('User not found');
      }

      const emailExists = await this.authConnection.auth.findFirst({
        where: {
          email: email.toLowerCase().trim(),
          id: { not: id },
        },
      });

      if (emailExists) {
        throw new ConflictException('Email already exists');
      }

      const hashedPassword = await hash(password, 12);

      const user = await this.authConnection.auth.update({
        where: { id: id },
        data: {
          name: name.trim(),
          email: email.toLowerCase().trim(),
          password: hashedPassword,
          role,
        },
      });

      const { password: _, ...userWithoutPassword } = user;
      return userWithoutPassword;
    } catch (error: any) {
      if (
        error instanceof NotFoundException ||
        error instanceof ConflictException
      ) {
        throw error;
      }
      throw new BadRequestException('Failed to update user. Please try again.');
    }
  }

  async deleteUser(id: number) {
    try {
      const findUser = await this.authConnection.auth.findFirst({
        where: { id: id },
      });

      if (!findUser) {
        throw new NotFoundException('User not found');
      }

      await this.authConnection.auth.delete({
        where: { id: id },
      });

      return { message: 'User deleted successfully' };
    } catch (error: any) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new BadRequestException('Failed to delete user. Please try again.');
    }
  }
}
