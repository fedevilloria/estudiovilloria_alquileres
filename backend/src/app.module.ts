import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerModule } from '@nestjs/throttler';
import { PrismaModule } from './prisma/prisma.module';
import { MailModule } from './mail/mail.module';
import { AuditModule } from './audit/audit.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { SettingsModule } from './settings/settings.module';
import { IndicesModule } from './indices/indices.module';
import { ComplexesModule } from './complexes/complexes.module';
import { UnitsModule } from './units/units.module';
import { ContractsModule } from './contracts/contracts.module';
import { PaymentsModule } from './payments/payments.module';
import { RepairsModule } from './repairs/repairs.module';
import { ReceiptsModule } from './receipts/receipts.module';
import { AlertsModule } from './alerts/alerts.module';
import { DashboardModule } from './dashboard/dashboard.module';
import { UploadsModule } from './uploads/uploads.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env', '../.env'],
    }),
    ThrottlerModule.forRoot([
      {
        ttl: 60000,
        limit: 120, // 120 requests per minute
      },
    ]),
    PrismaModule,
    MailModule,
    AuditModule,
    AuthModule,
    UsersModule,
    SettingsModule,
    IndicesModule,
    ComplexesModule,
    UnitsModule,
    ContractsModule,
    PaymentsModule,
    RepairsModule,
    ReceiptsModule,
    AlertsModule,
    DashboardModule,
    UploadsModule,
  ],
})
export class AppModule {}
