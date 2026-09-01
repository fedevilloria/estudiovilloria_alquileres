import { IsString, IsOptional, IsNumber, Min, Max } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateSettingsDto {
  @ApiPropertyOptional({ example: 'Inmobiliaria Del Plata' })
  @IsOptional()
  @IsString()
  agencyName?: string;

  @ApiPropertyOptional({ example: '30-71234567-8' })
  @IsOptional()
  @IsString()
  cuit?: string;

  @ApiPropertyOptional({ example: 'Av. Corrientes 1500, CABA' })
  @IsOptional()
  @IsString()
  address?: string;

  @ApiPropertyOptional({ example: '+54 11 4321-9876' })
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiPropertyOptional({ example: 'contacto@inmobiliariadelplata.com' })
  @IsOptional()
  @IsString()
  email?: string;

  @ApiPropertyOptional({ example: '/uploads/logo-inmobiliaria.png' })
  @IsOptional()
  @IsString()
  logoUrl?: string;

  @ApiPropertyOptional({ example: 2, description: 'Tasa de mora diaria (2 para 2% o 0.02)' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(100)
  defaultDailyInterestRate?: number;

  @ApiPropertyOptional({ example: 30, description: 'Días de anticipación para alertas de vencimiento de contrato' })
  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(180)
  alertExpiringDaysThreshold?: number;
}
