# flux

Aplicacion base en React + Vite + TypeScript con Firebase Authentication.

## Stack

- React 19
- Vite
- TypeScript
- Tailwind CSS
- React Router
- Firebase Auth

## Autenticacion incluida

- Inicio de sesion con Google
- Inicio de sesion con email y contrasena
- Registro con email y contrasena
- Rutas protegidas para usuarios autenticados

## Primeros pasos

1. Instala dependencias:

   ```bash
   npm install
   ```

2. Crea tu archivo de entorno local a partir del ejemplo:

   ```bash
   copy .env.example .env.local
   ```

3. Completa en `.env.local` las credenciales de tu proyecto Firebase.

4. En Firebase Console habilita estos proveedores en Authentication:
   - Google
   - Email/Password

5. Levanta la app:

   ```bash
   npm run dev
   ```

## Variables de entorno

```env
VITE_FIREBASE_API_KEY=tu_api_key
VITE_FIREBASE_AUTH_DOMAIN=tu_proyecto.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=tu_proyecto
VITE_FIREBASE_STORAGE_BUCKET=tu_proyecto.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=tu_messaging_sender_id
VITE_FIREBASE_APP_ID=tu_app_id
```

## Scripts

- `npm run dev`: servidor de desarrollo
- `npm run build`: build de produccion
- `npm run preview`: vista previa del build
- `npm run check`: verificacion de TypeScript
