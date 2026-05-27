## Características

- **Rutas de aprendizaje con IA**: Ingresá un tema y Gemini genera una ruta estructurada con hitos y conceptos clave.
- **Evaluaciones inteligentes**: Al completar una ruta, la app genera un quiz con preguntas multiple-choice sobre el tema.
- **Progreso y estadísticas**: Marcá hitos como completados, seguí tu avance con barras de progreso y revisá estadísticas generales.
- **Bloc de notas**: Tomá y buscá notas de estudio vinculadas a tu progreso.
- **Autenticación local**: Todo protegido con PIN y recuperación por pregunta de seguridad.
- **Almacenamiento local**: Los datos se guardan en SQLite, sin necesidad de backend ni conexión a internet (excepto para generar rutas/evaluaciones con IA).
- **Tema claro/oscuro**: Alternancia entre ambos temas.

## Stack

- React Native 0.81 + Expo 54
- Google Generative AI (Gemini 2.5 Flash)
- SQLite (expo-sqlite)
- React Navigation (native-stack + bottom-tabs)

## Instalación

```bash
npm install
npx expo start
```

## Requisitos

Crear un archivo `.env` en la raíz con tu API key de Google Generative AI: