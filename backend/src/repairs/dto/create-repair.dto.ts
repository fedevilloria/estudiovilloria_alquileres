import { IsNotEmpty, IsNumber, IsOptional, IsString, Min } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateRepairDto {
  @ApiProperty({ example: 'uuid-de-unidad' })
  @IsString()
  @IsNotEmpty({ message: 'El ID de la unidad es obligatorio' })
  unitId: string;

  @ApiProperty({ example: '2026-08-10' })
  @IsString()
  @IsNotEmpty({ message: 'La fecha es obligatoria' })
  date: string;

  @ApiProperty({ example: 'Reparación de cañería en cocina y reemplazo de sifón' })
  @IsString()
  @IsNotEmpty({ message: 'La descripción es obligatoria' })
  description: string;

  @ApiProperty({ example: 45000, description: 'Costo total de la reparación' })
  @IsNumber()
  @Min(0)
  @IsNotEmpty({ message: 'El costo es obligatorio' })
  cost: number;

  @ApiPropertyOptional({ example: 'Factura B provista por plomero matriculado' })
  @IsOptional()
  @IsString()
  notes?: string;

  @ApiPropertyOptional({ example: '/uploads/factura-plomeria.pdf' })
  @IsOptional()
  @IsString()
  receiptFileUrl?: string;
}
