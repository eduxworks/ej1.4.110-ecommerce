# ShopNow — Ecommerce App

Aplicación de comercio electrónico completa construida con **Next.js 16 App Router**, **MongoDB**, **Stripe (simulado)** y **Tailwind CSS v4**. Desarrollada como ejercicio académico **ej1.4.110_ECOMMERCE**.

---

## Stack tecnológico

| Capa | Tecnología |
|---|---|
| Framework | Next.js 16.2.6 (App Router) |
| Base de datos | MongoDB 7 — driver nativo, sin ORM |
| Autenticación | JWT con `jose` + cookies `httpOnly` |
| Contraseñas | `bcryptjs` |
| Pagos | Simulación mock (flujo Stripe sin API externa) |
| Estilos | Tailwind CSS v4 |
| Fuentes | DM Sans + Syne (`next/font/google`) |
| Lenguaje | TypeScript 5 (strict) |

---

## Estructura del proyecto

```
ecommerce/
├── app/
│   ├── (public)/               # Rutas públicas
│   │   ├── page.tsx            # Catálogo / landing
│   │   ├── products/[id]/      # Detalle de producto
│   │   ├── login/              # Inicio de sesión
│   │   └── register/           # Registro de cliente
│   │
│   ├── (customer)/             # Rutas protegidas — clientes
│   │   ├── cart/               # Carrito de compras
│   │   ├── orders/             # Historial de pedidos
│   │   └── checkout/
│   │       ├── payment/        # Página de pago simulado
│   │       ├── success/        # Confirmación de pago
│   │       └── cancel/         # Pago cancelado
│   │
│   ├── (admin)/                # Rutas protegidas — administración
│   │   └── admin/
│   │       ├── page.tsx        # Dashboard con estadísticas
│   │       ├── products/       # CRUD de productos
│   │       ├── customers/      # Listado de clientes
│   │       └── orders/         # Gestión de pedidos
│   │
│   ├── api/
│   │   ├── auth/               # login · logout · register
│   │   ├── cart/               # GET · POST · PUT · DELETE
│   │   ├── checkout/           # POST (crear orden) · confirm (pagar)
│   │   ├── orders/[id]/        # DELETE (cancelar orden pendiente)
│   │   ├── admin/products/     # CRUD admin
│   │   ├── admin/orders/[id]/  # Actualizar estado
│   │   └── stripe/webhook/     # Webhook Stripe (reservado)
│   │
│   └── components/             # Componentes reutilizables
│
├── lib/
│   ├── auth.ts                 # JWT · sesión · cookies
│   ├── db.ts                   # Singleton MongoClient
│   └── types.ts                # Interfaces TypeScript
│
├── scripts/
│   └── seed.ts                 # Datos iniciales
│
└── proxy.ts                    # Middleware Next.js 16 (protección de rutas)
```

---

## Colecciones MongoDB

| Colección | Campos principales |
|---|---|
| `users` | `_id`, `email`, `passwordHash`, `role`, `name`, `createdAt` |
| `products` | `_id`, `name`, `description`, `price` (cents), `stock`, `category`, `active` |
| `orders` | `_id`, `customerId`, `items[]`, `total`, `status`, `customerEmail`, `createdAt` |
| `carts` | `_id`, `customerId`, `items[]`, `updatedAt` |

> Todos los precios se almacenan en **centavos (enteros)**. La conversión a formato moneda se aplica solo en render con `Intl.NumberFormat`.

---

## Variables de entorno

Crear el archivo `.env.local` en la raíz del proyecto:

```env
# MongoDB
MONGODB_URI=mongodb://admin:mongo_password_123@localhost:27018/ecommerce?authSource=admin
MONGO_USER=admin
MONGO_PASSWORD=mongo_password_123

# Stripe (reemplazar con claves propias de dashboard.stripe.com)
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...

# Auth
AUTH_SECRET=super_secret_jwt_key_for_ecommerce_app_2024

# App
NEXT_PUBLIC_BASE_URL=http://localhost:3000
```

---

## Instalación y ejecución

```bash
# 1. Instalar dependencias
npm install

# 2. Levantar MongoDB (Docker)
docker run -d --name mongo-ecommerce \
  -e MONGO_INITDB_ROOT_USERNAME=admin \
  -e MONGO_INITDB_ROOT_PASSWORD=mongo_password_123 \
  -p 27018:27017 mongo

# 3. Poblar base de datos con datos de prueba
npm run seed

# 4. Iniciar servidor de desarrollo
npm run dev
```

Abrir [http://localhost:3000](http://localhost:3000)

---

## Credenciales de prueba

| Rol | Email | Contraseña |
|---|---|---|
| Admin | admin@shop.com | admin123 |
| Cliente 1 | customer1@shop.com | pass1234 |
| Cliente 2 | customer2@shop.com | pass1234 |
| Cliente 3–5 | customer3-5@shop.com | pass1234 |

---

## Flujo de compra

```
Catálogo → Detalle de producto → Agregar al carrito
    → Carrito (ajustar cantidades) → Proceed to Checkout
    → Página de pago simulado (formulario de tarjeta)
    → Confirmar pago → Orden marcada como "paid"
    → Stock decrementado · Carrito borrado · Página de éxito
```

### Datos de tarjeta para el pago simulado

Cualquier dato con formato válido es aceptado:

| Campo | Ejemplo |
|---|---|
| Número | `4242 4242 4242 4242` |
| Nombre | `John Doe` |
| Vencimiento | `12/26` |
| CVV | `123` |

---

## Funcionalidades implementadas

### Tienda (cliente)
- Catálogo con filtrado por categoría (Electronics, Books, Home)
- Detalle de producto con selector de cantidad y badge de stock
- Carrito persistente en MongoDB con actualización en tiempo real
- Badge del carrito en el navbar con contador reactivo
- Checkout con pago simulado (sin API externa)
- Historial de pedidos con acciones por estado:
  - **Pending** → "Complete Payment" + "Cancel Order"
  - **Paid** → "View Details" (accordion con items y resumen de pago)

### Administración
- Dashboard con estadísticas: productos, órdenes, ingresos, clientes
- CRUD completo de productos (crear, editar, activar/desactivar)
- Listado de clientes registrados
- Gestión de órdenes con actualización de estado

### Infraestructura
- Autenticación JWT sin librerías de terceros (`jose` + `bcryptjs`)
- Middleware `proxy.ts` para protección de rutas por rol
- Singleton MongoClient para eficiencia de conexiones
- TypeScript estricto en todo el proyecto (sin `any`)

---

---

## Retrospectiva del proyecto

### Contexto

Este proyecto fue desarrollado en una única sesión de trabajo intensiva, partiendo de un proyecto vacío de `create-next-app` hasta llegar a una aplicación ecommerce funcional y completa. El objetivo era implementar todas las especificaciones del archivo `AGENTS.md` siguiendo buenas prácticas de producción.

---

### ¿Qué salió bien?

**Arquitectura limpia desde el inicio**
La decisión de separar el proyecto en grupos de rutas `(public)`, `(customer)` y `(admin)` resultó acertada. Cada sección tiene su propio layout, sus propias protecciones y su lógica aislada. El código es fácil de navegar y extender.

**Singleton de base de datos**
El cliente MongoDB en `lib/db.ts` evitó conexiones duplicadas en desarrollo con HMR (Hot Module Replacement). Es un patrón simple que previene un error muy común en Next.js con bases de datos.

**Sistema de eventos para el carrito**
El badge del navbar y los componentes del carrito se comunican mediante eventos DOM personalizados (`cart-updated`, `cart-cleared`) sin necesidad de un estado global ni Redux. Ligero, eficiente y sin dependencias extra.

**TypeScript estricto**
No se usó `any` en ningún punto del proyecto. Las interfaces en `lib/types.ts` son la fuente de verdad para toda la aplicación, lo que detectó varios errores en tiempo de compilación antes de llegar al navegador.

**Mock de pagos bien diseñado**
Dado que Stripe no soporta Ecuador, el flujo de pago simulado respeta exactamente la misma arquitectura que usaría Stripe: orden `pending` en MongoDB, redirección a página de pago, confirmación vía API, actualización de estado y stock, borrado del carrito. Migrar a un proveedor real requeriría cambiar solo `app/api/checkout/route.ts`.

---

### Obstáculos encontrados y cómo se resolvieron

**1. `app/page.tsx` pisaba la ruta del catálogo**
El archivo generado por `create-next-app` en `app/page.tsx` tenía prioridad sobre `app/(public)/page.tsx`, mostrando el splash screen de Next.js en lugar de la tienda. Solución: eliminar `app/page.tsx`.

**2. Las cookies no se escribían en Route Handlers**
`cookies().set()` de `next/headers` solo funciona en Server Actions, no en Route Handlers. En los handlers de autenticación, la sesión se establece con `NextResponse.cookies.set()`, que sí genera el header `Set-Cookie` en la respuesta HTTP. Este es uno de los cambios de comportamiento más confusos de Next.js App Router.

**3. El login redirigía sin actualizar el estado de la sesión**
Usar `router.push()` después del login hacía una navegación client-side que no re-ejecutaba los Server Components del layout, por lo que la navbar no mostraba al usuario logueado. Solución: `window.location.href = "/"` para forzar una carga completa de página.

**4. Stripe fallaba silenciosamente**
El route handler de checkout no tenía `try/catch`, así que un error de Stripe devolvía una respuesta HTML de error 500. El cliente intentaba parsear ese HTML como JSON y lanzaba una excepción. Solución: envolver todo en `try/catch` y garantizar que la ruta siempre devuelve JSON.

**5. La versión de la API de Stripe no coincidía**
El SDK de Stripe v22 requiere `apiVersion: '2026-04-22.dahlia'`. Usar una versión anterior o la incorrecta causaba un error de TypeScript en tiempo de compilación.

**6. Tipos de parámetros de rutas dinámicas**
En Next.js 16, los `params` de rutas dinámicas son una `Promise`. Fue necesario reemplazar el tipo `RouteContext` (que no existe en esta versión) por `type Ctx = { params: Promise<{ id: string }> }` y hacer `await params` antes de desestructurar.

**7. El badge del carrito no se reseteaba al pagar**
Después del pago, `router.push("/checkout/success")` es navegación client-side, el layout permanece montado y el contador no se resetea solo. Solución: emitir `cart-cleared` en `MockPaymentForm` justo antes de navegar, y que `NavbarActions` lo escuche para hacer `setCartCount(0)`.

---

### Decisiones técnicas clave

| Decisión | Alternativa descartada | Razón |
|---|---|---|
| `jose` para JWT | `jsonwebtoken` | Compatible con Edge Runtime de Next.js |
| Driver nativo MongoDB | Mongoose | Sin overhead, tipado directo con interfaces TS |
| Cookies httpOnly | localStorage | Resistente a XSS |
| `NextResponse.cookies.set()` | `cookies().set()` | Única opción que funciona en Route Handlers |
| Mock de pagos | Stripe / MercadoPago | Ecuador no está soportado por Stripe; el mock replica el mismo flujo |
| Eventos DOM personalizados | Zustand / Context API | Sin dependencias, el navbar y el carrito están en el mismo documento |

---

### Métricas del proyecto

| Concepto | Cantidad |
|---|---|
| Páginas (Server Components) | 14 |
| Componentes cliente | 9 |
| API Routes | 12 |
| Colecciones MongoDB | 4 |
| Usuarios seed | 6 (1 admin + 5 clientes) |
| Productos seed | 15 (3 categorías) |
| Órdenes seed | 5 (estados variados) |
| Archivos TypeScript totales | ~45 |

---

### Qué se podría mejorar en una segunda iteración

- **Búsqueda de productos** — índice de texto en MongoDB + barra de búsqueda en el catálogo
- **Paginación** — el catálogo y las listas de admin carecen de paginación
- **Imágenes reales** — integrar Cloudinary o un bucket S3 para subida de imágenes de productos
- **Integración de pago real** — MercadoPago o Kushki (ambos soportan Ecuador) siguiendo la misma arquitectura del mock
- **Notificaciones por email** — envío de confirmación de orden con Resend o Nodemailer
- **Tests** — pruebas unitarias para `lib/auth.ts` y de integración para los API routes principales
- **Rate limiting** — proteger los endpoints de autenticación contra fuerza bruta
- **Optimistic updates** — el carrito podría actualizar la UI antes de que el servidor confirme

---

### Aprendizajes principales

Next.js 16 App Router introduce diferencias de comportamiento que no son evidentes en la documentación: los `params` son `Promise`, las cookies en Route Handlers requieren `NextResponse`, y la navegación client-side no re-ejecuta los layouts del servidor. Conocer estas diferencias de antemano habría acelerado el desarrollo significativamente.

La separación estricta entre Server Components (acceso directo a MongoDB) y Client Components (llamadas a API routes) no solo es una convención de Next.js — es una barrera de seguridad real que impide exponer la base de datos al cliente.

El sistema de eventos DOM para sincronizar el carrito entre componentes demostró que no siempre se necesita un gestor de estado global. Para comunicación puntual dentro de una misma página, los eventos nativos son más simples y eficientes.

---

*Proyecto desarrollado como ejercicio académico — ej1.4.110_ECOMMERCE*
*Autor: EduX · 2026*
