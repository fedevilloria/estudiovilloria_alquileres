import {
  IsBoolean,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { AdjustmentFrequency, AdjustmentIndexType } from '@prisma/client';

export class UpdateContractDto {
  @ApiPropertyOptional({ example: 280000 })
  @IsOptional()
  @IsNumber()
  @Min(1)
  currentRentAmount?: number;

  @ApiPropertyOptional({ example: '2026-01-01' })
  @IsOptional()
  @IsString()
  startDate?: string;

  @ApiPropertyOptional({ example: '2027-12-31' })
  @IsOptional()
  @IsString()
  endDate?: string;

  @ApiPropertyOptional({ enum: AdjustmentFrequency })
  @IsOptional()
  @IsEnum(AdjustmentFrequency)
  adjustmentFrequency?: AdjustmentFrequency;

  @ApiPropertyOptional({ enum: AdjustmentIndexType })
  @IsOptional()
  @IsEnum(AdjustmentIndexType)
  adjustmentIndexType?: AdjustmentIndexType;

  @ApiPropertyOptional({ example: '2026-07-01' })
  @IsOptional()
  @IsString()
  lastAdjustmentDate?: string;

  @ApiPropertyOptional({ example: 12.5 })
  @IsOptional()
  @IsNumber()
  lastAdjustmentPercentage?: number;

  @ApiPropertyOptional({ example: '/uploads/contrato-modificado.pdf' })
  @IsOptional()
  @IsString()
  pdfUrl?: string;

  @ApiPropertyOptional({ example: 'contrato.pdf' })
  @IsOptional()
  @IsString()
  pdfOriginalName?: string;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiPropertyOptional({ example: 'Observaciones sobre el contrato' })
  @IsOptional()
  @IsString()
  notes?: string;
}
