import { IsString, IsOptional, IsUrl } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreatePinDto {
  @ApiProperty({ example: 'My Beautiful Pin' })
  @IsString()
  title: string;

  @ApiPropertyOptional({ example: 'Description of the pin' })
  @IsString()
  @IsOptional()
  content?: string;

  @ApiProperty({ example: 'https://example.com/image.jpg' })
  @IsUrl()
  imageUrl: string;
}

export class UpdatePinDto {
  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  title?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  content?: string;

  @ApiPropertyOptional()
  @IsUrl()
  @IsOptional()
  imageUrl?: string;
}

export class PinResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  title: string;

  @ApiPropertyOptional()
  content?: string;

  @ApiProperty()
  imageUrl: string;

  @ApiProperty()
  userId: string;

  @ApiProperty()
  createdAt: Date;
}
