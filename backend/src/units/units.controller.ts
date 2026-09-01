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
import { UnitsService } from './units.service';
import { CreateUnitDto } from './dto/create-unit.dto';
import { UpdateUnitDto } from './dto/update-unit.dto';
import { ChangeTenantDto } from './dto/change-tenant.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Role } from '@prisma/client';

@ApiTags('Unidades Inmuebles')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('units')
export class UnitsController {
  constructor(private unitsService: UnitsService) {}

  @Get()
  @ApiOperation({ summary: 'Listar unidades (opcionalmente filtradas por complejo)' })
  @ApiQuery({ name: 'complexId', required: false })
  async findAll(@Query('complexId') complexId?: string) {
    return this.unitsService.findAll(complexId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener detalle completo de una unidad con pestañas de contrato, pagos, reparaciones y recibos' })
  async findOne(@Param('id') id: string) {
    return this.unitsService.findOne(id);
  }

  @Post()
  @Roles(Role.ADMIN_PRINCIPAL, Role.ADMIN)
  @ApiOperation({ summary: 'Crear una nueva unidad dentro de un complejo' })
  async create(
    @Body() dto: CreateUnitDto,
    @CurrentUser('id') userId: string,
  ) {
    return this.unitsService.create(dto, userId);
  }

  @Put(':id')
  @Roles(Role.ADMIN_PRINCIPAL, Role.ADMIN)
  @ApiOperation({ summary: 'Actualizar características o estado de una unidad' })
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateUnitDto,
    @CurrentUser('id') userId: string,
  ) {
    return this.unitsService.update(id, dto, userId);
  }

  @Post(':id/change-tenant')
  @Roles(Role.ADMIN_PRINCIPAL, Role.ADMIN, Role.GESTOR)
  @ApiOperation({ summary: 'Cambiar inquilino actual y registrar el anterior en el historial' })
  async changeTenant(
    @Param('id') id: string,
    @Body() dto: ChangeTenantDto,
    @CurrentUser('id') userId: string,
  ) {
    return this.unitsService.changeTenant(id, dto, userId);
  }

  @Delete(':id')
  @Roles(Role.ADMIN_PRINCIPAL, Role.ADMIN)
  @ApiOperation({ summary: 'Eliminar una unidad (solo Administradores)' })
  async remove(
    @Param('id') id: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.unitsService.remove(id, userId);
  }
}
