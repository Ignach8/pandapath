# PandaPath 🐼

App Android (Expo / React Native) para aprender **chino mandarín (China Real + HSK 1–9, estándar HSK 3.0)** y **TOEFL iBT (2026–2027)**, con una ruta gamificada guiada por el panda Bambú. Interfaz en **español, inglés y 中文**.

## Qué incluye

- **Ruta de aprendizaje** por unidades (vidas, gemas, XP, racha, misiones diarias, estrellas por lección).
- **Audio neuronal híbrido 100 % offline**:
  - Voces neuronales MP3 pregeneradas (`edge-tts`) con `expo-audio` y modo lento 🐢 con corrección de tono para **TOEFL iBT**, **China Real** y **HSK 1** (incluidos diálogos reales a 2 voces y acentos EE. UU. + Reino Unido).
  - Alternancia dinámica **femenina / masculina** por lección (y selector en **Perfil**: *Mixta (F/M)*, *Femenina*, *Masculina* + botones de prueba).
  - Fallback inteligente a las voces `Enhanced` del teléfono (`expo-speech`) para el vocabulario extendido de HSK 2–9.
- **Guía por unidad** y **mapa de contenidos** de todos los cursos, con "saltar a esta unidad".
- **Ejercicios**: tarjetas de palabra nueva, selección múltiple, escucha, tonos, emparejar, armar frases/pinyin/hanzi, completar palabras, **trazo de caracteres**, **pronunciación** (micrófono), **escritura y entrevista TOEFL con temporizadores reales** (45 s / 7 min / 10 min) y **conversaciones guiadas a 2 voces**.
- **Práctica inteligente**: repaso espaciado (Leitner) y drills específicos tanto para **chino** como para **TOEFL iBT**.

## Contenido y alcance

| Curso | Unidades | Detalle |
|---|---|---|
| China Real | 8 | Chino práctico HSK 1–2 para viajar y vivir en China (aeropuerto, QR/WeChat/Alipay, metro/高铁, restaurantes, hotel, salud, compras, campus) con audio neuronal offline |
| HSK 1 | 35 | 8 unidades temáticas curadas (guía, frases, diálogos a 2 voces) + 294 palabras oficiales con audio neuronal offline |
| HSK 2–6, 7–9 | 25–610 | Vocabulario oficial HSK 3.0 en unidades de 8 palabras (audio vía TTS mejorado del dispositivo) |
| TOEFL iBT | 18 | Ruta B1 → >85 (Banda 4.5–5.0+, formato ETS 2026–2027): 48 palabras académicas AWL, 12 tipos de tarea, acentos EE. UU./UK, temporizadores reales y simulacro completo sin duplicados |

Glosas en español para China Real y HSK 1–9; traducciones completas en español y chino para todo el curso TOEFL iBT. Trazos offline para los caracteres de HSK 1–3.

## Ejecutar en desarrollo

```bash
npm install
npx expo start          # Expo Go sirve para casi todo
```

El reconocimiento de voz (`expo-speech-recognition`) requiere el APK / development build; en Expo Go la app cae a autoevaluación.

## Generar el APK

**Opción A – EAS (recomendada)**

```bash
npm i -g eas-cli
eas login
eas build -p android --profile preview   # genera un .apk instalable
```

**Opción B – GitHub Actions**: sube el repo y ejecuta el workflow *Build APK* (pestaña Actions). El `.apk` queda como artefacto.

## Audio neuronal offline y chino HSK 2–9

Los cursos **China Real**, **HSK 1** y **TOEFL iBT** funcionan **sin conexión** (ideal al viajar a China sin VPN). Para regenerar los MP3 neuronales y el índice `src/content/generated/audio-map.ts`:

```bash
node scripts/export-tts-jobs.mjs
uv run --no-project --with edge-tts python scripts/generate-tts.py
```

Para HSK 2–9, la app elige automáticamente la mejor voz `Enhanced` instalada en el teléfono. Si Android no tiene datos de voz en chino, instálalos en *Ajustes → Texto a voz → Google → Instalar datos de voz → Chino*.

## Regenerar el vocabulario base

```bash
python3 scripts/build-content.py <ruta/complete-hsk-vocabulary> <ruta/node_modules>
python3 scripts/make-assets.py     # íconos y efectos de sonido
```

## Licencias y atribuciones

- Lista de palabras: [complete-hsk-vocabulary](https://github.com/drkameleon/complete-hsk-vocabulary) (MIT); definiciones de [CC-CEDICT](https://cc-cedict.org) (CC BY-SA 4.0).
- Orden de trazos: [hanzi-writer](https://hanziwriter.org) (MIT) y datos de [Make Me a Hanzi](https://github.com/skishore/makemeahanzi) (Arphic Public License).
- TOEFL® es marca registrada de ETS. PandaPath no está afiliada ni avalada por ETS ni por Chinese Testing International. El contenido de práctica es original.
- Mascota, íconos y sonidos: originales (generados en `scripts/make-assets.py`).
