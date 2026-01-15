import { Module } from '@nestjs/common';
import { CacheModule } from '@nestjs/cache-manager';
import { PassportModule } from '@nestjs/passport';
import { JwtModule } from '@nestjs/jwt';
import { PostServiceController } from './post-service.controller';
import { ImageController } from './image.controller';
import { PostServiceService } from './post-service.service';
import { PrismaService } from './prisma.service';

@Module({
  imports: [
    CacheModule.register({
      ttl: 60000, // 60 seconds default TTL
      max: 100,   // maximum number of items in cache
    }),
    PassportModule.register({ defaultStrategy: 'jwt' }),
    JwtModule.register({
      secret: process.env.JWT_SECRET || 'your-super-secret-jwt-key',
    }),
  ],
  controllers: [PostServiceController, ImageController],
  providers: [PostServiceService, PrismaService],
})
export class PostServiceModule {}
