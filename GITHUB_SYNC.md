# Conexión Segura de Repositorios GitHub → Portal de Avances (Aetheris Systems)

El Portal de Avances lee la colección `projects` desde **Cloud Firestore**, de modo que **nunca expones tu código privado ni tokens de GitHub en el navegador**.

## 1. Reglas recomendadas en Firestore
En Firebase Console → **Firestore Database → Reglas**, usa:

```text
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /orders/{orderId} {
      allow create: if request.auth != null && request.resource.data.userId == request.auth.uid;
      allow read: if request.auth != null && resource.data.userId == request.auth.uid;
    }

    match /projects/{projectId} {
      allow read: if request.auth != null &&
        (resource.data.userId == request.auth.uid || resource.data.clientEmail == request.auth.token.email);
    }
  }
}
```

## 2. Cómo registrar un proyecto para un cliente
En Firestore (`projects`), crea un documento con el ID del proyecto (ej. `cliente-alpha`) y estos campos:
- `clientEmail`: `"cliente@empresa.com"` (el correo con el que entra en Google o Correo)
- `name`: `"Suite Contable Personalizada - Alpha"`
- `stage`: `"02 · DESARROLLO CORE"`
- `progress`: `45` (número del `0` al `100`)
- `repoLabel`: `"aetheris-private/alpha-suite"` (solo texto informativo)
- `previewUrl`: `"https://staging-alpha.pages.dev"` (opcional)
- `updates`: array de objetos `{ title, detail, date, commit }`

## 3. Automatización opcional con GitHub Actions (cuando haces `git push`)
En el repositorio privado del cliente puedes añadir `.github/workflows/aetheris-progress.yml` usando un **GitHub Secret** (`FIREBASE_SERVICE_ACCOUNT`) para agregar automáticamente cada commit al array `updates` en Firestore sin intervención manual.
