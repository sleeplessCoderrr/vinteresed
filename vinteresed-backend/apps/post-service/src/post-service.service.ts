import { Injectable, NotFoundException, ForbiddenException, Inject } from '@nestjs/common';
import { CACHE_MANAGER, Cache } from '@nestjs/cache-manager';
import { PrismaService } from './prisma.service';
import { CreatePinDto, UpdatePinDto, CreateCommentDto } from './dto';

interface MulterFile {
  buffer: Buffer;
  mimetype: string;
  originalname: string;
  size: number;
}

@Injectable()
export class PostServiceService {
  constructor(
    private prisma: PrismaService,
    @Inject(CACHE_MANAGER) private cache: Cache,
  ) {}

  private readonly CACHE_KEYS = {
    ALL_PINS: 'all-pins',
    PIN_PREFIX: 'pin:',
  };

  async create(createPinDto: CreatePinDto, userId: string) {
    const { imageId, ...rest } = createPinDto;
    const pin = await this.prisma.pin.create({
      data: {
        ...rest,
        imageId,
        userId,
      },
      include: {
        image: true,
        comments: true,
      },
    });
    
    // Invalidate all pins cache
    await this.cache.del(this.CACHE_KEYS.ALL_PINS);
    
    return pin;
  }

  async findAll(userId?: string) {
    // Only cache when no userId filter
    if (!userId) {
      const cached = await this.cache.get<any[]>(this.CACHE_KEYS.ALL_PINS);
      if (cached) {
        return cached;
      }
    }

    const pins = await this.prisma.pin.findMany({
      where: userId ? { userId } : undefined,
      orderBy: { createdAt: 'desc' },
      include: {
        image: true,
      },
    });
    
    // Transform to include image URL for uploaded images
    const result = pins.map(pin => ({
      ...pin,
      imageUrl: pin.imageId ? `/images/${pin.imageId}` : pin.imageUrl,
    }));

    // Cache only if no userId filter
    if (!userId) {
      await this.cache.set(this.CACHE_KEYS.ALL_PINS, result, 30000); // 30 seconds
    }

    return result;
  }

  async searchPins(query: string) {
    const pins = await this.prisma.pin.findMany({
      where: {
        title: {
          contains: query,
          mode: 'insensitive',
        },
      },
      orderBy: { createdAt: 'desc' },
      include: { image: true },
      take: 50,
    });

    return pins.map(pin => ({
      ...pin,
      imageUrl: pin.imageId ? `/images/${pin.imageId}` : pin.imageUrl,
    }));
  }

  async findOne(id: string) {
    const cacheKey = `${this.CACHE_KEYS.PIN_PREFIX}${id}`;
    const cached = await this.cache.get<any>(cacheKey);
    if (cached) {
      return cached;
    }

    const pin = await this.prisma.pin.findUnique({ 
      where: { id },
      include: {
        image: true,
        comments: {
          orderBy: { createdAt: 'desc' },
        },
      },
    });
    if (!pin) {
      throw new NotFoundException('Pin not found');
    }
    
    const result = {
      ...pin,
      imageUrl: pin.imageId ? `/images/${pin.imageId}` : pin.imageUrl,
    };

    await this.cache.set(cacheKey, result, 30000); // 30 seconds
    return result;
  }

  async update(id: string, updatePinDto: UpdatePinDto, userId: string) {
    const pin = await this.findOne(id);
    if (pin.userId !== userId) {
      throw new ForbiddenException('You can only update your own pins');
    }
    const { imageId, ...rest } = updatePinDto;
    const updated = await this.prisma.pin.update({
      where: { id },
      data: {
        ...rest,
        imageId,
      },
      include: {
        image: true,
        comments: true,
      },
    });

    // Invalidate caches
    await this.cache.del(this.CACHE_KEYS.ALL_PINS);
    await this.cache.del(`${this.CACHE_KEYS.PIN_PREFIX}${id}`);

    return updated;
  }

  async remove(id: string, userId: string) {
    const pin = await this.findOne(id);
    if (pin.userId !== userId) {
      throw new ForbiddenException('You can only delete your own pins');
    }
    const deleted = await this.prisma.pin.delete({ where: { id } });

    // Invalidate caches
    await this.cache.del(this.CACHE_KEYS.ALL_PINS);
    await this.cache.del(`${this.CACHE_KEYS.PIN_PREFIX}${id}`);

    return deleted;
  }

  // Comment methods
  async addComment(pinId: string, createCommentDto: CreateCommentDto, userId: string) {
    // Verify pin exists
    await this.findOne(pinId);
    
    const comment = await this.prisma.comment.create({
      data: {
        text: createCommentDto.text,
        username: createCommentDto.username,
        userId,
        pinId,
      },
    });

    // Invalidate pin cache to refresh comments
    await this.cache.del(`${this.CACHE_KEYS.PIN_PREFIX}${pinId}`);

    return comment;
  }

  async getComments(pinId: string) {
    return this.prisma.comment.findMany({
      where: { pinId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async deleteComment(commentId: string, userId: string) {
    const comment = await this.prisma.comment.findUnique({ where: { id: commentId } });
    if (!comment) {
      throw new NotFoundException('Comment not found');
    }
    if (comment.userId !== userId) {
      throw new ForbiddenException('You can only delete your own comments');
    }
    
    const deleted = await this.prisma.comment.delete({ where: { id: commentId } });

    // Invalidate pin cache
    await this.cache.del(`${this.CACHE_KEYS.PIN_PREFIX}${comment.pinId}`);

    return deleted;
  }

  // Image methods
  async uploadImage(file: MulterFile) {
    const image = await this.prisma.image.create({
      data: {
        data: new Uint8Array(file.buffer),
        mimeType: file.mimetype,
        filename: file.originalname,
        size: file.size,
      },
    });
    
    return {
      id: image.id,
      filename: image.filename,
      mimeType: image.mimeType,
      size: image.size,
      url: `/images/${image.id}`,
    };
  }

  async getImage(id: string) {
    // Cache images for longer (5 minutes)
    const cacheKey = `image:${id}`;
    const cached = await this.cache.get<any>(cacheKey);
    if (cached) {
      return cached;
    }

    const image = await this.prisma.image.findUnique({ where: { id } });
    if (!image) {
      throw new NotFoundException('Image not found');
    }

    await this.cache.set(cacheKey, image, 300000); // 5 minutes
    return image;
  }

  // Saved Pins methods
  async savePin(pinId: string, userId: string) {
    // Verify pin exists
    await this.findOne(pinId);

    // Check if already saved
    const existing = await this.prisma.savedPin.findUnique({
      where: { userId_pinId: { userId, pinId } },
    });

    if (existing) {
      return existing;
    }

    return this.prisma.savedPin.create({
      data: { userId, pinId },
      include: { pin: true },
    });
  }

  async unsavePin(pinId: string, userId: string) {
    const saved = await this.prisma.savedPin.findUnique({
      where: { userId_pinId: { userId, pinId } },
    });

    if (!saved) {
      throw new NotFoundException('Saved pin not found');
    }

    return this.prisma.savedPin.delete({
      where: { id: saved.id },
    });
  }

  async getSavedPins(userId: string) {
    const savedPins = await this.prisma.savedPin.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      include: {
        pin: {
          include: { image: true },
        },
      },
    });

    // Transform to include image URL
    return savedPins.map(sp => ({
      ...sp,
      pin: sp.pin ? {
        ...sp.pin,
        imageUrl: sp.pin.imageId ? `/images/${sp.pin.imageId}` : sp.pin.imageUrl,
      } : null,
    }));
  }

  async getUserPins(userId: string) {
    const pins = await this.prisma.pin.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      include: { image: true },
    });

    return pins.map(pin => ({
      ...pin,
      imageUrl: pin.imageId ? `/images/${pin.imageId}` : pin.imageUrl,
    }));
  }

  async isPinSaved(pinId: string, userId: string): Promise<boolean> {
    const saved = await this.prisma.savedPin.findUnique({
      where: { userId_pinId: { userId, pinId } },
    });
    return !!saved;
  }
}
