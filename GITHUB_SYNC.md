# Conexión Segura de Repositorios GitHub → Portal de Avances (Aetheris Systems)

El Portal de Avances lee la colección `projects` desde **Cloud Firestore**, de modo que **nunca expones tu código privado ni tokens de GitHub en el navegador**.

## 1. Reglas de Seguridad en Firestore (incluye Administrador)
En Firebase Console → **Firestore Database → Reglas**, usa exactamente estas reglas:

```text
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    function isAdmin() {
      return request.auth != null && (
        request.auth.token.email == 'hectorlamaquina14@gmail.com' ||
        request.auth.token.email == 'alemary17022005@gmail.com' ||
        request.auth.token.email == 'Alemary17022005@gmail.com'
      );
    }

    match /orders/{orderId} {
      allow create: if request.auth != null && request.resource.data.userId == request.auth.uid;
      allow read: if isAdmin() || (request.auth != null && resource.data.userId == request.auth.uid);
      allow update, delete: if isAdmin();
    }

    match /projects/{projectId} {
      allow read: if isAdmin() || (request.auth != null &&
        (resource.data.userId == request.auth.uid || resource.data.clientEmail == request.auth.token.email));
      allow write: if isAdmin();
    }
  }
}
```

## 2. Cómo gestionar todo desde la web (Panel Admin)
Al iniciar sesión con `hectorlamaquina14@gmail.com`, te aparecerá el botón **Admin** en la barra superior:
- **Solicitudes (Cotizaciones)**: Ves todos los pedidos, cambias su estado (`pendiente`, `en revisión`, `aprobado`, `rechazado`) y los conviertes en **Proyecto Activo** en 1 clic.
- **Proyectos Activos**: Ajustas el porcentaje de avance (`0-100%`), etapa, URL de staging y publicas avances en la bitácora que el cliente ve en tiempo real desde su botón **Avances**.
