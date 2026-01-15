import { Controller, Get, Post, Put, Delete, Body, Param, Query, Headers } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiQuery, ApiHeader, ApiBody, ApiParam } from '@nestjs/swagger';
import { PostServiceService } from './post-service.service';
import { CreatePinDto, UpdatePinDto, PinResponseDto, CreateCommentDto, CommentResponseDto } from './dto';

@ApiTags('pins')
@Controller('pins')
export class PostServiceController {
  constructor(private readonly postService: PostServiceService) {}

  @Get('search')
  @ApiOperation({ summary: 'Search pins by title' })
  @ApiQuery({ name: 'q', required: true, description: 'Search query' })
  @ApiResponse({ status: 200, description: 'List of matching pins', type: [PinResponseDto] })
  async search(@Query('q') query: string) {
    return this.postService.searchPins(query || '');
  }

  @Get()
  @ApiOperation({ summary: 'Get all pins' })
  @ApiQuery({ name: 'userId', required: false, description: 'Filter by user ID' })
  @ApiResponse({ status: 200, description: 'List of pins', type: [PinResponseDto] })
  async findAll(@Query('userId') userId?: string) {
    return this.postService.findAll(userId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get pin by ID with comments' })
  @ApiParam({ name: 'id', description: 'Pin ID' })
  @ApiResponse({ status: 200, description: 'Pin details with comments', type: PinResponseDto })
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

  // Comment endpoints
  @Post(':pinId/comments')
  @ApiBearerAuth()
  @ApiHeader({ name: 'x-user-id', description: 'User ID from JWT' })
  @ApiOperation({ summary: 'Add a comment to a pin' })
  @ApiParam({ name: 'pinId', description: 'Pin ID' })
  @ApiBody({ type: CreateCommentDto })
  @ApiResponse({ status: 201, description: 'Comment added', type: CommentResponseDto })
  @ApiResponse({ status: 404, description: 'Pin not found' })
  async addComment(
    @Param('pinId') pinId: string,
    @Body() createCommentDto: CreateCommentDto,
    @Headers('x-user-id') userId: string,
  ) {
    return this.postService.addComment(pinId, createCommentDto, userId);
  }

  @Get(':pinId/comments')
  @ApiOperation({ summary: 'Get all comments for a pin' })
  @ApiParam({ name: 'pinId', description: 'Pin ID' })
  @ApiResponse({ status: 200, description: 'List of comments', type: [CommentResponseDto] })
  async getComments(@Param('pinId') pinId: string) {
    return this.postService.getComments(pinId);
  }

  @Delete('comments/:commentId')
  @ApiBearerAuth()
  @ApiHeader({ name: 'x-user-id', description: 'User ID from JWT' })
  @ApiOperation({ summary: 'Delete a comment' })
  @ApiParam({ name: 'commentId', description: 'Comment ID' })
  @ApiResponse({ status: 200, description: 'Comment deleted' })
  @ApiResponse({ status: 403, description: 'Not the comment owner' })
  async deleteComment(
    @Param('commentId') commentId: string,
    @Headers('x-user-id') userId: string,
  ) {
    return this.postService.deleteComment(commentId, userId);
  }

  // Saved Pins endpoints
  @Post(':pinId/save')
  @ApiBearerAuth()
  @ApiHeader({ name: 'x-user-id', description: 'User ID from JWT' })
  @ApiOperation({ summary: 'Save a pin' })
  @ApiParam({ name: 'pinId', description: 'Pin ID to save' })
  @ApiResponse({ status: 201, description: 'Pin saved' })
  async savePin(
    @Param('pinId') pinId: string,
    @Headers('x-user-id') userId: string,
  ) {
    return this.postService.savePin(pinId, userId);
  }

  @Delete(':pinId/save')
  @ApiBearerAuth()
  @ApiHeader({ name: 'x-user-id', description: 'User ID from JWT' })
  @ApiOperation({ summary: 'Unsave a pin' })
  @ApiParam({ name: 'pinId', description: 'Pin ID to unsave' })
  @ApiResponse({ status: 200, description: 'Pin unsaved' })
  async unsavePin(
    @Param('pinId') pinId: string,
    @Headers('x-user-id') userId: string,
  ) {
    return this.postService.unsavePin(pinId, userId);
  }

  @Get('saved/:userId')
  @ApiOperation({ summary: 'Get saved pins for a user' })
  @ApiParam({ name: 'userId', description: 'User ID' })
  @ApiResponse({ status: 200, description: 'List of saved pins' })
  async getSavedPins(@Param('userId') userId: string) {
    return this.postService.getSavedPins(userId);
  }

  @Get('user/:userId')
  @ApiOperation({ summary: 'Get pins created by a user' })
  @ApiParam({ name: 'userId', description: 'User ID' })
  @ApiResponse({ status: 200, description: 'List of user pins' })
  async getUserPins(@Param('userId') userId: string) {
    return this.postService.getUserPins(userId);
  }

  @Get(':pinId/is-saved')
  @ApiBearerAuth()
  @ApiHeader({ name: 'x-user-id', description: 'User ID from JWT' })
  @ApiOperation({ summary: 'Check if a pin is saved by user' })
  @ApiParam({ name: 'pinId', description: 'Pin ID' })
  @ApiResponse({ status: 200, description: 'Boolean indicating if saved' })
  async isPinSaved(
    @Param('pinId') pinId: string,
    @Headers('x-user-id') userId: string,
  ) {
    return { saved: await this.postService.isPinSaved(pinId, userId) };
  }
}
