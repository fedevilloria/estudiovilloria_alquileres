import {
  IsBoolean,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { AdjustmentFrequency, AdjustmentIndexType } from '@prisma/client';

export class CreateContractDto {
  @ApiProperty({ example: 'uuid-de-unidad' })
  @IsString()
  @IsNotEmpty({ message: 'El ID de la unidad es obligatorio' })
  unitId: string;

  @ApiProperty({ example: 250000, description: 'Monto inicial del alquiler' })
  @IsNumber()
  @Min(1)
  @IsNotEmpty()
  initialRentAmount: number;

  @ApiPropertyOptional({ example: 250000, description: 'Monto vigente del alquiler (si difiere del inicial)' })
  @IsOptional()
  @IsNumber()
  @Min(1)
  currentRentAmount?: number;

  @ApiProperty({ example: '2026-01-01' })
  @IsString()
  @IsNotEmpty()
  startDate: string;

  @ApiProperty({ example: '2027-12-31' })
  @IsString()
  @IsNotEmpty()
  endDate: string;

  @ApiProperty({ enum: AdjustmentFrequency, default: AdjustmentFrequency.EVERY_3_MONTHS })
  @IsEnum(AdjustmentFrequency)
  @IsNotEmpty()
  adjustmentFrequency: AdjustmentFrequency;

  @ApiProperty({ enum: AdjustmentIndexType, default: AdjustmentIndexType.ICL })
  @IsEnum(AdjustmentIndexType)
  @IsNotEmpty()
  adjustmentIndexType: AdjustmentIndexType;

  @ApiPropertyOptional({ example: '2026-04-01' })
  @IsOptional()
  @IsString()
  lastAdjustmentDate?: string;

  @ApiPropertyOptional({ example: 15.0 })
  @IsOptional()
  @IsNumber()
  lastAdjustmentPercentage?: number;

  @ApiPropertyOptional({ example: '/uploads/contrato-depto-1a.pdf' })
  @IsOptional()
  @IsString()
  pdfUrl?: string;

  @ApiPropertyOptional({ example: 'contrato_firmado.pdf' })
  @IsOptional()
  @IsString()
  pdfOriginalName?: string;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiPropertyOptional({ example: 'Contrato firmado con depósito de garantía' })
  @IsOptional()
  @IsString()
  notes?: string;
}
