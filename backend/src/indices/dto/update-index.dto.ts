import { IsNumber, IsOptional, IsString } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateIndexDto {
  @ApiPropertyOptional({ example: 16.2 })
  @IsOptional()
  @IsNumber()
  value?: number;

  @ApiPropertyOptional({ example: 'Dato actualizado' })
  @IsOptional()
  @IsString()
  notes?: string;
}
