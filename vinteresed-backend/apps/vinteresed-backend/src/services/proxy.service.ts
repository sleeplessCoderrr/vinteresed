import { Injectable } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class ProxyService {
  private readonly authServiceUrl = process.env.AUTH_SERVICE_URL || 'http://localhost:3001';
  private readonly userServiceUrl = process.env.USER_SERVICE_URL || 'http://localhost:3002';
  private readonly postServiceUrl = process.env.POST_SERVICE_URL || 'http://localhost:3003';

  constructor(private readonly httpService: HttpService) {}

  async proxyToAuth(method: string, path: string, data?: any, headers?: any) {
    return this.proxy(this.authServiceUrl, method, path, data, headers);
  }

  async proxyToUser(method: string, path: string, data?: any, headers?: any) {
    return this.proxy(this.userServiceUrl, method, path, data, headers);
  }

  async proxyToPost(method: string, path: string, data?: any, headers?: any) {
    return this.proxy(this.postServiceUrl, method, path, data, headers);
  }

  private async proxy(baseUrl: string, method: string, path: string, data?: any, headers?: any) {
    const url = `${baseUrl}${path}`;
    const config = { headers: this.cleanHeaders(headers) };

    try {
      let response;
      switch (method.toUpperCase()) {
        case 'GET':
          response = await firstValueFrom(this.httpService.get(url, config));
          break;
        case 'POST':
          response = await firstValueFrom(this.httpService.post(url, data, config));
          break;
        case 'PUT':
          response = await firstValueFrom(this.httpService.put(url, data, config));
          break;
        case 'DELETE':
          response = await firstValueFrom(this.httpService.delete(url, config));
          break;
        default:
          throw new Error(`Unsupported method: ${method}`);
      }
      return response.data;
    } catch (error: any) {
      if (error.response) {
        throw { statusCode: error.response.status, message: error.response.data?.message || 'Service error' };
      }
      throw error;
    }
  }

  private cleanHeaders(headers: any) {
    if (!headers) return {};
    const { host, 'content-length': _, ...clean } = headers;
    return clean;
  }
}
