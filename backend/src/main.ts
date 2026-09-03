import { NestFactory } from '@nestjs/core';
import { ValidationPipe, Logger } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { ConfigService } from '@nestjs/config';
import helmet from 'helmet';
import * as cookieParser from 'cookie-parser';
import { json, urlencoded } from 'express';
import { AppModule } from './app.module';
import { AllExceptionsFilter } from './common/filters/http-exception.filter';

async function bootstrap() {
  const logger = new Logger('Bootstrap');
  const app = await NestFactory.create(AppModule);

  // Permitir subida de imágenes y Data URLs en Base64 en el cuerpo JSON
  app.use(json({ limit: '50mb' }));
  app.use(urlencoded({ limit: '50mb', extended: true }));

  const configService = app.get(ConfigService);
  const port = configService.get<number>('PORT', 3000);
  const frontendUrl = configService.get<string>('FRONTEND_URL', 'http://localhost:4200');

  // Seguridad: Helmet
  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    }),
  );

  // Cookie parser para refresh tokens
  app.use(cookieParser());

  // CORS habilitado para el frontend
  app.enableCors({
    origin: (origin, callback) => {
      if (!origin || origin.startsWith('http://localhost') || origin.startsWith('http://127.0.0.1') || origin === frontendUrl) {
        callback(null, true);
      } else {
        callback(null, true); // Permitir peticiones en dev/staging
      }
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  });

  // Prefijo global de API
  app.setGlobalPrefix('api');

  // Validaciones globales automáticas con DTOs
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: false,
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );

  // Filtro de excepciones global
  app.useGlobalFilters(new AllExceptionsFilter());

  // Swagger Documentation en /api/docs
  const swaggerConfig = new DocumentBuilder()
    .setTitle('API - Sistema de Gestión de Inmuebles')
    .setDescription(
      'Documentación interactiva de la API para gestión de complejos, unidades, contratos, comprobantes, reparaciones, mora, recibos y usuarios.',
    )
    .setVersion('1.0')
    .addBearerAuth()
    .addTag('Autenticación')
    .addTag('Usuarios y Permisos')
    .addTag('Complejos y Edificios')
    .addTag('Unidades Inmuebles')
    .addTag('Contratos')
    .addTag('Comprobantes y Pagos')
    .addTag('Reparaciones y Mantenimiento')
    .addTag('Recibos de Pago')
    .addTag('Alertas y Notificaciones')
    .addTag('Dashboard de Métricas')
    .addTag('Índices de Ajuste')
    .addTag('Configuración General')
    .addTag('Archivos y Subidas')
    .addTag('Auditoría')
    .build();

  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('api/docs', app, document, {
    swaggerOptions: {
      persistAuthorization: true,
    },
  });

  await app.listen(port);
  logger.log(`🚀 Servidor backend ejecutándose en: http://localhost:${port}`);
  logger.log(`📚 Documentación Swagger disponible en: http://localhost:${port}/api/docs`);
}

bootstrap();
