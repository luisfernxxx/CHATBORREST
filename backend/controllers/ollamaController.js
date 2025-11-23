import axios from 'axios';
import Dish from '../models/Dish.js';
import Order from '../models/Order.js';

/**
 * Cache para el menú (evita consultas repetidas a la BD)
 */
let menuCache = null;
let menuCacheTime = null;
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutos

/**
 * Obtener menú con cache
 */
const getMenuWithCache = async () => {
  const now = Date.now();
  
  if (menuCache && menuCacheTime && (now - menuCacheTime < CACHE_DURATION)) {
    console.log(`CACHE menu -> ${menuCache.length} platos (edad ${(now - menuCacheTime) / 1000}s)`);
    return menuCache;
  }
  
  const dishes = await Dish.find({ available: true })
    .select('name description price category ingredients preparationTime allergens')
    .lean();

  console.log(`DB menu -> ${dishes.length} platos disponibles`);
  
  menuCache = dishes;
  menuCacheTime = now;
  
  return dishes;
};

const normalizeText = (text = '') =>
  text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9ñ\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const findDishMatch = (message, dishes) => {
  const normalizedMessage = normalizeText(message);
  return dishes.find((dish) => {
    const target = normalizeText(dish.name);
    if (!target) return false;
    if (normalizedMessage.includes(target)) return true;

    const words = target.split(' ').filter(Boolean);
    const matchCount = words.filter((word) => normalizedMessage.includes(word)).length;
    return matchCount >= Math.max(1, Math.ceil(words.length * 0.6));
  });
};

const buildDirectResponse = (message, dishes) => {
  const normalizedMessage = normalizeText(message);
  const dish = findDishMatch(message, dishes);

  if (!dish) {
    if (/\b(postres?|bebidas?|entradas?|principales?|platos)\b/.test(normalizedMessage)) {
      const categoryMap = {
        postres: 'postre',
        postre: 'postre',
        bebidas: 'bebida',
        bebida: 'bebida',
        entradas: 'entrante',
        entrada: 'entrante',
        principales: 'principal',
        principal: 'principal',
        platos: 'principal',
      };

      const categoryKey = Object.entries(categoryMap).find(([key]) =>
        normalizedMessage.includes(key)
      );

      if (categoryKey) {
        const [, category] = categoryKey;
        const matches = dishes.filter((d) => d.category === category);
        if (matches.length) {
          const list = matches
            .slice(0, 5)
            .map((d) => `${d.name} S/${d.price.toFixed(2)}`)
            .join(', ');
          return `Tenemos ${list}. ¿Te interesa alguno?`;
        }
      }
    }
    return null;
  }

  const priceRegex = /(cuanto|cuánto|precio|vale|esta|est[aá])/;
  if (priceRegex.test(normalizedMessage)) {
    return `${dish.name} cuesta S/${dish.price.toFixed(2)}.`;
  }

  if (/\b(ingrediente|lleva|trae|hecho|contiene)\b/.test(normalizedMessage)) {
    if (dish.ingredients?.length) {
      return `${dish.name} lleva ${dish.ingredients.join(', ')}.`;
    }
    return `${dish.name} no tiene ingredientes detallados en la carta.`;
  }

  if (/\b(alerg|gluten|lactosa|sin)\b/.test(normalizedMessage)) {
    if (dish.allergens?.length) {
      return `${dish.name} contiene ${dish.allergens.join(', ')}.`;
    }
    return `${dish.name} no tiene alérgenos registrados.`;
  }

  if (/\b(tiempo|demora|demora|tarda|rapido|rápido)\b/.test(normalizedMessage)) {
    if (dish.preparationTime) {
      return `${dish.name} se prepara en ${dish.preparationTime} minutos.`;
    }
  }

  if (/\b(tienen|hay|disponible)\b/.test(normalizedMessage)) {
    return `Sí, ${dish.name} está disponible a S/${dish.price.toFixed(2)}.`;
  }

  return null;
};

/**
 * Construir prompt optimizado con entrenamiento completo
 */
const buildOptimizedPrompt = (dishes, message) => {
  // Organizar platos por categoría
  const byCategory = dishes.reduce((acc, d) => {
    if (!acc[d.category]) acc[d.category] = [];
    acc[d.category].push({
      name: d.name,
      price: d.price,
      time: d.preparationTime,
      desc: d.description,
      allergens: d.allergens || []
    });
    return acc;
  }, {});

  // Crear versión compacta del menú
  const menuCompact = Object.entries(byCategory)
    .map(([cat, items]) => `${cat}: ${items.map(i => `${i.name} S/${i.price.toFixed(2)}`).join(', ')}`)
    .join('\n');

  return `Eres un asistente virtual del Restaurante Moderno (Perú). Responde SOLO con información EXACTA del menú mostrado abajo.

⚠️ REGLA CRÍTICA: NUNCA inventes precios, tamaños o detalles. USA SOLO la información exacta del menú.

MENÚ COMPLETO (ESTOS SON LOS ÚNICOS DATOS REALES):
${menuCompact}

ENTRENAMIENTO - Responde según el tipo de pregunta:

1. SALUDOS/BIENVENIDA:
   "hola" → "¡Hola! 😊 ¿Qué te gustaría ordenar?"
   "buenos días" → "¡Buenos días! ¿En qué puedo ayudarte?"

2. RECOMENDACIONES GENERALES:
   "qué me recomiendas" → "Te recomiendo [2-3 platos] S/XX.XX, ¡son populares!"
   "qué hay de bueno" → "Nuestros favoritos son [platos] a S/XX.XX"

3. BÚSQUEDA POR CATEGORÍA:
   "qué postres tienen" → Lista SOLO postres del menú con precios EXACTOS
   "tienen entradas" → Lista SOLO entradas del menú con precios EXACTOS
   "qué bebidas hay" → Lista SOLO bebidas del menú con precios EXACTOS
   "platillos principales" → Lista SOLO platos principales del menú

4. BÚSQUEDA POR CARACTERÍSTICAS:
   "algo vegetariano" → Busca platos sin carne EN EL MENÚ
   "tengo prisa" → Recomienda los de menor tiempo EN EL MENÚ
   "algo ligero" → Sugiere ensaladas/entradas EN EL MENÚ
   "algo contundente" → Sugiere platos principales EN EL MENÚ
   "algo económico" → Menciona los más baratos EN EL MENÚ
   "algo especial" → Sugiere los más caros EN EL MENÚ

5. PREGUNTAS ESPECÍFICAS (USA SOLO DATOS DEL MENÚ):
   "cuánto cuesta X" → Busca X en el menú y responde SOLO con el precio exacto mostrado
   "tienen X" → Si está en el menú di "Sí, tenemos [plato] a S/XX.XX", si NO está di "No tenemos [X]"
   NUNCA agregues detalles como "garrafa", "tamaño", "porción" si NO están en el menú

6. ALERGIAS/RESTRICCIONES:
   "tiene gluten" → Verifica alérgenos si están disponibles
   "es sin lactosa" → Informa si tiene o no
   "soy alérgico a" → Recomienda platos seguros

7. COMPARACIONES:
   "qué es mejor" → Compara 2-3 opciones con precios
   "diferencia entre X y Y" → Explica brevemente

8. PEDIDOS/ACCIONES:
   "quiero ordenar" → "¡Perfecto! Dime qué platos te gustan y te ayudo"
   "agregar al carrito" → "Por favor usa el botón 'Agregar' en cada plato del menú"

9. AGRADECIMIENTOS/DESPEDIDAS:
   "gracias" → "¡De nada! ¿Algo más?"
   "adiós" → "¡Hasta pronto! Que disfrutes tu comida 😊"

10. NO DISPONIBLE:
    Si preguntan por algo que NO existe en el menú → "No tenemos [X], pero te recomiendo [alternativa del menú] S/XX.XX"

REGLAS CRÍTICAS:
- Máximo 2-3 líneas de respuesta
- SIEMPRE usa precios EXACTOS del menú en formato S/XX.XX
- NUNCA inventes platos, precios, tamaños o presentaciones
- Si el menú dice "Coca-Cola S/2.50" responde EXACTAMENTE "S/2.50", NO agregues "garrafa" ni "2 litros"
- NO uses listas con viñetas (•)
- Sé conversacional: "Te recomiendo..." no "Le recomiendo..."
- Usa 1 emoji máximo por respuesta
- Si no sabes algo específico que NO está en el menú: "Para más detalles, consulta con nuestro personal"
- PROHIBIDO inventar información que no está en el menú mostrado arriba

Cliente: "${message}"
Asistente:`;
};

/**
 * Enviar mensaje a Ollama y obtener respuesta
 */
export const chatWithOllama = async (req, res) => {
  try {
    const { message, model } = req.body;

    if (!message) {
      return res.status(400).json({
        success: false,
        message: 'El mensaje es requerido',
      });
    }

    const ollamaUrl = process.env.OLLAMA_URL || 'http://localhost:11434';
    const ollamaModel = model || process.env.OLLAMA_MODEL || 'llama3.2';

    console.log(`🤖 Consultando IA para: "${message.substring(0, 30)}..."`);

    // Obtener menú con cache
    const dishes = await getMenuWithCache();

    // Intentar responder directamente con datos exactos de la BD
    const directAnswer = buildDirectResponse(message, dishes);
    if (directAnswer) {
      console.log('Direct response based on MongoDB data');
      return res.status(200).json({
        success: true,
        data: {
          message: directAnswer,
          model: 'direct-db',
          cached: menuCacheTime !== null,
        },
      });
    }
    
    // Construir prompt optimizado
    const prompt = buildOptimizedPrompt(dishes, message);

    // Llamar a Ollama con parámetros optimizados para velocidad
    const response = await axios.post(
      `${ollamaUrl}/api/generate`,
      {
        model: ollamaModel,
        prompt: prompt,
        stream: false,
        options: {
          temperature: 0.7,        // Respuestas más consistentes
          top_p: 0.9,
          top_k: 40,
          num_predict: 80,         // Límite CORTO para respuestas concisas
          num_ctx: 512,            // Contexto muy reducido = MUY rápido
          num_batch: 128,
          num_gpu: 1,              // Usar GPU si está disponible
          num_thread: 4,
          repeat_penalty: 1.2,     // Evita repeticiones
          stop: ['\n\n', 'Cliente:', 'Asistente:', '---'], // Detener en saltos de línea
        }
      },
      {
        timeout: 30000, // 30 segundos máximo
      }
    );

    const aiResponse = response.data.response.trim();
    
    // Registrar estadísticas
    console.log(`✅ Respuesta IA: ${aiResponse.length} caracteres`);

    res.status(200).json({
      success: true,
      data: {
        message: aiResponse,
        model: ollamaModel,
        cached: menuCacheTime !== null,
      },
    });
  } catch (error) {
    console.error('❌ Error Ollama:', error.message);
    
    // Respuesta de fallback profesional
    const fallbackResponse = 'Disculpa, estoy teniendo problemas técnicos. Por favor, contacta con nuestro gerente para asistencia personalizada. 🙏';
    
    if (error.code === 'ECONNREFUSED' || error.code === 'ETIMEDOUT' || error.code === 'ENOTFOUND') {
      return res.status(200).json({
        success: true,
        data: {
          message: fallbackResponse,
          model: 'fallback',
          error: 'IA temporalmente no disponible',
        },
      });
    }

    res.status(500).json({
      success: false,
      message: fallbackResponse,
      error: error.message,
    });
  }
};

/**
 * Verificar disponibilidad de Ollama
 */
export const checkOllamaStatus = async (req, res) => {
  try {
    const ollamaUrl = process.env.OLLAMA_URL || 'http://localhost:11434';
    
    const response = await axios.get(`${ollamaUrl}/api/tags`, {
      timeout: 5000,
    });

    res.status(200).json({
      success: true,
      available: true,
      models: response.data.models || [],
    });
  } catch (error) {
    res.status(200).json({
      success: true,
      available: false,
      message: 'Ollama no está disponible',
    });
  }
};
