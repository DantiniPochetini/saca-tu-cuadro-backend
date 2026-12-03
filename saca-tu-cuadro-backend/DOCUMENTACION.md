# Saca Tu Cuadro - Backend

Documento técnico completo para que cualquier programador entienda el proyecto de principio a fin.

---

## 1. Que es este proyecto

API REST para gestionar retos y ranking de equipos de futbol 6 (tambien llamado "cuadro").
Permite registrar jugadores, crear equipos, unir jugadores por codigo de invitacion, lanzar retos
entre equipos, aceptar/rechazar retos, reportar y confirmar marcadores, y calcular un ranking con
puntos y rangos.

Es un backend puro (no sirve HTML). Se consume desde un frontend (React/Vite en localhost:5173 o
localhost:3000) o desde Postman.

---

## 2. Stack tecnologico

| Componente        | Version / Detalle                                  |
|-------------------|----------------------------------------------------|
| Lenguaje          | Java 24                                            |
| Framework         | Spring Boot 3.4.5                                  |
| Build             | Maven (wrapper `mvnw` / `mvnw.cmd`)                |
| Persistencia      | Spring Data JPA + Hibernate                        |
| Base de datos     | PostgreSQL (base `sacatucuadro`, puerto 5432)      |
| Validacion        | Jakarta Bean Validation (@Valid, @NotBlank, etc.)  |
| Seguridad         | Spring Security + BCrypt (solo hash de password)   |
| Servidor          | Tomcat embebido, puerto 8080                       |

> Nota: Spring Boot 3.4.x soporta oficialmente hasta Java 23. El proyecto compila y corre con Java 24,
> pero si aparece un problema raro de compatibilidad, considerar bajar a Java 23 o subir Spring Boot 3.5+.

---

## 3. Requisitos previos

1. JDK 24 (o 23) instalado: `java -version`.
2. PostgreSQL corriendo en `localhost:5432`.
3. Base de datos `sacatucuadro` creada.
4. Esquema de tablas ya creado (ver seccion 7). El proyecto usa `ddl-auto=validate`, por lo que
   **Hibernate NO crea las tablas**: solo valida que existan y coincidan.

---

## 4. Como ejecutar

Desde la carpeta donde esta `pom.xml`:

```powershell
# Compilar
.\mvnw.cmd -DskipTests compile

# Ejecutar
.\mvnw.cmd spring-boot:run

# O generar el jar y ejecutarlo
.\mvnw.cmd -DskipTests package
java -jar target\saca-tu-cuadro-backend-0.0.1-SNAPSHOT.jar
```

La API queda en `http://localhost:8080`.

Tambien se puede ejecutar desde IntelliJ con la clase `SacaTuCuadroBackendApplication`.

---

## 5. Configuracion (`src/main/resources/application.properties`)

```properties
spring.application.name=saca-tu-cuadro
server.port=8080

spring.datasource.url=jdbc:postgresql://localhost:5432/sacatucuadro
spring.datasource.username=postgres
spring.datasource.password=191226

spring.jpa.hibernate.ddl-auto=validate
spring.jpa.show-sql=true
spring.jpa.properties.hibernate.format_sql=true
```

Consideraciones:

- `ddl-auto=validate`: si el esquema no coincide exactamente, la app falla al arrancar.
- La contrasena esta en texto plano en el archivo. Para produccion mover a variables de entorno o
  `application-prod.properties`.
- `spring.jpa.open-in-view` no esta definido, por lo que usa el valor por defecto `true`. Esto permite
  que los DTOs lean relaciones LAZY durante la peticion web. Si algun dia se desactiva, los DTOs deben
  construirse dentro de una transaccion o usando fetch joins.

---

## 6. Estructura del proyecto

```
saca-tu-cuadro-backend/
  pom.xml
  mvnw / mvnw.cmd
  src/main/java/com/sacatucuadro/saca_tu_cuadro_backend/
    SacaTuCuadroBackendApplication.java   -> main de Spring Boot
    config/
      SecurityConfig.java                 -> seguridad, CORS, BCrypt
    controller/
      AuthController.java                 -> registro y login
      EquipoController.java               -> crear/listar equipos y miembros
      RetoController.java                 -> crear/aceptar/rechazar/listar retos
      PartidoController.java              -> reportar/confirmar marcador
      RankingController.java              -> ranking de equipos
    service/
      UsuarioService.java                 -> logica de usuarios
      EquipoService.java                  -> logica de equipos
      RetoService.java                    -> logica de retos
      PartidoRankingService.java          -> marcadores, puntos y ranking
    repository/
      UsuarioRepository.java
      EquipoRepository.java
      RetoRepository.java
      MiembroEquipoRepository.java
      PartidoRepository.java
    model/
      entity/                             -> Entidades JPA (tablas)
        Usuario.java
        Equipo.java
        Reto.java
        MiembroEquipo.java
        Partido.java
      enums/                              -> Enumeraciones
        PosicionPreferida.java
        ApuestaCancha.java
        RangoEquipo.java
        EstadoReto.java
        RolEquipo.java
        EstadoMiembro.java
    dto/
      request/                            -> JSON de entrada
        LoginRequest.java
        RegistroUsuarioRequest.java
        CrearEquipoRequest.java
        UnirseEquipoRequest.java
        CrearRetoRequest.java
        ReportarMarcadorRequest.java
      response/                           -> JSON de salida
        EquipoResponse.java
        RetoResponse.java
        PartidoResponse.java
        MiembroEquipoResponse.java
        RankingEquipoResponse.java
    exception/
      BusinessException.java              -> errores de regla de negocio (400)
      ResourceNotFoundException.java      -> no encontrado (404)
      GlobalExceptionHandler.java         -> manejo central de errores
  src/main/resources/application.properties
  src/test/java/.../SacaTuCuadroBackendApplicationTests.java
```

Arquitectura en capas:

```
Controller (HTTP) -> Service (logica + transacciones) -> Repository (JPA) -> PostgreSQL
```

Los controllers **no** devuelven entidades en los endpoints criticos: devuelven DTOs de respuesta.
Esto evita problemas de serializacion de relaciones LAZY de Hibernate (ver seccion 12).

---

## 7. Base de datos

### 7.1 Diagrama de relaciones (conceptual)

```
Usuario 1 --- N Equipo (como capitan)
Usuario 1 --- N MiembroEquipo N --- 1 Equipo
Equipo  1 --- N Reto (como retador)
Equipo  1 --- N Reto (como retado)
Reto    1 --- 1 Partido
Usuario 1 --- N Partido (como reportadoPor)
```

### 7.2 Tipos ENUM de PostgreSQL

Hibernate espera tipos enum nativos de PostgreSQL con estos nombres exactos:

```sql
CREATE TYPE rango_equipo AS ENUM ('BRONCE', 'PLATA', 'ORO', 'DIAMANTE');
CREATE TYPE apuesta_cancha AS ENUM ('CINCUENTA_CINCUENTA', 'PERDEDOR_PAGA', 'GANADOR_PAGA');
CREATE TYPE estado_reto AS ENUM ('PENDIENTE', 'ACEPTADO', 'RECHAZADO', 'FINALIZADO', 'CANCELADO');
CREATE TYPE rol_equipo AS ENUM ('CAPITAN', 'JUGADOR');
CREATE TYPE estado_miembro AS ENUM ('ACTIVO', 'PENDIENTE');
```

### 7.3 DDL de tablas (equivalente al mapeo JPA)

```sql
CREATE TABLE usuarios (
    id                  BIGSERIAL PRIMARY KEY,
    nombre              VARCHAR(100) NOT NULL,
    apodo               VARCHAR(50)  NOT NULL,
    email               VARCHAR(150) NOT NULL UNIQUE,
    password_hash       VARCHAR(255) NOT NULL,
    posicion_preferida  VARCHAR(30)  NOT NULL,   -- se guarda como texto, NO es enum de Postgres
    distrito            VARCHAR(80)  NOT NULL,
    telefono            VARCHAR(20),
    creado_en           TIMESTAMP    NOT NULL
);

CREATE TABLE equipos (
    id                 BIGSERIAL PRIMARY KEY,
    nombre             VARCHAR(80) NOT NULL UNIQUE,
    escudo_url         TEXT,
    codigo_invitacion  VARCHAR(20) NOT NULL UNIQUE,
    capitan_id         BIGINT      NOT NULL REFERENCES usuarios(id),
    puntos             INTEGER     NOT NULL DEFAULT 1000,
    rango              rango_equipo NOT NULL DEFAULT 'BRONCE',
    partidos_jugados   INTEGER     NOT NULL DEFAULT 0,
    victorias          INTEGER     NOT NULL DEFAULT 0,
    empates            INTEGER     NOT NULL DEFAULT 0,
    derrotas           INTEGER     NOT NULL DEFAULT 0,
    zona_habitual      VARCHAR(80) NOT NULL,
    creado_en          TIMESTAMP   NOT NULL
);

CREATE TABLE retos (
    id                 BIGSERIAL PRIMARY KEY,
    equipo_retador_id  BIGINT NOT NULL REFERENCES equipos(id),
    equipo_retado_id   BIGINT NOT NULL REFERENCES equipos(id),
    fecha_partido      TIMESTAMP NOT NULL,
    cancha             VARCHAR(120) NOT NULL,
    apuesta            apuesta_cancha NOT NULL DEFAULT 'CINCUENTA_CINCUENTA',
    mensaje            TEXT,
    estado             estado_reto NOT NULL DEFAULT 'PENDIENTE',
    creado_en          TIMESTAMP NOT NULL
);

CREATE TABLE miembros_equipo (
    id          BIGSERIAL PRIMARY KEY,
    equipo_id   BIGINT NOT NULL REFERENCES equipos(id),
    usuario_id  BIGINT NOT NULL REFERENCES usuarios(id),
    rol         rol_equipo NOT NULL DEFAULT 'JUGADOR',
    estado      estado_miembro NOT NULL DEFAULT 'ACTIVO',
    unido_en    TIMESTAMP NOT NULL,
    CONSTRAINT uq_miembro_equipo UNIQUE (equipo_id, usuario_id)
);

CREATE TABLE partidos (
    id                      BIGSERIAL PRIMARY KEY,
    reto_id                 BIGINT NOT NULL UNIQUE REFERENCES retos(id),
    goles_retador           INTEGER NOT NULL DEFAULT 0,
    goles_retado            INTEGER NOT NULL DEFAULT 0,
    reportado_por_id        BIGINT REFERENCES usuarios(id),
    confirmado_por_retador  BOOLEAN NOT NULL DEFAULT FALSE,
    confirmado_por_retado   BOOLEAN NOT NULL DEFAULT FALSE,
    variacion_retador       INTEGER NOT NULL DEFAULT 0,
    variacion_retado        INTEGER NOT NULL DEFAULT 0,
    finalizado              BOOLEAN NOT NULL DEFAULT FALSE,
    actualizado_en          TIMESTAMP NOT NULL
);
```

> Importante: `posicion_preferida` es `VARCHAR(30)` porque en la entidad usa
> `@Enumerated(EnumType.STRING)` sin `columnDefinition`. Los demas enums si usan tipos nativos
> (`@JdbcTypeCode(SqlTypes.NAMED_ENUM)` + `columnDefinition`).

---

## 8. Enumeraciones

| Enum                | Valores                                                                 |
|---------------------|-------------------------------------------------------------------------|
| `PosicionPreferida` | `ARQUERO`, `DEFENSA`, `MEDIO`, `DELANTERO`                              |
| `ApuestaCancha`     | `CINCUENTA_CINCUENTA`, `PERDEDOR_PAGA`, `GANADOR_PAGA`                  |
| `RangoEquipo`       | `BRONCE`, `PLATA`, `ORO`, `DIAMANTE`                                    |
| `EstadoReto`        | `PENDIENTE`, `ACEPTADO`, `RECHAZADO`, `FINALIZADO`, `CANCELADO`         |
| `RolEquipo`         | `CAPITAN`, `JUGADOR`                                                    |
| `EstadoMiembro`     | `ACTIVO`, `PENDIENTE`                                                   |

### Rangos por puntos (`RangoEquipo.desdePuntos`)

| Puntos        | Rango    |
|---------------|----------|
| >= 1900       | DIAMANTE |
| >= 1500       | ORO      |
| >= 1200       | PLATA    |
| < 1200        | BRONCE   |

Todo equipo nuevo arranca con **1000 puntos** (BRONCE).

---

## 9. Reglas de negocio

### 9.1 Usuarios / Auth

- `registrar`: el email debe ser unico. La contrasena se guarda con **BCrypt** (nunca en texto plano).
  La entidad `Usuario` oculta `passwordHash` del JSON con `@JsonIgnore`.
- `login`: busca por email y valida el password con BCrypt. No genera token: devuelve el usuario.
- No hay JWT ni sesiones. Todos los endpoints estan abiertos (ver seccion 11).

### 9.2 Equipos

- Crear equipo:
  - El nombre debe ser unico sin distinguir mayusculas/minusculas.
  - El capitan debe existir.
  - **Un jugador puede ser capitan de un maximo de 3 equipos** (regla agregada).
  - Se genera un `codigoInvitacion` unico de 8 caracteres (UUID en mayusculas).
  - El capitan se registra automaticamente como miembro `CAPITAN` / `ACTIVO`.
- Unirse a equipo:
  - Se busca por `codigoInvitacion` (se pasa a mayusculas).
  - El usuario debe existir y no pertenecer ya a ese equipo.
  - Se agrega como `JUGADOR` / `ACTIVO`.
- Listar equipos: ordenados por puntos descendente y victorias descendente.
- Listar plantilla: devuelve los miembros del equipo como DTO.

### 9.3 Retos

- Crear reto:
  - Un equipo no puede retarse a si mismo.
  - Ambos equipos deben existir.
  - La `fechaPartido` debe ser futura (`@Future`).
  - La `apuesta` es obligatoria (`CINCUENTA_CINCUENTA`, `PERDEDOR_PAGA`, `GANADOR_PAGA`).
  - **Ya NO se exige un minimo de 6 jugadores activos** para lanzar el reto (regla relajada).
    Antes se pedia minimo 6; ahora basta con que el equipo exista.
  - El reto nace en estado `PENDIENTE`.
- Aceptar reto:
  - Solo el capitan del equipo **retado** puede aceptarlo.
  - El reto debe estar `PENDIENTE`.
  - Pasa a `ACEPTADO` y se crea automaticamente el registro `Partido` asociado (0-0, sin confirmar).
- Rechazar reto:
  - Solo el capitan del equipo **retado**; el reto debe estar `PENDIENTE`.
  - Pasa a `RECHAZADO`.
- Listar retos por equipo: incluye donde el equipo es retador o retado, ordenados por creacion desc.

### 9.4 Partidos y marcador

- Solo se reporta marcador de retos en estado `ACEPTADO`.
- El partido no debe estar `finalizado`.
- Solo los **capitanes** de los dos equipos involucrados pueden reportar/confirmar.
- Flujo de confirmacion:
  1. El primer capitan envia `golesRetador` y `golesRetado`. Se guarda el marcador y se marca su
     bandera (`confirmadoPorRetador` o `confirmadoPorRetado`).
  2. El segundo capitan debe enviar **exactamente el mismo marcador**. Si no coincide, error 400.
  3. Cuando ambas banderas estan en `true`, se aplica el resultado (puntos, estadisticas, rango),
     el partido pasa a `finalizado=true` y el reto a `FINALIZADO`.
- No se puede modificar el marcador una vez que algun capitan ya lo reporto (el segundo solo confirma).

### 9.5 Calculo de puntos y ranking

Al cerrar un partido (`PartidoRankingService.aplicarResultadoYActualizarRanking`):

- **Victoria**:
  - Ganador suma `+35` si el rival tiene rango mayor (upset), si no `+25`.
  - Perdedor resta `-15`.
- **Derrota**: se refleja como el caso anterior desde el otro lado.
- **Empate** (corregido):
  - Mismo rango: ambos `+5`.
  - Si el retador tiene mejor rango: retador `+5`, retado `+10`.
  - Si el retado tiene mejor rango: retador `+10`, retado `+5`.
- Los puntos nunca bajan de 0 (`Math.max(0, ...)`).
- Se actualizan `partidosJugados`, `victorias`/`empates`/`derrotas` y el `rango` de cada equipo.

Ranking (`obtenerRanking`):
- Sin filtro: todos los equipos ordenados por puntos y victorias desc.
- Con `?rango=ORO`: solo equipos de ese rango, mismo orden.
- La `posicion` se calcula por el indice en la lista resultante (1, 2, 3...).

---

## 10. API REST

Base URL: `http://localhost:8080`

### 10.1 Resumen de endpoints

| Metodo | Ruta                                   | Descripcion                                  | Body / Params                        |
|--------|----------------------------------------|----------------------------------------------|--------------------------------------|
| POST   | `/api/auth/register`                   | Registrar usuario                            | `RegistroUsuarioRequest`             |
| POST   | `/api/auth/login`                      | Login                                        | `LoginRequest`                       |
| POST   | `/api/equipos`                         | Crear equipo                                 | `CrearEquipoRequest`                 |
| POST   | `/api/equipos/unirse`                  | Unirse por codigo de invitacion              | `UnirseEquipoRequest`                |
| GET    | `/api/equipos`                         | Listar equipos                               | -                                    |
| GET    | `/api/equipos/{equipoId}/miembros`     | Listar plantilla                             | path `equipoId`                      |
| POST   | `/api/retos`                           | Crear reto                                   | `CrearRetoRequest`                   |
| PATCH  | `/api/retos/{retoId}/aceptar`          | Aceptar reto                                 | query `capitanId`                    |
| PATCH  | `/api/retos/{retoId}/rechazar`         | Rechazar reto                                | query `capitanId`                    |
| GET    | `/api/retos/equipo/{equipoId}`         | Retos de un equipo                           | path `equipoId`                      |
| POST   | `/api/partidos/{retoId}/marcador`      | Reportar/confirmar marcador                  | `ReportarMarcadorRequest`            |
| GET    | `/api/ranking`                         | Ranking global                               | query opcional `rango`               |

### 10.2 Ejemplos de request/response

#### POST /api/auth/register

Request:

```json
{
  "nombre": "Juan Perez",
  "apodo": "Juancho",
  "email": "juan@example.com",
  "password": "secret123",
  "posicionPreferida": "DELANTERO",
  "distrito": "Ica",
  "telefono": "999888777"
}
```

Response `201 Created`:

```json
{
  "id": 10,
  "nombre": "Juan Perez",
  "apodo": "Juancho",
  "email": "juan@example.com",
  "posicionPreferida": "DELANTERO",
  "distrito": "Ica",
  "telefono": "999888777",
  "creadoEn": "2026-12-03T10:00:00"
}
```

#### POST /api/auth/login

Request:

```json
{ "email": "juan@example.com", "password": "secret123" }
```

Response `200 OK`: mismo formato de Usuario.

#### POST /api/equipos

Request:

```json
{
  "nombre": "Real Ica FC",
  "escudoUrl": "https://example.com/escudo.png",
  "capitanId": 10,
  "zonaHabitual": "Ica"
}
```

Response `201 Created`:

```json
{
  "id": 5,
  "nombre": "Real Ica FC",
  "escudoUrl": "https://example.com/escudo.png",
  "codigoInvitacion": "A1B2C3D4",
  "capitanId": 10,
  "capitanApodo": "Juancho",
  "puntos": 1000,
  "rango": "BRONCE",
  "partidosJugados": 0,
  "victorias": 0,
  "empates": 0,
  "derrotas": 0,
  "zonaHabitual": "Ica",
  "creadoEn": "2026-12-03T10:05:00"
}
```

#### POST /api/equipos/unirse

Request:

```json
{ "codigoInvitacion": "A1B2C3D4", "usuarioId": 11 }
```

Response `200 OK`:

```json
{
  "id": 20,
  "equipoId": 5,
  "nombreEquipo": "Real Ica FC",
  "usuarioId": 11,
  "apodoUsuario": "Pibe",
  "rol": "JUGADOR",
  "estado": "ACTIVO"
}
```

#### GET /api/equipos

Response `200 OK`: lista de `EquipoResponse` (mismo formato que el ejemplo de crear equipo).

#### GET /api/equipos/{equipoId}/miembros

Response `200 OK`: lista de `MiembroEquipoResponse` (formato del ejemplo de unirse).

#### POST /api/retos

Request:

```json
{
  "equipoRetadorId": 5,
  "equipoRetadoId": 6,
  "fechaPartido": "2026-12-10T20:00:00",
  "cancha": "Cancha La Palma",
  "apuesta": "PERDEDOR_PAGA",
  "mensaje": "Va por la revancha"
}
```

Response `201 Created`:

```json
{
  "id": 3,
  "equipoRetadorId": 5,
  "equipoRetadorNombre": "Real Ica FC",
  "equipoRetadoId": 6,
  "equipoRetadoNombre": "Huacachina United",
  "fechaPartido": "2026-12-10T20:00:00",
  "cancha": "Cancha La Palma",
  "apuesta": "PERDEDOR_PAGA",
  "mensaje": "Va por la revancha",
  "estado": "PENDIENTE",
  "creadoEn": "2026-12-03T10:10:00"
}
```

#### PATCH /api/retos/{retoId}/aceptar?capitanId={id}

Sin body. `capitanId` debe ser el del equipo retado.
Response `200 OK`: `RetoResponse` con `estado: "ACEPTADO"`.
Ademas crea el `Partido` asociado.

#### PATCH /api/retos/{retoId}/rechazar?capitanId={id}

Response `200 OK`: `RetoResponse` con `estado: "RECHAZADO"`.

#### GET /api/retos/equipo/{equipoId}

Response `200 OK`: lista de `RetoResponse`.

#### POST /api/partidos/{retoId}/marcador

Primer capitan reporta:

```json
{ "usuarioId": 10, "golesRetador": 3, "golesRetado": 2 }
```

Response `200 OK`:

```json
{
  "id": 1,
  "retoId": 3,
  "golesRetador": 3,
  "golesRetado": 2,
  "reportadoPorId": 10,
  "confirmadoPorRetador": true,
  "confirmadoPorRetado": false,
  "variacionRetador": 0,
  "variacionRetado": 0,
  "finalizado": false,
  "actualizadoEn": "2026-12-10T22:00:00"
}
```

Segundo capitan confirma con el **mismo marcador** (usando el id del otro capitan):

```json
{ "usuarioId": 12, "golesRetador": 3, "golesRetado": 2 }
```

Response final con `confirmadoPorRetador: true`, `confirmadoPorRetado: true`,
`finalizado: true`, `variacionRetador: 25`, `variacionRetado: -15` (segun rangos).

#### GET /api/ranking?rango=BRONCE

Response `200 OK`:

```json
[
  {
    "posicion": 1,
    "equipoId": 5,
    "nombre": "Real Ica FC",
    "escudoUrl": "https://example.com/escudo.png",
    "rango": "BRONCE",
    "puntos": 1025,
    "partidosJugados": 1,
    "victorias": 1,
    "empates": 0,
    "derrotas": 0,
    "zonaHabitual": "Ica",
    "capitanApodo": "Juancho"
  }
]
```

`rango` es opcional; si se omite devuelve todos los equipos.

---

## 11. Seguridad

`config/SecurityConfig.java`:

- CSRF deshabilitado.
- Sesiones `STATELESS`.
- **Todos los endpoints abiertos**: `anyRequest().permitAll()`.
- CORS permitido para `http://localhost:5173`, `http://localhost:3000`, `http://127.0.0.1:5173`,
  `http://127.0.0.1:3000`.
- Metodos permitidos: GET, POST, PUT, PATCH, DELETE, OPTIONS.
- Headers permitidos: todos. `allowCredentials=false`.
- Unico bean de seguridad real: `BCryptPasswordEncoder` para hashear/validar contrasenas.

Esto es apropiado para desarrollo/pruebas. **No hay autenticacion real** (no JWT, no API key):
cualquiera puede llamar los endpoints y "hacerse pasar" por un usuario enviando su `usuarioId`/`capitanId`.

---

## 12. DTOs y el problema de las relaciones LAZY (importante)

### Sintoma original

`GET /api/equipos` devolvia **500 Internal Server Error**. El resto de endpoints que devolvian
entidades (`Reto`, `Partido`) tenian el mismo problema latente.

### Causa

Las entidades tienen relaciones `@ManyToOne(fetch = FetchType.LAZY)` (`Equipo.capitan`,
`Reto.equipoRetador`, `Reto.equipoRetado`, `Partido.reto`, `Partido.reportadoPor`). Al devolver la
entidad directamente, Jackson intenta serializar el proxy de Hibernate y falla con
`ByteBuddyInterceptor` (`No serializer found for class ...ByteBuddyInterceptor`).

### Solucion aplicada

Se crearon DTOs de respuesta (`EquipoResponse`, `RetoResponse`, `PartidoResponse`) y los controllers
mapean la entidad a DTO con `fromEntity(...)` antes de responder. Igual que ya se hacia con
`MiembroEquipoResponse` y `RankingEquipoResponse`.

Ventajas:
- Elimina el 500.
- Controla exactamente el JSON expuesto.
- Evita exponer campos internos como `passwordHash` (que ademas ya tiene `@JsonIgnore`).
- Evita comportamientos inesperados por proxies de Hibernate.

> Dependencia del `open-in-view` (por defecto `true`): los `fromEntity` acceden a relaciones LAZY
> dentro de la peticion web, lo cual funciona porque la sesion de Hibernate sigue abierta. Si se
> desactiva OSIV, habria que usar `@EntityGraph`/`JOIN FETCH` o mapear dentro de una transaccion.

---

## 13. Manejo de errores

`GlobalExceptionHandler` (`@RestControllerAdvice`):

| Excepcion                   | HTTP | Body                                                        |
|-----------------------------|------|-------------------------------------------------------------|
| `ResourceNotFoundException` | 404  | `{ "timestamp", "status": 404, "error": "<mensaje>" }`       |
| `BusinessException`         | 400  | `{ "timestamp", "status": 400, "error": "<mensaje>" }`       |

Ejemplo:

```json
{
  "timestamp": "2026-12-03T10:20:00",
  "status": 400,
  "error": "Un jugador solo puede crear hasta 3 equipos"
}
```

Los errores de validacion de Bean Validation (`@Valid`) **no** tienen handler propio: Spring devuelve
su respuesta 400 por defecto. Si se quiere un formato uniforme, agregar un
`@ExceptionHandler(MethodArgumentNotValidException.class)`.

---

## 14. Flujo completo para probar en Postman

Asumiendo que creas todo desde cero:

1. **Registrar usuarios** (uno por jugador): `POST /api/auth/register`.
   Anota el `id` devuelto de cada uno.
2. **Login** (opcional, para verificar): `POST /api/auth/login`.
3. **Crear equipo** (capitan = algun usuario): `POST /api/equipos`.
   Anota `id` y `codigoInvitacion`.
4. **Unir jugadores**: por cada jugador, `POST /api/equipos/unirse` con el `codigoInvitacion`.
   (Ya no es obligatorio tener 6; puedes probar con el capitan solo).
5. **Crear un segundo equipo** para tener un rival (otro capitan).
6. **Crear reto**: `POST /api/retos` con `equipoRetadorId` y `equipoRetadoId`,
   `fechaPartido` futura y `apuesta`.
7. **Aceptar reto**: `PATCH /api/retos/{retoId}/aceptar?capitanId=<capitan del equipo retado>`.
8. **Reportar marcador** con el capitan retador: `POST /api/partidos/{retoId}/marcador`.
9. **Confirmar marcador** con el capitan retado (mismo marcador): mismo endpoint.
10. **Ver ranking**: `GET /api/ranking` y `GET /api/ranking?rango=BRONCE`.
11. **Ver equipos y plantillas**: `GET /api/equipos`, `GET /api/equipos/{id}/miembros`.

Notas:
- `fechaPartido` con `@Future` debe ser una fecha/hora posterior al momento de la peticion.
- Los enums se envian como texto exacto en mayusculas.
- El marcador del segundo capitan debe coincidir exactamente con el del primero.

---

## 15. Cambios recientes (respecto a la version inicial)

1. **DTOs de respuesta** para `Equipo`, `Reto` y `Partido`: corrige los 500 por proxies LAZY.
2. **Limite de 3 equipos por capitan**: `EquipoRepository.countByCapitanId` + validacion en
   `EquipoService`. El cuarto intento devuelve 400 `"Un jugador solo puede crear hasta 3 equipos"`.
3. **Se elimino el minimo de 6 jugadores activos** para crear retos en `RetoService`.
   Se quito la dependencia `MiembroEquipoRepository` de ese servicio.
4. **Fix del empate** en `PartidoRankingService`: antes comparaba el rango del retado consigo mismo
   (siempre daba 5). Ahora compara retador vs retado correctamente.

---

## 16. Limitaciones y recomendaciones

- **Autenticacion**: implementar JWT/roles. Hoy cualquiera puede actuar como cualquier usuario.
- **Credenciales de BD**: mover a variables de entorno, no dejarlas en `application.properties`.
- **Migraciones**: agregar Flyway o Liquibase en lugar de crear el esquema a mano con
  `ddl-auto=validate`.
- **Validacion de errores uniforme**: handler para `MethodArgumentNotValidException`.
- **Confirmacion de marcador**: hoy cualquier capitan puede volver a llamar; podria reforzarse para
  exigir que el segundo reporte venga del *otro* capitan.
- **Paginacion** en listados (equipos, retos, ranking) si crece el volumen.
- **Tests**: solo existe `contextLoads`. Faltan pruebas de servicios y controllers.
- **`open-in-view`**: dejar documentado que los DTOs dependen de ello; o cambiar a fetch explicito.
- **Java 24 vs Spring Boot 3.4**: validar compatibilidad en CI/produccion.

---

## 17. Troubleshooting

| Sintoma                                                        | Causa probable / Solucion                                                        |
|----------------------------------------------------------------|----------------------------------------------------------------------------------|
| La app no arranca y error de `Schema-validation`               | El esquema no coincide con las entidades. Crear tipos enum y tablas (seccion 7). |
| `500 Internal Server Error` al devolver entidades              | Proxy LAZY serializado por Jackson. Usar DTOs (ya aplicado).                     |
| `500` en `GET /api/equipos` antes del fix                      | `Equipo.capitan` LAZY. Resuelto con `EquipoResponse`.                            |
| `400` con fecha de reto                                        | `fechaPartido` debe ser futura (`@Future`).                                      |
| `400` al confirmar marcador                                    | El marcador no coincide con el reportado por el primer capitan.                  |
| `400` al aceptar/rechazar                                      | El `capitanId` no es el capitan del equipo retado, o el reto no esta `PENDIENTE`.|
| `404`                                                          | Id de usuario/equipo/reto inexistente.                                           |
| `Connection refused` a 5432                                    | PostgreSQL apagado o base/servicio mal configurado.                              |
| `Port 8080 already in use`                                     | Otro proceso usando el puerto; detenerlo o cambiar `server.port`.                |

---

## 18. Glosario

- **Cuadro / Equipo**: grupo de jugadores identificado por nombre y codigo de invitacion.
- **Capitan**: usuario creador/lider del equipo; unico que acepta/rechaza retos y reporta marcador.
- **Reto**: solicitud de partido entre dos equipos.
- **Apuesta**: condicion de pago de la cancha (`CINCUENTA_CINCUENTA`, `PERDEDOR_PAGA`, `GANADOR_PAGA`).
- **Marcador**: goles del retador y del retado.
- **Rango**: nivel del equipo segun puntos (BRONCE, PLATA, ORO, DIAMANTE).
- **DTO**: objeto plano usado para entrada/salida JSON (no es una entidad de BD).
- **LAZY**: carga diferida; la relacion se consulta solo cuando se accede a ella.

---

## 19. Checklist rapido para el nuevo programador

1. Instalar JDK 24 y PostgreSQL.
2. Crear la base `sacatucuadro` y ejecutar el DDL de la seccion 7.
3. Ajustar credenciales en `application.properties` (o variables de entorno).
4. `.\mvnw.cmd spring-boot:run` y verificar `http://localhost:8080/api/ranking`.
5. Probar el flujo de la seccion 14 en Postman.
6. Leer `SecurityConfig`, `EquipoService`, `RetoService` y `PartidoRankingService`.
7. Recordar: controllers devuelven DTOs; services tienen la logica y las transacciones.
