import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { IndicesService } from './indices.service';
import { CreateIndexDto } from './dto/create-index.dto';
import { UpdateIndexDto } from './dto/update-index.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { AdjustmentIndexType, Role } from '@prisma/client';

@ApiTags('Índices de Ajuste')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('indices')
export class IndicesController {
  constructor(private indicesService: IndicesService) {}

  @Get()
  @ApiOperation({ summary: 'Listar todos los índices de ajuste registrados' })
  @ApiQuery({ name: 'type', enum: AdjustmentIndexType, required: false })
  async findAll(@Query('type') type?: AdjustmentIndexType) {
    return this.indicesService.findAll(type);
  }

  @Post()
  @Roles(Role.ADMIN_PRINCIPAL, Role.ADMIN, Role.GESTOR)
  @ApiOperation({ summary: 'Registrar nuevo valor mensual de índice (ICL / IPC / Manual)' })
  async create(
    @Body() dto: CreateIndexDto,
    @CurrentUser('id') userId: string,
  ) {
    return this.indicesService.create(dto, userId);
  }

  @Put(':id')
  @Roles(Role.ADMIN_PRINCIPAL, Role.ADMIN)
  @ApiOperation({ summary: 'Actualizar valor de un índice registrado' })
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateIndexDto,
    @CurrentUser('id') userId: string,
  ) {
    return this.indicesService.update(id, dto, userId);
  }

  @Delete(':id')
  @Roles(Role.ADMIN_PRINCIPAL, Role.ADMIN)
  @ApiOperation({ summary: 'Eliminar índice registrado' })
  async remove(
    @Param('id') id: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.indicesService.remove(id, userId);
  }
}
