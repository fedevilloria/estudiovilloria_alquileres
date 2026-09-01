import { IsInt, IsOptional, IsString, Min } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateComplexDto {
  @ApiPropertyOptional({ example: 'Edificio Belgrano II' })
  @IsOptional()
  @IsString()
  alias?: string;

  @ApiPropertyOptional({ example: 'Av. Colón 1234' })
  @IsOptional()
  @IsString()
  address?: string;

  @ApiPropertyOptional({ example: 'Mar del Plata' })
  @IsOptional()
  @IsString()
  city?: string;

  @ApiPropertyOptional({ example: 4 })
  @IsOptional()
  @IsInt()
  @Min(1)
  totalUnitsDeclared?: number;

  @ApiPropertyOptional({ example: 'Notas actualizadas' })
  @IsOptional()
  @IsString()
  notes?: string;
}
