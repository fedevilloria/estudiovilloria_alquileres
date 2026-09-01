import { IsNotEmpty, IsNumber, IsOptional, IsString, Min } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class GenerateReceiptDto {
  @ApiProperty({ example: 'uuid-de-unidad' })
  @IsString()
  @IsNotEmpty({ message: 'El ID de la unidad es obligatorio' })
  unitId: string;

  @ApiPropertyOptional({ example: 'Agosto 2026' })
  @IsOptional()
  @IsString()
  periodMonthYear?: string;

  @ApiPropertyOptional({ example: '2026-08-15' })
  @IsOptional()
  @IsString()
  issueDate?: string;

  @ApiPropertyOptional({ example: 'Juan Pérez' })
  @IsOptional()
  @IsString()
  tenantName?: string;

  @ApiPropertyOptional({ example: 'Av. Colón 1234 — Depto 2B' })
  @IsOptional()
  @IsString()
  propertyAddress?: string;

  @ApiPropertyOptional({ example: 'Depto 2B' })
  @IsOptional()
  @IsString()
  unitIdentifier?: string;

  @ApiProperty({ example: 250000 })
  @IsNumber()
  @Min(0)
  @IsNotEmpty()
  baseRentAmount: number;

  @ApiPropertyOptional({ example: 216000 })
  @IsOptional()
  @IsNumber()
  previousRentAmount?: number;

  @ApiPropertyOptional({ example: 15.0 })
  @IsOptional()
  @IsNumber()
  adjustmentPercentage?: number;

  @ApiPropertyOptional({ example: 37500 })
  @IsOptional()
  @IsNumber()
  adjustmentAmount?: number;

  @ApiPropertyOptional({ example: 15 })
  @IsOptional()
  @IsNumber()
  daysLate?: number;

  @ApiPropertyOptional({ example: 0.02 })
  @IsOptional()
  @IsNumber()
  dailyInterestRate?: number;

  @ApiPropertyOptional({ example: 75000 })
  @IsOptional()
  @IsNumber()
  interestAmount?: number;

  @ApiProperty({ example: 325000 })
  @IsNumber()
  @Min(0)
  @IsNotEmpty()
  totalAmount: number;

  @ApiPropertyOptional({ example: 'Recibo generado e impreso' })
  @IsOptional()
  @IsString()
  notes?: string;

  @ApiPropertyOptional({ example: '{"leaveBlankForHandwriting": false}' })
  @IsOptional()
  @IsString()
  customManualFields?: string;
}
