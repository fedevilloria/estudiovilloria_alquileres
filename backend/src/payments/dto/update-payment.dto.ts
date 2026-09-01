import {
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { PaymentStatus } from '@prisma/client';

export class UpdatePaymentDto {
  @ApiPropertyOptional({ example: 250000 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  rentAmount?: number;

  @ApiPropertyOptional({ enum: PaymentStatus })
  @IsOptional()
  @IsEnum(PaymentStatus)
  status?: PaymentStatus;

  @ApiPropertyOptional({ example: '2026-08-15' })
  @IsOptional()
  @IsString()
  paymentDate?: string;

  @ApiPropertyOptional({ example: '/uploads/comprobante-nuevo.jpg' })
  @IsOptional()
  @IsString()
  voucherFileUrl?: string;

  @ApiPropertyOptional({ example: 'ticket.jpg' })
  @IsOptional()
  @IsString()
  voucherOriginalName?: string;

  @ApiPropertyOptional({ example: 0.02 })
  @IsOptional()
  @IsNumber()
  dailyInterestRateApplied?: number;

  @ApiPropertyOptional({ example: 'Pago validado' })
  @IsOptional()
  @IsString()
  notes?: string;
}
