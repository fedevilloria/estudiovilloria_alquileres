import {
  Injectable,
  UnauthorizedException,
  BadRequestException,
  NotFoundException,
  Logger,
  OnModuleInit,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcryptjs';
import * as crypto from 'crypto';
import { PrismaService } from '../prisma/prisma.service';
import { MailService } from '../mail/mail.service';
import { AuditService } from '../audit/audit.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { Role, UserStatus } from '@prisma/client';

@Injectable()
export class AuthService implements OnModuleInit {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
    private configService: ConfigService,
    private mailService: MailService,
    private auditService: AuditService,
  ) {}

  async onModuleInit() {
    try {
      const adminEmail = this.configService.get<string>('ADMIN_EMAIL', 'fedevilloriaok@gmail.com').toLowerCase().trim();
      const adminName = this.configService.get<string>('ADMIN_NAME', 'Federico Villoria');

      const existingUser = await this.prisma.user.findUnique({
        where: { email: adminEmail },
      });

      if (!existingUser) {
        const legacyAdmin = await this.prisma.user.findFirst({
          where: { role: Role.ADMIN_PRINCIPAL },
        });

        if (legacyAdmin) {
          this.logger.log(`🔄 Actualizando correo del Administrador Principal "${legacyAdmin.name}" (${legacyAdmin.email}) a "${adminEmail}"`);
          await this.prisma.user.update({
            where: { id: legacyAdmin.id },
            data: {
              email: adminEmail,
              name: adminName || legacyAdmin.name,
            },
          });
        } else {
          const passwordHash = await bcrypt.hash('Admin123!', 10);
          await this.prisma.user.create({
            data: {
              email: adminEmail,
              name: adminName,
              passwordHash,
              role: Role.ADMIN_PRINCIPAL,
              status: UserStatus.ACTIVE,
            },
          });
          this.logger.log(`👤 Usuario Administrador Principal inicial creado: ${adminEmail}`);
        }
      } else {
        this.logger.log(`✅ Administrador Principal confirmado en la base de datos: ${adminEmail}`);
      }
    } catch (err) {
      this.logger.error(`⚠️ Error al sincronizar usuario administrador inicial: ${err.message}`);
    }
  }

  async login(loginDto: LoginDto, ipAddress?: string) {
    const { email, password } = loginDto;

    const user = await this.prisma.user.findUnique({
      where: { email: email.toLowerCase().trim() },
    });

    if (!user) {
      throw new UnauthorizedException('Credenciales inválidas');
    }

    // Verificar bloqueo de cuenta
    if (user.lockoutUntil && user.lockoutUntil > new Date()) {
      const minutesLeft = Math.ceil((user.lockoutUntil.getTime() - Date.now()) / 60000);
      throw new UnauthorizedException(
        `Cuenta bloqueada temporalmente por múltiples intentos fallidos. Intente nuevamente en ${minutesLeft} minutos.`,
      );
    }

    // Verificar contraseña
    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
    if (!isPasswordValid) {
      const failedAttempts = user.failedLoginAttempts + 1;
      let lockoutUntil = user.lockoutUntil;

      if (failedAttempts >= 5) {
        lockoutUntil = new Date(Date.now() + 15 * 60 * 1000); // 15 minutos
      }

      await this.prisma.user.update({
        where: { id: user.id },
        data: {
          failedLoginAttempts: failedAttempts,
          lockoutUntil,
        },
      });

      if (failedAttempts >= 5) {
        await this.auditService.log({
          userId: user.id,
          action: 'ACCOUNT_LOCKED',
          details: { reason: '5 failed login attempts', ipAddress },
          ipAddress,
        });
        throw new UnauthorizedException(
          'Demasiados intentos fallidos. Su cuenta ha sido bloqueada por 15 minutos.',
        );
      }

      throw new UnauthorizedException('Credenciales inválidas');
    }

    // Verificar estado del usuario
    if (user.status === UserStatus.PENDING_VERIFICATION) {
      throw new UnauthorizedException(
        'Debe verificar su dirección de correo electrónico antes de ingresar. Revise su bandeja de entrada.',
      );
    }

    if (user.status === UserStatus.BLOCKED || user.status === UserStatus.DISABLED) {
      throw new UnauthorizedException('Su cuenta se encuentra inactiva o suspendida.');
    }

    // Resetear contador de fallos
    if (user.failedLoginAttempts > 0 || user.lockoutUntil) {
      await this.prisma.user.update({
        where: { id: user.id },
        data: {
          failedLoginAttempts: 0,
          lockoutUntil: null,
        },
      });
    }

    // Generar tokens
    const tokens = await this.generateTokens(user.id, user.email, user.role);

    await this.auditService.log({
      userId: user.id,
      action: 'LOGIN_SUCCESS',
      entityType: 'User',
      entityId: user.id,
      ipAddress,
    });

    return {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
      ...tokens,
    };
  }

  async register(registerDto: RegisterDto, ipAddress?: string) {
    const { email, name, password, role } = registerDto;
    const normalizedEmail = email.toLowerCase().trim();

    const existing = await this.prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    if (existing) {
      throw new BadRequestException('El correo electrónico ya se encuentra registrado');
    }

    // Si es el primer usuario del sistema, hacerlo ADMIN_PRINCIPAL y ACTIVE automáticamente
    const totalUsers = await this.prisma.user.count();
    const isFirstUser = totalUsers === 0;

    const assignedRole = isFirstUser ? Role.ADMIN_PRINCIPAL : (role || Role.CONSULTA);
    const passwordHash = await bcrypt.hash(password, 10);
    const verificationToken = isFirstUser ? null : crypto.randomBytes(32).toString('hex');
    const verificationExpires = isFirstUser ? null : new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 horas

    const user = await this.prisma.user.create({
      data: {
        email: normalizedEmail,
        name,
        passwordHash,
        role: assignedRole,
        status: isFirstUser ? UserStatus.ACTIVE : UserStatus.PENDING_VERIFICATION,
        emailVerificationToken: verificationToken,
        emailVerificationExpiresAt: verificationExpires,
      },
    });

    if (!isFirstUser && verificationToken) {
      await this.mailService.sendVerificationEmail(user.email, user.name, verificationToken);
    }

    await this.auditService.log({
      userId: user.id,
      action: 'USER_REGISTERED',
      entityType: 'User',
      entityId: user.id,
      details: { email: user.email, role: user.role, isFirstUser },
      ipAddress,
    });

    return {
      message: isFirstUser
        ? 'Cuenta creada y activada exitosamente.'
        : 'Registro exitoso. Se ha enviado un enlace de verificación a su correo.',
      requiresVerification: !isFirstUser,
    };
  }

  async verifyEmail(token: string) {
    if (!token) {
      throw new BadRequestException('Token de verificación no provisto');
    }

    const user = await this.prisma.user.findFirst({
      where: {
        emailVerificationToken: token,
        emailVerificationExpiresAt: { gt: new Date() },
      },
    });

    if (!user) {
      throw new BadRequestException('El enlace de verificación es inválido o ha expirado.');
    }

    await this.prisma.user.update({
      where: { id: user.id },
      data: {
        status: UserStatus.ACTIVE,
        emailVerificationToken: null,
        emailVerificationExpiresAt: null,
      },
    });

    await this.auditService.log({
      userId: user.id,
      action: 'EMAIL_VERIFIED',
      entityType: 'User',
      entityId: user.id,
    });

    return { message: 'Correo verificado exitosamente. Ya puede iniciar sesión.' };
  }

  async forgotPassword(dto: ForgotPasswordDto) {
    const normalizedEmail = dto.email.toLowerCase().trim();
    this.logger.log(`📩 Solicitud de recuperación de contraseña recibida para: ${normalizedEmail}`);

    const user = await this.prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    if (!user) {
      this.logger.warn(`⚠️ No se encontró ningún usuario con el correo: ${normalizedEmail} en la base de datos.`);
      // Para no revelar qué correos existen públicamente, devolvemos éxito genérico
      return { message: 'Si el correo existe, se ha enviado un enlace de recuperación.' };
    }

    this.logger.log(`👤 Usuario encontrado: "${user.name}" (${user.role}). Generando token de recuperación...`);
    const resetToken = crypto.randomBytes(32).toString('hex');
    const resetExpires = new Date(Date.now() + 60 * 60 * 1000); // 1 hora

    await this.prisma.user.update({
      where: { id: user.id },
      data: {
        passwordResetToken: resetToken,
        passwordResetExpiresAt: resetExpires,
      },
    });

    await this.mailService.sendPasswordResetEmail(user.email, user.name, resetToken);

    await this.auditService.log({
      userId: user.id,
      action: 'PASSWORD_RESET_REQUESTED',
      entityType: 'User',
      entityId: user.id,
    });

    return { message: 'Si el correo existe, se ha enviado un enlace de recuperación.' };
  }

  async resetPassword(dto: ResetPasswordDto) {
    const { token, newPassword } = dto;

    const user = await this.prisma.user.findFirst({
      where: {
        passwordResetToken: token,
        passwordResetExpiresAt: { gt: new Date() },
      },
    });

    if (!user) {
      throw new BadRequestException('El enlace de recuperación es inválido o ha expirado.');
    }

    const passwordHash = await bcrypt.hash(newPassword, 10);

    await this.prisma.user.update({
      where: { id: user.id },
      data: {
        passwordHash,
        passwordResetToken: null,
        passwordResetExpiresAt: null,
        failedLoginAttempts: 0,
        lockoutUntil: null,
      },
    });

    // Revocar todos los refresh tokens activos por seguridad
    await this.prisma.refreshToken.updateMany({
      where: { userId: user.id },
      data: { isRevoked: true },
    });

    await this.auditService.log({
      userId: user.id,
      action: 'PASSWORD_RESET_COMPLETED',
      entityType: 'User',
      entityId: user.id,
    });

    return { message: 'Contraseña actualizada correctamente. Inicie sesión con su nueva clave.' };
  }

  async refreshTokens(refreshToken: string) {
    if (!refreshToken) {
      throw new UnauthorizedException('Refresh token requerido');
    }

    let payload: any;
    try {
      payload = this.jwtService.verify(refreshToken, {
        secret: this.configService.get<string>('JWT_REFRESH_SECRET', 'super_secret_jwt_refresh_key_1234567890_rentals_app'),
      });
    } catch {
      throw new UnauthorizedException('Refresh token expirado o inválido');
    }

    const tokenHash = crypto.createHash('sha256').update(refreshToken).digest('hex');

    const storedToken = await this.prisma.refreshToken.findUnique({
      where: { tokenHash },
      include: { user: true },
    });

    if (!storedToken || storedToken.isRevoked || storedToken.expiresAt < new Date()) {
      throw new UnauthorizedException('Refresh token revocado o expirado');
    }

    // Revocar el token usado (rotación de tokens)
    await this.prisma.refreshToken.update({
      where: { id: storedToken.id },
      data: { isRevoked: true },
    });

    const user = storedToken.user;
    if (user.status !== UserStatus.ACTIVE) {
      throw new UnauthorizedException('Usuario inactivo o suspendido');
    }

    return this.generateTokens(user.id, user.email, user.role);
  }

  async logout(refreshToken: string, userId?: string) {
    if (refreshToken) {
      const tokenHash = crypto.createHash('sha256').update(refreshToken).digest('hex');
      await this.prisma.refreshToken.updateMany({
        where: { tokenHash },
        data: { isRevoked: true },
      });
    }

    if (userId) {
      await this.auditService.log({
        userId,
        action: 'LOGOUT',
        entityType: 'User',
        entityId: userId,
      });
    }

    return { message: 'Sesión cerrada exitosamente.' };
  }

  private async generateTokens(userId: string, email: string, role: Role) {
    const payload = { sub: userId, email, role };

    const accessTokenSecret = this.configService.get<string>('JWT_SECRET', 'super_secret_jwt_access_key_9876543210_rentals_app');
    const refreshTokenSecret = this.configService.get<string>('JWT_REFRESH_SECRET', 'super_secret_jwt_refresh_key_1234567890_rentals_app');
    const jwtExpiration = this.configService.get<string>('JWT_EXPIRATION', '1h');
    const jwtRefreshExpiration = this.configService.get<string>('JWT_REFRESH_EXPIRATION', '1h');

    const accessToken = this.jwtService.sign(payload, {
      secret: accessTokenSecret,
      expiresIn: jwtExpiration as any,
    });

    const refreshToken = this.jwtService.sign(payload, {
      secret: refreshTokenSecret,
      expiresIn: jwtRefreshExpiration as any,
    });

    const tokenHash = crypto.createHash('sha256').update(refreshToken).digest('hex');
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hora de validez

    await this.prisma.refreshToken.create({
      data: {
        userId,
        tokenHash,
        expiresAt,
      },
    });

    return {
      accessToken,
      refreshToken,
      expiresIn: 3600, // 1 hora en segundos
    };
  }
}
