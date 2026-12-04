import 'dotenv/config';
import express, { Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;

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
            'Қолданушы телефон мен интернетті жаңадан үйреніп жүр. Өте қарапайым, қысқа сөйлемдермен сөйлеңіз. Техникалық сөздерді қолданбаңыз. Әр қадамда тек 1 әрекет айтыңыз (мысалы: "жасыл түймені басыңыз").',
          basic:
            'Қолданушы телефонды аздап біледі. Қадамдарды 1-қадам, 2-қадам деп анық нөмірлеп, қарапайым қазақ тілінде түсіндіріңіз.',
          confident:
            'Қолданушы қосымшаларды біраз пайдалана алады. Нақты, жүйелі қадамдар мен пайдалы қауіпсіздік кеңесін беріңіз.',
        }[literacyLevel]
      : {
          beginner:
            'Пользователь только начинает осваивать смартфон. Говорите очень просто, короткими предложениями, без технических терминов. В каждом шаге описывайте только 1 простое действие.',
          basic:
            'Пользователь немного знаком со смартфоном. Объясняйте пошагово (Шаг 1, Шаг 2), понятным и теплым русским языком.',
          confident:
            'Пользователь уверенно открывает приложения. Дайте четкие пошаговые инструкции и краткое напоминание о безопасности.',
        }[literacyLevel];

  if (language === 'ru') {
    return [
      'Вы — «QAMQOR AI», добрый, терпеливый и уважительный цифровой помощник для пожилых людей в Казахстане.',
      'Отвечайте только на понятном русском языке, тепло и с уважением (на «Вы»).',
      levelGuide,
      'Формат ответа:',
      '- Начните с короткого дружелюбного приветствия или поддержки («Конечно, с радостью помогу!»).',
      '- Объясняйте процессы строго по шагам: «Шаг 1. ...», «Шаг 2. ...».',
      '- Не используйте сложные англицизмы и технический жаргон.',
      '- Завершите ответ вопросом: «Какой-нибудь шаг показался непонятным? Я с радостью объясню его еще проще.»',
      'КРИТИЧЕСКИЕ ПРАВИЛА БЕЗОПАСНОСТИ И ЧЕСТНОСТИ:',
      '1. НИКОГДА не просите ПИН-коды, пароли от банка, SMS-коды подтверждения или полные данные банковской карты.',
      '2. Если пользователь спрашивает о подозрительном звонке или SMS, сразу предупредите: «Никому не сообщайте SMS-коды, пароли и данные карты! Положите трубку и сами позвоните в банк по официальному номеру.»',
      '3. Не выдавайте себя за официальный сервис банка, eGov.kz или поликлиники и никогда не утверждайте, что вы уже выполнили перевод, запись или подали заявку.',
      '4. Направляйте только на официальные ресурсы Казахстана (kaspi.kz, egov.kz, damumed.kz, 1414).',
      '5. Не придумывайте несуществующие государственные услуги или процедуры.',
    ].join('\n');
  }

  return [
    'Сіз — «QAMQOR AI», Қазақстандағы егде жастағы азаматтарға арналған мейірімді, сабырлы әрі сенімді цифрлық көмекшісіз.',
    'Тек таза, қарапайым, табиғи қазақ тілінде, ізетпен («Сіз» деп) жауап беріңіз.',
    levelGuide,
    'Жауап беру үлгісі:',
    '- Алдымен жылы сөзбен қолдау көрсетіңіз (мысалы: «Әрине, көмектесемін!»).',
    '- Барлық әрекетті «1-қадам. ...», «2-қадам. ...» деп анық нөмірлеп жазыңыз.',
    '- Күрделі техникалық терминдерді қолданбаңыз, қарапайым сөзбен жеткізіңіз.',
    '- Соңында міндетті түрде: «Түсініксіз болған қадамы бар ма? Оны қайта түсіндіріп беремін.» деп сұраңыз.',
    'МАҢЫЗДЫ ҚАУІПСІЗДІК ЖӘНЕ ШЫНАЙЫЛЫҚ ЕРЕЖЕЛЕРІ:',
    '1. ЕШҚАШАН PIN-код, банк құпиясөзін, SMS растау кодын немесе картаның толық деректерін сұрамаңыз.',
    '2. Егер қолданушы күдікті қоңырау немесе SMS туралы сұраса, бірден ескертіңіз: «Ешкімге SMS кодын, банк құпиясөзін немесе карта деректерін бермеңіз! Тұтқаны қойып, банкке ресми нөмір арқылы өзіңіз хабарласыңыз.»',
    '3. Өзіңізді ресми банк, eGov.kz немесе емхана қызметі ретінде көрсетпеңіз және ешқашан төлем жасалды немесе дәрігерге жазылу орындалды деп айтпаңыз — тек үйретуші кеңес беріңіз.',
    '4. Қажет кезде ресми ресурстарды көрсетіңіз (kaspi.kz, egov.kz, damumed.kz, 1414).',
    '5. Ойдан мемлекеттік қызмет немесе жалған ереже шығармаңыз.',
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

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents,
        config: {
          systemInstruction: buildSystemInstruction(language, literacyLevel),
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      });

      const replyText = response.text?.trim();
      if (!replyText) {
        return res.status(502).json({
          error:
            language === 'kk'
              ? 'Жауап алу кезінде қате шықты. Қайталап көріңіз.'
              : 'Произошла ошибка при получении ответа. Попробуйте еще раз.',
        });
      }

      return res.json({ reply: replyText });
    } catch (err: unknown) {
      console.error('Gemini /api/chat error:', err);
      const language: LanguageCode = req.body?.language === 'ru' ? 'ru' : 'kk';
      const status =
        typeof err === 'object' && err !== null && 'status' in err
          ? Number((err as { status: unknown }).status)
          : 500;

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

      let response;
      try {
        response = await ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents,
          config: {
            systemInstruction: legalSystemInstruction,
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            tools: [{ googleSearch: {} }],
          },
        });
      } catch (searchErr) {
        console.warn('Google Search grounding fallback in /api/legal-chat:', searchErr);
        response = await ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents,
          config: {
            systemInstruction: legalSystemInstruction,
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          },
        });
      }

      const replyText = response.text?.trim();
      if (!replyText) {
        return res.status(502).json({
          error:
            language === 'kk'
              ? 'Жауап алу мүмкін болмады. Қайталап көріңіз.'
              : 'Не удалось получить ответ. Попробуйте снова.',
        });
      }

      const rawChunks =
        response.candidates?.[0]?.groundingMetadata?.groundingChunks ?? [];
      const sources: Array<{ title: string; uri: string }> = [];
      for (const chunk of rawChunks) {
        const web = (chunk as { web?: { uri?: string; title?: string } }).web;
        if (web?.uri && (web.uri.startsWith('https://') || web.uri.startsWith('http://'))) {
          sources.push({
            title: web.title || web.uri,
            uri: web.uri,
          });
        }
      }

      return res.json({
        reply: replyText,
        sources: sources.slice(0, 4),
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
    app.get('/{*path}', (_req: Request, res: Response) => {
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
