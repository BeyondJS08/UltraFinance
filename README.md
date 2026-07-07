# UltraFinance

Aplicación móvil de **finanzas personales** desarrollada con **React Native + Expo SDK 54**.

UltraFinance permite registrar gastos e ingresos de forma rápida, organizarlos por categorías y visualizar el estado financiero del mes. Está inspirada en la experiencia de uso de aplicaciones como **Oinkoin**: interfaz limpia, acciones al alcance del pulgar y registro mínimo de fricción.

> **Idioma de la aplicación:** Español  
> **Objetivo:** Reproducir el flujo principal de una app de finanzas personales con una funcionalidad central bien definida: el registro rápido de transacciones.

---

## Stack tecnológico

| Capa | Tecnología |
|------|-----------|
| Framework | React Native + Expo SDK 54 |
| Navegación | Expo Router (file-based routing) |
| Estado | React Hooks (`useState`, `useEffect`, `useCallback`) |
| Persistencia | SQLite local (`expo-sqlite`) |
| Lenguaje | TypeScript |
| Estilos | StyleSheet + tema propio en morados |
| Iconos | `@expo/vector-icons` |

---

## Características principales

- **Dashboard** con balance actual y resumen del mes.
- **Registro rápido** de gastos e ingresos con categoría, monto, fecha y nota opcional.
- **Historial** cronológico de transacciones con indicador visual de tipo.
- **Detalle de transacción** para editar o eliminar un movimiento.
- **Gestión de categorías** con icono y color asociado.
- **Estadísticas simples** de ingresos vs. gastos.
- **Persistencia local** con SQLite; los datos sobreviven al cerrar la app.

---

## Estructura del repositorio

```
UltraFinance/
├── README.md                     # Este archivo
├── ultrafinance_mobile/          # Código fuente de la app
│   ├── AGENTS.md                 # Guía de desarrollo para agentes
│   ├── README.md                 # Instrucciones de ejecución
│   ├── app/                      # Rutas de Expo Router
│   ├── components/               # Componentes reutilizables
│   ├── hooks/                    # Hooks personalizados
│   ├── db/                       # Esquema y queries de SQLite
│   ├── constants/                # Colores, tipografía, valores por defecto
│   └── types/                    # Tipos de TypeScript
```

---

## Cómo ejecutar la app

```bash
# 1. Entrar al directorio de la app
cd ultrafinance_mobile

# 2. Instalar dependencias
npm install

# 3. Iniciar el servidor de desarrollo
npx expo start
```

Luego escanea el código QR con **Expo Go** o ejecuta en emulador/simulador.

---

## Criterios del proyecto

- Navegación funcional entre pantallas mediante **Expo Router**.
- Interfaz con **tonalidades moradas**, respetando la tipografía y distribución de referencia de Oinkoin.
- Manejo de estado con **React Hooks**.
- Consumo y persistencia de datos con **SQLite**.
- Commits descriptivos que reflejen el avance por fases.
- No se busca replicar la app completa, sino reproducir su flujo principal y su funcionalidad central.

---

## Referencias

- [Oinkoin](https://oinkoin.com/) — inspiración de UX/UI.
- [Expo Documentation](https://docs.expo.dev/versions/v54.0.0/)
- [expo-sqlite](https://docs.expo.dev/versions/v54.0.0/sdk/sqlite/)
