# Sistema de Gestión de Inmuebles en Alquiler

Plataforma integral web para la administración y gestión de inmuebles en alquiler a través de inmobiliarias, diseñada para usuarios internos (administradores, gestores y usuarios de consulta).

---

## 🚀 Stack Tecnológico

- **Frontend:** Angular 20 (Standalone Components, Signals, Reactive Forms, Tailwind CSS, diseño 100% responsive, estilos optimizados para `@media print`).
- **Backend:** NestJS 11 (TypeScript), arquitectura modular por dominio, autenticación JWT con Refresh Tokens, control de acceso basado en roles (RBAC), Helmet, Throttler, subida segura de archivos y Swagger OpenAPI.
- **Base de Datos:** PostgreSQL con Prisma ORM (modelado relacional con complejos, unidades, contratos, historial de inquilinos, comprobantes, refacciones, recibos y auditoría).
- **Notificaciones & Correo:** Nodemailer con soporte SMTP / Mailtrap y fallback automático en consola para entorno de desarrollo.

---

## 🏛️ Estructura del Proyecto

```
gestion-inmuebles/
├── backend/                   # API REST en NestJS
│   ├── prisma/
│   │   ├── schema.prisma      # Modelado relacional completo
│   │   └── seed.ts            # Seed con usuarios, complejos, mora y recibos
│   ├── src/
│   │   ├── auth/              # JWT, Refresh Token, email verify, lockout
│   │   ├── users/             # Gestión de usuarios y asignación de roles
│   │   ├── complexes/         # Complejos / Edificios
│   │   ├── units/             # Unidades alquilables e historial de inquilinos
│   │   ├── contracts/         # Contratos, PDFs y ajustes (ICL/IPC/Manual)
│   │   ├── payments/          # Comprobantes, mora e InterestCalculatorService
│   │   ├── repairs/           # Refacciones y mantenimiento
│   │   ├── receipts/          # Generación, guardado e impresión de recibos
│   │   ├── indices/           # Histórico de índices de ajuste (ICL, IPC)
│   │   ├── settings/          # Configuración inmobiliaria, logo y tasa mora
│   │   ├── alerts/            # Panel de alertas de vencimientos y morosos
│   │   ├── dashboard/         # Métricas financieras y de ocupación
│   │   ├── mail/              # Servicio de emails
│   │   ├── uploads/           # Subida y servicio seguro de archivos
│   │   ├── audit/             # Registro de auditoría
│   │   └── main.ts            # Swagger (/api/docs), CORS, Helmet, Pipes
│   └── package.json
├── frontend/                  # Aplicación SPA en Angular 20
│   ├── src/
│   │   ├── app/
│   │   │   ├── core/          # Modelos, Servicios API, Interceptor JWT, Guards
│   │   │   ├── shared/        # Navbar, Sidebar responsive, Modal, Badges, Toasts
│   │   │   └── features/
│   │   │       ├── auth/      # Login, Recuperación y Verificación
│   │   │       ├── complexes/ # Pantalla de Inicio (Tarjetas) y Unidades
│   │   │       ├── units/     # Detalle de unidad con sus 5 pestañas
│   │   │       ├── receipts/  # Modal y vista de impresión de recibos
│   │   │       ├── alerts/    # Panel de alertas centralizado
│   │   │       ├── dashboard/ # Dashboard y gráficos de métricas
│   │   │       ├── users/     # Gestión de usuarios del sistema
│   │   │       └── settings/  # Configuración general y tabla de índices
│   │   ├── environments/      # Variables de entorno frontend
│   │   └── styles.css         # Tailwind y reglas para @media print
│   └── package.json
├── docker-compose.yml         # Contenedor PostgreSQL 16 para desarrollo local
└── .env.example               # Variables de entorno documentadas
```

---

## ⚡ Inicio Rápido (Desarrollo Local)

### 1. Iniciar Base de Datos (PostgreSQL con Docker)
```bash
docker compose up -d
```

### 2. Configurar e Iniciar Backend (NestJS)
```bash
cd backend
npm install
npx prisma generate
npx prisma db push
npm run prisma:seed    # Carga datos de prueba requeridos
npm run start:dev
```
- Servidor disponible en: `http://localhost:3000`
- Documentación Swagger interactiva: `http://localhost:3000/api/docs`

### 3. Configurar e Iniciar Frontend (Angular)
```bash
cd frontend
npm install --legacy-peer-deps
npm start
```
- Aplicación web accesible en: `http://localhost:4200`

---

## 🔑 Usuarios y Credenciales de Prueba (Seed)

| Rol | Email | Contraseña | Permisos |
|---|---|---|---|
| **Admin Principal** | `admin@inmobiliaria.com` | `Admin123!` | Control total, gestión de usuarios, configuración y borrado |
| **Gestor** | `gestor@inmobiliaria.com` | `Gestor123!` | Carga comprobantes, refacciones y emite recibos de pago |
| **Solo Consulta** | `consulta@inmobiliaria.com` | `Consulta123!` | Solo lectura en complejos, unidades, contratos y recibos |

---

## 🏢 Datos de Ejemplo Cargados en el Sistema

1. **Complejo 1: "Casa Los Álamos"** (Av. del Libertador 4500, Vicente López):
   - Modelado como complejo de **1 sola unidad** ("Casa Principal", 3 hab, 2 baños, 180 m²).
   - Inquilino: Carlos Rodríguez.
   - Contrato trimestral con ajuste ICL.
   - Pagos:
     - Mes 2026-06: Pagado a tiempo (Día 5).
     - Mes 2026-07: **Pagado con mora** (Día 15, reflejando 15 días x 2% diario = **30% de interés simple**).
     - Mes 2026-08: **Pendiente** (acumulando interés diario en vivo).
   - Refacciones acumuladas: $130.000 (Plomería e impermeabilización).

2. **Complejo 2: "Edificio Belgrano"** (Av. Colón 1234, Mar del Plata):
   - Modelado como edificio con **3 unidades distintas** compartiendo la misma dirección:
     - **Depto 1A:** 1 dormitorio, inquilino Juan Pérez. Historial de inquilina anterior (Ana Martínez). Recibo `REC-2026-0001` emitido en el histórico.
     - **Depto 2B:** 2 dormitorios, inquilina María Gómez. Alerta de ajuste por cumplirse los 3 meses y mes pendiente.
     - **Depto 3C:** 1 dormitorio, estado **Vacante**, con registro de inquilino anterior en el historial.

---

## 📊 Reglas de Negocio Implementadas

### Cálculo de Mora e Intereses Diarios (`InterestCalculatorService`)
- Días 1 al 10 de cada mes: Pago en término sin interés.
- Día 11 en adelante: Aplica mora mediante conteo inclusivo desde el día 1 hasta el día de pago efectivo:
  $$\text{dias} = \text{fechaPago.getDate()}$$
  $$\text{interés} = \text{dias} \times \text{tasaDiaria} \times \text{montoDelMes}$$
- Ejemplo verificado mediante tests unitarios: Pago el día 15 con tasa del 2% = `15 * 2% = 30%` de interés sobre el canon locativo.

### Generador e Impresión de Recibos de Pago
- Encabezado institucional con logo y datos fiscales de la inmobiliaria (CUIT, dirección, teléfono).
- Identificación formal: Inquilino + Dirección del inmueble junto con el identificador de unidad (ej. "Av. Colón 1234 — Depto 2B").
- Campos editables antes de imprimir para mes y fecha de entrega (permite dejarlos en blanco para completar físicamente a mano si se desea).
- Desglose detallado: canon locativo base, % de ajuste aplicado (si corresponde), días de mora e intereses, y total liquidado.
- Botón directo de impresión con diseño A4 optimizado mediante `@media print`.
- Registro automático en el historial de recibos emitidos.

---

## 🧪 Ejecución de Pruebas Unitarias

Para ejecutar la suite de pruebas del cálculo de intereses:
```bash
cd backend
npm test
```

---

## 🌐 Despliegue en la Nube (Producción Multi-Computadora)

Como el sistema está preparado para ser consumido en simultáneo desde múltiples computadoras:
1. **Base de Datos Cloud:** Crear una instancia en Supabase, Neon o Railway y pegar la URI de conexión en la variable `DATABASE_URL` del backend.
2. **Backend:** Desplegar en plataformas como Railway, Render o VPS con variables de entorno (`DATABASE_URL`, `JWT_SECRET`, `FRONTEND_URL`, etc.).
3. **Frontend:** Desplegar en Vercel, Netlify o Cloudflare Pages apuntando `environment.prod.ts` al endpoint del backend en producción.
