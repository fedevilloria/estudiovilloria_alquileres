import { Controller, Get, Put, Body, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { SettingsService } from './settings.service';
import { UpdateSettingsDto } from './dto/update-settings.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Role } from '@prisma/client';

@ApiTags('Configuración General')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('settings')
export class SettingsController {
  constructor(private settingsService: SettingsService) {}

  @Get()
  @Roles(Role.ADMIN_PRINCIPAL, Role.ADMIN, Role.GESTOR, Role.CONSULTA)
  @ApiOperation({ summary: 'Obtener la configuración general del sistema e inmobiliaria' })
  async getSettings() {
    return this.settingsService.getSettings();
  }

  @Put()
  @Roles(Role.ADMIN_PRINCIPAL, Role.ADMIN)
  @ApiOperation({ summary: 'Actualizar configuración general (logo, CUIT, tasa de mora)' })
  async updateSettings(
    @Body() dto: UpdateSettingsDto,
    @CurrentUser('id') userId: string,
  ) {
    return this.settingsService.updateSettings(dto, userId);
  }
}
