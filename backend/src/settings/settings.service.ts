import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';
import { UpdateSettingsDto } from './dto/update-settings.dto';

@Injectable()
export class SettingsService {
  constructor(
    private prisma: PrismaService,
    private auditService: AuditService,
  ) {}

  async getSettings() {
    let settings = await this.prisma.agencySettings.findFirst();

    if (!settings) {
      settings = await this.prisma.agencySettings.create({
        data: {
          id: 'default',
          agencyName: 'Estudio Villoria',
          cuit: '30-71234567-8',
          address: 'Rivadavia 375, Villa María',
          phone: '+54 9 353 406-5517',
          email: 'estudiovilloria@hotmail.com',
          logoUrl: '/api/uploads/logo.png',
          defaultDailyInterestRate: 0.02,
          alertExpiringDaysThreshold: 30,
        },
      });
    } else if (!settings.logoUrl) {
      settings.logoUrl = '/api/uploads/logo.png';
    }

    return settings;
  }

  async updateSettings(dto: UpdateSettingsDto, userId: string) {
    const current = await this.getSettings();

    let dailyRate = dto.defaultDailyInterestRate;
    if (dailyRate !== undefined && dailyRate > 1) {
      dailyRate = dailyRate / 100; // Si enviaron 2, convertir a 0.02
    }

    const updated = await this.prisma.agencySettings.update({
      where: { id: current.id },
      data: {
        agencyName: dto.agencyName !== undefined ? dto.agencyName : current.agencyName,
        cuit: dto.cuit !== undefined ? dto.cuit : current.cuit,
        address: dto.address !== undefined ? dto.address : current.address,
        phone: dto.phone !== undefined ? dto.phone : current.phone,
        email: dto.email !== undefined ? dto.email : current.email,
        logoUrl: dto.logoUrl !== undefined ? dto.logoUrl : current.logoUrl,
        defaultDailyInterestRate: dailyRate !== undefined ? dailyRate : current.defaultDailyInterestRate,
        alertExpiringDaysThreshold: dto.alertExpiringDaysThreshold !== undefined ? dto.alertExpiringDaysThreshold : current.alertExpiringDaysThreshold,
      },
    });

    await this.auditService.log({
      userId,
      action: 'UPDATE_SETTINGS',
      entityType: 'AgencySettings',
      entityId: updated.id,
      details: dto,
    });

    return updated;
  }
}
