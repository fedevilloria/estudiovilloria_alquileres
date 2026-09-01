import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  private transporter: nodemailer.Transporter | null = null;

  constructor(private configService: ConfigService) {
    this.initTransporter();
  }

  private initTransporter() {
    const host = this.configService.get<string>('MAIL_HOST', 'smtp.gmail.com');
    const port = Number(this.configService.get<number>('MAIL_PORT', 465));
    const rawUser = this.configService.get<string>('MAIL_USER', 'notificaciones.estudiovilloria@gmail.com');
    const rawPass = this.configService.get<string>('MAIL_PASS', 'valedsstlajpfrov');
    const user = (rawUser || '').trim();
    const pass = (rawPass || '').replace(/\s+/g, '').trim();

    if (user && pass) {
      if (host.includes('gmail') || host === 'smtp.gmail.com') {
        this.transporter = nodemailer.createTransport({
          service: 'gmail',
          auth: { user, pass },
        });
        this.logger.log(`📧 Inicializando servicio Gmail SMTP con cuenta: ${user}`);
      } else if (host) {
        const isSecure = port === 465;
        this.transporter = nodemailer.createTransport({
          host,
          port,
          secure: isSecure,
          auth: { user, pass },
          tls: {
            rejectUnauthorized: false,
          },
        });
        this.logger.log(`📧 Inicializando SMTP genérico: ${host}:${port} (${user})`);
      }

      if (this.transporter) {
        this.transporter.verify((err) => {
          if (err) {
            this.logger.error(`❌ Error verificando conexión SMTP: ${err.message}. Si usas Gmail, recuerda generar una "Contraseña de aplicación" en tu cuenta Google.`);
          } else {
            this.logger.log(`✅ Conexión SMTP verificada con éxito. Los correos se enviarán correctamente.`);
          }
        });
      }
    } else {
      this.logger.warn(
        '⚠️ Variables SMTP (MAIL_USER, MAIL_PASS) no configuradas en el entorno. Los correos se simularán en los logs del servidor.',
      );
    }
  }

  async sendVerificationEmail(email: string, name: string, token: string): Promise<boolean> {
    const frontendUrl = this.configService.get<string>('FRONTEND_URL', 'https://estudio-villoria.onrender.com');
    const verificationUrl = `${frontendUrl}/auth/verify-email?token=${token}`;

    const html = `
      <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 12px; background-color: #ffffff;">
        <div style="text-align: center; margin-bottom: 24px;">
          <h1 style="color: #1e3a8a; font-size: 22px; margin: 0;">⚖️ Estudio Villoria</h1>
          <p style="color: #2563eb; font-weight: bold; font-size: 12px; text-transform: uppercase; margin: 4px 0 0 0; letter-spacing: 1px;">Gestión de Alquileres</p>
        </div>
        <h2 style="color: #0f172a; font-size: 18px; margin-bottom: 12px;">¡Hola, ${name}!</h2>
        <p style="color: #475569; font-size: 15px; line-height: 1.6;">
          Has sido registrado en la plataforma. Para activar tu cuenta y poder ingresar al sistema, por favor confirma tu dirección de correo electrónico haciendo clic en el siguiente botón:
        </p>
        <div style="margin: 32px 0; text-align: center;">
          <a href="${verificationUrl}" style="background-color: #2563eb; color: #ffffff; padding: 14px 28px; border-radius: 8px; text-decoration: none; font-weight: bold; font-size: 15px; display: inline-block;">
            Verificar mi cuenta
          </a>
        </div>
        <p style="color: #64748b; font-size: 13px;">
          O copia y pega este enlace en tu navegador:<br/>
          <a href="${verificationUrl}" style="color: #2563eb; word-break: break-all;">${verificationUrl}</a>
        </p>
        <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 24px 0;"/>
        <p style="color: #94a3b8; font-size: 12px; text-align: center;">Este enlace es válido por 24 horas. Si no solicitaste este registro, puedes ignorar este mensaje.</p>
      </div>
    `;

    return this.sendMail(email, 'Verifica tu cuenta - Estudio Villoria | Alquileres', html, verificationUrl);
  }

  async sendPasswordResetEmail(email: string, name: string, token: string): Promise<boolean> {
    const frontendUrl = this.configService.get<string>('FRONTEND_URL', 'https://estudio-villoria.onrender.com');
    const resetUrl = `${frontendUrl}/auth/reset-password?token=${token}`;

    const html = `
      <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 12px; background-color: #ffffff;">
        <div style="text-align: center; margin-bottom: 24px;">
          <h1 style="color: #1e3a8a; font-size: 22px; margin: 0;">⚖️ Estudio Villoria</h1>
          <p style="color: #2563eb; font-weight: bold; font-size: 12px; text-transform: uppercase; margin: 4px 0 0 0; letter-spacing: 1px;">Gestión de Alquileres</p>
        </div>
        <h2 style="color: #0f172a; font-size: 18px; margin-bottom: 12px;">Recuperación de Contraseña</h2>
        <p style="color: #475569; font-size: 15px; line-height: 1.6;">
          Hola <strong>${name}</strong>, recibimos una solicitud para restablecer la contraseña de tu cuenta. Haz clic en el botón a continuación para definir una nueva:
        </p>
        <div style="margin: 32px 0; text-align: center;">
          <a href="${resetUrl}" style="background-color: #2563eb; color: #ffffff; padding: 14px 28px; border-radius: 8px; text-decoration: none; font-weight: bold; font-size: 15px; display: inline-block;">
            Restablecer Contraseña
          </a>
        </div>
        <p style="color: #64748b; font-size: 13px;">
          O copia y pega este enlace en tu navegador:<br/>
          <a href="${resetUrl}" style="color: #2563eb; word-break: break-all;">${resetUrl}</a>
        </p>
        <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 24px 0;"/>
        <p style="color: #94a3b8; font-size: 12px; text-align: center;">Este enlace es de un solo uso y expirará en 1 hora. Si no solicitaste este cambio, puedes ignorar este mensaje.</p>
      </div>
    `;

    return this.sendMail(email, 'Recuperación de Contraseña - Estudio Villoria | Alquileres', html, resetUrl);
  }

  async sendInvitationEmail(email: string, name: string, tempPassword: string, role: string): Promise<boolean> {
    const frontendUrl = this.configService.get<string>('FRONTEND_URL', 'https://estudio-villoria.onrender.com');
    const loginUrl = `${frontendUrl}/auth/login`;

    const html = `
      <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 12px; background-color: #ffffff;">
        <div style="text-align: center; margin-bottom: 24px;">
          <h1 style="color: #1e3a8a; font-size: 22px; margin: 0;">⚖️ Estudio Villoria</h1>
          <p style="color: #2563eb; font-weight: bold; font-size: 12px; text-transform: uppercase; margin: 4px 0 0 0; letter-spacing: 1px;">Gestión de Alquileres</p>
        </div>
        <h2 style="color: #0f172a; font-size: 18px; margin-bottom: 12px;">¡Bienvenido al equipo, ${name}!</h2>
        <p style="color: #475569; font-size: 15px; line-height: 1.6;">
          Se ha creado tu cuenta en el sistema con el rol <strong>${role}</strong>.
        </p>
        <div style="background-color: #f8fafc; padding: 18px; border-radius: 8px; border: 1px solid #e2e8f0; margin: 20px 0;">
          <p style="margin: 4px 0; color: #334155;"><strong>Email:</strong> ${email}</p>
          <p style="margin: 4px 0; color: #334155;"><strong>Contraseña temporal:</strong> <code style="background: #e2e8f0; padding: 3px 8px; border-radius: 4px; font-weight: bold;">${tempPassword}</code></p>
        </div>
        <div style="margin: 32px 0; text-align: center;">
          <a href="${loginUrl}" style="background-color: #2563eb; color: #ffffff; padding: 14px 28px; border-radius: 8px; text-decoration: none; font-weight: bold; font-size: 15px; display: inline-block;">
            Ingresar al Sistema
          </a>
        </div>
        <p style="color: #64748b; font-size: 13px;">Te recomendamos cambiar tu contraseña una vez que inicies sesión.</p>
        <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 24px 0;"/>
        <p style="color: #94a3b8; font-size: 12px; text-align: center;">Estudio Villoria - Sistema de Gestión de Inmuebles</p>
      </div>
    `;

    return this.sendMail(email, 'Invitación a Estudio Villoria | Alquileres', html, loginUrl);
  }

  async sendDigestEmail(email: string, name: string, alerts: any): Promise<boolean> {
    const frontendUrl = this.configService.get<string>('FRONTEND_URL', 'https://estudio-villoria.onrender.com');
    const alertsUrl = `${frontendUrl}/alerts`;

    const s = alerts?.summary || {};
    const expiringCount = s.expiringContractsCount || 0;
    const adjustmentsCount = s.pendingAdjustmentsCount || 0;
    const pendingCount = s.pendingPaymentsCount || 0;
    const totalDebt = (s.totalPendingDebt || 0).toLocaleString('es-AR');

    const html = `
      <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 12px; background-color: #ffffff;">
        <div style="text-align: center; margin-bottom: 24px;">
          <h1 style="color: #1e3a8a; font-size: 22px; margin: 0;">⚖️ Estudio Villoria</h1>
          <p style="color: #2563eb; font-weight: bold; font-size: 12px; text-transform: uppercase; margin: 4px 0 0 0; letter-spacing: 1px;">Gestión de Alquileres</p>
        </div>
        <h2 style="color: #0f172a; font-size: 18px; margin-bottom: 12px;">Resumen Periódico de Alertas Inmobiliarias</h2>
        <p style="color: #475569; font-size: 15px; line-height: 1.6;">
          Hola <strong>${name}</strong>, este es el estado actual consolidado de tus contratos, cobros y aumentos pendientes:
        </p>

        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin: 24px 0;">
          <div style="background-color: #fffbeb; border: 1px solid #fef3c7; padding: 16px; border-radius: 8px;">
            <p style="color: #d97706; font-size: 12px; font-weight: bold; text-transform: uppercase; margin: 0;">Contratos por Vencer</p>
            <p style="color: #78350f; font-size: 24px; font-weight: 800; margin: 4px 0 0 0;">${expiringCount}</p>
          </div>
          <div style="background-color: #eff6ff; border: 1px solid #dbeafe; padding: 16px; border-radius: 8px;">
            <p style="color: #2563eb; font-size: 12px; font-weight: bold; text-transform: uppercase; margin: 0;">Ajustes Pendientes</p>
            <p style="color: #1e40af; font-size: 24px; font-weight: 800; margin: 4px 0 0 0;">${adjustmentsCount}</p>
          </div>
          <div style="background-color: #fef2f2; border: 1px solid #fee2e2; padding: 16px; border-radius: 8px;">
            <p style="color: #dc2626; font-size: 12px; font-weight: bold; text-transform: uppercase; margin: 0;">Meses Adeudados</p>
            <p style="color: #991b1b; font-size: 24px; font-weight: 800; margin: 4px 0 0 0;">${pendingCount}</p>
          </div>
          <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; padding: 16px; border-radius: 8px;">
            <p style="color: #64748b; font-size: 12px; font-weight: bold; text-transform: uppercase; margin: 0;">Total Deuda Acumulada</p>
            <p style="color: #0f172a; font-size: 20px; font-weight: 800; margin: 4px 0 0 0;">$ ${totalDebt}</p>
          </div>
        </div>

        <div style="margin: 32px 0; text-align: center;">
          <a href="${alertsUrl}" style="background-color: #1e3a8a; color: #ffffff; padding: 14px 28px; border-radius: 8px; text-decoration: none; font-weight: bold; font-size: 15px; display: inline-block;">
            Abrir Panel de Alertas
          </a>
        </div>
        <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 24px 0;"/>
        <p style="color: #94a3b8; font-size: 12px; text-align: center;">Estudio Villoria - Sistema de Gestión de Inmuebles</p>
      </div>
    `;

    return this.sendMail(email, 'Resumen de Alertas y Vencimientos - Estudio Villoria', html, alertsUrl);
  }

  private async sendMail(to: string, subject: string, html: string, actionUrl?: string): Promise<boolean> {
    let mailFrom = this.configService.get<string>('MAIL_FROM', '');
    const mailUser = this.configService.get<string>('MAIL_USER', '');

    if (!mailFrom) {
      mailFrom = mailUser ? `"Estudio Villoria Alquileres" <${mailUser}>` : '"Estudio Villoria" <no-reply@estudiovilloria.com>';
    } else if (!mailFrom.includes('<') && mailFrom.includes('@')) {
      const emailMatch = mailFrom.match(/([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/);
      if (emailMatch) {
        const extractedEmail = emailMatch[1];
        const namePart = mailFrom.replace(extractedEmail, '').replace(/["']/g, '').trim();
        mailFrom = namePart ? `"${namePart}" <${extractedEmail}>` : `<${extractedEmail}>`;
      }
    }

    if (this.transporter) {
      try {
        await this.transporter.sendMail({
          from: mailFrom,
          to,
          subject,
          html,
        });
        this.logger.log(`📧 Email real enviado exitosamente a: ${to} | Asunto: ${subject}`);
        return true;
      } catch (error) {
        this.logger.error(`❌ Error al enviar email vía SMTP a ${to}: ${error.message}`);
      }
    }

    // Modo simulación / contingencia en logs
    this.logger.log(`📩 [SIMULACIÓN / CONTINGENCIA EMAIL] Destinatario: ${to} | Asunto: ${subject}`);
    if (actionUrl) {
      this.logger.log(`🔗 Link de acción: ${actionUrl}`);
    }
    return false;
  }
}

