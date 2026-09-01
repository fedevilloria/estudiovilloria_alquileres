import { IsNumber, IsOptional, IsString, Min } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateRepairDto {
  @ApiPropertyOptional({ example: '2026-08-10' })
  @IsOptional()
  @IsString()
  date?: string;

  @ApiPropertyOptional({ example: 'Reparación de cañería' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ example: 45000 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  cost?: number;

  @ApiPropertyOptional({ example: 'Notas actualizadas' })
  @IsOptional()
  @IsString()
  notes?: string;

  @ApiPropertyOptional({ example: '/uploads/factura.pdf' })
  @IsOptional()
  @IsString()
  receiptFileUrl?: string;
}
