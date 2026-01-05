import { Controller, Get, Post, Put, Delete, Body, Param, Query, Headers, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { JwtService } from '@nestjs/jwt';
import { ProxyService } from '../services/proxy.service';

@ApiTags('pins')
@Controller('pins')
export class PostProxyController {
  constructor(
    private readonly proxyService: ProxyService,
    private readonly jwtService: JwtService,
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

  @Get()
  @ApiOperation({ summary: 'Get all pins' })
  async findAll(@Query('userId') userId?: string) {
    const path = userId ? `/pins?userId=${encodeURIComponent(userId)}` : '/pins';
    return this.proxyService.proxyToPost('GET', path);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get pin by ID' })
  async findOne(@Param('id') id: string) {
    return this.proxyService.proxyToPost('GET', `/pins/${id}`);
  }

  @Post()
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create a new pin' })
  async create(@Body() body: any, @Headers('authorization') authHeader: string) {
    const userId = this.extractUserId(authHeader);
    return this.proxyService.proxyToPost('POST', '/pins', body, { 'x-user-id': userId });
  }

  @Put(':id')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update a pin' })
  async update(@Param('id') id: string, @Body() body: any, @Headers('authorization') authHeader: string) {
    const userId = this.extractUserId(authHeader);
    return this.proxyService.proxyToPost('PUT', `/pins/${id}`, body, { 'x-user-id': userId });
  }

  @Delete(':id')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete a pin' })
  async remove(@Param('id') id: string, @Headers('authorization') authHeader: string) {
    const userId = this.extractUserId(authHeader);
    return this.proxyService.proxyToPost('DELETE', `/pins/${id}`, null, { 'x-user-id': userId });
  }
}
