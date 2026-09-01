import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import * as bcrypt from 'bcryptjs';
import * as crypto from 'crypto';
import { PrismaService } from '../prisma/prisma.service';
import { MailService } from '../mail/mail.service';
import { AuditService } from '../audit/audit.service';
import { InviteUserDto } from './dto/invite-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { Role, UserStatus } from '@prisma/client';

@Injectable()
export class UsersService {
  constructor(
    private prisma: PrismaService,
    private mailService: MailService,
    private auditService: AuditService,
  ) {}

  async findAll() {
    return this.prisma.user.findMany({
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        status: true,
        failedLoginAttempts: true,
        lockoutUntil: true,
        createdAt: true,
        updatedAt: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        status: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!user) {
      throw new NotFoundException(`Usuario con ID ${id} no encontrado`);
    }

    return user;
  }

  async inviteUser(dto: InviteUserDto, currentUserId: string) {
    const normalizedEmail = dto.email.toLowerCase().trim();

    const existing = await this.prisma.user.findUnique({
      where: { email: normalizedEmail },
    });

    if (existing) {
      throw new BadRequestException('Ya existe un usuario con ese correo electrónico');
    }

    // Generar contraseña aleatoria si no fue provista
    const tempPassword = dto.initialPassword || crypto.randomBytes(4).toString('hex').toUpperCase() + '!9a';
    const passwordHash = await bcrypt.hash(tempPassword, 10);

    const user = await this.prisma.user.create({
      data: {
        email: normalizedEmail,
        name: dto.name,
        passwordHash,
        role: dto.role,
        status: UserStatus.ACTIVE,
      },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        status: true,
        createdAt: true,
      },
    });

    // Enviar email con credenciales de acceso
    await this.mailService.sendInvitationEmail(user.email, user.name, tempPassword, user.role);

    await this.auditService.log({
      userId: currentUserId,
      action: 'INVITE_USER',
      entityType: 'User',
      entityId: user.id,
      details: { invitedEmail: user.email, role: user.role },
    });

    return {
      user,
      tempPassword,
      message: `Usuario invitado exitosamente. Se envió un correo con sus credenciales de acceso.`,
    };
  }

  async update(id: string, dto: UpdateUserDto, currentUserId: string, currentUserRole: Role) {
    const user = await this.prisma.user.findUnique({ where: { id } });
    if (!user) {
      throw new NotFoundException('Usuario no encontrado');
    }

    // Si intenta cambiar a ADMIN_PRINCIPAL o degradar un ADMIN_PRINCIPAL, solo ADMIN_PRINCIPAL puede hacerlo
    if (
      (dto.role === Role.ADMIN_PRINCIPAL || user.role === Role.ADMIN_PRINCIPAL) &&
      currentUserRole !== Role.ADMIN_PRINCIPAL
    ) {
      throw new ForbiddenException('Solo un Administrador Principal puede modificar este rol.');
    }

    const dataToUpdate: any = {};
    if (dto.name) dataToUpdate.name = dto.name;
    if (dto.role) dataToUpdate.role = dto.role;
    if (dto.status) dataToUpdate.status = dto.status;
    if (dto.newPassword) {
      dataToUpdate.passwordHash = await bcrypt.hash(dto.newPassword, 10);
      dataToUpdate.failedLoginAttempts = 0;
      dataToUpdate.lockoutUntil = null;
    }

    const updated = await this.prisma.user.update({
      where: { id },
      data: dataToUpdate,
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        status: true,
        updatedAt: true,
      },
    });

    await this.auditService.log({
      userId: currentUserId,
      action: 'UPDATE_USER',
      entityType: 'User',
      entityId: id,
      details: dto,
    });

    return updated;
  }

  async remove(id: string, currentUserId: string) {
    if (id === currentUserId) {
      throw new BadRequestException('No puedes eliminar tu propia cuenta de usuario.');
    }

    const user = await this.prisma.user.findUnique({ where: { id } });
    if (!user) {
      throw new NotFoundException('Usuario no encontrado');
    }

    if (user.role === Role.ADMIN_PRINCIPAL) {
      const adminCount = await this.prisma.user.count({
        where: { role: Role.ADMIN_PRINCIPAL },
      });
      if (adminCount <= 1) {
        throw new BadRequestException('No se puede eliminar al único Administrador Principal del sistema.');
      }
    }

    await this.prisma.user.delete({ where: { id } });

    await this.auditService.log({
      userId: currentUserId,
      action: 'DELETE_USER',
      entityType: 'User',
      entityId: id,
      details: { deletedEmail: user.email, deletedName: user.name },
    });

    return { message: 'Usuario eliminado exitosamente' };
  }
}
