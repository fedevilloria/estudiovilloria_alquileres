import { IsEmail, IsEnum, IsNotEmpty, IsString, IsOptional } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Role } from '@prisma/client';

export class InviteUserDto {
  @ApiProperty({ example: 'nuevo.gestor@inmobiliaria.com' })
  @IsEmail({}, { message: 'El correo debe ser válido' })
  @IsNotEmpty({ message: 'El correo es obligatorio' })
  email: string;

  @ApiProperty({ example: 'Santiago López' })
  @IsString()
  @IsNotEmpty({ message: 'El nombre es obligatorio' })
  name: string;

  @ApiProperty({ enum: Role, default: Role.CONSULTA })
  @IsEnum(Role, { message: 'El rol debe ser ADMIN_PRINCIPAL, ADMIN, GESTOR o CONSULTA' })
  role: Role;

  @ApiPropertyOptional({ example: 'ClaveTemporal123!' })
  @IsOptional()
  @IsString()
  initialPassword?: string;
}
