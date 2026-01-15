import { IsString, IsOptional, IsUrl, IsUUID } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreatePinDto {
  @ApiProperty({ 
    example: 'My Beautiful Pin',
    description: 'Title of the pin'
  })
  @IsString()
  title: string;

  @ApiPropertyOptional({ 
    example: 'This is an amazing photo I found!',
    description: 'Description/content of the pin'
  })
  @IsString()
  @IsOptional()
  content?: string;

  @ApiPropertyOptional({ 
    example: 'https://images.unsplash.com/photo-1234567890',
    description: 'Image URL for the pin (use this OR imageId)'
  })
  @IsUrl()
  @IsOptional()
  imageUrl?: string;

  @ApiPropertyOptional({ 
    example: 'uuid-image-id',
    description: 'Uploaded image ID (use this OR imageUrl)'
  })
  @IsUUID()
  @IsOptional()
  imageId?: string;
}

export class UpdatePinDto {
  @ApiPropertyOptional({ 
    example: 'Updated Pin Title',
    description: 'New title for the pin'
  })
  @IsString()
  @IsOptional()
  title?: string;

  @ApiPropertyOptional({ 
    example: 'Updated description',
    description: 'New description for the pin'
  })
  @IsString()
  @IsOptional()
  content?: string;

  @ApiPropertyOptional({ 
    example: 'https://images.unsplash.com/photo-0987654321',
    description: 'New image URL for the pin'
  })
  @IsUrl()
  @IsOptional()
  imageUrl?: string;

  @ApiPropertyOptional({ 
    example: 'uuid-image-id',
    description: 'New uploaded image ID'
  })
  @IsUUID()
  @IsOptional()
  imageId?: string;
}

export class CommentResponseDto {
  @ApiProperty({ example: 'uuid-comment-id' })
  id: string;

  @ApiProperty({ example: 'Great pin!' })
  text: string;

  @ApiProperty({ example: 'uuid-user-id' })
  userId: string;

  @ApiProperty({ example: 'johndoe' })
  username: string;

  @ApiProperty({ example: 'uuid-pin-id' })
  pinId: string;

  @ApiProperty({ example: '2024-01-15T12:00:00.000Z' })
  createdAt: Date;
}

export class PinResponseDto {
  @ApiProperty({ example: 'uuid-pin-id' })
  id: string;

  @ApiProperty({ example: 'My Beautiful Pin' })
  title: string;

  @ApiPropertyOptional({ example: 'This is an amazing photo I found!' })
  content?: string;

  @ApiPropertyOptional({ example: 'https://images.unsplash.com/photo-1234567890' })
  imageUrl?: string;

  @ApiPropertyOptional({ example: 'uuid-image-id' })
  imageId?: string;

  @ApiProperty({ example: 'uuid-user-id' })
  userId: string;

  @ApiProperty({ example: '2024-01-15T12:00:00.000Z' })
  createdAt: Date;

  @ApiPropertyOptional({ type: [CommentResponseDto] })
  comments?: CommentResponseDto[];
}

export class CreateCommentDto {
  @ApiProperty({ 
    example: 'Great pin!',
    description: 'Comment text'
  })
  @IsString()
  text: string;

  @ApiProperty({ 
    example: 'johndoe',
    description: 'Username of commenter'
  })
  @IsString()
  username: string;
}

export class ImageUploadResponseDto {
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

export class SavedPinResponseDto {
  @ApiProperty({ example: 'uuid-saved-pin-id' })
  id: string;

  @ApiProperty({ example: 'uuid-user-id' })
  userId: string;

  @ApiProperty({ example: 'uuid-pin-id' })
  pinId: string;

  @ApiProperty({ example: '2024-01-15T12:00:00.000Z' })
  createdAt: Date;

  @ApiPropertyOptional({ type: () => PinResponseDto })
  pin?: PinResponseDto;
}
