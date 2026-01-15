import { Controller, Get, Post, Put, Body, Param, Query, Headers } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiBody, ApiResponse, ApiQuery, ApiParam } from '@nestjs/swagger';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { ProxyService } from '../services/proxy.service';
import { IsString, IsOptional, IsUrl } from 'class-validator';


class CreateProfileDto {
  @ApiProperty({ example: 'uuid-user-id', description: 'User ID from auth service' })
  @IsString()
  userId: string;

  @ApiPropertyOptional({ example: 'John Doe', description: 'Display name' })
  @IsString()
  @IsOptional()
  displayName?: string;

  @ApiPropertyOptional({ example: 'I love creating!', description: 'User bio' })
  @IsString()
  @IsOptional()
  bio?: string;

  @ApiPropertyOptional({ example: 'https://example.com/avatar.jpg', description: 'Avatar URL' })
  @IsUrl()
  @IsOptional()
  avatarUrl?: string;
}

class UpdateProfileDto {
  @ApiPropertyOptional({ example: 'John Doe', description: 'Display name' })
  @IsString()
  @IsOptional()
  displayName?: string;

  @ApiPropertyOptional({ example: 'I love creating!', description: 'User bio' })
  @IsString()
  @IsOptional()
  bio?: string;

  @ApiPropertyOptional({ example: 'https://example.com/avatar.jpg', description: 'Avatar URL' })
  @IsUrl()
  @IsOptional()
  avatarUrl?: string;
}

class UserProfileResponseDto {
  @ApiProperty({ example: 'uuid-profile-id' })
  id: string;

  @ApiProperty({ example: 'uuid-user-id' })
  userId: string;

  @ApiPropertyOptional({ example: 'John Doe' })
  displayName?: string;

  @ApiPropertyOptional({ example: 'I love creating!' })
  bio?: string;

  @ApiPropertyOptional({ example: 'https://example.com/avatar.jpg' })
  avatarUrl?: string;

  @ApiProperty({ example: '2024-01-15T12:00:00.000Z' })
  createdAt: Date;

  @ApiProperty({ example: '2024-01-15T12:00:00.000Z' })
  updatedAt: Date;
}

@ApiTags('users')
@Controller('users')
export class UserProxyController {
  constructor(private readonly proxyService: ProxyService) {}

  @Get()
  @ApiOperation({ summary: 'Search users' })
  @ApiQuery({ name: 'search', required: false, description: 'Search query for username or display name' })
  @ApiResponse({ status: 200, description: 'List of user profiles', type: [UserProfileResponseDto] })
  async findAll(@Query('search') search?: string) {
    const path = search ? `/users?search=${encodeURIComponent(search)}` : '/users';
    return this.proxyService.proxyToUser('GET', path);
  }

  @Get(':userId')
  @ApiOperation({ summary: 'Get user profile' })
  @ApiParam({ name: 'userId', description: 'User ID' })
  @ApiResponse({ status: 200, description: 'User profile', type: UserProfileResponseDto })
  @ApiResponse({ status: 404, description: 'User not found' })
  async findOne(@Param('userId') userId: string) {
    return this.proxyService.proxyToUser('GET', `/users/${userId}`);
  }

  @Post()
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create user profile' })
  @ApiBody({ type: CreateProfileDto })
  @ApiResponse({ status: 201, description: 'Profile created', type: UserProfileResponseDto })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async create(@Body() body: CreateProfileDto, @Headers() headers: any) {
    return this.proxyService.proxyToUser('POST', '/users', body, headers);
  }

  @Put(':userId')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update user profile' })
  @ApiParam({ name: 'userId', description: 'User ID' })
  @ApiBody({ type: UpdateProfileDto })
  @ApiResponse({ status: 200, description: 'Profile updated', type: UserProfileResponseDto })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'User not found' })
  async update(@Param('userId') userId: string, @Body() body: UpdateProfileDto, @Headers() headers: any) {
    return this.proxyService.proxyToUser('PUT', `/users/${userId}`, body, headers);
  }
}
