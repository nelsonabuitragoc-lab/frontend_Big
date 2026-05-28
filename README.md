# VoltGuard - Sistema de Monitoreo Eléctrico en Tiempo Real

<div align="center">

**Plataforma Profesional de Monitoreo y Analítica Eléctrica con Big Data**

[![React](https://img.shields.io/badge/React-19.2.0-61dafb?logo=react)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-7.2.4-646cff?logo=vite)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4.1-38bdf8?logo=tailwind-css)](https://tailwindcss.com/)
[![Licencia](https://img.shields.io/badge/Licencia-MIT-green.svg)](LICENSE)

</div>

---

## Descripción General

VoltGuard es una plataforma moderna y lista para producción de monitoreo y análisis eléctrico, diseñada para el seguimiento en tiempo real, análisis predictivo e informes inteligentes de sistemas eléctricos. Construida con React y potenciada por machine learning, proporciona información completa sobre voltaje, corriente, consumo de energía y métricas de frecuencia.

### Características Principales

- **Monitoreo en Tiempo Real** - Transmisión de datos en vivo mediante WebSocket con reconexión automática
- **Análisis Predictivo** - Pronóstico de consumo de energía potenciado por ML usando Gradient Boosting
- **Alertas Inteligentes** - Detección de anomalías con explicaciones detalladas y recomendaciones
- **Reportes Avanzados** - Informes de consumo personalizables con análisis comparativo
- **Dashboards Interactivos** - Gráficos y visualizaciones hermosas y responsivas
- **UI/UX Profesional** - Tema oscuro moderno optimizado para monitoreo 24/7

---

## Tabla de Contenidos

- [Capturas de Pantalla](#capturas-de-pantalla)
- [Stack Tecnológico](#stack-tecnológico)
- [Primeros Pasos](#primeros-pasos)
  - [Requisitos Previos](#requisitos-previos)
  - [Instalación](#instalación)
  - [Configuración](#configuración)
  - [Ejecutar la Aplicación](#ejecutar-la-aplicación)
- [Estructura del Proyecto](#estructura-del-proyecto)
- [Características](#características)
- [Integración con API](#integración-con-api)
- [Desarrollo](#desarrollo)
- [Build y Despliegue](#build-y-despliegue)
- [Contribuir](#contribuir)
- [Licencia](#licencia)

---

## Capturas de Pantalla

### Dashboard - Monitoreo en Tiempo Real
Seguimiento en vivo de parámetros eléctricos con gráficos interactivos que muestran voltaje, corriente, potencia activa y frecuencia.

### Analítica - Datos Históricos y Alertas
Análisis completo de carga semanal/mensual, registros del sistema y gestión inteligente de alertas.

### Predicciones - Pronósticos con ML
Predicciones de consumo de energía futuro con intervalos de confianza y métricas de validación del modelo.

### Reportes - Analítica Personalizable
Generación de informes detallados de consumo con análisis de costos y comparativas.

---

## Stack Tecnológico

### Tecnologías Core

| Tecnología | Versión | Propósito |
|------------|---------|-----------|
| **React** | 19.2.0 | Framework frontend |
| **Vite** | 7.2.4 | Herramienta de build y servidor dev |
| **Tailwind CSS** | 3.4.1 | Framework CSS utility-first |
| **React Router** | 7.11.0 | Enrutamiento del lado del cliente |
| **Recharts** | 3.6.0 | Visualización de datos |
| **Lucide React** | 0.562.0 | Librería de iconos |

### Herramientas de Desarrollo

- **SWC** - Fast refresh y compilación
- **ESLint** - Calidad de código y linting
- **PostCSS** - Procesamiento de CSS
- **Autoprefixer** - Prefijos CSS de vendors

---

## Primeros Pasos

### Requisitos Previos

Asegúrate de tener instalado lo siguiente:

- **Node.js** >= 18.0.0
- **npm** >= 9.0.0 o **yarn** >= 1.22.0
- **API Backend** ejecutándose en `http://localhost:8000`

### Instalación

1. **Clonar el repositorio**

```bash
git clone <url-del-repositorio>
cd front-big-data
```

2. **Instalar dependencias**

```bash
npm install
# o
yarn install
```

### Configuración

#### URL de la API Backend

La aplicación se conecta a la API backend en `http://localhost:8000/api/sensors` por defecto.

Para cambiar la URL de la API, actualiza la URL base en:
- `src/services/api.js` (línea 3)
- `src/services/websocket.js` (línea 3)

```javascript
// src/services/api.js
const API_BASE_URL = 'http://tu-backend-url:puerto/api/sensors';

// src/services/websocket.js
const WS_URL = 'ws://tu-backend-url:puerto/api/sensors/ws';
```

#### Variables de Entorno (Opcional)

Crea un archivo `.env` en el directorio raíz:

```env
VITE_API_URL=http://localhost:8000/api/sensors
VITE_WS_URL=ws://localhost:8000/api/sensors/ws
```

### Ejecutar la Aplicación

#### Modo Desarrollo

```bash
npm run dev
# o
yarn dev
```

La aplicación estará disponible en `http://localhost:5173`

#### Vista Previa de Producción

```bash
npm run build
npm run preview
# o
yarn build
yarn preview
```

---

## Estructura del Proyecto

```
front-big-data/
├── src/
│   ├── components/          # Componentes UI reutilizables
│   │   ├── Header.jsx       # Encabezado de página con tiempo de sincronización
│   │   ├── MetricCard.jsx   # Tarjetas de visualización de métricas
│   │   ├── Sidebar.jsx      # Barra lateral de navegación
│   │   └── Toast.jsx        # Sistema de notificaciones toast
│   ├── pages/               # Páginas de la aplicación
│   │   ├── Dashboard.jsx    # Monitoreo en tiempo real
│   │   ├── Analytics.jsx    # Analítica histórica y alertas
│   │   ├── Predictions.jsx  # Predicciones ML
│   │   ├── Reports.jsx      # Generación de reportes
│   │   └── Settings.jsx     # Configuración (placeholder)
│   ├── services/            # Capa de servicios
│   │   ├── api.js          # Servicio REST API
│   │   └── websocket.js    # Servicio WebSocket
│   ├── assets/             # Assets estáticos
│   ├── App.jsx             # App principal con enrutamiento
│   ├── main.jsx            # Punto de entrada React
│   └── index.css           # Estilos globales
├── public/                 # Assets públicos
├── package.json           # Dependencias
├── vite.config.js         # Configuración Vite
├── tailwind.config.js     # Tema Tailwind
├── postcss.config.js      # Configuración PostCSS
├── eslint.config.js       # Reglas ESLint
└── index.html             # Punto de entrada HTML
```

---

## Características

### 1. Dashboard en Tiempo Real

**Ubicación:** `src/pages/Dashboard.jsx`

- Conexión WebSocket en vivo para datos eléctricos en tiempo real
- Cuatro tarjetas de métricas clave que muestran:
  - **Voltaje (V)** - Niveles de voltaje actuales
  - **Corriente (A)** - Lecturas de amperaje
  - **Potencia Activa (W)** - Consumo de energía
  - **Frecuencia (Hz)** - Frecuencia eléctrica
- Gráficos interactivos mostrando los últimos 100 puntos de datos
- Preservación de datos históricos
- Indicador de estado de conexión
- Reconexión automática al desconectarse (máx. 5 intentos)

### 2. Analítica y Alertas

**Ubicación:** `src/pages/Analytics.jsx`

- **Análisis de Carga**
  - Gráficos de barras semanal/quincenal/mensual
  - Estadísticas de consumo diario de energía
- **Registros en Vivo**
  - Logs de eventos del sistema en tiempo real
  - Filtrado por búsqueda (más de 1000 registros)
- **Alertas Inteligentes**
  - Detección de anomalías del sistema
  - Explicaciones detalladas con:
    - Por qué ocurrió la alerta
    - Qué significa
    - Recomendaciones accionables
  - Sistema de reconocimiento de alertas
  - Paginación (5 alertas por página)

### 3. Predicciones Potenciadas por ML

**Ubicación:** `src/pages/Predictions.jsx`

- **Pronóstico de Consumo de Energía Futuro**
  - Modelo ML de Gradient Boosting
  - Horizonte de predicción configurable (1-10 minutos)
  - Intervalos de confianza
- **Dos Modos de Visualización**
  - Predicciones Futuras: Valores históricos vs predichos
  - Validación del Modelo: Comparación predicho vs real
- **Métricas del Modelo**
  - Puntuación R²
  - Error Absoluto Medio (MAE)
  - Porcentaje de precisión
- **Características**
  - Exportar predicciones a CSV
  - Reentrenamiento manual del modelo
  - Análisis de ciclos temporales
  - Valores de desfase y estadísticas móviles

### 4. Reportes Personalizables

**Ubicación:** `src/pages/Reports.jsx`

- **Informes de Consumo**
  - Selección flexible de rango de fechas
  - Períodos rápidos: hoy, última semana, último mes
  - Tipos de agregación: horaria, diaria, semanal, mensual
- **Análisis Comparativo**
  - Comparación lado a lado de períodos
  - Identificación de tendencias
- **Estadísticas Incluidas**
  - Consumo total de energía (kWh)
  - Costos estimados
  - Potencia promedio
  - Horarios de carga pico
  - Conteo de anomalías
- **Formatos de Exportación**
  - JSON
  - CSV
- **Resumen Ejecutivo**
  - Insights clave
  - Tendencias y patrones
  - Recomendaciones accionables

### 5. Sistema de Notificaciones Toast

**Ubicación:** `src/components/Toast.jsx`

- Notificaciones de éxito, error e información
- Funcionalidad de auto-cierre
- Diseño limpio y moderno
- UX no intrusiva

---

## Integración con API

### Endpoints REST API

| Endpoint | Método | Descripción |
|----------|--------|-------------|
| `/stats/dashboard` | GET | Estadísticas del dashboard |
| `/readings/latest?limit=N` | GET | Últimas lecturas de sensores |
| `/stats/hourly?hours=N` | GET | Estadísticas por hora |
| `/stats/daily?days=N` | GET | Estadísticas diarias |
| `/alerts?active_only=true&limit=N` | GET | Alertas del sistema |
| `/alerts/{id}/resolve` | PATCH | Resolver alerta |
| `/anomalies?limit=N` | GET | Detección de anomalías |
| `/predictions/future?steps=N` | GET | Predicciones futuras |
| `/predictions/validation` | GET | Datos de validación del modelo |
| `/reports/consumption` | POST | Generar reporte de consumo |
| `/reports/comparative` | POST | Generar reporte comparativo |
| `/ml/retrain` | POST | Reentrenar modelo ML |

### Conexión WebSocket

**Endpoint:** `ws://localhost:8000/api/sensors/ws`

- Transmisión de datos de sensores en tiempo real
- Auto-reconexión con backoff exponencial
- Patrón de listener para suscripción de datos

**Ejemplo de Uso:**

```javascript
import { connectWebSocket, addListener, removeListener } from './services/websocket';

// Conectar
connectWebSocket();

// Agregar listener
const handleData = (data) => {
  console.log('Recibido:', data);
};
addListener(handleData);

// Remover listener
removeListener(handleData);
```

---

## Desarrollo

### Calidad de Código

**Linting:**

```bash
npm run lint
# o
yarn lint
```

**Auto-corregir Problemas:**

```bash
npm run lint -- --fix
# o
yarn lint --fix
```

### Guías de Estilo

- Usa clases utilitarias de **Tailwind CSS**
- Tema oscuro personalizado definido en `tailwind.config.js`
- Paleta de colores:
  - `dark-bg`: #0a0e27
  - `dark-card`: #141b2d
  - `dark-border`: #1f2937
  - `dark-hover`: #1e293b

### Desarrollo de Componentes

- Sigue el patrón de componentes funcionales con hooks
- Usa PropTypes o TypeScript para verificación de tipos (recomendado)
- Mantén los componentes pequeños y enfocados
- Extrae lógica reutilizable en hooks personalizados

---

## Build y Despliegue

### Build de Producción

```bash
npm run build
# o
yarn build
```

La salida estará en el directorio `dist/`.

### Vista Previa del Build de Producción

```bash
npm run preview
# o
yarn preview
```

### Opciones de Despliegue

1. **Hosting Estático** (Netlify, Vercel, GitHub Pages)
   - Despliega la carpeta `dist/`
   - Configura variables de entorno para URLs de API

2. **Docker**
   ```dockerfile
   FROM node:18-alpine
   WORKDIR /app
   COPY package*.json ./
   RUN npm install
   COPY . .
   RUN npm run build
   FROM nginx:alpine
   COPY --from=0 /app/dist /usr/share/nginx/html
   ```

3. **AWS S3 + CloudFront**
   - Sube `dist/` al bucket de S3
   - Configura la distribución de CloudFront
   - Habilita enrutamiento SPA

---

## Optimización de Rendimiento

- **Vite + SWC** para builds rápidos y hot module replacement
- **Code splitting** via lazy loading de React Router
- **Re-renders eficientes** con optimización de hooks de React
- **Pooling de conexión WebSocket** para datos en tiempo real
- **Limitación de datos de gráficos** (últimos 100 puntos) para prevenir saturación de memoria

---

## Compatibilidad de Navegadores

- Chrome/Edge (últimas 2 versiones)
- Firefox (últimas 2 versiones)
- Safari (últimas 2 versiones)
- Navegadores móviles (iOS Safari, Chrome Mobile)

---

## Solución de Problemas

### Problemas Comunes

**La conexión WebSocket falla:**
- Asegúrate de que el backend esté ejecutándose en `http://localhost:8000`
- Verifica la configuración CORS en el backend
- Revisa la configuración del firewall

**Los gráficos no se renderizan:**
- Limpia el caché del navegador
- Asegúrate de que el formato de datos coincida con la estructura esperada
- Revisa la consola en busca de errores

**El build falla:**
- Elimina `node_modules/` y reinstala: `npm install`
- Limpia el caché de Vite: `rm -rf node_modules/.vite`
- Actualiza Node.js a la última versión LTS

---

## Contribuir

¡Las contribuciones son bienvenidas! Por favor sigue estos pasos:

1. Haz fork del repositorio
2. Crea una rama de feature: `git checkout -b feature/tu-feature`
3. Commitea tus cambios: `git commit -m 'Agregar alguna feature'`
4. Push a la rama: `git push origin feature/tu-feature`
5. Abre un pull request

### Estándares de Código

- Sigue las reglas de ESLint
- Escribe mensajes de commit significativos
- Agrega comentarios para lógica compleja
- Prueba exhaustivamente antes de enviar

---

## Licencia

Este proyecto está licenciado bajo la Licencia MIT - consulta el archivo [LICENSE](LICENSE) para más detalles.

