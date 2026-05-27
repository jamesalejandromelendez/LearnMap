import { GoogleGenerativeAI } from '@google/generative-ai';

const API_KEY = process.env.EXPO_PUBLIC_GEMINI_API_KEY;

const genAI = new GoogleGenerativeAI(API_KEY);

function getModel() {
  return genAI.getGenerativeModel({
    model: "gemini-2.5-flash",
    generationConfig: { responseMimeType: "application/json" },
  });
}

function sanitizeJSON(text) {
  if (!text) return '';
  let clean = text
    .replace(/```json\s*/gi, '')
    .replace(/```\s*/g, '')
    .trim();
  const firstBrace = clean.indexOf('{');
  const lastBrace = clean.lastIndexOf('}');
  if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
    clean = clean.slice(firstBrace, lastBrace + 1);
  }
  return clean;
}

export async function generateRealRoadmap(topic) {
  try {
    const model = getModel();

    const prompt = `Eres un experto en educación e investigación. Genera una ruta de aprendizaje detallada y ESTRICTAMENTE FACTUAL para: "${topic}".

REGLAS DE VERACIDAD (obligatorias e innegociables):
- NO inventes personajes, eventos, fechas, datos históricos o información que no puedas verificar.
- Si el tema es un personaje de ficción (anime, manga, libro, película, videojuego): incluye SOLO datos canónicos y verificables del material original (nombre correcto, obra de origen, habilidades comprobadas, rol en la historia).
- Si el tema es un concepto, persona histórica, o tema académico: basa TODA la información en hechos reales y verificables.
- Si no estás completamente seguro de algún dato, OMÍTELO. Es mejor dar menos información pero precisa, que mucha información con errores.

Responde ÚNICA Y EXCLUSIVAMENTE con el objeto JSON. No incluyas saludos, explicaciones, ni bloques de código markdown (\`\`\`json).

El JSON debe seguir EXACTAMENTE esta estructura:
{
  "title": "Nombre atractivo de la ruta",
  "description": "Resumen breve de lo que se aprenderá",
  "steps": [
    {
      "label": "Nombre del paso",
      "order_index": 1,
      "keyConcepts": [
        { "concept": "Concepto clave 1", "brief_description": "Explicación breve e intuitiva de qué trata y por qué es importante" },
        { "concept": "Concepto clave 2", "brief_description": "Explicación breve e intuitiva de qué trata y por qué es importante" }
      ]
    }
  ]
}

REQUISITOS:
- Incluye entre 3 y 6 pasos (steps).
- El campo "order_index" debe ser el índice numérico empezando en 1.
- Cada paso debe tener entre 2 y 4 keyConcepts (conceptos clave a estudiar).
- keyConcepts debe contener términos específicos y concretos, no genéricos.
- Cada objeto en keyConcepts debe tener "concept" (título corto del concepto) y "brief_description" (explicación intuitiva de 1 frase).`;

    const result = await model.generateContent(prompt);
    const rawText = result.response.text();

    if (!rawText) throw new Error("La IA no devolvió contenido.");

    const cleanText = sanitizeJSON(rawText);
    const parsed = JSON.parse(cleanText);

    if (!parsed || typeof parsed !== 'object') {
      throw new Error('La IA devolvió un objeto JSON vacío o inválido.');
    }
    if (!parsed.title || typeof parsed.title !== 'string') {
      throw new Error('La IA no generó un título válido para la ruta.');
    }
    if (!Array.isArray(parsed.steps) || parsed.steps.length === 0) {
      throw new Error('La IA no generó pasos de aprendizaje válidos.');
    }

    return {
      id: `rm-ai-${Date.now()}`,
      title: parsed.title,
      subtitle: parsed.description || `Ruta para aprender ${topic}.`,
      progress: 0,
      tags: [topic, "IA"],
      modules: parsed.steps.length,
      milestones: parsed.steps.map((s, index) => ({
        label: s.label || s.title || `Paso ${index + 1}`,
        status: 'pending',
        keyConcepts: (Array.isArray(s.keyConcepts) ? s.keyConcepts : []).map(kc =>
          typeof kc === 'string' ? { concept: kc, brief_description: '' } : kc
        ),
      })),
    };
  } catch (error) {
    const msg = (error.message || '').toLowerCase();
    if (
      msg.includes('fetch_error') ||
      msg.includes('network') ||
      msg.includes('timeout') ||
      msg.includes('abort') ||
      msg.includes('dns') ||
      msg.includes('internet') ||
      msg.includes('connection') ||
      msg.includes('enotfound')
    ) {
      const netError = new Error(
        'No hay conexión a Internet. Verifica tu red e intenta de nuevo.'
      );
      netError.isNetworkError = true;
      throw netError;
    }
    if (error instanceof SyntaxError || msg.includes('json') || msg.includes('parse')) {
      throw new Error(
        'La IA respondió con un formato inválido. Intenta con otra palabra o tema más específico.'
      );
    }
    throw error;
  }
}

export async function generateEvaluation(topic) {
  try {
    const model = getModel();
    const numQuestions = Math.floor(Math.random() * 5) + 4;

    const prompt = `Eres un examinador experto. Genera una evaluación de ${numQuestions} preguntas de selección múltiple sobre: "${topic}".

REGLAS DE VERACIDAD (obligatorias):
- TODAS las preguntas y respuestas deben ser ESTRICTAMENTE FACTUALES y verificables.
- NO inventes datos, fechas, eventos, o información sobre personajes.
- La respuesta correcta DEBE ser incuestionablemente correcta.
- Las opciones incorrectas deben ser claramente incorrectas (sin ambigüedad).

Responde ÚNICA Y EXCLUSIVAMENTE con el objeto JSON. No incluyas saludos, explicaciones, ni bloques de código markdown (\`\`\`json).

El JSON debe seguir EXACTAMENTE esta estructura:
{
  "questions": [
    {
      "question": "Texto de la pregunta?",
      "options": ["Opción A", "Opción B", "Opción C", "Opción D"],
      "correctAnswer": 0,
      "code_snippet": null
    }
  ]
}

REQUISITOS:
- EXACTAMENTE ${numQuestions} preguntas, ni una más ni una menos.
- Cada pregunta debe tener EXACTAMENTE 4 opciones.
- "correctAnswer" es el ÍNDICE (0-3) de la opción correcta.
- Las preguntas deben ser desafiantes pero justas para alguien que estudió "${topic}".
- Si una pregunta requiere analizar código para responderla, incluye en "code_snippet" un snippet de código válido, conciso y directamente relevante. Si no se necesita código, deja "code_snippet" como null.
- No incluyas nada adicional fuera del JSON.`;

    const result = await model.generateContent(prompt);
    const rawText = result.response.text();

    if (!rawText) throw new Error("La IA no devolvió contenido.");

    const cleanText = sanitizeJSON(rawText);
    const parsed = JSON.parse(cleanText);

    if (!parsed || typeof parsed !== 'object') {
      throw new Error('La IA devolvió un objeto JSON vacío o inválido.');
    }
    if (!Array.isArray(parsed.questions) || parsed.questions.length === 0) {
      throw new Error('La IA no generó preguntas de evaluación.');
    }

    return parsed.questions.map((q, i) => {
      if (!q.question || !Array.isArray(q.options) || q.options.length < 2) {
        throw new Error(`La pregunta ${i + 1} tiene un formato inválido.`);
      }
      return {
        id: `q-${i + 1}`,
        question: q.question,
        options: q.options,
        correctAnswer: typeof q.correctAnswer === 'number' ? q.correctAnswer : 0,
        code_snippet: q.code_snippet || null,
      };
    });
  } catch (error) {
    const msg = (error.message || '').toLowerCase();
    if (
      msg.includes('fetch_error') ||
      msg.includes('network') ||
      msg.includes('timeout') ||
      msg.includes('abort') ||
      msg.includes('dns') ||
      msg.includes('internet') ||
      msg.includes('connection') ||
      msg.includes('enotfound')
    ) {
      const netError = new Error(
        'No hay conexión a Internet. Verifica tu red e intenta de nuevo.'
      );
      netError.isNetworkError = true;
      throw netError;
    }
    if (error instanceof SyntaxError || msg.includes('json') || msg.includes('parse')) {
      throw new Error(
        'La IA respondió con un formato inválido. Intenta con otra palabra o tema más específico.'
      );
    }
    throw error;
  }
}
