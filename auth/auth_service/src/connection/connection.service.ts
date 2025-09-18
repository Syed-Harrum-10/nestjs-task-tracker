import { Injectable } from '@nestjs/common';
import { PrismaClient } from 'generated/prisma';

@Injectable()
export class ConnectionService extends PrismaClient {
  async OnModule() {
    return this.$connect();
  }
}
