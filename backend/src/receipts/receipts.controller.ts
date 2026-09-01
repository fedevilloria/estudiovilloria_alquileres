import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { ReceiptsService } from './receipts.service';
import { ReceiptPreviewDto } from './dto/receipt-preview.dto';
import { GenerateReceiptDto } from './dto/generate-receipt.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Role } from '@prisma/client';

@ApiTags('Recibos de Pago')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('receipts')
export class ReceiptsController {
  constructor(private receiptsService: ReceiptsService) {}

  @Get()
  @ApiOperation({ summary: 'Listar historial de recibos generados (opcionalmente filtrados por unidad)' })
  @ApiQuery({ name: 'unitId', required: false })
  async findAll(@Query('unitId') unitId?: string) {
    return this.receiptsService.findAll(unitId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener detalle completo de un recibo emitido con datos de la inmobiliaria' })
  async findOne(@Param('id') id: string) {
    return this.receiptsService.findOne(id);
  }

  @Post('preview')
  @ApiOperation({ summary: 'Previsualizar desglose y cálculos del recibo antes de emitir' })
  async previewReceipt(@Body() dto: ReceiptPreviewDto) {
    return this.receiptsService.previewReceipt(dto);
  }

  @Post('generate')
  @Roles(Role.ADMIN_PRINCIPAL, Role.ADMIN, Role.GESTOR)
  @ApiOperation({ summary: 'Generar y registrar un nuevo recibo de pago oficial' })
  async generateReceipt(
    @Body() dto: GenerateReceiptDto,
    @CurrentUser('id') userId: string,
  ) {
    return this.receiptsService.generateReceipt(dto, userId);
  }

  @Delete(':id')
  @Roles(Role.ADMIN_PRINCIPAL, Role.ADMIN)
  @ApiOperation({ summary: 'Eliminar recibo del historial (solo Administradores)' })
  async remove(
    @Param('id') id: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.receiptsService.remove(id, userId);
  }
}
