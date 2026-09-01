import { Module } from '@nestjs/common';
import { PaymentsService } from './payments.service';
import { PaymentsController } from './payments.controller';
import { InterestCalculatorService } from './interest-calculator.service';
import { SettingsModule } from '../settings/settings.module';

@Module({
  imports: [SettingsModule],
  controllers: [PaymentsController],
  providers: [PaymentsService, InterestCalculatorService],
  exports: [PaymentsService, InterestCalculatorService],
})
export class PaymentsModule {}
