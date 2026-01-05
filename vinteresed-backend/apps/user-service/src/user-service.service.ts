import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from './prisma.service';
import { CreateProfileDto, UpdateProfileDto } from './dto';

@Injectable()
export class UserServiceService {
  constructor(private prisma: PrismaService) {}

  async createProfile(createProfileDto: CreateProfileDto) {
    return this.prisma.userProfile.create({
      data: createProfileDto,
    });
  }

  async findAll(search?: string) {
    return this.prisma.userProfile.findMany({
      where: search
        ? {
            OR: [
              { displayName: { contains: search, mode: 'insensitive' } },
              { bio: { contains: search, mode: 'insensitive' } },
            ],
          }
        : undefined,
    });
  }

  async findOne(userId: string) {
    const profile = await this.prisma.userProfile.findUnique({
      where: { userId },
    });

    if (!profile) {
      throw new NotFoundException('User profile not found');
    }

    return profile;
  }

  async update(userId: string, updateProfileDto: UpdateProfileDto) {
    const existing = await this.prisma.userProfile.findUnique({
      where: { userId },
    });

    if (!existing) {
      return this.prisma.userProfile.create({
        data: { userId, ...updateProfileDto },
      });
    }

    return this.prisma.userProfile.update({
      where: { userId },
      data: updateProfileDto,
    });
  }
}
