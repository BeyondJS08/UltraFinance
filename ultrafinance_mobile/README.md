# UltraFinance Mobile

Aplicación móvil de finanzas personales construida con **React Native + Expo SDK 54**.

Este directorio contiene el código fuente completo de UltraFinance. La app permite registrar gastos e ingresos de forma rápida, organizarlos por categorías y visualizar el balance mensual, con persistencia local mediante SQLite.

> Consulta `AGENTS.md` para la guía completa de desarrollo, fases y convenciones del proyecto.

---

## Requisitos

- Node.js 18+
- npm o yarn
- Expo CLI
- Android Studio / Xcode / Expo Go (para ejecutar la app)

---

## Instalación

```bash
# Desde la raíz del repositorio
cd ultrafinance_mobile

# Instalar dependencias
npm install

# Instalar dependencias nativas de Expo
npx expo install expo-sqlite
```

---

## Ejecución

```bash
# Iniciar el servidor de desarrollo
npx expo start
```

Opciones disponibles en la terminal:

- Presiona `a` para abrir en emulador Android.
- Presiona `i` para abrir en simulador iOS.
- Escanea el código QR con **Expo Go** en tu dispositivo físico.
- Presiona `w` para abrir en navegador web (limitado).

---

## Scripts disponibles

| Script | Descripción |
|--------|-------------|
| `npm start` | Inicia el servidor de Expo. |
| `npm run android` | Inicia Expo orientado a Android. |
| `npm run ios` | Inicia Expo orientado a iOS. |
| `npm run web` | Inicia Expo orientado a web. |
| `npm run lint` | Ejecuta ESLint. |

---

## Estructura del proyecto

```
ultrafinance_mobile/
├── app/                 # Rutas de Expo Router
├── components/          # Componentes reutilizables
├── hooks/               # Hooks personalizados
├── db/                  # Esquema y queries de SQLite
├── constants/           # Colores, tipografía y valores por defecto
├── types/               # Tipos de TypeScript
└── utils/               # Utilidades (formateo, fechas)
```

---

## Funcionalidades

- **Dashboard**: balance actual, resumen del mes y acceso rápido.
- **Registro rápido**: añade gastos o ingresos con categoría, monto, fecha y nota.
- **Historial**: lista cronológica de todas las transacciones.
- **Detalle**: edita o elimina una transacción existente.
- **Categorías**: gestiona categorías personalizadas con icono y color.
- **Estadísticas**: ingresos, gastos y balance del mes.

---

## Documentación relevante

- [Expo SDK 54](https://docs.expo.dev/versions/v54.0.0/)
- [expo-sqlite](https://docs.expo.dev/versions/v54.0.0/sdk/sqlite/)
- [Expo Router](https://docs.expo.dev/router/introduction/)
