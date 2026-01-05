import { Controller, Get, Post, Put, Body, Param, Query, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { UserServiceService } from './user-service.service';
import { CreateProfileDto, UpdateProfileDto, UserProfileResponseDto } from './dto';

@ApiTags('users')
@Controller('users')
export class UserServiceController {
  constructor(private readonly userService: UserServiceService) {}

  @Get()
  @ApiOperation({ summary: 'Search users' })
  @ApiQuery({ name: 'search', required: false })
  @ApiResponse({ status: 200, description: 'List of user profiles', type: [UserProfileResponseDto] })
  async findAll(@Query('search') search?: string) {
    return this.userService.findAll(search);
  }

  @Get(':userId')
  @ApiOperation({ summary: 'Get user profile by ID' })
  @ApiResponse({ status: 200, description: 'User profile', type: UserProfileResponseDto })
  @ApiResponse({ status: 404, description: 'User not found' })
  async findOne(@Param('userId') userId: string) {
    return this.userService.findOne(userId);
  }

  @Put(':userId')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update user profile' })
  @ApiResponse({ status: 200, description: 'Profile updated', type: UserProfileResponseDto })
  async update(@Param('userId') userId: string, @Body() updateProfileDto: UpdateProfileDto) {
    return this.userService.update(userId, updateProfileDto);
  }

  @Post()
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create user profile' })
  @ApiResponse({ status: 201, description: 'Profile created', type: UserProfileResponseDto })
  async create(@Body() createProfileDto: CreateProfileDto) {
    return this.userService.createProfile(createProfileDto);
  }
}
