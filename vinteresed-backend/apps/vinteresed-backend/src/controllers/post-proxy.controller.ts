import { Controller, Get, Post, Put, Delete, Body, Param, Query, Headers, UseInterceptors, UploadedFile, Res } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiBody, ApiResponse, ApiQuery, ApiParam, ApiConsumes } from '@nestjs/swagger';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { JwtService } from '@nestjs/jwt';
import type { Response } from 'express';

interface MulterFile {
  buffer: Buffer;
  mimetype: string;
  originalname: string;
  size: number;
}
import { ProxyService } from '../services/proxy.service';
import { IsString, IsOptional, IsUrl } from 'class-validator';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';


class CreatePinDto {
  @ApiProperty({ example: 'My Beautiful Pin', description: 'Title of the pin' })
  @IsString()
  title: string;

  @ApiPropertyOptional({ example: 'This is an amazing photo!', description: 'Pin description' })
  @IsString()
  @IsOptional()
  content?: string;

  @ApiPropertyOptional({ example: 'https://images.unsplash.com/photo-123', description: 'Image URL (use this OR upload image)' })
  @IsUrl()
  @IsOptional()
  imageUrl?: string;

  @ApiPropertyOptional({ example: 'uuid-image-id', description: 'Uploaded image ID (use this OR imageUrl)' })
  @IsOptional()
  imageId?: string;
}

class UpdatePinDto {
  @ApiPropertyOptional({ example: 'Updated Title', description: 'New title' })
  @IsString()
  @IsOptional()
  title?: string;

  @ApiPropertyOptional({ example: 'Updated description', description: 'New description' })
  @IsString()
  @IsOptional()
  content?: string;

  @ApiPropertyOptional({ example: 'https://images.unsplash.com/photo-456', description: 'New image URL' })
  @IsUrl()
  @IsOptional()
  imageUrl?: string;

  @ApiPropertyOptional({ example: 'uuid-image-id', description: 'New uploaded image ID' })
  @IsOptional()
  imageId?: string;
}

class PinResponseDto {
  @ApiProperty({ example: 'uuid-pin-id' })
  id: string;

  @ApiProperty({ example: 'My Beautiful Pin' })
  title: string;

  @ApiPropertyOptional({ example: 'This is an amazing photo!' })
  content?: string;

  @ApiProperty({ example: 'https://images.unsplash.com/photo-123' })
  imageUrl: string;

  @ApiProperty({ example: 'uuid-user-id' })
  userId: string;

  @ApiProperty({ example: '2024-01-15T12:00:00.000Z' })
  createdAt: Date;
}

class ImageUploadResponseDto {
  @ApiProperty({ example: 'uuid-image-id' })
  id: string;

  @ApiProperty({ example: 'photo.jpg' })
  filename: string;

  @ApiProperty({ example: 'image/jpeg' })
  mimeType: string;

  @ApiProperty({ example: 102400 })
  size: number;

  @ApiProperty({ example: '/images/uuid-image-id' })
  url: string;
}

@ApiTags('pins')
@Controller('pins')
export class PostProxyController {
  constructor(
    private readonly proxyService: ProxyService,
    private readonly jwtService: JwtService,
    private readonly httpService: HttpService,
  ) {}

  private extractUserId(authHeader?: string): string | undefined {
    if (!authHeader?.startsWith('Bearer ')) return undefined;
    try {
      const token = authHeader.substring(7);
      const payload = this.jwtService.verify(token);
      return payload.sub;
    } catch {
      return undefined;
    }
  }

  @Get('search')
  @ApiOperation({ summary: 'Search pins by title' })
  @ApiQuery({ name: 'q', required: true, description: 'Search query' })
  @ApiResponse({ status: 200, description: 'List of matching pins', type: [PinResponseDto] })
  async search(@Query('q') query: string) {
    return this.proxyService.proxyToPost('GET', `/pins/search?q=${encodeURIComponent(query || '')}`);
  }

  @Get()
  @ApiOperation({ summary: 'Get all pins' })
  @ApiQuery({ name: 'userId', required: false, description: 'Filter pins by user ID' })
  @ApiResponse({ status: 200, description: 'List of pins', type: [PinResponseDto] })
  async findAll(@Query('userId') userId?: string) {
    const path = userId ? `/pins?userId=${encodeURIComponent(userId)}` : '/pins';
    return this.proxyService.proxyToPost('GET', path);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get pin by ID' })
  @ApiParam({ name: 'id', description: 'Pin ID' })
  @ApiResponse({ status: 200, description: 'Pin details', type: PinResponseDto })
  @ApiResponse({ status: 404, description: 'Pin not found' })
  async findOne(@Param('id') id: string) {
    return this.proxyService.proxyToPost('GET', `/pins/${id}`);
  }

  @Post()
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create a new pin' })
  @ApiBody({ type: CreatePinDto })
  @ApiResponse({ status: 201, description: 'Pin created', type: PinResponseDto })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async create(@Body() body: CreatePinDto, @Headers('authorization') authHeader: string) {
    const userId = this.extractUserId(authHeader);
    return this.proxyService.proxyToPost('POST', '/pins', body, { 'x-user-id': userId });
  }

  @Put(':id')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update a pin' })
  @ApiParam({ name: 'id', description: 'Pin ID' })
  @ApiBody({ type: UpdatePinDto })
  @ApiResponse({ status: 200, description: 'Pin updated', type: PinResponseDto })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Not the pin owner' })
  @ApiResponse({ status: 404, description: 'Pin not found' })
  async update(@Param('id') id: string, @Body() body: UpdatePinDto, @Headers('authorization') authHeader: string) {
    const userId = this.extractUserId(authHeader);
    return this.proxyService.proxyToPost('PUT', `/pins/${id}`, body, { 'x-user-id': userId });
  }

  @Delete(':id')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete a pin' })
  @ApiParam({ name: 'id', description: 'Pin ID' })
  @ApiResponse({ status: 200, description: 'Pin deleted' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Not the pin owner' })
  @ApiResponse({ status: 404, description: 'Pin not found' })
  async remove(@Param('id') id: string, @Headers('authorization') authHeader: string) {
    const userId = this.extractUserId(authHeader);
    return this.proxyService.proxyToPost('DELETE', `/pins/${id}`, null, { 'x-user-id': userId });
  }

  // Comment endpoints
  @Post(':pinId/comments')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Add a comment to a pin' })
  @ApiParam({ name: 'pinId', description: 'Pin ID' })
  @ApiResponse({ status: 201, description: 'Comment added' })
  async addComment(
    @Param('pinId') pinId: string,
    @Body() body: { text: string; username: string },
    @Headers('authorization') authHeader: string,
  ) {
    const userId = this.extractUserId(authHeader);
    return this.proxyService.proxyToPost('POST', `/pins/${pinId}/comments`, body, { 'x-user-id': userId });
  }

  @Get(':pinId/comments')
  @ApiOperation({ summary: 'Get all comments for a pin' })
  @ApiParam({ name: 'pinId', description: 'Pin ID' })
  @ApiResponse({ status: 200, description: 'List of comments' })
  async getComments(@Param('pinId') pinId: string) {
    return this.proxyService.proxyToPost('GET', `/pins/${pinId}/comments`);
  }

  @Delete('comments/:commentId')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete a comment' })
  @ApiParam({ name: 'commentId', description: 'Comment ID' })
  @ApiResponse({ status: 200, description: 'Comment deleted' })
  async deleteComment(
    @Param('commentId') commentId: string,
    @Headers('authorization') authHeader: string,
  ) {
    const userId = this.extractUserId(authHeader);
    return this.proxyService.proxyToPost('DELETE', `/pins/comments/${commentId}`, null, { 'x-user-id': userId });
  }

  // Save Pin endpoints
  @Post(':pinId/save')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Save a pin' })
  @ApiParam({ name: 'pinId', description: 'Pin ID to save' })
  @ApiResponse({ status: 201, description: 'Pin saved' })
  async savePin(
    @Param('pinId') pinId: string,
    @Headers('authorization') authHeader: string,
  ) {
    const userId = this.extractUserId(authHeader);
    return this.proxyService.proxyToPost('POST', `/pins/${pinId}/save`, null, { 'x-user-id': userId });
  }

  @Delete(':pinId/save')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Unsave a pin' })
  @ApiParam({ name: 'pinId', description: 'Pin ID to unsave' })
  @ApiResponse({ status: 200, description: 'Pin unsaved' })
  async unsavePin(
    @Param('pinId') pinId: string,
    @Headers('authorization') authHeader: string,
  ) {
    const userId = this.extractUserId(authHeader);
    return this.proxyService.proxyToPost('DELETE', `/pins/${pinId}/save`, null, { 'x-user-id': userId });
  }

  @Get('saved/:userId')
  @ApiOperation({ summary: 'Get saved pins for a user' })
  @ApiParam({ name: 'userId', description: 'User ID' })
  @ApiResponse({ status: 200, description: 'List of saved pins' })
  async getSavedPins(@Param('userId') userId: string) {
    return this.proxyService.proxyToPost('GET', `/pins/saved/${userId}`);
  }

  @Get('user/:userId')
  @ApiOperation({ summary: 'Get pins created by a user' })
  @ApiParam({ name: 'userId', description: 'User ID' })
  @ApiResponse({ status: 200, description: 'List of user pins' })
  async getUserPins(@Param('userId') userId: string) {
    return this.proxyService.proxyToPost('GET', `/pins/user/${userId}`);
  }

  @Get(':pinId/is-saved')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Check if a pin is saved' })
  @ApiParam({ name: 'pinId', description: 'Pin ID' })
  @ApiResponse({ status: 200, description: 'Boolean indicating if saved' })
  async isPinSaved(
    @Param('pinId') pinId: string,
    @Headers('authorization') authHeader: string,
  ) {
    const userId = this.extractUserId(authHeader);
    return this.proxyService.proxyToPost('GET', `/pins/${pinId}/is-saved`, null, { 'x-user-id': userId });
  }
}

@ApiTags('images')
@Controller('images')
export class ImageProxyController {
  constructor(
    private readonly proxyService: ProxyService,
    private readonly jwtService: JwtService,
    private readonly httpService: HttpService,
  ) {}

  private extractUserId(authHeader?: string): string | undefined {
    if (!authHeader?.startsWith('Bearer ')) return undefined;
    try {
      const token = authHeader.substring(7);
      const payload = this.jwtService.verify(token);
      return payload.sub;
    } catch {
      return undefined;
    }
  }

  @Post('upload')
  @ApiBearerAuth()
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
  @UseInterceptors(FileInterceptor('file', {
    limits: { fileSize: 10 * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
      if (!file.mimetype.match(/^image\/(jpeg|png|gif|webp)$/)) {
        cb(new Error('Only image files are allowed'), false);
      }
      cb(null, true);
    },
  }))
  async upload(
    @UploadedFile() file: MulterFile,
    @Headers('authorization') authHeader: string,
  ) {
    const userId = this.extractUserId(authHeader);
    
    // Forward the file to post-service
    const FormData = (await import('form-data')).default;
    const formData = new FormData();
    formData.append('file', file.buffer, {
      filename: file.originalname,
      contentType: file.mimetype,
    });

    const response = await firstValueFrom(
      this.httpService.post('http://localhost:3003/images/upload', formData, {
        headers: {
          ...formData.getHeaders(),
          'x-user-id': userId,
        },
      })
    );
    
    return response.data;
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get an image by ID' })
  @ApiParam({ name: 'id', description: 'Image ID' })
  @ApiResponse({ status: 200, description: 'Image binary data' })
  @ApiResponse({ status: 404, description: 'Image not found' })
  async getImage(@Param('id') id: string, @Res() res: Response) {
    const response = await firstValueFrom(
      this.httpService.get(`http://localhost:3003/images/${id}`, {
        responseType: 'arraybuffer',
      })
    );
    
    res.set({
      'Content-Type': response.headers['content-type'],
      'Content-Length': response.headers['content-length'],
      'Cache-Control': 'public, max-age=31536000',
    });
    
    res.send(Buffer.from(response.data));
  }
}
