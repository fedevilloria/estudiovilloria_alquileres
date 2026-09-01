import { IsNotEmpty, IsNumber, IsOptional, IsString, Min } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class ReceiptPreviewDto {
  @ApiProperty({ example: 'uuid-de-unidad' })
  @IsString()
  @IsNotEmpty({ message: 'El ID de la unidad es obligatorio' })
  unitId: string;

  @ApiPropertyOptional({ example: 'Agosto 2026', description: 'Período que se abona (puede editarse o dejarse en blanco)' })
  @IsOptional()
  @IsString()
  periodMonthYear?: string;

  @ApiPropertyOptional({ example: '2026-08-15', description: 'Fecha de emisión / entrega del recibo' })
  @IsOptional()
  @IsString()
  issueDate?: string;

  @ApiPropertyOptional({ example: true, description: 'Forzar cálculo de ajuste si corresponde' })
  @IsOptional()
  checkAdjustment?: boolean;

  @ApiPropertyOptional({ example: 15.0, description: 'Porcentaje manual de ajuste a aplicar (opcional)' })
  @IsOptional()
  @IsNumber()
  manualAdjustmentPercentage?: number;

  @ApiPropertyOptional({ example: true, description: 'Calcular intereses por mora según fecha de emisión' })
  @IsOptional()
  checkMora?: boolean;

  @ApiPropertyOptional({ example: 0.02, description: 'Tasa diaria de interés (opcional)' })
  @IsOptional()
  @IsNumber()
  dailyInterestRate?: number;
}
