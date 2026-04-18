import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AlertGateway } from './alert/alert.gateway';

@Module({
  imports: [],
  controllers: [AppController],
  providers: [AppService, AlertGateway],
})
export class AppModule {}
