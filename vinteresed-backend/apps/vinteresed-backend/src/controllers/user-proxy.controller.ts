import { Controller, Get, Post, Put, Body, Param, Query, Headers } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { ProxyService } from '../services/proxy.service';

@ApiTags('users')
@Controller('users')
export class UserProxyController {
  constructor(private readonly proxyService: ProxyService) {}

  @Get()
  @ApiOperation({ summary: 'Search users' })
  async findAll(@Query('search') search?: string) {
    const path = search ? `/users?search=${encodeURIComponent(search)}` : '/users';
    return this.proxyService.proxyToUser('GET', path);
  }

  @Get(':userId')
  @ApiOperation({ summary: 'Get user profile' })
  async findOne(@Param('userId') userId: string) {
    return this.proxyService.proxyToUser('GET', `/users/${userId}`);
  }

  @Post()
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create user profile' })
  async create(@Body() body: any, @Headers() headers: any) {
    return this.proxyService.proxyToUser('POST', '/users', body, headers);
  }

  @Put(':userId')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update user profile' })
  async update(@Param('userId') userId: string, @Body() body: any, @Headers() headers: any) {
    return this.proxyService.proxyToUser('PUT', `/users/${userId}`, body, headers);
  }
}
