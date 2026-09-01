import { IsEnum, IsInt, IsNotEmpty, IsNumber, IsOptional, IsString, Min } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { UnitStatus } from '@prisma/client';

export class CreateUnitDto {
  @ApiProperty({ example: 'uuid-del-complejo' })
  @IsString()
  @IsNotEmpty({ message: 'El ID del complejo es obligatorio' })
  complexId: string;

  @ApiProperty({ example: 'Depto 1A', description: 'Número o identificador de unidad único dentro del complejo' })
  @IsString()
  @IsNotEmpty({ message: 'El identificador de unidad es obligatorio' })
  identifier: string;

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

  @ApiPropertyOptional({ example: 45.5, description: 'Metros cuadrados cubiertos' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  coveredAreaSqm?: number;

  @ApiPropertyOptional({ example: 'Balcón al frente, cochera, aire acondicionado' })
  @IsOptional()
  @IsString()
  features?: string;

  @ApiPropertyOptional({ enum: UnitStatus, default: UnitStatus.VACANT })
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

  @ApiPropertyOptional({ example: 'Notas sobre la unidad' })
  @IsOptional()
  @IsString()
  notes?: string;
}
