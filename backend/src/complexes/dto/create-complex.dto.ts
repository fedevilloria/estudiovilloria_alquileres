import { IsInt, IsNotEmpty, IsOptional, IsString, Min } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateComplexDto {
  @ApiProperty({ example: 'Edificio Belgrano' })
  @IsString()
  @IsNotEmpty({ message: 'El alias o nombre del complejo es obligatorio' })
  alias: string;

  @ApiProperty({ example: 'Av. Colón 1234' })
  @IsString()
  @IsNotEmpty({ message: 'La dirección es obligatoria' })
  address: string;

  @ApiPropertyOptional({ example: 'Mar del Plata' })
  @IsOptional()
  @IsString()
  city?: string;

  @ApiPropertyOptional({ example: 4, description: 'Cantidad total de unidades declaradas' })
  @IsOptional()
  @IsInt()
  @Min(1)
  totalUnitsDeclared?: number;

  @ApiPropertyOptional({ example: 'Edificio de 3 pisos con cocheras' })
  @IsOptional()
  @IsString()
  notes?: string;
}
