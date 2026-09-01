import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  private transporter: nodemailer.Transporter;

  constructor(private configService: ConfigService) {
    const host = this.configService.get<string>('MAIL_HOST', 'sandbox.smtp.mailtrap.io');
    const port = this.configService.get<number>('MAIL_PORT', 2525);
    const user = this.configService.get<string>('MAIL_USER', '');
    const pass = this.configService.get<string>('MAIL_PASS', '');

    this.transporter = nodemailer.createTransport({
      host,
      port,
      auth: user ? { user, pass } : undefined,
    });
  }

  async sendVerificationEmail(email: string, name: string, token: string): Promise<boolean> {
    const frontendUrl = this.configService.get<string>('FRONTEND_URL', 'http://localhost:4200');
    const verificationUrl = `${frontendUrl}/auth/verify-email?token=${token}`;

    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px;">
        <h2 style="color: #1e293b; margin-bottom: 16px;">¡Bienvenido a Gestión de Inmuebles, ${name}!</h2>
        <p style="color: #475569; font-size: 15px; line-height: 1.5;">
          Has sido registrado en la plataforma. Para activar tu cuenta y poder ingresar al sistema, por favor confirma tu dirección de correo electrónico haciendo clic en el siguiente botón:
        </p>
        <div style="margin: 30px 0; text-align: center;">
          <a href="${verificationUrl}" style="background-color: #2563eb; color: #ffffff; padding: 12px 24px; border-radius: 6px; text-decoration: none; font-weight: bold; display: inline-block;">
            Verificar mi cuenta
          </a>
        </div>
        <p style="color: #64748b; font-size: 13px;">
          O copia y pega este enlace en tu navegador:<br/>
          <a href="${verificationUrl}" style="color: #2563eb;">${verificationUrl}</a>
        </p>
        <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 20px 0;"/>
        <p style="color: #94a3b8; font-size: 12px;">Este enlace es válido por 24 horas. Si no solicitaste este registro, puedes ignorar este mensaje.</p>
      </div>
    `;

    return this.sendMail(email, 'Verifica tu cuenta - Sistema de Gestión de Inmuebles', html, verificationUrl);
  }

  async sendPasswordResetEmail(email: string, name: string, token: string): Promise<boolean> {
    const frontendUrl = this.configService.get<string>('FRONTEND_URL', 'http://localhost:4200');
    const resetUrl = `${frontendUrl}/auth/reset-password?token=${token}`;

    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px;">
        <h2 style="color: #1e293b; margin-bottom: 16px;">Recuperación de Contraseña</h2>
        <p style="color: #475569; font-size: 15px; line-height: 1.5;">
          Hola ${name}, recibimos una solicitud para restablecer tu contraseña. Haz clic en el botón a continuación para definir una nueva:
        </p>
        <div style="margin: 30px 0; text-align: center;">
          <a href="${resetUrl}" style="background-color: #0f172a; color: #ffffff; padding: 12px 24px; border-radius: 6px; text-decoration: none; font-weight: bold; display: inline-block;">
            Restablecer Contraseña
          </a>
        </div>
        <p style="color: #64748b; font-size: 13px;">
          O copia y pega este enlace en tu navegador:<br/>
          <a href="${resetUrl}" style="color: #2563eb;">${resetUrl}</a>
        </p>
        <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 20px 0;"/>
        <p style="color: #94a3b8; font-size: 12px;">Este enlace es de un solo uso y expirará en 1 hora. Si no solicitaste el cambio de contraseña, ignora este correo.</p>
      </div>
    `;

    return this.sendMail(email, 'Restablecer contraseña - Sistema de Gestión de Inmuebles', html, resetUrl);
  }

  async sendInvitationEmail(email: string, name: string, tempPassword: string, role: string): Promise<boolean> {
    const frontendUrl = this.configService.get<string>('FRONTEND_URL', 'http://localhost:4200');
    const loginUrl = `${frontendUrl}/auth/login`;

    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px;">
        <h2 style="color: #1e293b; margin-bottom: 16px;">¡Has sido invitado al Sistema de Gestión de Inmuebles!</h2>
        <p style="color: #475569; font-size: 15px; line-height: 1.5;">
          Hola ${name}, se ha creado tu cuenta con el rol <strong>${role}</strong>.
        </p>
        <div style="background-color: #f8fafc; padding: 15px; border-radius: 6px; margin: 20px 0;">
          <p style="margin: 5px 0;"><strong>Email:</strong> ${email}</p>
          <p style="margin: 5px 0;"><strong>Contraseña temporal:</strong> <code style="background: #e2e8f0; padding: 2px 6px; border-radius: 4px;">${tempPassword}</code></p>
        </div>
        <div style="margin: 25px 0; text-align: center;">
          <a href="${loginUrl}" style="background-color: #2563eb; color: #ffffff; padding: 12px 24px; border-radius: 6px; text-decoration: none; font-weight: bold; display: inline-block;">
            Ingresar al Sistema
          </a>
        </div>
        <p style="color: #64748b; font-size: 13px;">Te recomendamos cambiar tu contraseña una vez que inicies sesión.</p>
      </div>
    `;

    return this.sendMail(email, 'Invitación a Gestión de Inmuebles', html, loginUrl);
  }

  private async sendMail(to: string, subject: string, html: string, actionUrl?: string): Promise<boolean> {
    const mailFrom = this.configService.get<string>('MAIL_FROM', 'no-reply@gestioninmuebles.com');

    try {
      await this.transporter.sendMail({
        from: mailFrom,
        to,
        subject,
        html,
      });
      this.logger.log(`📧 Email enviado exitosamente a: ${to} | Asunto: ${subject}`);
      return true;
    } catch (error) {
      this.logger.warn(`⚠️ No se pudo enviar email vía SMTP (${error.message}). Mostrando información para desarrollo:`);
      this.logger.log(`📩 [SIMULACIÓN EMAIL] Destinatario: ${to} | Asunto: ${subject}`);
      if (actionUrl) {
        this.logger.log(`🔗 Link de acción: ${actionUrl}`);
      }
      return false;
    }
  }
}
