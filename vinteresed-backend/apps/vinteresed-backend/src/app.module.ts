import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthProxyController } from './controllers/auth-proxy.controller';
import { UserProxyController } from './controllers/user-proxy.controller';
import { PostProxyController, ImageProxyController } from './controllers/post-proxy.controller';
import { ProxyService } from './services/proxy.service';

@Module({
  imports: [
    HttpModule,
    PassportModule.register({ defaultStrategy: 'jwt' }),
    JwtModule.register({
      secret: process.env.JWT_SECRET || 'your-super-secret-jwt-key',
    }),
  ],
  controllers: [AppController, AuthProxyController, UserProxyController, PostProxyController, ImageProxyController],
  providers: [AppService, ProxyService],
})
export class AppModule {}
