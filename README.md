# TUWAAA - Tierra Bomba Directo

TUWAAA es una plataforma digital diseñada para empoderar a la comunidad nativa de Tierra Bomba, permitiendo la venta directa de servicios turísticos sin intermediarios. La aplicación conecta a los habitantes locales (Vendedores) con los turistas (Compradores), garantizando precios justos y una experiencia auténtica.

## 🚀 Stack Tecnológico

La aplicación está construida sobre un stack moderno y ligero:

- **Frontend:** Vanilla JavaScript, HTML5, CSS3.
- **Styling:** Tailwind CSS (via Play CDN).
- **Backend-as-a-Service (BaaS):** Supabase (PostgreSQL, Auth, Storage).
- **Icons:** FontAwesome.
- **Development Tooling:** `uv` para gestión de dependencias de herramientas de desarrollo.

## 🏗️ Arquitectura

La arquitectura de TUWAAA sigue un modelo de **Aplicación de Página Única (SPA)** con lógica desacoplada en el cliente que interactúa directamente con Supabase para la persistencia y autenticación.

```mermaid
graph TD
    A[Cliente - Navegador] -->|Auth / CRUD| B[Supabase API]
    A -->|UI / Dynamic Content| C[Vanilla JS / UI Logic]
    B -->|PostgreSQL| D[(Base de Datos)]
    B -->|Storage| E[(Imágenes/Avatars)]
    C -->|Render| F[Dashboard Comprador]
    C -->|Render| G[Dashboard Vendedor]
```

### Componentes Clave:
- `auth.js`: Gestión de registro e inicio de sesión.
- `buyer.js`: Lógica específica para el flujo del turista (exploración, itinerario).
- `seller.js`: Lógica para el flujo del nativo (gestión de productos, ventas).
- `supabase-client.js`: Configuración y envoltorios para las llamadas a la API de Supabase.

## 📊 Modelo de Datos

El modelo de datos está normalizado para soportar múltiples categorías de servicios, planes de viaje personalizados y un sistema de reputación (reviews).

```mermaid
erDiagram
    PROFILES ||--o{ SERVICES : "publica"
    PROFILES ||--o{ TRIP_PLANS : "crea"
    CATEGORIES ||--o{ SERVICES : "clasifica"
    SERVICES ||--o{ CONBO_ITEMS : "incluido_en"
    COMBOS ||--o{ CONBO_ITEMS : "contiene"
    TRIP_PLANS ||--o{ PLAN_ITEMS : "contiene"
    SERVICES ||--o{ PLAN_ITEMS : "es_item_de"
    PROFILES ||--o{ REVIEWS : "da/recibe"

    PROFILES {
        uuid id PK
        text full_name
        text avatar_url
        user_role role
        text email
    }

    SERVICES {
        uuid id PK
        uuid seller_id FK
        uuid category_id FK
        text name
        numeric price
        text image_urls
        boolean is_active
    }

    TRIP_PLANS {
        uuid id PK
        uuid buyer_id FK
        text status
        numeric total_price
    }

    REVIEWS {
        uuid id PK
        uuid buyer_id FK
        uuid seller_id FK
        text comment
        integer rating
        boolean is_complaint
    }
```

## ✨ Características Principales

### Para Compradores (Turistas)
- **Catálogo Directo:** Acceso a precios locales sin comisiones de agencias.
- **Itinerario Personalizado:** Capacidad para armar planes sumando diversos servicios locales.
- **Feedback:** Sistema de reseñas y reclamos categorizados.

### Para Vendedores (Nativos)
- **Gestión de Servicios:** Publicación y edición de ofertas de transporte, comida y hospedaje.
- **Combos:** Creación de paquetes con descuentos especiales.
- **Panel de Ventas:** Visualización de pedidos e interesados en tiempo real.

## 🛠️ Instalación y Uso

1. **Clonar el repositorio:**
   ```bash
   git clone <url-del-repositorio>
   ```

2. **Configuración de Supabase:**
   - Crear un proyecto en [Supabase](https://supabase.com/).
   - Ejecutar el script `storage_policies.sql` en el SQL Editor de Supabase para configurar permisos.
   - Actualizar las constantes `SUPABASE_URL` y `SUPABASE_ANON_KEY` en `js/config.js`.

3. **Ejecutar Localmente:**
   - Puedes abrir `index.html` directamente en tu navegador o usar un servidor local (ej. Live Server).

---
*Desarrollado para el empoderamiento de Tierra Bomba.*