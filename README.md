# Pressure Point / Punto de presión

## Descripción

**Pressure Point / Punto de presión** es un juego de deducción social: debes identificar al culpable de un crimen entre cinco sospechosos. Puedes interrogarlos y conectar las pistas, pero hay un giro: los personajes son controlados por un modelo de lenguaje grande (LLM), así que sus respuestas cambian según su personalidad, profesión y lo que ocurra durante la partida. Esto hace que cada partida sea única.

## Descripción general de la lógica

1. Al iniciar una partida, el backend genera cinco personajes y solicita a Amazon Bedrock que cree un caso con un crimen, sospechosos, perfiles, pistas y una solución.
2. En cada ronda, el jugador puede hacer hasta tres preguntas a los personajes disponibles, acusar a alguien o terminar la ronda. Las respuestas se generan con el contexto del caso y el historial de la conversación.
3. La presión de cada personaje puede aumentar durante los interrogatorios y afectar cómo responde.
4. Una acusación correcta gana la partida. Una acusación incorrecta termina la ronda; al terminar una ronda, un personaje deja la investigación. Si el culpable escapa o se alcanza el límite de rondas sin resolver el caso, la partida termina en derrota.
5. El estado de la partida se guarda en Amazon S3 para poder recuperarlo entre solicitudes.

## Arquitectura

- **Frontend:** archivos estáticos en `frontend/`. Se comunica con el backend mediante solicitudes HTTP.
- **API Gateway HTTP API:** recibe las solicitudes del frontend y las dirige a Lambda.
- **AWS Lambda:** ejecuta el backend Python y coordina las operaciones del juego.
- **Amazon S3:** almacena el estado de las partidas.
- **Amazon Bedrock:** genera los casos y las respuestas de los personajes con el modelo configurado en la plantilla.

El template de SAM despliega el backend y sus recursos de AWS. El alojamiento del frontend en S3/CloudFront está comentado en `template.yaml`, por lo que no se crea al desplegar la plantilla tal como está.

## Desplegar el backend en AWS

### Requisitos

- Una cuenta de AWS y credenciales configuradas para AWS CLI (por ejemplo, con AWS CLI, AWS IAM Identity Center/SSO o un perfil local).
- [AWS SAM CLI](https://docs.aws.amazon.com/serverless-application-model/latest/developerguide/install-sam-cli.html) y AWS CLI instalados.
- Permisos para crear recursos de CloudFormation, Lambda, API Gateway, S3 y roles de IAM.
- Acceso a Amazon Bedrock y disponibilidad del perfil de inferencia `global.amazon.nova-2-lite-v1:0` en la región que vayas a utilizar.

### Pasos

Desde la raíz del repositorio:

1. Valida y construye la aplicación:

   ```bash
   sam validate --lint
   sam build
   ```

2. Despliega la aplicación de forma guiada:

   ```bash
   sam deploy --guided
   ```

   El asistente te pedirá, entre otros datos, un nombre para el stack y una región. Revisa los cambios y permite que SAM cree los roles de IAM requeridos.

3. Al finalizar, consulta los outputs del stack en la consola de CloudFormation y copia el valor de `ApiUrl`.

El despliegue crea el bucket privado para las partidas. Los objetos bajo `games/` tienen una regla de expiración de siete días.

## Ejecutar el frontend

Después de desplegar el backend:

1. En `frontend/config.js`, asigna a `SYNTAX_TERROR_API_BASE` el valor `ApiUrl` obtenido en el despliegue. Para probar contra una API local, usa `http://127.0.0.1:3000`.
2. Desde la raíz del repositorio, inicia un servidor estático:

   ```bash
   python -m http.server 8000 --directory frontend
   ```

3. Abre <http://127.0.0.1:8000>.

El botón `ES`/`EN` cambia el idioma de la interfaz y guarda la preferencia en el navegador. Las partidas nuevas se crean con el idioma seleccionado; al abrir una partida se restaura el idioma con que fue creada. El historial de partidas guarda sus IDs en el almacenamiento local del navegador y recupera el estado mediante la API.

La plantilla configura CORS para permitir solicitudes desde cualquier origen (`*`). Antes de publicar el juego, restringe `AllowOrigins` en `template.yaml` al dominio donde alojes el frontend.

## Estructura principal

- `frontend/`: interfaz web y configuración de la URL de la API.
- `src/app.py`: manejador de Lambda, rutas HTTP y persistencia de partidas en S3.
- `src/silly_game_logic.py`: reglas y flujo de las partidas.
- `src/silly_backend.py`: generación de personajes, casos y respuestas.
- `src/bedrock_client.py`: adaptador para invocar Amazon Bedrock.
- `template.yaml`: definición de recursos y configuración de despliegue con AWS SAM.
