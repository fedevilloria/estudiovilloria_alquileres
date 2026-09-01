import { IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class ApplyAdjustmentDto {
  @ApiProperty({ example: 15.5, description: 'Porcentaje de aumento a aplicar (ej. 15.5%)' })
  @IsNumber()
  @IsNotEmpty()
  percentage: number;

  @ApiPropertyOptional({ example: 287500, description: 'Nuevo monto resultante directo (opcional si se calcula desde porcentaje)' })
  @IsOptional()
  @IsNumber()
  newRentAmount?: number;

  @ApiPropertyOptional({ example: '2026-08-01', description: 'Fecha efectiva del ajuste' })
  @IsOptional()
  @IsString()
  adjustmentDate?: string;

  @ApiPropertyOptional({ example: 'Ajuste cuatrimestral por IPC INDEC' })
  @IsOptional()
  @IsString()
  notes?: string;
}
