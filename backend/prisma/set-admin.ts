import { PrismaClient, Role, UserStatus } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const args = process.argv.slice(2);
  const email = args[0] || process.env.ADMIN_EMAIL;
  const password = args[1] || process.env.ADMIN_PASSWORD;
  const name = args[2] || process.env.ADMIN_NAME || 'Administrador Principal';

  if (!email || !password) {
    console.error('❌ Error: Debes especificar email y contraseña.');
    console.error('Uso: npx ts-node prisma/set-admin.ts <email> <contraseña> [nombre]');
    console.error('Ejemplo: npx ts-node prisma/set-admin.ts federico@ejemplo.com MiClave123! "Federico Admin"');
    process.exit(1);
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const normalizedEmail = email.toLowerCase().trim();

  const user = await prisma.user.upsert({
    where: { email: normalizedEmail },
    update: {
      passwordHash,
      role: Role.ADMIN_PRINCIPAL,
      status: UserStatus.ACTIVE,
      ...(name ? { name } : {}),
    },
    create: {
      email: normalizedEmail,
      name,
      passwordHash,
      role: Role.ADMIN_PRINCIPAL,
      status: UserStatus.ACTIVE,
    },
  });

  console.log(`✅ Administrador principal configurado exitosamente:`);
  console.log(`   - Email: ${user.email}`);
  console.log(`   - Nombre: ${user.name}`);
  console.log(`   - Rol: ${user.role}`);
  console.log(`   - Estado: ${user.status}`);
}

main()
  .catch((e) => {
    console.error('❌ Error al configurar administrador:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
