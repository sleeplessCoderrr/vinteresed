import { IsString, IsOptional, IsUrl } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateProfileDto {
  @ApiProperty({ 
    example: 'uuid-user-id',
    description: 'User ID from auth service'
  })
  @IsString()
  userId: string;

  @ApiPropertyOptional({ 
    example: 'John Doe',
    description: 'Display name shown on profile'
  })
  @IsString()
  @IsOptional()
  displayName?: string;

  @ApiPropertyOptional({ 
    example: 'I love creating and sharing ideas!',
    description: 'User bio/description'
  })
  @IsString()
  @IsOptional()
  bio?: string;

  @ApiPropertyOptional({ 
    example: 'https://example.com/avatar.jpg',
    description: 'Profile avatar image URL'
  })
  @IsUrl()
  @IsOptional()
  avatarUrl?: string;
}

export class UpdateProfileDto {
  @ApiPropertyOptional({ 
    example: 'John Doe',
    description: 'Display name shown on profile'
  })
  @IsString()
  @IsOptional()
  displayName?: string;

  @ApiPropertyOptional({ 
    example: 'I love creating and sharing ideas!',
    description: 'User bio/description'
  })
  @IsString()
  @IsOptional()
  bio?: string;

  @ApiPropertyOptional({ 
    example: 'https://example.com/avatar.jpg',
    description: 'Profile avatar image URL'
  })
  @IsUrl()
  @IsOptional()
  avatarUrl?: string;
}

export class UserProfileResponseDto {
  @ApiProperty({ example: 'uuid-profile-id' })
  id: string;

  @ApiProperty({ example: 'uuid-user-id' })
  userId: string;

  @ApiPropertyOptional({ example: 'John Doe' })
  displayName?: string;

  @ApiPropertyOptional({ example: 'I love creating and sharing ideas!' })
  bio?: string;

  @ApiPropertyOptional({ example: 'https://example.com/avatar.jpg' })
  avatarUrl?: string;

  @ApiProperty({ example: '2024-01-15T12:00:00.000Z' })
  createdAt: Date;

  @ApiProperty({ example: '2024-01-15T12:00:00.000Z' })
  updatedAt: Date;
}
