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
import { RepairsService } from './repairs.service';
import { CreateRepairDto } from './dto/create-repair.dto';
import { UpdateRepairDto } from './dto/update-repair.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Role } from '@prisma/client';

@ApiTags('Reparaciones y Mantenimiento')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('repairs')
export class RepairsController {
  constructor(private repairsService: RepairsService) {}

  @Get()
  @ApiOperation({ summary: 'Listar reparaciones con filtros opcionales de unidad, año o rango de fechas' })
  @ApiQuery({ name: 'unitId', required: false })
  @ApiQuery({ name: 'year', required: false, type: Number })
  @ApiQuery({ name: 'dateFrom', required: false })
  @ApiQuery({ name: 'dateTo', required: false })
  async findAll(
    @Query('unitId') unitId?: string,
    @Query('year') year?: number,
    @Query('dateFrom') dateFrom?: string,
    @Query('dateTo') dateTo?: string,
  ) {
    return this.repairsService.findAll({
      unitId,
      year: year ? Number(year) : undefined,
      dateFrom,
      dateTo,
    });
  }

  @Get('summary')
  @ApiOperation({ summary: 'Obtener resumen general y por complejo del total gastado en reparaciones' })
  async getSummary() {
    return this.repairsService.getSummary();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener detalle de una reparación' })
  async findOne(@Param('id') id: string) {
    return this.repairsService.findOne(id);
  }

  @Post()
  @Roles(Role.ADMIN_PRINCIPAL, Role.ADMIN, Role.GESTOR)
  @ApiOperation({ summary: 'Registrar una nueva reparación o mantenimiento' })
  async create(
    @Body() dto: CreateRepairDto,
    @CurrentUser('id') userId: string,
  ) {
    return this.repairsService.create(dto, userId);
  }

  @Put(':id')
  @Roles(Role.ADMIN_PRINCIPAL, Role.ADMIN, Role.GESTOR)
  @ApiOperation({ summary: 'Actualizar datos de una reparación' })
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateRepairDto,
    @CurrentUser('id') userId: string,
  ) {
    return this.repairsService.update(id, dto, userId);
  }

  @Delete(':id')
  @Roles(Role.ADMIN_PRINCIPAL, Role.ADMIN)
  @ApiOperation({ summary: 'Eliminar reparación (solo Administradores)' })
  async remove(
    @Param('id') id: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.repairsService.remove(id, userId);
  }
}
