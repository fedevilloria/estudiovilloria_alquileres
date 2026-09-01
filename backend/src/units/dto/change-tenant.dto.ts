import { IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class ChangeTenantDto {
  @ApiProperty({ example: 'Nuevo Inquilino' })
  @IsString()
  @IsNotEmpty({ message: 'El nombre del nuevo inquilino es obligatorio' })
  newTenantName: string;

  @ApiPropertyOptional({ example: '+54 9 11 9999-8888' })
  @IsOptional()
  @IsString()
  newTenantPhone?: string;

  @ApiPropertyOptional({ example: 'nuevo@email.com' })
  @IsOptional()
  @IsString()
  newTenantEmail?: string;

  @ApiProperty({ example: '2026-09-01' })
  @IsString()
  @IsNotEmpty()
  newRentalStartDate: string;

  @ApiPropertyOptional({ example: '2026-08-31', description: 'Fecha de salida del inquilino anterior' })
  @IsOptional()
  @IsString()
  previousTenantEndDate?: string;

  @ApiPropertyOptional({ example: 'Finalización de contrato', description: 'Motivo de salida del inquilino anterior' })
  @IsOptional()
  @IsString()
  reasonForLeaving?: string;
}
