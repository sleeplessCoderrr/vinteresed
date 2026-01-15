import { Controller, Post, Get, Param, UploadedFile, UseInterceptors, Res, Headers } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiOperation, ApiResponse, ApiConsumes, ApiBody, ApiBearerAuth, ApiHeader } from '@nestjs/swagger';
import type { Response } from 'express';
import { PostServiceService } from './post-service.service';
import { ImageUploadResponseDto } from './dto';

interface MulterFile {
  buffer: Buffer;
  mimetype: string;
  originalname: string;
  size: number;
}

@ApiTags('images')
@Controller('images')
export class ImageController {
  constructor(private readonly postService: PostServiceService) {}

  @Post('upload')
  @ApiBearerAuth()
  @ApiHeader({ name: 'x-user-id', description: 'User ID from JWT' })
  @ApiOperation({ summary: 'Upload an image' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
          description: 'Image file (JPEG, PNG, GIF, WebP)',
        },
      },
    },
  })
  @ApiResponse({ status: 201, description: 'Image uploaded', type: ImageUploadResponseDto })
  @ApiResponse({ status: 400, description: 'Invalid file' })
  @UseInterceptors(FileInterceptor('file', {
    limits: {
      fileSize: 10 * 1024 * 1024, // 10MB
    },
    fileFilter: (req, file, cb) => {
      if (!file.mimetype.match(/^image\/(jpeg|png|gif|webp)$/)) {
        cb(new Error('Only image files are allowed'), false);
      }
      cb(null, true);
    },
  }))
  async upload(
    @UploadedFile() file: MulterFile,
    @Headers('x-user-id') userId: string,
  ) {
    return this.postService.uploadImage(file);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get an image by ID' })
  @ApiResponse({ status: 200, description: 'Image binary data' })
  @ApiResponse({ status: 404, description: 'Image not found' })
  async getImage(@Param('id') id: string, @Res() res: Response) {
    const image = await this.postService.getImage(id);
    
    res.set({
      'Content-Type': image.mimeType,
      'Content-Length': image.size,
      'Cache-Control': 'public, max-age=31536000', // 1 year cache
    });
    
    res.send(image.data);
  }
}
