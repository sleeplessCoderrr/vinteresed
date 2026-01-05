import { Module } from '@nestjs/common';
import { PassportModule } from '@nestjs/passport';
import { JwtModule } from '@nestjs/jwt';
import { PostServiceController } from './post-service.controller';
import { PostServiceService } from './post-service.service';
import { PrismaService } from './prisma.service';

@Module({
  imports: [
    PassportModule.register({ defaultStrategy: 'jwt' }),
    JwtModule.register({
      secret: process.env.JWT_SECRET || 'your-super-secret-jwt-key',
    }),
  ],
  controllers: [PostServiceController],
  providers: [PostServiceService, PrismaService],
})
export class PostServiceModule {}
