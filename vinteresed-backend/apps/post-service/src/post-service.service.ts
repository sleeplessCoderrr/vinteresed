import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from './prisma.service';
import { CreatePinDto, UpdatePinDto } from './dto';

@Injectable()
export class PostServiceService {
  constructor(private prisma: PrismaService) {}

  async create(createPinDto: CreatePinDto, userId: string) {
    return this.prisma.pin.create({
      data: {
        ...createPinDto,
        userId,
      },
    });
  }

  async findAll(userId?: string) {
    return this.prisma.pin.findMany({
      where: userId ? { userId } : undefined,
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string) {
    const pin = await this.prisma.pin.findUnique({ where: { id } });
    if (!pin) {
      throw new NotFoundException('Pin not found');
    }
    return pin;
  }

  async update(id: string, updatePinDto: UpdatePinDto, userId: string) {
    const pin = await this.findOne(id);
    if (pin.userId !== userId) {
      throw new ForbiddenException('You can only update your own pins');
    }
    return this.prisma.pin.update({
      where: { id },
      data: updatePinDto,
    });
  }

  async remove(id: string, userId: string) {
    const pin = await this.findOne(id);
    if (pin.userId !== userId) {
      throw new ForbiddenException('You can only delete your own pins');
    }
    return this.prisma.pin.delete({ where: { id } });
  }
}
