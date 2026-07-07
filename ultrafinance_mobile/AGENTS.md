# AGENTS.md — UltraFinance Mobile

> **Contexto:** Este directorio contiene el código fuente de **UltraFinance**, una aplicación móvil de finanzas personales en español, construida con React Native + Expo SDK 54.
>
> **Objetivo:** Reproducir el flujo principal y la funcionalidad central de apps como Oinkoin: el **registro rápido de transacciones**.
>
> **Antes de escribir código:** lee la documentación exacta de Expo SDK 54 en https://docs.expo.dev/versions/v54.0.0/ y la documentación de `expo-sqlite`.

---

## 1. Stack tecnológico

- **React Native 0.81.5**
- **Expo SDK 54** (`expo@~54.0.34`)
- **Expo Router 6** (`expo-router@~6.0.23`) — file-based routing
- **SQLite** (`expo-sqlite`) — persistencia local
- **TypeScript**
- **React Hooks** para manejo de estado
- **StyleSheet** + tema propio
- **@expo/vector-icons** para iconografía

### Dependencias que ya están instaladas

- `expo-router`, `expo-linking`, `@expo/vector-icons`, `react-native-safe-area-context`, `react-native-screens`, `react-native-gesture-handler`, etc.

### Dependencias que deben instalarse

```bash
npx expo install expo-sqlite
```

> No uses `npm install` directamente para paquetes de Expo; siempre `npx expo install` para asegurar la versión compatible con el SDK.

---

## 2. Diseño y experiencia de usuario

### Idioma

Toda la interfaz, textos, etiquetas, mensajes y commits deben estar en **español**.

### Paleta de colores (tonalidades moradas)

```ts
const Colors = {
  primary: '#7C3AED',      // violeta 600
  primaryDark: '#5B21B6',  // violeta 800
  primaryLight: '#DDD6FE', // violeta 200
  accent: '#8B5CF6',       // violeta 500
  background: '#FAFAFA',   // gris muy claro
  surface: '#FFFFFF',
  text: '#1F2937',         // gris 800
  textMuted: '#6B7280',    // gris 500
  income: '#10B981',       // verde esmeralda
  expense: '#EF4444',      // rojo
  border: '#E5E7EB',       // gris 200
};
```

Usa esta paleta de forma consistente. No introduzcas nuevos colores sin justificación.

### Tipografía y distribución

- Interfaz limpia con mucho espacio en blanco.
- Tarjetas redondeadas (`borderRadius: 16`) para resúmenes.
- Botón de acción principal flotante o prominentemente ubicado en el dashboard.
- Navegación inferior tipo tabs: **Inicio**, **Historial**, **Estadísticas**.
- Listas con separadores sutiles.
- Inputs con bordes suaves y estados de foco en violeta.

### Referencia visual

Inspírate en **Oinkoin**: pantalla principal con balance grande, botón de añadir transacción visible, categorías con iconos, historial simple.

---

## 3. Estructura de carpetas

Mantén la siguiente estructura. Cada archivo debe tener una sola responsabilidad clara.

```
ultrafinance_mobile/
├── app/                          # Rutas de Expo Router
│   ├── (tabs)/
│   │   ├── _layout.tsx           # Layout de tabs inferiores
│   │   ├── index.tsx             # Dashboard / pantalla principal
│   │   ├── history.tsx           # Historial de transacciones
│   │   └── stats.tsx             # Estadísticas simples
│   ├── transaction/
│   │   ├── add.tsx               # Formulario para añadir transacción
│   │   └── [id].tsx              # Editar / ver detalle de transacción
│   ├── categories/
│   │   └── index.tsx             # Listado y gestión de categorías
│   ├── _layout.tsx               # Root layout + provider de base de datos
│   └── +not-found.tsx            # Pantalla 404
├── components/                   # Componentes reutilizables
│   ├── ui/                       # Componentes base (Button, Card, Input)
│   ├── transactions/             # Componentes específicos de transacciones
│   └── categories/               # Componentes específicos de categorías
├── hooks/                        # Hooks personalizados
│   ├── useDatabase.ts            # Inicialización y migraciones de SQLite
│   ├── useTransactions.ts        # CRUD de transacciones
│   └── useCategories.ts          # CRUD de categorías
├── db/                           # Capa de acceso a datos
│   ├── schema.ts                 # Definición de tablas e índices
│   ├── migrations.ts             # Migraciones iniciales
│   └── queries.ts                # Funciones SQL tipadas
├── constants/
│   ├── Colors.ts                 # Paleta de colores
│   ├── Typography.ts             # Estilos tipográficos
│   └── Defaults.ts               # Categorías por defecto
├── types/
│   ├── transaction.ts            # Tipo Transaction
│   └── category.ts               # Tipo Category
└── utils/
    └── format.ts                 # Formateo de moneda y fechas
```

---

## 4. Fases de desarrollo

Sigue estas fases en orden. Cada fase debe producir software funcional y commiteable.

### Fase 0 — Setup y configuración inicial

- [ ] Instalar `expo-sqlite` con `npx expo install expo-sqlite`.
- [ ] Crear estructura de carpetas base (`components/`, `hooks/`, `db/`, `constants/`, `types/`, `utils/`).
- [ ] Definir tipos de TypeScript en `types/`.
- [ ] Configurar paleta de colores en `constants/Colors.ts`.
- [ ] Verificar que la app inicia sin errores.

**Commit sugerido:**
```
chore: configura estructura inicial y tema de colores
```

### Fase 1 — Base de datos SQLite

- [ ] Definir esquema en `db/schema.ts`:
  - Tabla `categories` (`id`, `name`, `icon`, `color`, `type`, `created_at`).
  - Tabla `transactions` (`id`, `category_id`, `amount`, `type`, `date`, `note`, `created_at`, `updated_at`).
- [ ] Implementar migraciones en `db/migrations.ts`.
- [ ] Crear `hooks/useDatabase.ts` para abrir la base de datos y ejecutar migraciones.
- [ ] Crear funciones de query tipadas en `db/queries.ts` (CRUD básico).
- [ ] Crear `hooks/useCategories.ts` con categorías por defecto.
- [ ] Crear `hooks/useTransactions.ts` para insertar, actualizar, eliminar y listar transacciones.

**Commit sugerido:**
```
feat: implementa esquema SQLite y hooks de acceso a datos
```

### Fase 2 — Navegación y layouts

- [ ] Configurar `app/_layout.tsx` como root layout con provider de base de datos.
- [ ] Configurar `app/(tabs)/_layout.tsx` con tabs inferiores:
  - Inicio (`index.tsx`)
  - Historial (`history.tsx`)
  - Estadísticas (`stats.tsx`)
- [ ] Crear `app/+not-found.tsx`.
- [ ] Crear componentes base en `components/ui/` (Button, Card, Input).

**Commit sugerido:**
```
feat: configura navegación por tabs y layout base
```

### Fase 3 — Dashboard y registro rápido

- [ ] Implementar `app/(tabs)/index.tsx`:
  - Balance actual (ingresos - gastos).
  - Resumen del mes actual.
  - Botón para añadir transacción.
  - Accesos rápidos a categorías frecuentes.
- [ ] Implementar `app/transaction/add.tsx`:
  - Selector de tipo (gasto/ingreso).
  - Campo de monto con teclado numérico.
  - Selector de categoría.
  - Selector de fecha.
  - Campo de nota opcional.
  - Botón guardar.
- [ ] Validar campos antes de guardar.
- [ ] Al guardar, redirigir al dashboard y actualizar el balance.

**Commit sugerido:**
```
feat: implementa dashboard y registro rápido de transacciones
```

### Fase 4 — Historial y detalle de transacciones

- [ ] Implementar `app/(tabs)/history.tsx`:
  - Lista cronológica de transacciones.
  - Indicador visual de ingreso (verde) vs gasto (rojo).
  - Toque para abrir detalle.
- [ ] Implementar `app/transaction/[id].tsx`:
  - Mostrar detalle completo.
  - Permitir editar campos.
  - Permitir eliminar transacción con confirmación.

**Commit sugerido:**
```
feat: agrega historial y pantalla de detalle de transacciones
```

### Fase 5 — Gestión de categorías

- [ ] Implementar `app/categories/index.tsx`:
  - Listado de categorías existentes.
  - Crear nueva categoría (nombre, icono, color, tipo).
  - Editar o eliminar categoría (solo si no tiene transacciones asociadas).
- [ ] Usar iconos de `@expo/vector-icons`.

**Commit sugerido:**
```
feat: implementa gestión de categorías
```

### Fase 6 — Estadísticas simples

- [ ] Implementar `app/(tabs)/stats.tsx`:
  - Total de ingresos del mes.
  - Total de gastos del mes.
  - Balance del mes.
  - Gráfico o barras simples (opcional, sin librerías externas pesadas).

**Commit sugerido:**
```
feat: agrega pantalla de estadísticas mensuales
```

### Fase 7 — Pulido, pruebas y ajustes finales

- [ ] Revisar contrastes y accesibilidad básica.
- [ ] Validar navegación en Android e iOS (o web).
- [ ] Manejar estados vacíos (sin transacciones, sin categorías).
- [ ] Revisar manejo de errores de SQLite.
- [ ] Asegurar que todos los textos estén en español.
- [ ] Actualizar `README.md` del directorio con instrucciones finales.

**Commit sugerido:**
```
polish: ajusta estados vacíos, accesibilidad y manejo de errores
```

---

## 5. Convenciones de código

### TypeScript

- Usa tipos explícitos en props de componentes y retornos de hooks.
- Prefiere `interface` para modelos de dominio.
- Evita `any`.

```ts
// types/transaction.ts
export interface Transaction {
  id: number;
  category_id: number;
  amount: number;
  type: 'income' | 'expense';
  date: string; // ISO 8601: YYYY-MM-DD
  note?: string;
  created_at: string;
  updated_at: string;
}
```

### Estilos

- Usa `StyleSheet.create` para todos los estilos.
- No uses estilos inline salvo para valores dinámicos puntuales.
- Agrupa estilos por componente.

### Nomenclatura

- Archivos de componentes: `PascalCase.tsx`.
- Archivos de hooks: `camelCase.ts`.
- Archivos de utilidades: `camelCase.ts`.
- Funciones: `camelCase`.
- Constantes: `SCREAMING_SNAKE_CASE` o `PascalCase` si son enums.

### Organización de imports

1. React / librerías de terceros.
2. Módulos de Expo.
3. Componentes propios.
4. Hooks propios.
5. Constantes y utilidades.
6. Tipos.

---

## 6. Convenciones de commits

Usa mensajes descriptivos en **español**. Formato:

```
<tipo>: <descripción corta>
```

Tipos permitidos:

- `feat:` nueva funcionalidad.
- `fix:` corrección de bug.
- `chore:` tareas de configuración o mantenimiento.
- `refactor:` cambio de código sin cambiar comportamiento.
- `style:` cambios de formato o estilos.
- `docs:` cambios en documentación.
- `test:` cambios en pruebas.

Ejemplos:

```
feat: agrega formulario de registro de transacciones
fix: corrige cálculo de balance al eliminar ingreso
chore: instala expo-sqlite y configura esquema inicial
```

---

## 7. Notas técnicas importantes

### SQLite

- Usa `expo-sqlite` versión compatible con Expo SDK 54.
- Ejecuta migraciones solo una vez por instalación.
- Usa transacciones para operaciones que afecten múltiples tablas.
- Formato de fechas: `YYYY-MM-DD` para facilitar ordenamiento y filtros.

### Expo Router

- Las rutas dentro de `(tabs)` comparten el layout de navegación inferior.
- Las rutas dinámicas usan corchetes: `[id].tsx`.
- El archivo `_layout.tsx` más cercano define el layout de su rama.

### Estado

- No uses Context ni Redux a menos que sea estrictamente necesario.
- Prefiere hooks personalizados que encapsulen el acceso a SQLite.
- Recarga listas después de crear/editar/eliminar transacciones.

### Rendimiento

- No cargues todas las transacciones históricas si la lista crece mucho; para este MVP, cargar todo es aceptable.
- Usa `FlatList` para listas de más de 20 elementos.

---

## 8. Recursos

- [Expo SDK 54 Docs](https://docs.expo.dev/versions/v54.0.0/)
- [expo-sqlite SDK 54](https://docs.expo.dev/versions/v54.0.0/sdk/sqlite/)
- [Expo Router Docs](https://docs.expo.dev/router/introduction/)
- [React Navigation Bottom Tabs](https://reactnavigation.org/docs/bottom-tab-navigator/)
- [Oinkoin](https://oinkoin.com/) — referencia de UX/UI
