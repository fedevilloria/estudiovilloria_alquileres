import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { ContractsService } from './contracts.service';
import { CreateContractDto } from './dto/create-contract.dto';
import { UpdateContractDto } from './dto/update-contract.dto';
import { ApplyAdjustmentDto } from './dto/apply-adjustment.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Role } from '@prisma/client';

@ApiTags('Contratos')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('contracts')
export class ContractsController {
  constructor(private contractsService: ContractsService) {}

  @Get()
  @ApiOperation({ summary: 'Listar contratos (opcionalmente filtrados por unidad)' })
  @ApiQuery({ name: 'unitId', required: false })
  async findAll(@Query('unitId') unitId?: string) {
    return this.contractsService.findAll(unitId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener detalle de un contrato' })
  async findOne(@Param('id') id: string) {
    return this.contractsService.findOne(id);
  }

  @Post()
  @Roles(Role.ADMIN_PRINCIPAL, Role.ADMIN, Role.GESTOR)
  @ApiOperation({ summary: 'Crear o cargar nuevo contrato para una unidad' })
  async create(
    @Body() dto: CreateContractDto,
    @CurrentUser('id') userId: string,
  ) {
    return this.contractsService.create(dto, userId);
  }

  @Put(':id')
  @Roles(Role.ADMIN_PRINCIPAL, Role.ADMIN)
  @ApiOperation({ summary: 'Modificar datos de un contrato' })
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateContractDto,
    @CurrentUser('id') userId: string,
  ) {
    return this.contractsService.update(id, dto, userId);
  }

  @Post(':id/apply-adjustment')
  @Roles(Role.ADMIN_PRINCIPAL, Role.ADMIN, Role.GESTOR)
  @ApiOperation({ summary: 'Aplicar ajuste de alquiler (ICL/IPC/Manual) calculando nuevo monto vigente' })
  async applyAdjustment(
    @Param('id') id: string,
    @Body() dto: ApplyAdjustmentDto,
    @CurrentUser('id') userId: string,
  ) {
    return this.contractsService.applyAdjustment(id, dto, userId);
  }

  @Delete(':id')
  @Roles(Role.ADMIN_PRINCIPAL, Role.ADMIN)
  @ApiOperation({ summary: 'Eliminar contrato (solo Administradores)' })
  async remove(
    @Param('id') id: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.contractsService.remove(id, userId);
  }
}
