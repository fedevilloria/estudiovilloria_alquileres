import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { ComplexesService } from './complexes.service';
import { CreateComplexDto } from './dto/create-complex.dto';
import { UpdateComplexDto } from './dto/update-complex.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Role } from '@prisma/client';

@ApiTags('Complejos y Edificios')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('complexes')
export class ComplexesController {
  constructor(private complexesService: ComplexesService) {}

  @Get()
  @ApiOperation({ summary: 'Listar todos los complejos con sus métricas de unidades' })
  async findAll() {
    return this.complexesService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener detalle de un complejo y sus unidades' })
  async findOne(@Param('id') id: string) {
    return this.complexesService.findOne(id);
  }

  @Post()
  @Roles(Role.ADMIN_PRINCIPAL, Role.ADMIN)
  @ApiOperation({ summary: 'Crear nuevo complejo / edificio' })
  async create(
    @Body() dto: CreateComplexDto,
    @CurrentUser('id') userId: string,
  ) {
    return this.complexesService.create(dto, userId);
  }

  @Put(':id')
  @Roles(Role.ADMIN_PRINCIPAL, Role.ADMIN)
  @ApiOperation({ summary: 'Actualizar datos de un complejo / edificio' })
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateComplexDto,
    @CurrentUser('id') userId: string,
  ) {
    return this.complexesService.update(id, dto, userId);
  }

  @Delete(':id')
  @Roles(Role.ADMIN_PRINCIPAL, Role.ADMIN)
  @ApiOperation({ summary: 'Eliminar complejo y todas sus unidades (solo Administradores)' })
  async remove(
    @Param('id') id: string,
    @CurrentUser('id') userId: string,
  ) {
    return this.complexesService.remove(id, userId);
  }
}
