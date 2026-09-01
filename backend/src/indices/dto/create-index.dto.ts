import { IsEnum, IsNotEmpty, IsNumber, IsOptional, IsString, Matches } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { AdjustmentIndexType } from '@prisma/client';

export class CreateIndexDto {
  @ApiProperty({ enum: AdjustmentIndexType, default: AdjustmentIndexType.ICL })
  @IsEnum(AdjustmentIndexType)
  @IsNotEmpty()
  indexType: AdjustmentIndexType;

  @ApiProperty({ example: '2026-08', description: 'Mes del índice en formato YYYY-MM' })
  @IsString()
  @Matches(/^\d{4}-\d{2}$/, { message: 'El formato del mes debe ser YYYY-MM (ej. 2026-08)' })
  @IsNotEmpty()
  yearMonth: string;

  @ApiProperty({ example: 15.4, description: 'Valor o porcentaje de variación' })
  @IsNumber()
  @IsNotEmpty()
  value: number;

  @ApiPropertyOptional({ example: 'Dato oficial BCRA' })
  @IsOptional()
  @IsString()
  notes?: string;
}
