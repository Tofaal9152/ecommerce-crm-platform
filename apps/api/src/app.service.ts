import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getHello() {
    return {
      message: 'Nest API is running',
    };
  }

  getHealth() {
    return {
      status: 'ok',
      app: 'api',
    };
  }
}