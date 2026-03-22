# Prompts Iniciales — Historia de Usuario: Añadir Candidato al Sistema

Este fichero documenta los prompts principales utilizados con Cursor (claude-4.6-sonnet) para implementar la historia de usuario **"Añadir Candidato al Sistema"** en el proyecto LTI Talent Tracking System.

---

## Contexto del Proyecto

- **Stack:** React (TypeScript) + Express (TypeScript) + Prisma ORM + PostgreSQL
- **Herramienta IA:** Cursor IDE (claude-4.6-sonnet-medium-thinking)
- **Repositorio base:** https://github.com/LIDR-academy/AI4Devs-lab-ides-202602-Seniors

---

## Ticket 1 — Base de Datos (BD)

**Objetivo:** Definir el modelo de datos `Candidate` y aplicar la migración en PostgreSQL.

**Prompt utilizado:**
```
El proyecto usa Prisma con PostgreSQL. El schema actual solo tiene un modelo User.
Necesito añadir un modelo Candidate con los campos: firstName, lastName, email (único),
phone, address, education, workExperience, cvFilePath, createdAt y updatedAt.
Actualiza el schema.prisma, ejecuta la migración con el nombre "add_candidate_model"
y regenera el cliente Prisma.
```

**Resultado:**
- Modelo `Candidate` añadido a `backend/prisma/schema.prisma`
- Migración aplicada: `20260322232330_add_candidate_model`
- Cliente Prisma regenerado con los tipos del nuevo modelo

---

## Ticket 2 — Backend (API REST)

**Objetivo:** Crear los endpoints para crear y listar candidatos, con soporte de carga de archivos CV.

**Prompt utilizado:**
```
Crea la capa de backend para gestionar candidatos en Express + TypeScript + Prisma.
Necesito:
1. Un controlador (src/controllers/candidateController.ts) con:
   - createCandidate: valida datos, verifica email duplicado, guarda en BD con Prisma,
     retorna 201 con mensaje de confirmación o errores apropiados.
   - getCandidates: devuelve todos los candidatos ordenados por fecha de creación.
2. Un router (src/routes/candidateRoutes.ts) con:
   - POST / : acepta multipart/form-data con multer (campo "cv", solo PDF/DOCX, máx 5MB),
     validaciones con express-validator (firstName, lastName, email obligatorios;
     email con formato válido; teléfono opcional con formato válido).
   - GET / : lista candidatos.
3. Actualiza src/index.ts para:
   - Añadir cors (solo http://localhost:3000), express.json(), express.urlencoded().
   - Servir la carpeta uploads/ como estática en /uploads.
   - Montar el router en /api/candidates.
   - Manejar errores globalmente con JSON.
Las dependencias cors, multer, express-validator y sus tipos ya están instaladas.
```

**Resultado:**
- `backend/src/controllers/candidateController.ts` — lógica de negocio y acceso a BD
- `backend/src/routes/candidateRoutes.ts` — router con multer y validaciones
- `backend/src/index.ts` — actualizado con CORS, middleware y montaje de rutas
- `backend/uploads/` — carpeta para almacenar los CVs subidos

---

## Ticket 3 — Frontend (React)

**Objetivo:** Crear la interfaz de usuario del dashboard del reclutador con formulario de añadir candidato.

**Prompt utilizado:**
```
Crea la interfaz de usuario en React + TypeScript para la historia "Añadir Candidato".
Necesito:
1. Componente Dashboard (src/components/Dashboard.tsx + Dashboard.css):
   - Header con título "LTI — Talent Tracking System" y botón "Añadir Candidato" visible.
   - Tarjeta de estadística con el total de candidatos registrados.
   - Listado de candidatos en grid de tarjetas (avatar con iniciales, nombre, email,
     teléfono, dirección, enlace al CV si existe, fecha de registro).
   - Estado vacío con botón de acción cuando no hay candidatos.
   - Toast de éxito al añadir candidato (desaparece en 5 segundos).
   - Carga de candidatos desde GET http://localhost:3010/api/candidates con axios.

2. Componente CandidateForm (src/components/CandidateForm.tsx + CandidateForm.css):
   - Modal overlay con animación.
   - Campos: firstName*, lastName*, email*, phone, address, education (textarea),
     workExperience (textarea), cv (input file: PDF/DOCX, máx 5 MB).
   - Validación en cliente antes de enviar (campos obligatorios, formato email, formato teléfono, tipo/tamaño de archivo).
   - Envío a POST http://localhost:3010/api/candidates con multipart/form-data y axios.
   - Manejo de errores de servidor: email duplicado (409), error de validación (400),
     error de red, error genérico.
   - Spinner de carga durante el envío.
   - Botones "Cancelar" y "Añadir Candidato".
   - Diseño responsivo compatible con móvil y escritorio.

3. Actualiza App.tsx para renderizar solo Dashboard.
4. Actualiza App.css con reset básico y tipografía del sistema.

Usa un diseño moderno con paleta oscura en el header (#1a1a2e) y acento índigo (#4f46e5).
Axios ya está instalado.
```

**Resultado:**
- `frontend/src/components/Dashboard.tsx` + `Dashboard.css`
- `frontend/src/components/CandidateForm.tsx` + `CandidateForm.css`
- `frontend/src/App.tsx` — actualizado para renderizar el Dashboard
- `frontend/src/App.css` — reset y tipografía base

---

## Notas de Implementación

- El puerto de PostgreSQL se cambió de `5432` a `5433` en `docker-compose.yml` y `backend/.env` para evitar conflicto con otro contenedor activo en la máquina de desarrollo.
- La validación se realiza en dos capas: cliente (React) y servidor (express-validator), garantizando robustez aunque el cliente sea evitado.
- Los archivos CV se almacenan en `backend/uploads/` y son accesibles públicamente via `GET http://localhost:3010/uploads/<nombre-archivo>`.
- La interfaz es totalmente responsiva y funciona en dispositivos móviles y navegadores modernos.
