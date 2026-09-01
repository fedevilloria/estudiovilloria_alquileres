import { IsEnum, IsInt, IsNumber, IsOptional, IsString, Min } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { UnitStatus } from '@prisma/client';

export class UpdateUnitDto {
  @ApiPropertyOptional({ example: 'Depto 1A' })
  @IsOptional()
  @IsString()
  identifier?: string;

  @ApiPropertyOptional({ example: 1 })
  @IsOptional()
  @IsInt()
  @Min(0)
  bedrooms?: number;

  @ApiPropertyOptional({ example: 1 })
  @IsOptional()
  @IsInt()
  @Min(0)
  bathrooms?: number;

  @ApiPropertyOptional({ example: 45.5 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  coveredAreaSqm?: number;

  @ApiPropertyOptional({ example: 'Balcón al frente' })
  @IsOptional()
  @IsString()
  features?: string;

  @ApiPropertyOptional({ enum: UnitStatus })
  @IsOptional()
  @IsEnum(UnitStatus)
  status?: UnitStatus;

  @ApiPropertyOptional({ example: 'Juan Pérez' })
  @IsOptional()
  @IsString()
  currentTenantName?: string;

  @ApiPropertyOptional({ example: '+54 9 11 5555-1234' })
  @IsOptional()
  @IsString()
  currentTenantPhone?: string;

  @ApiPropertyOptional({ example: 'juan.perez@email.com' })
  @IsOptional()
  @IsString()
  currentTenantEmail?: string;

  @ApiPropertyOptional({ example: '2026-01-01' })
  @IsOptional()
  rentalStartDate?: string;

  @ApiPropertyOptional({ example: 'Observaciones' })
  @IsOptional()
  @IsString()
  notes?: string;
}
