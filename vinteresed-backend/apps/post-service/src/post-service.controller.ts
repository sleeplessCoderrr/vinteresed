import { Controller, Get, Post, Put, Delete, Body, Param, Query, Headers } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiQuery, ApiHeader } from '@nestjs/swagger';
import { PostServiceService } from './post-service.service';
import { CreatePinDto, UpdatePinDto, PinResponseDto } from './dto';

@ApiTags('pins')
@Controller('pins')
export class PostServiceController {
  constructor(private readonly postService: PostServiceService) {}

  @Get()
  @ApiOperation({ summary: 'Get all pins' })
  @ApiQuery({ name: 'userId', required: false, description: 'Filter by user ID' })
  @ApiResponse({ status: 200, description: 'List of pins', type: [PinResponseDto] })
  async findAll(@Query('userId') userId?: string) {
    return this.postService.findAll(userId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get pin by ID' })
  @ApiResponse({ status: 200, description: 'Pin details', type: PinResponseDto })
  @ApiResponse({ status: 404, description: 'Pin not found' })
  async findOne(@Param('id') id: string) {
    return this.postService.findOne(id);
  }

  @Post()
  @ApiBearerAuth()
  @ApiHeader({ name: 'x-user-id', description: 'User ID from JWT' })
  @ApiOperation({ summary: 'Create a new pin' })
  @ApiResponse({ status: 201, description: 'Pin created', type: PinResponseDto })
  async create(@Body() createPinDto: CreatePinDto, @Headers('x-user-id') userId: string) {
    return this.postService.create(createPinDto, userId);
  }

  @Put(':id')
  @ApiBearerAuth()
  @ApiHeader({ name: 'x-user-id', description: 'User ID from JWT' })
  @ApiOperation({ summary: 'Update a pin' })
  @ApiResponse({ status: 200, description: 'Pin updated', type: PinResponseDto })
  async update(
    @Param('id') id: string,
    @Body() updatePinDto: UpdatePinDto,
    @Headers('x-user-id') userId: string,
  ) {
    return this.postService.update(id, updatePinDto, userId);
  }

  @Delete(':id')
  @ApiBearerAuth()
  @ApiHeader({ name: 'x-user-id', description: 'User ID from JWT' })
  @ApiOperation({ summary: 'Delete a pin' })
  @ApiResponse({ status: 200, description: 'Pin deleted' })
  async remove(@Param('id') id: string, @Headers('x-user-id') userId: string) {
    return this.postService.remove(id, userId);
  }
}
