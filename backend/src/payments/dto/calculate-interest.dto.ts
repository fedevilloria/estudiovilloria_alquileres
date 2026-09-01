import { IsNotEmpty, IsNumber, IsOptional, IsString, Min } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CalculateInterestDto {
  @ApiProperty({ example: 250000 })
  @IsNumber()
  @Min(0)
  @IsNotEmpty()
  baseAmount: number;

  @ApiPropertyOptional({ example: '2026-08-15' })
  @IsOptional()
  @IsString()
  paymentDate?: string;

  @ApiPropertyOptional({ example: 0.02 })
  @IsOptional()
  @IsNumber()
  dailyRate?: number;

  @ApiPropertyOptional({ example: false })
  @IsOptional()
  isPending?: boolean;
}
