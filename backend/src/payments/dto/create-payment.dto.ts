import {
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Matches,
  Min,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { PaymentStatus } from '@prisma/client';

export class CreatePaymentDto {
  @ApiProperty({ example: 'uuid-de-unidad' })
  @IsString()
  @IsNotEmpty({ message: 'El ID de la unidad es obligatorio' })
  unitId: string;

  @ApiProperty({ example: '2026-08', description: 'Período en formato YYYY-MM' })
  @IsString()
  @Matches(/^\d{4}-\d{2}$/, { message: 'El período debe tener formato YYYY-MM (ej. 2026-08)' })
  @IsNotEmpty()
  yearMonth: string;

  @ApiProperty({ example: 250000, description: 'Monto del alquiler para ese mes' })
  @IsNumber()
  @Min(0)
  @IsNotEmpty()
  rentAmount: number;

  @ApiPropertyOptional({ enum: PaymentStatus, default: PaymentStatus.PENDIENTE })
  @IsOptional()
  @IsEnum(PaymentStatus)
  status?: PaymentStatus;

  @ApiPropertyOptional({ example: '2026-08-15T15:30:00Z', description: 'Fecha de pago efectivo' })
  @IsOptional()
  @IsString()
  paymentDate?: string;

  @ApiPropertyOptional({ example: '/uploads/comprobante-agosto.pdf' })
  @IsOptional()
  @IsString()
  voucherFileUrl?: string;

  @ApiPropertyOptional({ example: 'comprobante_transferencia.pdf' })
  @IsOptional()
  @IsString()
  voucherOriginalName?: string;

  @ApiPropertyOptional({ example: 0.02, description: 'Tasa de interés aplicada' })
  @IsOptional()
  @IsNumber()
  dailyInterestRateApplied?: number;

  @ApiPropertyOptional({ example: 'Transferencia BBVA' })
  @IsOptional()
  @IsString()
  notes?: string;
}
