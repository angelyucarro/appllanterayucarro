**Documento de Especificación de Requerimientos**

**Sistema de Gestión y Control de Movimiento de Llantas**

**Versión 2.0 FINAL**

Fecha: 07 de Febrero de 2026

*Flota de Tractocamiones Doblemente Articulados*

*5 Empresas | 150+ Unidades | \~5,400 Llantas*

# **1\. INFORMACIÓN DEL PROYECTO**

**Nombre del Proyecto:** Sistema de Gestión de Llantas para Flota de Tractocamiones Doblemente Articulados

**Versión:** 2.0 FINAL

**Fecha:** 07 de Febrero de 2026

# **2\. RESUMEN EJECUTIVO**

## **2.1 Propósito del Documento**

Este documento establece los requerimientos funcionales y técnicos para el desarrollo de una Progressive Web Application (PWA) destinada a la gestión y control del movimiento de llantas en una flota de más de 150 unidades de tractocamiones doblemente articulados distribuidos en 5 empresas.

## **2.2 Alcance del Sistema**

El sistema permitirá:

* Registro digital de movimientos, cambios, siniestros y ponchaduras de llantas  
* Automatización del proceso de captura de datos eliminando transcripción manual  
* Generación de reportes visuales y analíticos  
* Gestión de inventario de llantas  
* Control de asignación de llantas por unidad, posición y empresa

## **2.3 Objetivos del Negocio**

* Reducir tiempo de registro manual en 80%  
* Mejorar trazabilidad de llantas en un 100%  
* Generar análisis predictivo para mantenimiento preventivo  
* Centralizar información de 5 empresas en una sola plataforma  
* Facilitar auditorías y reportes gerenciales

# **3\. ESTRUCTURA ORGANIZACIONAL Y NOMENCLATURA**

## **3.1 Empresas y Nomenclatura**

El sistema gestiona 5 empresas con nomenclaturas específicas para identificación de unidades:

| Empresa | Prefijo | Formato Tractor | Ejemplo |
| :---- | :---- | :---- | :---- |
| Yucarro | Y | YXXX | Y115 |
| T2020 | T | TXXX | T045 |
| LORM | LM | LMXXX | LM230 |
| Corpored | CR | CRXXX | CR018 |
| CAMECAM | CA | CAXXX | CA092 |

**Nota:** XXX \= dígitos numéricos (001-999)

## **3.2 Lógica de Generación de Identificadores**

Cada unidad completa (tractocamión doblemente articulado) está compuesta por 4 elementos, cada uno con su identificador derivado del número económico del tractor:

**Ejemplo:** Ingreso de número económico Y115 genera automáticamente:

* **Tractor:** Y115  
* **Remolque 1 (Tonel \#1):** Y115T1  
* **Dolly:** Y115D  
* **Remolque 2 (Tonel \#2):** Y115T2

# **4\. DISTRIBUCIÓN DE LLANTAS (36 POSICIONES)**

**⚠️ CRÍTICO:** La distribución de las 36 llantas sigue el layout exacto del diagrama técnico proporcionado. Cada unidad completa tiene:

* **Tractor:** 10 llantas (2 dirección \+ 8 tracción)  
* **Tonel \#1:** 12 llantas rodantes \+ 1 refacción (posición 35\)  
* **Dolly:** 8 llantas  
* **Tonel \#2:** 8 llantas rodantes \+ 1 refacción (posición 36\)

## **4.1 TRACTOR (10 llantas)**

**Eje Direccional:**

* Posiciones 1, 2 (frente)

**Eje de Tracción 1:**

* Lado izquierdo: posiciones 3, 4  
* Lado derecho: posiciones 6, 10

**Eje de Tracción 2:**

* Lado izquierdo: posiciones 7, 8  
* Lado derecho: posiciones 5, 9

## **4.2 TONEL \#1 / REMOLQUE 1 (13 posiciones)**

**Eje 1:**

* Lado izquierdo: posiciones 11, 12  
* Lado derecho: posiciones 15, 16

**Eje 2:**

* Lado izquierdo: posiciones 13, 14  
* Lado derecho: posiciones 7, 8

**REFACCIÓN:** Posición 35 (ubicada ENTRE ejes 2 y 3\)

**Eje 3:**

* Lado izquierdo: posiciones 5, 6  
* Lado derecho: posiciones 9, 10

## **4.3 DOLLY (8 llantas)**

**Eje 1:**

* Lado izquierdo: posiciones 19, 20  
* Lado derecho: posiciones 23, 24

**Eje 2:**

* Lado izquierdo: posiciones 21, R2  
* Lado derecho: posiciones 25, R6

## **4.4 TONEL \#2 / REMOLQUE 2 (9 posiciones)**

**Eje 1:**

* Lado izquierdo: posiciones 27, 28  
* Lado derecho: posiciones 31, 32

**Eje 2:**

* Lado izquierdo: posiciones 29, 30  
* Lado derecho: posiciones 33, 34

**REFACCIÓN:** Posición 36 (ubicada al FINAL, lateral)

# **5\. ARQUITECTURA TÉCNICA**

## **5.1 Stack Tecnológico**

**Frontend:**

* **Framework:** React 18 con Vite \+ TypeScript  
* **UI Framework:** TailwindCSS 3.x \+ shadcn/ui  
* **Iconografía:** Lucide-React  
* **Routing:** React Router v6  
* **Estado Global:** Context API \+ useReducer / Zustand  
* **Formularios:** React Hook Form \+ Zod (validación)  
* **Archivos:** SheetJS (xlsx) para importar/exportar Excel  
* **PWA:** Vite PWA Plugin \+ Workbox  
* **Gráficas:** Recharts / Chart.js

**Backend:**

* **BaaS:** Supabase (PostgreSQL \+ Auth \+ Storage)  
* **ORM:** Supabase Client JS  
* **Storage:** Supabase Storage para fotos

**Infraestructura:**

* **Hosting:** Vercel / Netlify / Cloudflare Pages  
* **Base de datos:** Supabase (PostgreSQL 15+)

# **6\. FUNCIONALIDADES PRINCIPALES**

## **6.1 Autenticación y Usuarios**

Sistema de autenticación mediante Supabase Auth con control de acceso basado en roles (RBAC).

**Roles del Sistema:**

* **super\_admin:** Acceso total al sistema  
* **admin\_empresa:** Administrador por empresa (solo ve datos de su empresa)  
* **supervisor:** Supervisor de mantenimiento (aprobación y seguimiento)  
* **operador:** Operador de registro (inspecciones y movimientos)  
* **viewer:** Solo lectura (consulta de reportes)

## **6.2 Visualizador de Unidad (TruckVisualizer)**

**Componente React crítico** que muestra esquemáticamente las 36 posiciones de llantas en un layout horizontal dividido en 4 secciones:

**Características:**

* Layout horizontal: Tractor | Tonel \#1 | Dolly | Tonel \#2  
* Cada llanta es un botón circular interactivo  
* Código de colores: Gris (vacío), Verde (OK), Amarillo (regular), Rojo (crítico)  
* Muestra número de posición y profundidad de rodamiento si está montada  
* Click en llanta abre modal de inspección/acción  
* Headers con identificadores generados automáticamente y color corporativo

## **6.3 Modal de Inspección**

Formulario emergente para registrar eventos en una posición específica.

**Tipos de acciones:**

* **Inspección visual:** Registrar condición sin movimiento  
* **Montaje:** Instalar llanta en posición (valida contra inventario)  
* **Desmontaje:** Remover llanta de posición  
* **Cambio:** Reemplazar llanta existente  
* **Rotación:** Mover llanta a otra posición  
* **Reporte de daño:** Registrar ponchadura/siniestro con tipo, severidad y ubicación

**Validaciones críticas:**

* **Al montar llanta:** Validar que el número de serie exista en inventario CSV/base de datos  
* Verificar que la llanta no esté montada en otra posición  
* Mostrar alerta visual si no se encuentra en inventario

## **6.4 Importación de Inventario**

Permite carga masiva de inventario mediante archivo CSV o Excel usando SheetJS.

**Especificaciones técnicas:**

* **Librería:** SheetJS (xlsx)  
* **Formato:** CSV o Excel (.xlsx, .xls)  
* **Fila de encabezados:** Fila 1 (índice 1 en arrays) ⚠️ IMPORTANTE  
* **Columnas obligatorias:** TyreSerialNumber, TyreMakeName, TyrePattern, TyreDotCode

**Proceso de importación:**

* Usuario selecciona archivo  
* Sistema parsea y valida estructura  
* Validación de números de serie duplicados  
* Preview de datos a importar  
* Confirmación y carga a base de datos  
* Log de errores si existen

## **6.5 Dashboard y Reportes**

Panel de control con KPIs y visualizaciones clave filtradas por empresa.

**Métricas principales:**

* Total de unidades activas por empresa  
* Total de llantas en operación/almacén/reparación  
* Alertas de llantas críticas (profundidad \<4mm)  
* Gasto mensual en llantas

**Gráficas:**

* **Barras:** Eventos por tipo (últimos 30 días)  
* **Pastel:** Distribución de llantas por marca  
* **Línea:** Tendencia de costos mensuales  
* **Heatmap:** Posiciones con más eventos de daño

**Reportes disponibles:**

* Reporte de unidad individual (PDF/Excel)  
* Análisis de rendimiento por marca  
* Reporte de horarios con más eventos  
* Exportación a Excel con SheetJS

## **6.6 Progressive Web App (PWA)**

La aplicación funciona como PWA con capacidades offline para registro en campo.

**Características PWA:**

* Service Workers para cacheo de assets  
* LocalStorage para almacenamiento temporal de inspecciones sin conexión  
* Sincronización automática al recuperar conexión  
* Indicador visual de estado de conexión  
* Instalable en tablets y dispositivos móviles

# **7\. ESTRUCTURA DE BASE DE DATOS**

## **7.1 Tablas Principales**

**companies (Empresas)**

Almacena información de las 5 empresas transportistas.

**Campos principales:**

* company\_id (UUID), name, prefix (Y, T, LM, CR, CA)  
* color\_code (hex), rfc, address, phone, email

**users (Usuarios)**

Extiende auth.users de Supabase con información adicional.

**Campos principales:**

* user\_id (UUID FK a auth.users), company\_id (FK)  
* role (super\_admin | admin\_empresa | supervisor | operador | viewer)  
* full\_name, phone, active

**units (Unidades)**

Catálogo maestro de todas las unidades de la flota.

**Campos principales:**

* unit\_id (UUID), economic\_number (UNIQUE), company\_id (FK)  
* **Identificadores generados automáticamente:** tractor\_id, trailer1\_id, dolly\_id, trailer2\_id  
* year, brand, model, vin, status, current\_odometer  
* license\_plate\_tractor, license\_plate\_t1, license\_plate\_t2, license\_plate\_dolly

**tires (Llantas)**

Inventario completo de todas las llantas.

**Campos principales:**

* tire\_id (UUID), serial\_number (UNIQUE), brand, model, pattern, dot\_code  
* purchase\_date, purchase\_price, supplier\_id (FK)  
* current\_status (mounted | storage | repair | damaged | scrap)  
* current\_unit\_id (FK nullable), current\_position (1-36, R2, R6)  
* total\_mileage, remaining\_tread\_depth (mm)  
* retreaded (boolean), retread\_count

**tire\_events (Log de Eventos)**

**⚠️ TABLA CRÍTICA:** Log inmutable de todos los eventos. Cada acción sobre una llanta queda registrada.

**Campos principales:**

* event\_id (UUID), event\_type (mount | dismount | inspection | damage | rotation | repair | scrap)  
* tire\_id (FK), unit\_id (FK), position (1-36, R2, R6)  
* tread\_depth, tire\_pressure, condition (good | fair | poor | critical)  
* damage\_type, damage\_severity, damage\_location, repairable  
* odometer\_reading, inspector\_id (FK), notes, photos (JSONB)  
* created\_at (timestamp), company\_id (FK)

## **7.2 Seguridad (Row Level Security)**

Se implementa RLS en Supabase para aislar datos por empresa y roles.

**Políticas principales:**

* Los usuarios solo ven datos de su empresa (excepto super\_admin)  
* Los operadores pueden crear registros pero no eliminar  
* Los supervisores pueden aprobar eventos  
* Los viewers solo tienen acceso de lectura

# **8\. PLAN DE IMPLEMENTACIÓN**

## **8.1 Fases del Proyecto**

**Fase 1: Setup y Fundamentos (2 semanas)**

**Entregables:**

* Configuración de Supabase (base de datos, auth, RLS)  
* Setup del proyecto React \+ Vite \+ TypeScript  
* Autenticación funcional  
* Estructura de navegación básica

**Fase 2: Módulo Core de Unidades y Llantas (3 semanas)**

**Entregables:**

* Catálogo de unidades CRUD  
* Catálogo de llantas CRUD  
* Importación CSV de inventario  
* TruckVisualizer funcional con las 36 posiciones  
* TireModal con validaciones

**Fase 3: Registro de Eventos (3 semanas)**

**Entregables:**

* Sistema de eventos completo  
* Historial de llantas  
* Historial de unidades  
* Validaciones de negocio

**Fase 4: Reportes y Análisis (2 semanas)**

**Entregables:**

* Dashboard con KPIs  
* Reportes de unidad individual  
* Análisis de marcas  
* Heatmap de eventos  
* Exportación a Excel

**Fase 5: PWA y Optimización (1 semana)**

**Entregables:**

* Service Workers configurados  
* Modo offline funcional  
* Optimización de rendimiento

**Fase 6: Testing y Deploy (1 semana)**

**Entregables:**

* Testing funcional completo  
* Corrección de bugs  
* Deploy a producción  
* Documentación de usuario

**TOTAL: 12 semanas (3 meses)**

# **9\. CRITERIOS DE ACEPTACIÓN**

## **9.1 Generales**

* ✓ El sistema permite autenticación y autorización por roles  
* ✓ Los datos están aislados por empresa (RLS)  
* ✓ La aplicación es responsive y funciona en tablets  
* ✓ Funciona offline para registro de inspecciones

## **9.2 Módulo de Unidades**

* ✓ Se pueden crear, editar y eliminar unidades  
* ✓ El TruckVisualizer muestra correctamente las 36 posiciones según diagrama  
* ✓ Los identificadores se generan automáticamente (Y115, Y115T1, Y115D, Y115T2)  
* ✓ El estado de cada llanta se refleja con el código de colores correcto

## **9.3 Módulo de Llantas**

* ✓ Se puede importar inventario desde CSV/Excel  
* ✓ La importación valida duplicados y muestra errores  
* ✓ Se pueden registrar inspecciones, montajes, desmontajes, rotaciones y daños  
* ✓ Al montar una llanta, se valida que exista en inventario  
* ✓ Se muestran alertas si el número de serie no existe

## **9.4 Módulo de Reportes**

* ✓ El dashboard muestra KPIs actualizados en tiempo real  
* ✓ Los reportes se pueden filtrar por empresa, unidad, fecha  
* ✓ Los reportes se pueden exportar a Excel con formato correcto  
* ✓ Las gráficas son interactivas y legibles

## **9.5 Rendimiento**

* ✓ La aplicación carga en menos de 3 segundos  
* ✓ El TruckVisualizer renderiza en menos de 500ms  
* ✓ Las exportaciones a Excel se completan en menos de 5 segundos para 10,000 registros

# **10\. GLOSARIO DE TÉRMINOS**

| Término | Definición |
| :---- | :---- |
| **Tractocamión doblemente articulado** | Configuración de vehículo pesado que consta de un tractocamión, dos remolques (toneles) y un dolly. |
| **Tonel** | Término coloquial para remolque de carga. |
| **Dolly** | Eje intermedio que conecta dos remolques en una configuración doblemente articulada. |
| **DOT Code** | Código del Departamento de Transporte de EE.UU. que identifica la fecha de fabricación de la llanta. |
| **Profundidad de rodamiento** | Medida en milímetros del grosor del dibujo de la llanta. Crítico \<4mm. |
| **Retallado** | Proceso de remanufactura de llantas desgastadas añadiendo nueva banda de rodamiento. |
| **RLS (Row Level Security)** | Sistema de seguridad a nivel de fila en PostgreSQL que aísla datos por empresa. |
| **PWA (Progressive Web App)** | Aplicación web que funciona como app nativa con capacidades offline. |
| **Service Worker** | Script que permite funcionalidad offline en PWAs. |
| **Supabase** | Backend-as-a-Service basado en PostgreSQL con Auth y Storage integrados. |
| **SheetJS** | Librería JavaScript para leer y escribir archivos Excel (xlsx). |
| **TruckVisualizer** | Componente React que muestra el esquema visual de las 36 posiciones de llantas. |
| **Número económico** | Identificador único de la unidad asignado por la empresa (ej: Y115). |

# **CONTROL DE VERSIONES**

| Versión | Fecha | Autor | Cambios |
| :---- | :---- | :---- | :---- |
| 1.0 | 07/02/2026 | Claude/Analista | Versión inicial |
| 1.1 | 07/02/2026 | Claude/Analista | Actualización nomenclatura empresas |
| 2.0 FINAL | 07/02/2026 | Claude/Analista | Distribución de llantas según diagrama técnico |

═══════════════════════════════════════

**FIN DEL DOCUMENTO**

*Sistema de Gestión y Control de Movimiento de Llantas*

Versión 2.0 FINAL | Febrero 2026

═══════════════════════════════════════