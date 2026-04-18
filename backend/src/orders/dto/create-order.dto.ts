import { IsString, IsOptional, IsNumber, Min } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateOrderDto {
  @ApiProperty()
  @IsString()
  deliveryName: string;

  @ApiProperty()
  @IsString()
  deliveryPhone: string;

  @ApiProperty()
  @IsString()
  deliveryAddress: string;

  @ApiProperty()
  @IsString()
  deliveryCity: string;

  @ApiProperty()
  @IsString()
  deliveryPincode: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  notes?: string;
}
