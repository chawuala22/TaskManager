# TaskManager - Aplicación de Gestión de Tareas

Aplicación móvil híbrida desarrollada con Angular e Ionic para gestión de tareas con funcionalidad offline mediante almacenamiento local.

## Requisitos de Ejecución

- **Node.js**: v18.0.0 o superior
- **npm**: v9.0.0 o superior
- **Ionic CLI**: v7.0.0 o superior
- **Angular CLI**: v17.0.0 o superior
- **Android Studio** (para generar APK)
- **Java JDK** v11 o superior (para generar APK)

## Instalación y Ejecución Local

1. **Clonar el repositorio**
   ```bash
   git clone <repository-url>
   cd TaskManager
   ```

2. **Instalar dependencias**
   ```bash
   npm install
   ```

3. **Ejecutar en modo desarrollo**
   ```bash
   npm start
   ```
   La aplicación estará disponible en `http://localhost:8100/`

4. **Deshabilitar analytics de Angular (opcional)**
   ```bash
   ng analytics disable
   ```

## Estructura del Proyecto

```
src/
├── app/
│   ├── components/
│   │   └── task-modal/          # Modal para crear/editar tareas
│   ├── models/
│   │   └── task.model.ts        # Modelo de datos de Task
│   ├── services/
│   │   ├── storage.service.ts   # Servicio de almacenamiento local
│   │   └── task.service.ts      # Lógica de negocio de tareas
│   ├── home/                    # Página principal con lista de tareas
│   ├── app.routes.ts            # Configuración de rutas
│   └── app.component.ts         # Componente raíz
├── assets/                      # Archivos estáticos
├── environments/                # Configuración de entornos
├── theme/                       # Variables de tema
└── main.ts                      # Punto de entrada
```

## Decisiones Técnicas

### Storage Elegido: Ionic Storage

**Razón de elección:**
- **Simplicidad**: Ionic Storage proporciona una API simple y consistente que abstrae la complejidad del almacenamiento del navegador
- **Compatibilidad**: Funciona automáticamente con IndexedDB, WebSQL y localStorage según las capacidades del navegador
- **Persistencia**: Ofrece persistencia de datos robusta para aplicaciones offline
- **Integración**: Se integra perfectamente con el ecosistema Ionic/Angular
- **Performance**: Mejor rendimiento que localStorage puro para grandes cantidades de datos

### Patrón de Arquitectura: Feature-Based + Services

**Razón de elección:**
- **Organización**: Los componentes y servicios están organizados por características (tasks)
- **Escalabilidad**: Facilita la adición de nuevas funcionalidades sin afectar el código existente
- **Mantenibilidad**: Código más limpio y fácil de mantener
- **Reutilización**: Los servicios pueden ser reutilizados en diferentes componentes

### Manejo de Estado: Services con RxJS

**Razón de elección:**
- **Simplicidad**: Para esta aplicación, un enfoque basado en services es suficiente y más simple que NgRx
- **Reactivo**: Uso de Observables para manejar cambios de estado de manera reactiva
- **Performance**: Menor overhead que soluciones de state management más complejas
- **Aprendizaje**: Curva de aprendizaje más suave para desarrolladores

## Funcionalidades Implementadas

### Funcionalidades Mínimas

1. **Crear tareas**
   - Campos: título, descripción, estado, fecha de vencimiento
   - Auditoría: created_at, updated_at, created_by

2. **Modificar tareas**
   - Edición completa de todos los campos
   - Actualización automática de updated_at

3. **Eliminar tareas (lógica)**
   - Las tareas se marcan como eliminadas (isDeleted: true)
   - No se eliminan físicamente de la base de datos

4. **Ver listado de tareas**
   - Filtros por estado: Todas, Pendientes, Completadas, Pospuestas
   - Búsqueda por título y descripción

5. **Cambiar estado**
   - Pendiente → Completada
   - Pendiente → Pospuesta
   - Cambios rápidos desde la lista de tareas

6. **Vista "Próximas a vencer"**
   - Muestra tareas con fecha de vencimiento en las próximas 48 horas
   - Indicador visual de tareas vencidas
   - Badge con contador de tareas próximas a vencer

### Características Adicionales

- **Interfaz moderna** con componentes Ionic
- **Diseño responsivo** para diferentes tamaños de pantalla
- **Indicadores visuales** de estado y vencimiento
- **Modal interactivo** para creación/edición de tareas
- **Validación** de campos obligatorios

## Generación de APK Android

### Pasos para generar el APK

**NOTA IMPORTANTE:** Antes de construir, asegúrate de deshabilitar el analytics de Angular:
```bash
ng analytics disable
```

1. **Construir el proyecto para producción**
   ```bash
   ng build --configuration production
   ```
   Si tienes problemas con el prompt de analytics, usa:
   ```bash
   ng build --configuration production --disable-analytics
   ```

2. **Sincronizar con Capacitor**
   ```bash
   npx cap sync android
   ```

3. **Abrir el proyecto en Android Studio**
   ```bash
   npx cap open android
   ```

4. **Generar APK desde Android Studio**
   - En Android Studio: Build → Build Bundle(s) / APK(s) → Build APK(s)
   - El APK se generará en `android/app/build/outputs/apk/debug/`

### Alternativa: Generar APK desde línea de comandos

```bash
# Asegurarse de tener Android SDK configurado
cd android
./gradlew assembleDebug
# En Windows:
gradlew.bat assembleDebug
```

### Requisitos previos para generar APK

- **Android Studio** instalado
- **Java JDK 11** o superior configurado
- **Android SDK** instalado con las herramientas de build
- **Variables de entorno** configuradas (JAVA_HOME, ANDROID_HOME)

## Criterio "Próximas a Vencer"

**Definición:** Se consideran "próximas a vencer" las tareas que:
- Tienen una fecha de vencimiento (due_date) definida
- La fecha de vencimiento es dentro de las próximas 48 horas
- No están completadas

**Ejemplos:**
- Tarea con due_date: 2026-07-07 10:00 (hoy: 2026-07-05 10:00) → **Próxima a vencer**
- Tarea con due_date: 2026-07-10 10:00 (hoy: 2026-07-05 10:00) → **No próxima a vencer**
- Tarea completada → **No se muestra** aunque tenga due_date próximo
- Tarea sin due_date → **No se muestra**

## Capturas de Flujo

### Flujo Principal

1. **Inicio**: La aplicación muestra la lista de tareas vacía o con tareas existentes
2. **Crear tarea**: Usuario presiona el botón "+" → Se abre modal → Completa campos → Presiona "Crear"
3. **Ver tarea**: Las tareas se muestran en tarjetas con información completa
4. **Editar tarea**: Usuario presiona "Editar" → Se abre modal con datos → Modifica → Presiona "Actualizar"
5. **Cambiar estado**: Usuario presiona "Completar" o "Pospuesta" → Estado se actualiza inmediatamente
6. **Eliminar tarea**: Usuario presiona "Eliminar" → Tarea se marca como eliminada (desaparece de la vista)
7. **Filtrar**: Usuario selecciona filtro → Lista se actualiza según el filtro
8. **Buscar**: Usuario escribe en búsqueda → Lista se filtra por texto
9. **Próximas a vencer**: Usuario presiona ícono de calendario → Vista cambia a tareas próximas

## Tecnologías Utilizadas

- **Frontend**: Angular 20.3.25
- **Framework UI**: Ionic 8.0.0
- **Lenguaje**: TypeScript 5.9.0
- **Storage**: Ionic Storage (IndexedDB/WebSQL/localStorage)
- **Build**: Angular CLI
- **Mobile**: Capacitor 8.4.1
- **Icons**: Ionicons 7.0.0

## Estado de Validación

- **Build de producción**: EXITOSO (`ng build --configuration production`)
- **Servidor de desarrollo**: Funcionando en `http://localhost:4200/`
- **Plataforma Android**: Configurada y sincronizada (`npx cap sync android`)
- **Código fuente**: Completo, modular y tipado
- **APK**: **Requiere Java JDK y Android Studio** instalados en el entorno local para generarse

## Notas Adicionales

- La aplicación funciona completamente offline
- Los datos se persisten localmente en el dispositivo
- No requiere conexión a internet para funcionar
- La aplicación es responsive y se adapta a diferentes tamaños de pantalla
- Se siguen las mejores prácticas de Angular e Ionic

## Troubleshooting

### Problemas comunes

1. **Error al instalar dependencias**
   - Solución: Eliminar `node_modules` y `package-lock.json`, luego ejecutar `npm install`

2. **Error al construir proyecto**
   - Solución: Asegurarse de tener Node.js v18+ y Angular CLI v17+

3. **Error al generar APK: JAVA_HOME is not set**
   - Solución: Instalar Java JDK 11 o superior y configurar la variable de entorno `JAVA_HOME`
   - Ejemplo en Windows:
     ```powershell
     [System.Environment]::SetEnvironmentVariable("JAVA_HOME", "C:\Program Files\Java\jdk-11", "User")
     ```

4. **Error al generar APK: Android Studio no encontrado**
   - Solución: Instalar Android Studio y configurar `ANDROID_HOME` apuntando al Android SDK

5. **Problemas con Ionic Storage**
   - Solución: Limpiar el almacenamiento del navegador y recargar la aplicación

## Autor

Desarrollado como prueba técnica para desarrollador Frontend (Angular + Ionic)

## Licencia

Este proyecto fue desarrollado para fines de evaluación técnica.
