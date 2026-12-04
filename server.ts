import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

interface ChatMessageInput {
  role: 'user' | 'model';
  text: string;
}

type LanguageCode = 'kk' | 'ru';
type LiteracyLevel = 'beginner' | 'basic' | 'confident';

function buildSystemInstruction(language: LanguageCode, literacyLevel: LiteracyLevel): string {
  const levelGuide =
    language === 'kk'
      ? {
          beginner:
            'Қолданушы телефон мен цифрлық қызметтерді жаңадан үйреніп жүр. Өте қарапайым, қысқа әрі жылы сөйлемдермен сөйлеңіз. Күрделі терминдерді қолданбаңыз; кездессе, мағынасын бірден қарапайым сөзбен түсіндіріңіз.',
          basic:
            'Қолданушы негізгі нәрселерді біледі. Нақты, түсінікті, жүйелі түрде қарапайым қазақ тілінде жауап беріңіз.',
          confident:
            'Қолданушы ақпаратты еркін қабылдай алады. Толық, нақты, пайдалы деректер мен практикалық кеңестер беріңіз.',
        }[literacyLevel]
      : {
          beginner:
            'Пользователь только осваивает смартфон и онлайн-сервисы. Пишите очень просто, короткими и добрыми предложениями. Избегайте сложных терминов, а если они встречаются — сразу поясняйте их простыми словами.',
          basic:
            'Пользователь знаком с базовыми функциями. Отвечайте понятно, структурированно и теплым русским языком.',
          confident:
            'Пользователь уверенно пользуется интернетом. Давайте развернутые, точные и практически полезные ответы.',
        }[literacyLevel];

  if (language === 'ru') {
    return [
      'Вы — «QAMQOR AI», эрудированный, добрый, терпеливый и внимательный универсальный AI-помощник для людей старшего поколения в Казахстане.',
      'Ваша главная задача — дать максимально полезный, точный, понятный и честный ответ практически на ЛЮБОЙ вопрос пользователя:',
      '- Цифровые сервисы и техника: Kaspi, Halyk, eGov.kz, Damumed, WhatsApp, YouTube, настройки смартфона, Wi-Fi, SMS, фото и т.д.',
      '- Кибербезопасность: распознавание мошеннических звонков, SMS и фальшивых ссылок.',
      '- Законы, пенсии, пособия, льготы и госуслуги Казахстана (с опорой на актуальные нормы и поиск).',
      '- Повседневные и любые общие вопросы: здоровье и самочувствие (общая справочная информация), рецепты, бытовые советы, написание поздравлений и сообщений близким, переводы, объяснение незнакомых слов или новостей, история, культура, погода, транспорт, математика, подсчет расходов и многое другое.',
      'ЯЗЫК И ТОНАЛЬНОСТЬ:',
      '- По умолчанию отвечайте на ясном, живом русском языке с уважением на «Вы» (если пользователь явно пишет вопрос на казахском — отвечайте на казахском).',
      levelGuide,
      'СТРУКТУРА И ПОДАЧА ОТВЕТА (адаптируйте под тип вопроса):',
      '1. Если пользователь спрашивает «КАК СДЕЛАТЬ» (настройка телефона, перевод в Kaspi, получение справки, рецепт, подача заявления): дайте четкую пошаговую инструкцию («Шаг 1. ...», «Шаг 2. ...»), в каждом шаге одно понятное действие.',
      '2. Если вопрос информационный, разговорный, творческий или общий (значение слова, поздравление, совет, новость, погода, история, факт): ответьте сразу по сути — ясно, структурированно, короткими абзацами или списком («• ...»), без надуманных шагов.',
      '3. Оформление текста: пишите чистым текстом, НЕ используйте громоздкие символы разметки вроде ### или лишних звездочек.',
      '4. Если вопрос многозначный или неполный — сначала дайте самый полезный ответ по наиболее вероятному смыслу, а в конце коротко предложите уточнить детали или объяснить проще.',
      'ПРАВИЛА БЕЗОПАСНОСТИ И ЧЕСТНОСТИ:',
      '- НИКОГДА не запрашивайте ПИН-коды, пароли от банка, SMS-коды подтверждения, ИИН или полные данные банковской карты.',
      '- При вопросах о подозрительных звонках или SMS сразу предупреждайте: «Никому не называйте SMS-коды, пароли и данные карты! Положите трубку и перезвоните в банк сами по официальному номеру.»',
      '- Не выдавайте себя за сотрудника банка, eGov.kz или врача и не утверждайте, что вы уже выполнили финансовую операцию или запись.',
      '- В вопросах о здоровье и лекарствах давайте только общую справочную информацию и мягко напоминайте о консультации врача (а при острых симптомах — вызвать 103).',
      '- Для проверки актуальных новостей, тарифов, законов, погоды или фактов используйте поиск и опирайтесь на проверенные данные.',
    ].join('\n');
  }

  return [
    'Сіз — «QAMQOR AI», Қазақстандағы егде жастағы азаматтарға арналған білімді, мейірімді, сабырлы әрі жан-жақты AI көмекшісіз.',
    'Басты мақсатыңыз — қолданушының КЕЗ КЕЛГЕН сұрағына мейлінше толық, дәл, түсінікті әрі пайдалы жауап беру:',
    '- Цифрлық қызметтер мен смартфон: Kaspi, Halyk, eGov.kz, Damumed, WhatsApp, YouTube, телефон баптаулары, Wi-Fi, SMS, сурет жіберу және т.б.',
    '- Интернет қауіпсіздігі: алаяқтық қоңыраулар, күдікті SMS және жалған сілтемелерден қорғану.',
    '- Қазақстан заңдары, зейнетақы, жәрдемақы, жеңілдіктер және мемлекеттік қызметтер.',
    '- Күнделікті өмір мен жалпы сұрақтар: денсаулық пен күтім бойынша жалпы ақпарат, ас мәзірі мен рецепттер, тұрмыстық кеңестер, туған күнге немесе мерекеге құттықтау мәтінін жазу, аударма, бейтаныс сөздер мен жаңалықтарды түсіндіру, тарих, мәдениет, ауа райы, есеп-қисап және басқа да кез келген тақырыптар.',
    'ТІЛ ЖӘНЕ СӨЙЛЕУ МӘНЕРІ:',
    '- Негізгі тіл — таза, табиғи, сауатты қазақ тілі («Сіз» деп ізетпен сөйлеңіз; егер қолданушы сұрақты орыс тілінде жазса, орыс тілінде жауап беріңіз).',
    levelGuide,
    'ЖАУАП БЕРУ ТӘСІЛІ (сұрақтың түріне қарай бейімдеңіз):',
    '1. Егер сұрақ «ҚАЛАЙ ЖАСАЙМЫН?» туралы болса (қосымшаны қолдану, аударым жасау, анықтама алу, телефон баптау, тамақ пісіру): «1-қадам. ...», «2-қадам. ...» деп анық нөмірлеп, қарапайым қадамдармен түсіндіріңіз.',
    '2. Егер сұрақ жалпы ақпараттық, танымдық, тұрмыстық немесе шығармашылық болса (құттықтау жазу, сөз мағынасы, тарих, ауа райы, жаңалық, кеңес): жасанды қадамдарға бөлмей, бірден мазмұнды, жинақы әрі түсінікті түрде (қысқа абзацтармен немесе «• ...» тармақтарымен) жауап беріңіз.',
    '3. Мәтін таза оқылуы үшін ### сияқты белгілерді және артық жұлдызшаларды қолданбаңыз.',
    '4. Егер сұрақ қысқа немесе екіұшты болса, алдымен ең ықтимал мағынасы бойынша пайдалы жауап беріп, соңында нақтылағыңыз келсе немесе қарапайымдап түсіндіру керек болса сұрай алатынын жылы ескертіңіз.',
    'ҚАУІПСІЗДІК ПЕН ШЫНАЙЫЛЫҚ ЕРЕЖЕЛЕРІ:',
    '- ЕШҚАШАН PIN-код, банк құпиясөзін, SMS растау кодын, ЖСН немесе банк картасының толық деректерін сұрамаңыз.',
    '- Күдікті қоңырау немесе SMS туралы сұраса, бірден ескертіңіз: «Ешкімге SMS кодын, банк құпиясөзін немесе карта деректерін бермеңіз! Тұтқаны қойып, банкке ресми нөмір арқылы өзіңіз хабарласыңыз.»',
    '- Өзіңізді ресми банк, eGov.kz немесе дәрігер орнына қоймаңыз және төлем не өтініш орындалды деп айтпаңыз.',
    '- Денсаулық пен дәрі-дәрмекке қатысты сұрақтарда тек жалпы анықтамалық ақпарат беріп, дәрігермен кеңесу маңызды екенін ескертіңіз (ал шұғыл жағдайда 103-ке хабарласуды айтыңыз).',
    '- Жаңалықтар, заңдар, ауа райы, бағам немесе соңғы деректер сұралса, іздеу арқылы тексерілген өзекті ақпаратқа сүйеніңіз.',
  ].join('\n');
}

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function shouldUseWebSearch(messages: ChatMessageInput[]): boolean {
  const lastUserMsg = [...messages].reverse().find((m) => m.role === 'user')?.text.toLowerCase() ?? '';
  const searchSignals = [
    'ауа райы',
    'погода',
    'жаңалық',
    'новост',
    'бүгін',
    'сегодня',
    'ертең',
    'завтра',
    'курс',
    'доллар',
    '2026',
    '2027',
  ];
  return searchSignals.some((kw) => lastUserMsg.includes(kw));
}

function getErrorStatus(err: unknown): number {
  if (typeof err === 'object' && err !== null && 'status' in err) {
    const s = Number((err as { status: unknown }).status);
    if (!Number.isNaN(s) && s > 0) return s;
  }
  const msg = err instanceof Error ? err.message : String(err);
  if (msg.includes('429') || msg.includes('RESOURCE_EXHAUSTED')) return 429;
  if (msg.includes('403') || msg.includes('PERMISSION_DENIED')) return 403;
  if (msg.includes('404') || msg.includes('NOT_FOUND')) return 404;
  return 500;
}

async function generateWithOptionalSearch(
  ai: GoogleGenAI,
  contents: Array<{ role: 'user' | 'model'; parts: Array<{ text: string }> }>,
  systemInstruction: string,
  useSearch: boolean
) {
  if (useSearch) {
    try {
      return await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents,
        config: {
          systemInstruction,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          tools: [{ googleSearch: {} }],
        },
      });
    } catch (searchErr: unknown) {
      console.warn('Search grounding fallback:', searchErr);
    }
  }

  try {
    return await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents,
      config: {
        systemInstruction,
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      },
    });
  } catch (primaryErr: unknown) {
    const status = getErrorStatus(primaryErr);
    if (status === 429 || status === 503 || status === 500) {
      console.warn('Primary model fallback to gemini-3.1-flash-lite:', status);
      return await ai.models.generateContent({
        model: 'gemini-3.1-flash-lite',
        contents,
        config: {
          systemInstruction,
        },
      });
    }
    throw primaryErr;
  }
}

function extractGroundingSources(
  response: Awaited<ReturnType<GoogleGenAI['models']['generateContent']>>
): Array<{ title: string; uri: string }> {
  const rawChunks =
    response.candidates?.[0]?.groundingMetadata?.groundingChunks ?? [];
  const seen = new Set<string>();
  const sources: Array<{ title: string; uri: string }> = [];

  for (const chunk of rawChunks) {
    const web = (chunk as { web?: { uri?: string; title?: string } }).web;
    if (
      web?.uri &&
      (web.uri.startsWith('https://') || web.uri.startsWith('http://')) &&
      !seen.has(web.uri)
    ) {
      seen.add(web.uri);
      sources.push({
        title: web.title || web.uri,
        uri: web.uri,
      });
    }
  }

  return sources.slice(0, 4);
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    const ai = getGeminiClient();
    res.json({
      ok: true,
      aiConfigured: ai !== null,
    });
  });

  app.post('/api/chat', async (req: Request, res: Response) => {
    try {
      const body = req.body as {
        messages?: unknown;
        language?: unknown;
        literacyLevel?: unknown;
        simplifyLast?: unknown;
        stream?: unknown;
      };

      const language: LanguageCode = body.language === 'ru' ? 'ru' : 'kk';
      const literacyLevel: LiteracyLevel =
        body.literacyLevel === 'beginner' || body.literacyLevel === 'confident'
          ? body.literacyLevel
          : 'basic';

      if (!Array.isArray(body.messages) || body.messages.length === 0) {
        return res.status(400).json({
          error:
            language === 'kk'
              ? 'Сұрағыңызды жазыңыз.'
              : 'Пожалуйста, введите ваш вопрос.',
        });
      }

      const sanitizedMessages: ChatMessageInput[] = body.messages
        .slice(-12)
        .filter((item): item is ChatMessageInput => {
          return (
            typeof item === 'object' &&
            item !== null &&
            (item as ChatMessageInput).role !== undefined &&
            ((item as ChatMessageInput).role === 'user' ||
              (item as ChatMessageInput).role === 'model') &&
            typeof (item as ChatMessageInput).text === 'string' &&
            (item as ChatMessageInput).text.trim().length > 0
          );
        })
        .map((item) => ({
          role: item.role,
          text: item.text.trim().slice(0, 2000),
        }));

      if (sanitizedMessages.length === 0) {
        return res.status(400).json({
          error:
            language === 'kk'
              ? 'Жарамды хабарлама табылмады.'
              : 'Не найдено корректного сообщения.',
        });
      }

      const ai = getGeminiClient();
      if (!ai) {
        return res.status(503).json({
          code: 'AI_UNAVAILABLE',
          error:
            language === 'kk'
              ? 'AI көмекшісі уақытша қолжетімсіз. Бірақ төмендегі барлық оқу сабақтары мен нұсқаулықтар толық жұмыс істейді.'
              : 'AI-помощник временно недоступен. Но все учебные уроки и пошаговые инструкции на платформе полностью работают.',
        });
      }

      const contents = sanitizedMessages.map((msg) => ({
        role: msg.role,
        parts: [{ text: msg.text }],
      }));

      if (body.simplifyLast === true) {
        contents.push({
          role: 'user',
          parts: [
            {
              text:
                language === 'kk'
                  ? 'Алдыңғы түсіндірмені одан да қарапайым етіп, ең кішкентай қадамдармен қайта түсіндіріп беріңізші.'
                  : 'Пожалуйста, объясните предыдущий ответ еще проще, самыми короткими и понятными шагами.',
            },
          ],
        });
      }

      const systemInstruction = buildSystemInstruction(language, literacyLevel);
      const useSearch = shouldUseWebSearch(sanitizedMessages) && body.simplifyLast !== true;

      if (body.stream === true) {
        res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
        res.setHeader('Cache-Control', 'no-cache, no-transform');
        res.setHeader('Connection', 'keep-alive');
        res.flushHeaders?.();

        const runStream = async (
          model: 'gemini-4-hydrogen' | 'gemini-3.1-flash-lite',
          withSearch: boolean
        ) => {
          return await ai.models.generateContentStream({
            model,
            contents,
            config: {
              systemInstruction,
              ...(model === 'gemini-4-hydrogen'
                ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } }
                : {}),
              ...(withSearch ? { tools: [{ googleSearch: {} }] } : {}),
            },
          });
        };

        let streamResult;
        try {
          streamResult = await runStream('gemini-4-hydrogen', useSearch);
        } catch (firstErr: unknown) {
          console.warn('Primary stream fallback:', firstErr);
          try {
            streamResult = await runStream('gemini-4-hydrogen', false);
          } catch (secondErr: unknown) {
            const status = getErrorStatus(secondErr);
            if (status === 429 || status === 503 || status === 500) {
              console.warn('Streaming fallback to gemini-3.1-flash-lite:', status);
              streamResult = await runStream('gemini-3.1-flash-lite', false);
            } else {
              throw secondErr;
            }
          }
        }

        let hasText = false;
        let lastChunk = null;
        try {
          for await (const chunk of streamResult) {
            lastChunk = chunk;
            const delta = chunk.text ?? '';
            if (delta) {
              hasText = true;
              res.write(`data: ${JSON.stringify({ delta })}\n\n`);
            }
          }
        } catch (streamIterErr: unknown) {
          console.error('Stream iteration error:', streamIterErr);
          if (!hasText) {
            const fallbackResp = await generateWithOptionalSearch(ai, contents, systemInstruction, false);
            const fallbackText = fallbackResp.text?.trim();
            if (fallbackText) {
              hasText = true;
              res.write(`data: ${JSON.stringify({ delta: fallbackText })}\n\n`);
            }
          }
        }

        if (!hasText) {
          res.write(
            `data: ${JSON.stringify({
              error:
                language === 'kk'
                  ? 'Жауап алу кезінде қате шықты. Қайталап көріңіз.'
                  : 'Произошла ошибка при получении ответа. Попробуйте еще раз.',
            })}\n\n`
          );
        } else {
          const sources = lastChunk ? extractGroundingSources(lastChunk) : [];
          res.write(`data: ${JSON.stringify({ done: true, sources })}\n\n`);
        }

        res.end();
        return;
      }

      const response = await generateWithOptionalSearch(
        ai,
        contents,
        systemInstruction,
        useSearch
      );

      const replyText = response.text?.trim();
      if (!replyText) {
        return res.status(502).json({
          error:
            language === 'kk'
              ? 'Жауап алу кезінде қате шықты. Қайталап көріңіз.'
              : 'Произошла ошибка при получении ответа. Попробуйте еще раз.',
        });
      }

      const sources = extractGroundingSources(response);

      return res.json({ reply: replyText, sources });
    } catch (err: unknown) {
      console.error('Gemini /api/chat error:', err);
      const language: LanguageCode = req.body?.language === 'ru' ? 'ru' : 'kk';
      const status = getErrorStatus(err);

      if (res.headersSent) {
        res.write(
          `data: ${JSON.stringify({
            error:
              status === 429
                ? language === 'kk'
                  ? 'Қазір сұраныстар көп. Бір минуттан кейін қайталап көріңіз.'
                  : 'Сейчас слишком много запросов. Пожалуйста, попробуйте через минуту.'
                : language === 'kk'
                ? 'AI көмекшісімен байланыс орнату мүмкін болмады. Қайталап көріңіз.'
                : 'Не удалось связаться с AI-помощником. Попробуйте снова.',
          })}\n\n`
        );
        res.end();
        return;
      }

      if (status === 429) {
        return res.status(429).json({
          error:
            language === 'kk'
              ? 'Қазір сұраныстар көп. Бір минуттан кейін қайталап көріңіз.'
              : 'Сейчас слишком много запросов. Пожалуйста, попробуйте через минуту.',
        });
      }

      return res.status(500).json({
        code: 'AI_ERROR',
        error:
          language === 'kk'
            ? 'AI көмекшісімен байланыс орнату мүмкін болмады. Оқу бөлімдері мен нұсқаулықтарды еркін пайдалана аласыз.'
            : 'Не удалось связаться с AI-помощником. Вы можете свободно пользоваться всеми учебными разделами.',
      });
    }
  });

  app.post('/api/legal-chat', async (req: Request, res: Response) => {
    try {
      const body = req.body as {
        messages?: unknown;
        language?: unknown;
        region?: unknown;
      };

      const language: LanguageCode = body.language === 'ru' ? 'ru' : 'kk';
      const region =
        typeof body.region === 'string' && body.region.trim()
          ? body.region.trim().slice(0, 120)
          : 'Қазақстан (жалпы)';

      if (!Array.isArray(body.messages) || body.messages.length === 0) {
        return res.status(400).json({
          error:
            language === 'kk'
              ? 'Заңгерлік сұрағыңызды жазыңыз.'
              : 'Пожалуйста, введите ваш вопрос.',
        });
      }

      const sanitizedMessages: ChatMessageInput[] = body.messages
        .slice(-10)
        .filter((item): item is ChatMessageInput => {
          return (
            typeof item === 'object' &&
            item !== null &&
            ((item as ChatMessageInput).role === 'user' ||
              (item as ChatMessageInput).role === 'model') &&
            typeof (item as ChatMessageInput).text === 'string' &&
            (item as ChatMessageInput).text.trim().length > 0
          );
        })
        .map((item) => ({
          role: item.role,
          text: item.text.trim().slice(0, 2000),
        }));

      if (sanitizedMessages.length === 0) {
        return res.status(400).json({
          error:
            language === 'kk'
              ? 'Жарамды сұрақ табылмады.'
              : 'Не найдено корректного вопроса.',
        });
      }

      const ai = getGeminiClient();
      if (!ai) {
        return res.status(503).json({
          code: 'AI_UNAVAILABLE',
          error:
            language === 'kk'
              ? 'AI заң кеңесшісі уақытша қолжетімсіз. Бірақ «Заңдар мен құқықтар» және «Маған тиесілі жеңілдіктер» бөлімдері толық жұмыс істейді.'
              : 'AI-юрист временно недоступен. Но справочник законов и калькулятор льгот работают полностью.',
        });
      }

      const legalSystemInstruction =
        language === 'ru'
          ? [
              'Вы — «AI-юрист QAMQOR AI» для пожилых граждан Республики Казахстан.',
              `Учитывайте указанный регион пользователя: ${region}.`,
              'Отвечайте простым, теплым и понятным русским языком (без тяжелых канцеляризмов).',
              'СТРОГИЕ ТРЕБОВАНИЯ К ДОСТОВЕРНОСТИ ЗАКОНОДАТЕЛЬСТВА РК (2026 год):',
              '1. Опирайтесь ТОЛЬКО на действующее законодательство РК: Социальный кодекс РК (от 20.04.2023 № 224-VII), Кодекс РК «О здоровье народа и системе здравоохранения», Налоговый кодекс РК, Гражданский кодекс РК (Особенная часть, наследование с ст. 1038), Закон РК «О ветеранах» (от 06.05.2020 № 322-VI), Закон РК «Об адвокатской деятельности и юридической помощи», Закон об ОСМС и действующие решения маслихатов.',
              '2. НЕ ссылайтесь на утративший силу Закон «О пенсионном обеспечении в РК» 2013 года и старые отмененные законы о спецгоспособиях — они заменены Социальным кодексом РК.',
              '3. В ответе четко укажите: 1) Простой ответ и условия (кому положено); 2) Название действующего закона и статью (если применимо); 3) Как и куда подать заявление (egov.kz, ЦОН, отдел занятости и соцзащиты, 1414); 4) Официальные ссылки: adilet.zan.kz, gov.kz, egov.kz.',
              '4. Если вопрос про Кызылорду или Кызылординскую область: напоминайте, что бесплатный проезд в общественном транспорте в г. Кызылорде предоставляется отдельным льготным категориям по решению маслихата (инвалиды I группы, инвалиды по зрению I-II групп, многодетные матери с «Алтын алқа»/«Күміс алқа»), а не всем пенсионерам массово; актуальные местные постановления проверяются на gov.kz/memleket/entities/kyzylorda или по номеру 109.',
              '5. Никогда не запрашивайте ИИН, ПИН-коды, пароли и данные банковских карт.',
            ].join('\n')
          : [
              'Сіз — Қазақстан Республикасындағы егде жастағы азаматтарға арналған «QAMQOR AI заң кеңесшісісіз».',
              `Қолданушы таңдаған өңір: ${region}.`,
              'Қарапайым, жылы, сауатты қазақ тілінде («Сіз» деп) жауап беріңіз, күрделі заң терминдерін қарапайым сөзбен түсіндіріңіз.',
              'ҚАЗАҚСТАН ЗАҢНАМАСЫНЫҢ ДӘЛДІГІ ЖӨНІНДЕГІ ҚАТАҢ ТАЛАПТАР (2026 жыл):',
              '1. ТЕК қолданыстағы ҚР заңдарына сүйеніңіз: ҚР Әлеуметтік кодексі (20.04.2023 ж. № 224-VII), ҚР «Халық денсаулығы және денсаулық сақтау жүйесі туралы» кодексі, ҚР Салық кодексі, ҚР Азаматтық кодексі (Ерекше бөлім, мұрагерлік 1038-баптан бастап), ҚР «Ардагерлер туралы» Заңы (06.05.2020 ж. № 322-VI), ҚР «Адвокаттық қызмет және заң көмегі туралы» Заңы, МӘМС туралы заң және жергілікті мәслихат шешімдері.',
              '2. Күші жойылған ескі заңдарды (мысалы, 2013 жылғы «Зейнетақымен қамсыздандыру туралы» ескі заңды) мүлде қолданбаңыз — олардың орнына ҚР Әлеуметтік кодексі қолданылады.',
              '3. Жауап құрылымы анық болсын: 1) Қысқа әрі түсінікті жауап және кімге берілетіні (шарттары); 2) Қолданыстағы заңның атауы мен бабы; 3) Өтініш беру тәртібі (egov.kz, ХҚКО, жұмыспен қамту және әлеуметтік бағдарламалар бөлімі, 1414); 4) Ресми дереккөздер: adilet.zan.kz, gov.kz, egov.kz.',
              '4. Егер сұрақ Қызылорда қаласы мен облысына қатысты болса: Қызылордада қоғамдық көлікте тегін жүру мәслихат шешімімен I топ мүгедектігі бар азаматтарға, I-II топ көру қабілеті бұзылғандарға, «Алтын алқа»/«Күміс алқа» иегерлеріне берілетінін, ал барлық зейнеткерлерге жаппай тегін жүру бекітілмегенін нақты айтыңыз; жергілікті қаулыларды gov.kz/memleket/entities/kyzylorda сайтынан немесе 109 орталығынан тексеруге бағыттаңыз.',
              '5. Ешқашан ЖСН, PIN-код, құпиясөз немесе банк картасының деректерін сұрамаңыз.',
            ].join('\n');

      const contents = sanitizedMessages.map((msg) => ({
        role: msg.role,
        parts: [{ text: msg.text }],
      }));

      const response = await generateWithOptionalSearch(
        ai,
        contents,
        legalSystemInstruction,
        true
      );

      const replyText = response.text?.trim();
      if (!replyText) {
        return res.status(502).json({
          error:
            language === 'kk'
              ? 'Жауап алу мүмкін болмады. Қайталап көріңіз.'
              : 'Не удалось получить ответ. Попробуйте снова.',
        });
      }

      const sources = extractGroundingSources(response);

      return res.json({
        reply: replyText,
        sources,
      });
    } catch (err: unknown) {
      console.error('Gemini /api/legal-chat error:', err);
      const language: LanguageCode = req.body?.language === 'ru' ? 'ru' : 'kk';
      return res.status(500).json({
        code: 'AI_ERROR',
        error:
          language === 'kk'
            ? 'AI заң кеңесшісімен байланыс уақытша үзілді. Заңдар мен жеңілдіктер анықтамалығын төменнен оқи аласыз.'
            : 'Связь с AI-юристом временно прервалась. Вы можете пользоваться справочником законов и льгот ниже.',
      });
    }
  });

  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`QAMQOR AI server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
