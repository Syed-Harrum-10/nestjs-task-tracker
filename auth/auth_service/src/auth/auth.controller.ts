import { Controller } from '@nestjs/common';
import { AuthService } from './auth.service';
import { UserDto } from './dto/User';
import { MessagePattern, Payload } from '@nestjs/microservices';

@Controller()
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @MessagePattern({ cmd: 'RegisterUser' })
  async registerUser(@Payload() body: UserDto) {
    return this.authService.register(
      body.name,
      body.email,
      body.password,
      body.role,
    );
  }

  @MessagePattern({ cmd: 'loginUser' })
  async loginUser(@Payload() body: UserDto) {
    return this.authService.login(body.email, body.password, body.role);
  }

  @MessagePattern({ cmd: 'getAllUser' })
  async findUsers() {
    return this.authService.getUsers();
  }

  @MessagePattern({ cmd: 'getSpecificUser' })
  async findSpecificUser(@Payload() id: number) {
    return this.authService.findSpecificUser(id);
  }

  @MessagePattern({ cmd: 'updateUser' })
  async updateUser(@Payload() payload: { id: number; user: UserDto }) {
    const { id, user } = payload;
    return this.authService.updateUser(
      id,
      user.name,
      user.email,
      user.password,
      user.role,
    );
  }

  @MessagePattern({ cmd: 'DeleteUser' })
  async deleteUser(@Payload() id: number) {
    return this.authService.deleteUser(id);
  }
}
