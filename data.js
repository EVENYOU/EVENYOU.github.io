/**
 * ============================================================================
 * 🎮 БАЗА ДАННЫХ САЙТА — EVENYOU STUDIO (data.js)
 * ============================================================================
 * 
 * Все карточки и тексты сайта настраиваются здесь!
 * Больше НЕ нужно писать сложные длинные объекты, если вы просто хотите
 * добавить новую игру, программу или новость.
 * 
 * 🔍 БЫСТРАЯ НАВИГАЦИЯ ПО ФАЙЛУ (нажмите Ctrl+F или Cmd+F):
 *   • [ИГРЫ]    — список игр (массив games)
 *   • [СОФТ]    — программы и утилиты (массив software)
 *   • [НОВОСТИ] — новости и девлоги (массив news)
 *   • [СТУДИЯ]  — информация о студии и контакты (studio)
 * 
 * ────────────────────────────────────────────────────────────────────────────
 * ⚡ ГОТОВЫЕ ШАБЛОНЫ «СКОПИРУЙ И ВСТАВЬ»:
 * ────────────────────────────────────────────────────────────────────────────
 * 
 * 🕹️ 1. ШАБЛОН ДЛЯ НОВОЙ ИГРЫ (вставить в массив games под меткой [ИГРЫ]):
 *   {
 *     name: "Название игры",
 *     status: "Бесплатно",              // "Бесплатно" / "В разработке" / "4.99$"
 *     platform: "Windows, Android",     // значки платформ подставятся автоматически
 *     desc: "Краткое описание игры для открытой карточки",
 *     cover: "SCREEN/thumbnail.webp",   // картинка обложки (если нет — удалите строчку)
 *     link: "https://gamejolt.com/..."  // ссылка на игру (если нет — удалите строчку)
 *   },
 * 
 * 💻 2. ШАБЛОН ПРОГРАММЫ (вставить в массив software под меткой [СОФТ]):
 *   {
 *     name: "Название программы",
 *     status: "В разработке",           // "Бесплатно" / "В разработке" / "Концепт"
 *     platform: "Windows, macOS",
 *     desc: "Описание возможностей программы",
 *     cover: "",                        // обложка (по желанию)
 *     link: "https://..."               // ссылка (по желанию)
 *   },
 * 
 * 📰 3. ШАБЛОН НОВОСТИ (вставить в массив news под меткой [НОВОСТИ]):
 *   {
 *     title: "Заголовок новости",
 *     date: "Ноябрь 2026",
 *     tag: "Девлог",                    // "Анонс", "Девлог" или "Релиз"
 *     text: "Текст новости или отчёта о разработке...",
 *     cover: "TENAF/Screenshots/1.png"  // обложка (по желанию)
 *   },
 * 
 * 💡 ПОЛЕЗНЫЕ ПОДСКАЗКИ:
 *   • Перевод на английский необязателен: если вы пишете просто строку
 *     ("Моя игра"), сайт сам покажет её на обоих языках.
 *     Но если нужен отдельный английский текст — можно писать:
 *     name: { ru: "Моя игра", en: "My Game" }
 *   • Нет картинки? Просто сотрите поле `cover` — карточка станет аккуратной
 *     минималистичной плиткой без картинки.
 *   • Не забывайте запятую `,` между фигурными скобками `{...},`!
 * ============================================================================
 */

window.SITE_DATA = {

  // ══════════════════════════════════════════════════════════════════════════
  // 0. СПИСОК СТУДИЙ-РАЗРАБОТЧИКОВ (ДЛЯ ПРИВЯЗКИ К ПРОЕКТАМ ПО ПОЛЮ `studio`)
  // ══════════════════════════════════════════════════════════════════════════
  studios: {
    "evenyou": {
      name: { en: "Evenyou Studio", ru: "Evenyou Studio" },
      logo: "logo.png",
      // monochromeLogo: true — логотип адаптируется под светлую/тёмную тему (чёрный/белый).
      // Поставь false, если используешь цветную картинку логотипа.
      monochromeLogo: true,
      subtitle: {
        en: "Independent game & software studio",
        ru: "Независимая студия игр и ПО"
      },
      badge: {
        en: "In-House Production",
        ru: "In-House проект"
      }
    }

    // Пример добавления ещё одной студии (раскомментируй при необходимости):
    /*
    "other-studio": {
      name: { en: "Other Studio", ru: "Другая студия" },
      logo: "other-logo.png",
      monochromeLogo: false,
      subtitle: {
        en: "Partner development team",
        ru: "Команда-партнёр"
      },
      badge: {
        en: "Co-Production",
        ru: "Совместный проект"
      }
    }
    */
  },

  // ══════════════════════════════════════════════════════════════════════════
  // [СТУДИЯ] — 1. О ГЛАВНОЙ СТУДИИ НА САЙТЕ (HERO & STUDIO PROFILE)
  // ══════════════════════════════════════════════════════════════════════════
  studio: {
    name: "Evenyou Studio",
    author: { en: "Evenyou Studio", ru: "Evenyou Studio" },
    logo: "logo.png",
    email: "feedplay.team@gmail.com",
    location: {
      en: "Independent game & software studio",
      ru: "Независимая студия игр и ПО"
    },
    heroKicker: {
      en: "Presents",
      ru: "Представляем"
    },
    heroTitle: {
      en: "Independent games<br>& software.",
      ru: "Независимые игры<br>и софт."
    },
    heroSub: {
      en: "We build games, software, and experimental digital projects — each one exploring a different idea, genre, or feeling.",
      ru: "Мы создаём видеоигры, программное обеспечение и экспериментальные цифровые проекты — каждый из которых исследует новую идею, жанр или ощущение."
    },
    aboutTitle: {
      en: "About Evenyou Studio.",
      ru: "Об Evenyou Studio."
    },
    aboutParagraphs: [
      {
        en: "Evenyou Studio is an independent studio building video games, software, and experimental digital projects.",
        ru: "Evenyou Studio — независимая студия, создающая видеоигры, программное обеспечение и экспериментальные цифровые проекты."
      },
      {
        en: "We don't follow a single genre or format. Each project is an opportunity to explore a new idea, technology, or feeling.",
        ru: "Мы не придерживаемся одного жанра или формата. Каждый проект — возможность исследовать новую идею, технологию или ощущение."
      }
    ],
    stats: [
      { num: "Independent", label: { en: "Independent studio and self-directed vision", ru: "Независимая студия и собственное видение" } },
      { num: "Small-scale", label: { en: "Small-scale development with attention to detail", ru: "Камерная разработка с вниманием к деталям" } },
      { num: "Experimental", label: { en: "Different genres, mechanics, and formats", ru: "Разные жанры, механики и форматы" } },
      { num: "Cross-platform", label: { en: "Projects for Windows, macOS, Android, iOS & Web", ru: "Проекты для Windows, macOS, Android, iOS и Web" } }
    ],
    disciplines: [
      {
        tag: { en: "01 · Games", ru: "01 · Игры" },
        title: { en: "Game Development", ru: "Game Development" },
        desc: {
          en: "Atmospheric horror, physics-driven sandboxes, and arcade projects built on Unity and C#.",
          ru: "Атмосферные хорроры, физические песочницы и аркадные игры на базе Unity и C#."
        }
      },
      {
        tag: { en: "02 · Software", ru: "02 · Программы" },
        title: { en: "Software Development", ru: "Software Development" },
        desc: {
          en: "Local-first utilities, audio software, and clean cross-platform applications built with Flutter and Dart.",
          ru: "Локальные утилиты, аудио-программы и кроссплатформенные приложения на Flutter и Dart."
        }
      },
      {
        tag: { en: "03 · Design", ru: "03 · Интерфейсы" },
        title: { en: "UI / UX", ru: "UI / UX" },
        desc: {
          en: "Minimalist interface systems, desktop and mobile OS concepts (EvenOS), and distraction-free ergonomics.",
          ru: "Минималистичные интерфейсные системы, концепты операционных сред EvenOS и чистая продуктовая эргономика."
        }
      },
      {
        tag: { en: "04 · Experiments", ru: "04 · Эксперименты" },
        title: { en: "Interactive Experiences", ru: "Interactive Experiences" },
        desc: {
          en: "Fourth-wall-breaking desktop narratives, procedural active-ragdoll physics, and digital experiments.",
          ru: "Проекты с разрушением четвёртой стены, процедурная физика активного рэгдолла и цифровые эксперименты."
        }
      },
      {
        tag: { en: "05 · Web", ru: "05 · Веб" },
        title: { en: "Web", ru: "Web" },
        desc: {
          en: "Fast, lightweight web interfaces, project showcases, and browser-accessible WebGL builds.",
          ru: "Быстрые и минималистичные веб-интерфейсы, интерактивные витрины и браузерные сборки на WebGL."
        }
      },
      {
        tag: { en: "06 · Mobile", ru: "06 · Мобайл" },
        title: { en: "Mobile", ru: "Mobile" },
        desc: {
          en: "Responsive one-thumb mobile games and ergonomic mobile interfaces for Android and iOS.",
          ru: "Мобильные игры с отзывчивым управлением одной рукой и интерфейсы для Android и iOS."
        }
      }
    ],
    timeline: [
      {
        period: "2025 – 2026",
        title: {
          en: "SCREEN, RagMania, EvenAudio & EvenOS",
          ru: "SCREEN, RagMania, EvenAudio и экосистема EvenOS"
        },
        desc: {
          en: "Active development of psychological thriller SCREEN, physics sandbox RagMania, local music player EvenAudio, and EvenOS desktop/mobile concepts.",
          ru: "Разработка психологического триллера SCREEN, физической песочницы RagMania, локального плеера EvenAudio и концептов EvenOS."
        }
      },
      {
        period: "2024",
        title: {
          en: "Public Releases on Windows, macOS & Android",
          ru: "Релизы на Windows, macOS и Android"
        },
        desc: {
          en: "Shipped tactical survival horror The Endless Night at Freddy's on Game Jolt & Itch.io and mobile arcade BrainRot Jumper on Android.",
          ru: "Выпуск тактического хоррора The Endless Night at Freddy's на Game Jolt и Itch.io, а также мобильного платформера BrainRot Jumper на Android."
        }
      },
      {
        period: "2022 – 2023",
        title: {
          en: "Cloud Architecture & Early Prototypes",
          ru: "Облачная архитектура и ранние прототипы"
        },
        desc: {
          en: "Built early studio prototypes (Sempai's Nightmare, Best Way) focusing on PlayFab cloud saves, authentication, and live leaderboards.",
          ru: "Создание ранних проектов и прототипов студии (Sempai's Nightmare, Best Way) с облачными сохранениями, авторизацией и таблицами лидеров."
        }
      }
    ],
    techStack: [
      "Unity",
      "C#",
      "Flutter",
      "Dart",
      "HTML / CSS / JavaScript",
      "Git",
      "Android",
      "WebGL"
    ],
    // Общая юридическая сноска внизу открытых карточек проектов и новостей (редактируется здесь):
    legalNote: {
      en: "Evenyou Studio, the Evenyou logo, EvenOS, EvenOS Mobile, EvenAudio, SCREEN, RagMania, and BrainRot Jumper are trademarks and project titles of Evenyou Studio. Apple, the Apple logo (), Mac, macOS, and iOS are trademarks of Apple Inc., registered in the U.S. and other countries and regions. Windows is a trademark of the Microsoft group of companies. Android is a trademark of Google LLC. Evenyou Studio is not affiliated with, sponsored, or endorsed by Apple Inc., Microsoft Corporation, or Google LLC.",
      ru: "Evenyou Studio, логотип Evenyou, EvenOS, EvenOS Mobile, EvenAudio, SCREEN, RagMania и BrainRot Jumper являются товарными знаками и названиями проектов Evenyou Studio. Apple, логотип Apple (), Mac, macOS и iOS являются товарными знаками компании Apple Inc., зарегистрированными в США и других странах и регионах. Windows является товарным знаком корпорации Microsoft. Android является товарным знаком компании Google LLC. Evenyou Studio не связана с Apple Inc., Microsoft Corporation и Google LLC, не спонсируется и не одобрена ими."
    }
  },

  // ══════════════════════════════════════════════════════════════════════════
  // [ИГРЫ] — 2. НАШИ ИГРЫ (GAMES)
  // ══════════════════════════════════════════════════════════════════════════
  // 💡 Чтобы добавить новую игру, просто скопируйте шаблон из шапки файла
  //    и вставьте его первым элементом в массив games ниже:
  games: [
    {
      id: "screen",
      studio: "evenyou",
      featured: true,
      pricing: "paid",
      name: "SCREEN",
      coverTitle: {
        en: "Your screen is the setting.",
        ru: "Твой экран — место действия."
      },
      kicker: {
        en: "Psychological Horror · Windows, macOS, Android, iOS",
        ru: "Психологический хоррор · Windows, macOS, Android, iOS"
      },
      headline: {
        en: "NullPath watches every window you open and every move you make.",
        ru: "NullPath следит за каждым открытым окном и каждым твоим шагом."
      },
      icon: {
        text: "SCR",
        image: "SCREEN/Logo.png",
        bg: "linear-gradient(135deg, #1e152a, #0e0b14)",
        color: "#c4b5fd"
      },
      banner: { image: "SCREEN/thumbnail.webp" },
      status: {
        type: "paid",
        label: { en: "Paid · In Dev", ru: "Платно · В разработке" }
      },
      specs: {
        price: { en: "4.99$", ru: "4.99$" },
        genre: { en: "Psychological Horror", ru: "Психологический хоррор" },
        platform: "Windows, macOS, Android, iOS",
        year: "2025",
        language: "EN, RU",
        downloadSize: null,
        installSize: null,
        age: "16+"
      },
      screenshots: [],
      description: {
        en: "SCREEN is a fourth-wall-breaking psychological thriller where your computer screen becomes the setting. Monitored by NullPath, every window you open and every decision you make is observed.",
        ru: "SCREEN — психологический триллер, ломающий четвёртую стену, где местом действия становится экран твоего компьютера. Система NullPath наблюдает за каждым открытым окном и каждым решением."
      },
      features: [
        {
          title: { en: "Fourth-Wall Interaction", ru: "Разрушение четвёртой стены" },
          desc: {
            en: "Your desktop environment and system windows become the setting of the story.",
            ru: "Рабочий стол и системные окна становятся непосредственным местом действия."
          }
        },
        {
          title: { en: "NullPath Surveillance", ru: "Наблюдение NullPath" },
          desc: {
            en: "Every window you open and every choice you make is tracked by the system.",
            ru: "Каждое открытое окно и каждое действие отслеживается системой NullPath."
          }
        }
      ],
      devNote: {
        en: "In active development for Windows, macOS, Android, and iOS.",
        ru: "Проект в активной разработке для Windows, macOS, Android и iOS."
      },
      links: []
    },

    {
      id: "endless-night-at-freddys",
      studio: "evenyou",
      featured: false,
      pricing: "free",
      name: "The Endless Night at Freddy's",
      coverTitle: {
        en: "Every watt of power counts.",
        ru: "На счету каждый процент энергии."
      },
      kicker: {
        en: "Tactical Horror · Windows, macOS",
        ru: "Тактический хоррор · Windows, macOS"
      },
      headline: {
        en: "Survive an unforgiving night under relentless pressure.",
        ru: "Переживи бесконечную ночь под постоянным давлением."
      },
      icon: {
        text: "TN",
        image: "TENAF/icon.jpg",
        bg: "linear-gradient(135deg, #241708, #120b04)",
        color: "#fbbf24"
      },
      banner: { image: "TENAF/Screenshots/48719548-pec4kj4v-v4.webp" },
      status: {
        type: "free",
        label: { en: "Free · Game Jolt", ru: "Бесплатно" }
      },
      specs: {
        price: { en: "Free", ru: "Бесплатно" },
        genre: { en: "Tactical Horror", ru: "Тактический хоррор" },
        platform: "Windows, macOS",
        year: "2026",
        language: "EN, RU",
        downloadSize: "175 MB",
        installSize: ">500 MB",
        age: "12+"
      },
      screenshots: [
        "TENAF/Screenshots/48719548-pec4kj4v-v4.webp",
        "TENAF/Screenshots/34597795-s3km5bmg-v4.webp",
        "TENAF/Screenshots/34597798-fchggbsa-v4.webp",
        "TENAF/Screenshots/34597794-evxympdm-v4.webp",
        "TENAF/Screenshots/48719551-arbxazhu-v4.webp",
        "TENAF/Screenshots/48719598-aae6j9rx-v4.webp"
      ],
      description: {
        en: "A tactical survival horror fan game inspired by FNaF. Demands constant resource management, audio tracking, and split-second decisions under relentless pressure.",
        ru: "Тактический сурвайвал-хоррор по мотивам FNaF. Требует строгого контроля ресурсов, отслеживания звуковых сигналов и быстрых решений под постоянным давлением."
      },
      features: [
        {
          title: { en: "What's difference?", ru: "В чем отличие?" },
          desc: {
            en: "Dynamic difficulty that pushes tactical reflexes to the limit. Game lasts until you die.",
            ru: "Динамическая сложность, постепенно наращивающая темп и агрессию. Игра длиться до самой смерти."
          }
        },
        {
          title: { en: "Partial controller support!", ru: "Частичная поддержка геймпада!" },
          desc: {
            en: "Take your Dualsense or Xbox to play! But it's still recomended to play on Keyboard/Mouse.",
            ru: "Для игры можно использовать контроллер DualSense или Xbox! Однако всё же рекомендуется играть с помощью клавиатуры и мыши."
          }
        }
      ],
      // Примечание в конце открытой карточки (необязательное поле `note`; без него блок не показывается)
      note: {
        en: "Unofficial fan game. Not affiliated with, authorized, or endorsed by Scottgames, Steel Wool Studios, or the owners of the Five Nights at Freddy's franchise. All related names and characters are the property of their respective owners. Distributed free of charge.",
        ru: "Неофициальная фан-игра. Не связана с Scottgames, Steel Wool Studios и правообладателями франшизы Five Nights at Freddy's, не одобрена и не авторизована ими. Все связанные названия и персонажи принадлежат их владельцам. Распространяется бесплатно."
      },
      links: [
        {
          label: { en: "Get it on GameJolt", ru: "Скачать на GameJolt" },
          source: "Game Jolt",
          url: "https://gamejolt.com/games/TENAFR/913822"
        },
        {
          label: { en: "Get it on Itch.io", ru: "Скачать на Itch.io" },
          source: "Itch.io",
          url: "https://evenyou-entertainment.itch.io/tenaf"
        }
      ]
    },

    {
      id: "brainrot-jumper",
      studio: "evenyou",
      featured: false,
      pricing: "free",
      name: "BrainRot Jumper",
      coverTitle: {
        en: "Straight up, zero hesitation.",
        ru: "Только вверх, без остановки."
      },
      kicker: {
        en: "Casual Arcade · Android",
        ru: "Казуальная аркада · Android"
      },
      headline: {
        en: "Fast vertical arcade action built for quick mobile sessions.",
        ru: "Динамичный вертикальный джампер для быстрых сессий."
      },
      icon: {
        text: "BR",
        image: "BrainRotJumper/Icon.png",
        bg: "linear-gradient(135deg, #0d2416, #07140c)",
        color: "#34d399"
      },
      banner: { image: "BrainRotJumper/Screenshots/unnamed.png" },
      status: {
        type: "free",
        label: { en: "In Development", ru: "В разработке" }
      },
      specs: {
        price: { en: "Free", ru: "Бесплатно" },
        genre: { en: "Casual Arcade", ru: "Аркада" },
        platform: "Android",
        year: "2024",
        language: "EN, RU",
        downloadSize: null,
        installSize: null,
        age: "3+"
      },
      screenshots: [
        "BrainRotJumper/Screenshots/unnamed.png",
        "BrainRotJumper/Screenshots/unnamed (1).png",
        "BrainRotJumper/Screenshots/unnamed (2).png",
        "BrainRotJumper/Screenshots/unnamed (3).png"
      ],
      description: {
        en: "An energetic mobile jumper designed for instant pick-up-and-play sessions. Responsive one-thumb controls and procedural platform layouts.",
        ru: "Бодрый мобильный платформер для мгновенного старта. Отзывчивое управление одним пальцем и процедурная генерация уровней."
      },
      features: [
        {
          title: { en: "One-Thumb Controls", ru: "Управление одной рукой" },
          desc: {
            en: "Tuned specifically for mobile screens with zero input lag.",
            ru: "Откалиброванная физика прыжка для комфортной игры на смартфоне."
          }
        },
        {
          title: { en: "Procedural Climb", ru: "Бесконечный подъём" },
          desc: {
            en: "Stages get faster and trickier the higher you go.",
            ru: "Уровни генерируются на лету и усложняются с каждой сотней метров."
          }
        }
      ],
      devNote: {
        en: "Request beta test on feedplay.team@gmail.com.",
        ru: "Запросите бета тест на feedplay.team@gmail.com."
      },
      links: []
    },

    {
      id: "ragmania",
      studio: "evenyou",
      featured: false,
      pricing: "paid",
      name: "RagMania",
      coverTitle: {
        en: "Pure emergent physics.",
        ru: "Песочница честной физики."
      },
      kicker: {
        en: "Physics Sandbox · Windows",
        ru: "Физическая песочница · Windows"
      },
      headline: {
        en: "Active-ragdoll chaos, contraptions, and sandbox experiments.",
        ru: "Активный рэгдолл, механизмы и полная свобода экспериментов."
      },
      icon: {
        text: "RM",
        image: "",
        bg: "linear-gradient(135deg, #0f1b2e, #090f1a)",
        color: "#60a5fa"
      },
      banner: { image: "" },
      status: {
        type: "paid",
        label: { en: "Paid · In Dev", ru: "Платно · В разработке" }
      },
      specs: {
        price: { en: "Paid", ru: "Платная" },
        genre: { en: "Physics Sandbox", ru: "Песочница" },
        platform: "Windows",
        year: "TBA",
        language: "EN, RU",
        downloadSize: null,
        installSize: null,
        age: "12+"
      },
      screenshots: [],
      description: {
        en: "A physics-driven sandbox focused on expressive active ragdolls, destructible environments, and experimental tools.",
        ru: "Песочница, построенная вокруг процедурной физики активного рэгдолла, разрушаемого окружения и экспериментов."
      },
      features: [
        {
          title: { en: "Active Ragdoll Physics", ru: "Активный рэгдолл" },
          desc: {
            en: "Characters balance and react dynamically to every impact.",
            ru: "Персонажи удерживают баланс и физически реагируют на столкновения."
          }
        },
        {
          title: { en: "Sandbox Tools", ru: "Инструменты песочницы" },
          desc: {
            en: "Build chain reactions with props, joints, and thrusters.",
            ru: "Создавай цепные реакции из объектов, связок и ускорителей."
          }
        }
      ],
      devNote: {
        en: "Currently refining physics stability and sandbox tools for Windows release.",
        ru: "Идёт доработка стабильности физических связей и набора инструментов для релиза на Windows."
      },
      links: []
    },

    {
      id: "best-way-archives",
      studio: "evenyou",
      featured: false,
      pricing: "arch",
      name: "Sempai's Nightmare: The Deadly Pursuit",
      coverTitle: {
        en: "One maniac seven kids.",
        ru: "Один маньяк семь детей."
      },
      kicker: {
        en: "PlayFab · Cloud · Windows, Android",
        ru: "PlayFab · Cloud · Windows, Android"
      },
      headline: {
        en: "Who will win?",
        ru: "Кто же выйграет?"
      },
      icon: {
        text: "SN",
        image: "SMTDP/GameIcon.png",
        bg: "linear-gradient(135deg, #222225, #121214)",
        color: "#a1a1aa"
      },
      banner: { image: "SMTDP/ScreenShots/High.png" },
      status: {
        type: "arch",
        label: { en: "Archived", ru: "Архив" }
      },
      specs: {
        price: { en: "Archived", ru: "Архив" },
        genre: { en: "Multiplayer, Survival horror", ru: "Мультиплеер, Хоррор на выживание" },
        platform: "Windows, Android",
        year: "2022–2023",
        language: "RU, EN",
        downloadSize: null,
        installSize: null,
        age: null
      },
      screenshots: [
        "SMTDP/ScreenShots/High.png",
        "SMTDP/ScreenShots/1BpnD0.png",
        "SMTDP/ScreenShots/EJkmwj.png",
        "SMTDP/ScreenShots/yW90Dj.png"
      ],
      description: {
        en: "Sempai's Nightmare: The Deadly Pursuit is an atmospheric survival horror game in which an ordinary night turns into a lethal game of cat and mouse. You find yourself trapped in an abandoned building, pursued by the mysterious Sampai. To escape, you must explore the rooms, search for keys and useful items, solve puzzles, and keep a close watch on your surroundings. The core gameplay revolves around evasion and survival: you cannot fight Sampai, so you must hide, push him away, find safe paths, and memorize the layout of the building. Any noise or wrong move could draw his attention. As you uncover the history of the building and Sampai himself, you begin to realize that this is no ordinary nightmare—it is the consequence of events that took place here many years ago. Survive until dawn, unravel the mystery, and don't let Sampai find you.",
        ru: "Sempai's Nightmare: The Deadly Pursuit — атмосферный survival horror, в котором обычная ночь превращается в смертельную игру в кошки-мышки. Игрок оказывается заперт в заброшенном здании, где его преследует загадочный Сэмпай. Чтобы выбраться, необходимо исследовать помещения, искать ключи и полезные предметы, решать небольшие головоломки и внимательно следить за окружением. Главная механика игры — погоня и выживание: сражаться с Сэмпаем нельзя, поэтому придётся прятаться, отвлекать его, искать безопасные маршруты и запоминать расположение помещений. Любой шум или неправильное действие может привлечь его внимание. По мере прохождения игрок начинает узнавать историю здания и самого Сэмпая, постепенно понимая, что происходящее — не обычный кошмар, а последствия событий, произошедших здесь много лет назад. Выживи до рассвета, раскрой тайну и не дай Сэмпаю тебя найти."
      },
      features: [
        {
          title: { en: "PlayFab Cloud", ru: "Облако PlayFab" },
          desc: {
            en: "Accounts, remote configuration, and cloud data storage.",
            ru: "Аккаунты, удалённая конфигурация и облачное хранение данных."
          }
        }
      ],
      devNote: {
        en: "Archived as part of the studio's early history.",
        ru: "В архиве как часть ранней истории студии."
      },
      links: []
    },

    {
      id: "evenchess",
      studio: "evenyou",
      featured: false,
      pricing: "free",
      name: { en: "EvenChess", ru: "Шахматы" },
      coverTitle: {
        en: "Play & analyze right in your browser.",
        ru: "Играй и разбирай партии в браузере."
      },
      kicker: {
        en: "Web Chess · Bot, Pass & Play, Online P2P & Game Review",
        ru: "Шахматы · Бот, Вдвоём, Онлайн по ссылке и Разбор партий"
      },
      headline: {
        en: "Play against Stockfish, share a room link with a friend, and review your accuracy move by move.",
        ru: "Партии против бота разного уровня, игра с другом на одном экране или онлайн по ссылке и глубокий разбор ходов."
      },
      icon: {
        text: "♞",
        image: "",
        bg: "linear-gradient(135deg, #23252f, #0f1015)",
        color: "#f5f5f7"
      },
      banner: { image: "" },
      status: {
        type: "free",
        label: { en: "Free · Web", ru: "Бесплатно · Браузер" }
      },
      specs: {
        price: { en: "Free", ru: "Бесплатно" },
        genre: { en: "Board Strategy / Chess", ru: "Настольная стратегия / Шахматы" },
        platform: "Web",
        year: "2026",
        language: "RU, EN",
        downloadSize: null,
        installSize: null,
        age: "0+"
      },
      screenshots: [],
      description: {
        en: "Full-featured chess right inside your browser with zero accounts or downloads. Play against Stockfish (6 difficulty levels from ~450 to ~3000 Elo), pass & play with a friend on one screen, share a direct WebRTC P2P room link, import PGN/FEN positions, and run a move-by-move Game Review with accuracy %, evaluation chart, and best-move suggestions.",
        ru: "Полноценные шахматы прямо в браузере без регистрации и установки. Играйте против Stockfish (6 уровней сложности от ~450 до ~3000 Эло), вдвоём на одном экране или онлайн по прямой P2P-ссылке с другом. После партии доступен подробный разбор ходов с точностью в %, графиком оценки и подсказками лучших продолжений."
      },
      features: [
        {
          title: { en: "Bot & Local 2P", ru: "Бот и вдвоём" },
          desc: {
            en: "6 Stockfish difficulty levels plus pass-and-play with optional auto-flip and chess clocks.",
            ru: "6 уровней сложности Stockfish и игра вдвоём за одним экраном с часами и автоповоротом."
          }
        },
        {
          title: { en: "Online P2P by Link", ru: "Онлайн по ссылке" },
          desc: {
            en: "Direct browser-to-browser games via WebRTC (PeerJS) with room codes, clocks, draw offers, and rematch.",
            ru: "Прямая игра между двумя браузерами через WebRTC (PeerJS) по короткой ссылке с часами и реваншем."
          }
        },
        {
          title: { en: "Game Review", ru: "Разбор партий" },
          desc: {
            en: "Move-by-move Stockfish review with White/Black accuracy %, interactive eval chart, and best-move arrows.",
            ru: "Пошаговый разбор с точностью белых и чёрных в %, кликабельным графиком оценки и стрелками лучших ходов."
          }
        }
      ],
      devNote: {
        en: "Offline modes run locally in your browser with zero server tracking. Powered by Stockfish (GPLv3), chess.js (BSD-2-Clause), and PeerJS (MIT).",
        ru: "Офлайн-режимы работают полностью локально в браузере без отправки данных. Движок: Stockfish (GPLv3), правила: chess.js (BSD-2-Clause), P2P: PeerJS (MIT)."
      },
      links: [
        {
          label: { en: "Play in Browser", ru: "Играть в браузере" },
          source: "Evenyou Studio · Web",
          url: "chess.html"
        }
      ]
    }
  ],

  // ══════════════════════════════════════════════════════════════════════════
  // [СОФТ] — 3. ПРОГРАММЫ И ОС (SOFTWARE & OS)
  // ══════════════════════════════════════════════════════════════════════════
  // 💡 Чтобы добавить софт, скопируйте шаблон из шапки и вставьте сюда:
  software: [
    {
      id: "evenaudio",
      studio: "evenyou",
      featured: true,
      pricing: "free",
      name: "EvenAudio",
      coverTitle: {
        en: "Your library, under your control.",
        ru: "Твоя фонотека под твоим контролем."
      },
      kicker: {
        en: "Software · Flutter · Android",
        ru: "Софт · Flutter · Android"
      },
      headline: {
        en: "A simple local music player for your library with flexible plans.",
        ru: "Простой локальный аудиоплеер для вашей фонотеки с гибкими тарифами."
      },
      icon: {
        text: "EA",
        image: "EvenAudio/logo.jpg",
        bg: "linear-gradient(135deg, #211638, #0e0a1a)",
        color: "#c4b5fd"
      },
      banner: { image: "" },
      status: {
        type: "free",
        label: { en: "Free · Google Play", ru: "Бесплатно · Google Play" }
      },
      specs: {
        price: { en: "Free", ru: "Бесплатно" },
        priceSub: { en: "In-App Purchases", ru: "Встроенные покупки" },
        tariffsNote: {
          en: "An ad-supported free version is available, along with subscriptions to EvenAudio Plus ($1.00), EvenAudio Premium ($2.00), and EvenAudio Max ($2.99). A lifetime license for EvenAudio Premium is also available for $12.99.",
          ru: "Доступна условно бесплатная версия с рекламой, а также подписка на тарифы EvenAudio Plus (1 $), EvenAudio Premium (2 $) и EvenAudio Max (2,99 $). Кроме того, можно приобрести бессрочный доступ к EvenAudio Premium за 12,99 $."
        },
        tariffs: [
          {
            name: { en: "Free Tier", ru: "Бесплатная версия" },
            badge: { en: "Ad-supported", ru: "С рекламой" },
            price: { en: "Free", ru: "Бесплатно" }
          },
          {
            name: "EvenAudio Plus",
            badge: { en: "Subscription", ru: "Подписка" },
            price: "1.00 $"
          },
          {
            name: "EvenAudio Premium",
            badge: { en: "Subscription", ru: "Подписка" },
            price: "2.00 $"
          },
          {
            name: "EvenAudio Max",
            badge: { en: "Subscription", ru: "Подписка" },
            price: "2.99 $"
          },
          {
            name: { en: "EvenAudio Premium (Lifetime)", ru: "EvenAudio Premium (Бессрочный)" },
            badge: { en: "One-time purchase", ru: "Бессрочный доступ" },
            price: "12.99 $"
          }
        ],
        genre: { en: "Music Player", ru: "Аудиоплеер" },
        platform: "Android",
        year: "2025–2026",
        language: "EN, RU",
        downloadSize: null,
        installSize: null,
        age: null
      },
      screenshots: [
        "EvenAudio/Screenshots/01-home.jpg",
        "EvenAudio/Screenshots/02-library.jpg",
        "EvenAudio/Screenshots/03-playlists.jpg",
        "EvenAudio/Screenshots/04-karaoke.jpg"
      ],
      description: {
        en: "EvenAudio is a simple local music player built around ownership, convenience, and control. Designed for clean, distraction-free listening with a free ad-supported tier, flexible subscriptions, and an optional lifetime purchase.",
        ru: "EvenAudio — лаконичный локальный аудиоплеер, созданный вокруг контроля над своей фонотекой и удобства. Предлагает бесплатную версию с рекламой, линейку подписок на выбор и бессрочную лицензию."
      },
      features: [
        {
          title: { en: "Local Library Ownership", ru: "Своя локальная медиатека" },
          desc: {
            en: "Direct playback of your local audio files with zero cloud dependency.",
            ru: "Прямое воспроизведение локальных аудиофайлов без привязки к облаку."
          }
        },
        {
          title: { en: "Built with Flutter", ru: "Разработано на Flutter" },
          desc: {
            en: "Fast, minimal interface built for Android.",
            ru: "Быстрый и минималистичный интерфейс для Android."
          }
        }
      ],
      devNote: {
        en: "Available on Google Play for Android. Built with Flutter and Dart.",
        ru: "Доступно в Google Play для Android. Разработано на базе Flutter и Dart."
      },
      links: [
        {
          label: { en: "Get it on Google Play", ru: "Скачать в Google Play" },
          source: "Google Play",
          url: "https://play.google.com/store/apps/details?id=com.EvenyouStudio.EvenAudio"
        }
      ],
      legalLinks: [
        {
          type: "privacy",
          label: { en: "Privacy Policy", ru: "Политика конфиденциальности" },
          desc: { en: "Data handling, device permissions & third-party services", ru: "Обработка данных, разрешения устройства и сторонние сервисы" },
          url: "EvenAudioPrivacyPolicy.html"
        },
        {
          type: "terms",
          label: { en: "Terms of Use", ru: "Условия использования" },
          desc: { en: "License, subscriptions, Lifetime plan & user responsibilities", ru: "Лицензия, подписки, тариф Lifetime и правила использования" },
          url: "EvenAudioTermsOfUse.html"
        }
      ]
    },

    {
      id: "evenos",
      studio: "evenyou",
      featured: false,
      pricing: "free",
      name: "EvenOS",
      coverTitle: {
        en: "Just your computer.",
        ru: "Просто твой компьютер."
      },
      kicker: {
        en: "Desktop OS · Concept",
        ru: "Десктопная ОС · Концепт"
      },
      headline: {
        en: "No bloat. No tracking. Minimal and private desktop environment.",
        ru: "Никакого блоата, фоновой слежки и навязчивых сервисов."
      },
      icon: {
        text: "OS",
        image: "",
        bg: "linear-gradient(135deg, #1d1836, #0d0b18)",
        color: "#a78bfa"
      },
      banner: { image: "" },
      status: {
        type: "concept",
        label: { en: "Concept", ru: "Концепт" }
      },
      specs: {
        price: { en: "Concept", ru: "Концепт" },
        genre: { en: "Operating System", ru: "Операционная система" },
        platform: "Desktop (x86 / ARM)",
        year: "2025–2026",
        language: "EN, RU",
        downloadSize: null,
        installSize: null,
        age: null
      },
      screenshots: [],
      description: {
        en: "A personal concept for what a desktop operating system could feel like — minimal, fast, private. Built around calm computing, where the OS respects your attention and hardware.",
        ru: "Личный концепт того, какой могла бы быть десктопная операционная система — минималистичная, быстрая, приватная. Без навязчивых сервисов и скрытых фоновых процессов."
      },
      features: [
        {
          title: { en: "Less UI", ru: "Меньше интерфейса" },
          desc: {
            en: "The interface gets out of the way when you don't need it.",
            ru: "Интерфейс уходит в сторону, когда он не нужен."
          }
        },
        {
          title: { en: "No Bloat", ru: "Без мусора" },
          desc: {
            en: "Nothing runs in the background unless you explicitly asked for it.",
            ru: "Ничто не работает в фоне без твоего ведома."
          }
        },
        {
          title: { en: "Your Data", ru: "Твои данные" },
          desc: {
            en: "Zero telemetry. No mandatory cloud accounts. It's your machine.",
            ru: "Никакой телеметрии и обязательных аккаунтов. Это твоя машина."
          }
        }
      ],
      devNote: {
        en: "Design & architecture concept.",
        ru: "На стадии концепта и проектирования."
      },
      links: []
    },

    {
      id: "evenos-mobile",
      studio: "evenyou",
      featured: false,
      pricing: "free",
      name: "EvenOS Mobile",
      coverTitle: {
        en: "A phone that works for you.",
        ru: "Телефон, который работает на тебя."
      },
      kicker: {
        en: "Mobile Environment",
        ru: "Мобильная ОС"
      },
      headline: {
        en: "One-handed comfort, zero background drain, and desktop continuity.",
        ru: "Управление одной рукой, честное закрытие приложений и связка с ПК."
      },
      icon: {
        text: "EM",
        image: "",
        bg: "linear-gradient(135deg, #0b291e, #06140f)",
        color: "#34d399"
      },
      banner: { image: "" },
      status: {
        type: "concept",
        label: { en: "Concept", ru: "Концепт" }
      },
      specs: {
        price: { en: "Concept", ru: "Концепт" },
        genre: { en: "Mobile OS", ru: "Мобильная ОС" },
        platform: "EvenOS Mobile",
        year: "2025–2026",
        language: "EN, RU",
        downloadSize: null,
        installSize: null,
        age: null
      },
      screenshots: [],
      description: {
        en: "Your phone, not theirs. EvenOS Mobile reimagines mobile ergonomics around one-handed comfort, true app termination with zero background drain, and instant local continuity with desktop.",
        ru: "Твой телефон, не их. Переосмысление мобильного интерфейса: удобство управления одной рукой, честное закрытие приложений без расхода батареи в фоне и прямая связка с десктопом."
      },
      features: [
        {
          title: { en: "One-Handed by Default", ru: "Одна рука по умолчанию" },
          desc: {
            en: "Everything you need lives at the bottom of the screen. No stretching.",
            ru: "Всё нужное — внизу экрана. Никаких растяжек."
          }
        },
        {
          title: { en: "Actually Closed Apps", ru: "Честно закрытые приложения" },
          desc: {
            en: "When you close an app, it uses 0% battery. Zero silent telemetry.",
            ru: "Закрытое приложение потребляет 0% заряда. Никакой фоновой слежки."
          }
        },
        {
          title: { en: "Continuity with Desktop", ru: "Связь с десктопом" },
          desc: {
            en: "Shared clipboard and instant local file handoff with EvenOS.",
            ru: "Общий буфер обмена и мгновенная передача файлов с EvenOS."
          }
        }
      ],
      devNote: {
        en: "UX & system behavior concept.",
        ru: "UX-концепт мобильной среды."
      },
      links: []
    }
  ],

  // ══════════════════════════════════════════════════════════════════════════
  // [НОВОСТИ] — 4. НОВОСТИ И ДЕВЛОГ (NEWS & UPDATES)
  // ══════════════════════════════════════════════════════════════════════════
  // 💡 Чтобы опубликовать новость, скопируйте шаблон из шапки и вставьте сюда:
  news: [
    {
      id: "evenyou-studio-2026",
      featured: true,
      studio: "evenyou",
      category: "announcement",
      tag: { en: "Announcement", ru: "Анонс" },
      date: { en: "October 2026", ru: "Октябрь 2026" },
      readTime: { en: "2 min read", ru: "2 мин чтения" },
      projectId: "screen",
      cover: {
        image: "",
        bg: "linear-gradient(135deg, #1d152c 0%, #0b0912 100%)",
        accent: "#c4b5fd",
        kicker: { en: "Evenyou Studio · Vision", ru: "Evenyou Studio · Концепция" }
      },
      title: {
        en: "Evenyou Studio: independent games, software, and digital experiments under one roof.",
        ru: "Evenyou Studio: независимые игры, софт и цифровые эксперименты под одним именем."
      },
      summary: {
        en: "Why we are bringing together our horror games, physics sandboxes, Flutter utilities, and EvenOS concepts into a focused independent studio.",
        ru: "Почему мы объединяем видеоигры, локальные утилиты на Flutter и концепты операционных сред EvenOS в рамках одной камерной студии."
      },
      body: [
        {
          en: "Evenyou Studio is built around a simple premise: different projects can belong to completely different genres and formats, as long as each one explores a compelling idea, technology, or atmosphere.",
          ru: "В основе Evenyou Studio лежит простая идея: проекты могут быть совершенно разными по жанру и формату, если каждый из них создаётся ради интересной механики, технологии или ощущения."
        },
        {
          heading: { en: "Small-scale by choice", ru: "Камерный формат как преимущество" },
          text: {
            en: "Staying small means less bureaucracy and direct creative control over every detail — from spatial audio and lighting in Unity to responsive interfaces in Flutter.",
            ru: "Небольшой масштаб — это отсутствие бюрократии и полный личный контроль над каждой деталью: от пространственного звука и света в Unity до чистой эргономики интерфейсов на Flutter."
          }
        },
        {
          heading: { en: "What we are building right now", ru: "Над чем мы работаем сейчас" },
          text: {
            en: "Our current focus spans the fourth-wall-breaking psychological thriller SCREEN (Windows, macOS, Android, iOS), the active-ragdoll sandbox RagMania, and the local-first music player EvenAudio.",
            ru: "Сейчас основное внимание сосредоточено на психологическом триллере SCREEN (Windows, macOS, Android, iOS), физической песочнице RagMania и локальном музыкальном плеере EvenAudio."
          }
        }
      ],
      screenshots: [],
      links: []
    },
    {
      id: "brainrot-jumper-playtest",
      featured: false,
      studio: "evenyou",
      category: "devlog",
      tag: { en: "Devlog", ru: "Девлог" },
      date: { en: "2024 – 2025", ru: "2024 – 2025" },
      readTime: { en: "1 min read", ru: "1 мин чтения" },
      projectId: "brainrot-jumper",
      cover: {
        image: "BrainRotJumper/Screenshots/unnamed.png",
        bg: "linear-gradient(135deg, #0d2416, #07140c)",
        accent: "#34d399"
      },
      title: {
        en: "BrainRot Jumper: tuning one-thumb controls and open Android beta test.",
        ru: "BrainRot Jumper: калибровка управления одной рукой и открытый бета-тест на Android."
      },
      summary: {
        en: "How we tuned jump physics for zero input lag on mobile screens and how to join the Android playtest.",
        ru: "Как настраивалась физика прыжка для мгновенного отклика на смартфонах и как присоединиться к тестированию."
      },
      body: [
        {
          en: "In a vertical arcade jumper, everything depends on how the character responds to a single thumb tap. We focused on removing input delay and making procedural stage escalation feel fair but tense.",
          ru: "В вертикальном платформере всё ощущение от игры зависит от того, насколько точно персонаж реагирует на касание пальца. Мы уделили особое внимание отсутствию задержки ввода и плавному росту сложности при подъёме."
        },
        {
          heading: { en: "Join the beta test", ru: "Как принять участие в бета-тесте" },
          text: {
            en: "Android builds are currently in testing. You can request access to the beta by writing to feedplay.team@gmail.com.",
            ru: "Сборка для Android сейчас проходит тестирование. Запросить доступ к бета-версии можно по почте feedplay.team@gmail.com."
          }
        }
      ],
      screenshots: [
        "BrainRotJumper/Screenshots/unnamed.png",
        "BrainRotJumper/Screenshots/unnamed (1).png"
      ],
      links: []
    },

    {
      id: "tenaf-public-release",
      featured: false,
      studio: "evenyou",
      category: "release",
      tag: { en: "Release", ru: "Релиз" },
      date: { en: "2026", ru: "2026" },
      readTime: { en: "2 min read", ru: "2 мин чтения" },
      projectId: "endless-night-at-freddys",
      cover: {
        image: "TENAF/Screenshots/48719548-pec4kj4v-v4.webp",
        bg: "linear-gradient(135deg, #241708, #120b04)",
        accent: "#fbbf24"
      },
      title: {
        en: "The Endless Night at Freddy's is available for free on Game Jolt and Itch.io.",
        ru: "Релиз The Endless Night at Freddy's: игра бесплатно доступна на Game Jolt и Itch.io."
      },
      summary: {
        en: "Released for Windows and macOS with rebuilt lighting, camera interference, and positional audio cues.",
        ru: "Версии для Windows и macOS с переработанным освещением, помехами камер и пространственным звуком."
      },
      body: [
        {
          en: "The Endless Night at Freddy's was built as an unforgiving tactical survival horror where every watt of power matters. Instead of scripted nights, the game pushes reflexes with dynamic difficulty escalation.",
          ru: "The Endless Night at Freddy's создавалась как напряжённый тактический хоррор, где важен каждый процент заряда энергии. Вместо фиксированных сценариев игра предлагает динамическую эскалацию сложности."
        },
        {
          heading: { en: "Available on Windows & macOS", ru: "Доступно на Windows и macOS" },
          text: {
            en: "The full release is available for free download on both Game Jolt and Itch.io.",
            ru: "Полная версия игры бесплатно доступна для скачивания на площадках Game Jolt и Itch.io."
          }
        }
      ],
      screenshots: [
        "TENAF/Screenshots/48719548-pec4kj4v-v4.webp",
        "TENAF/Screenshots/34597795-s3km5bmg-v4.webp",
        "TENAF/Screenshots/34597794-evxympdm-v4.webp"
      ],
      links: [
        {
          label: { en: "Get it on GameJolt", ru: "Скачать на GameJolt" },
          source: "Game Jolt",
          url: "https://gamejolt.com/games/TENAFR/913822"
        },
        {
          label: { en: "Get it on Itch.io", ru: "Скачать на Itch.io" },
          source: "Itch.io",
          url: "https://evenyou-entertainment.itch.io/tenaf"
        }
      ]
    },
    {
      id: "evenaudio-and-evenos-devlog",
      featured: false,
      studio: "evenyou",
      category: "devlog",
      tag: { en: "Devlog", ru: "Девлог" },
      date: { en: "2025 – 2026", ru: "2025 – 2026" },
      readTime: { en: "2 min read", ru: "2 мин чтения" },
      projectId: "evenaudio",
      cover: {
        image: "",
        bg: "linear-gradient(135deg, #1b1633 0%, #0c0918 100%)",
        accent: "#a78bfa",
        kicker: { en: "Flutter & Dart · Local-First", ru: "Flutter & Dart · Локальный софт" }
      },
      title: {
        en: "Designing EvenAudio: a local music player without cloud bloat or streaming algorithms.",
        ru: "Разработка EvenAudio: локальный аудиоплеер без облачного шума и алгоритмических лент."
      },
      summary: {
        en: "How we are using Flutter and Dart to build a fast, distraction-free audio player for Android.",
        ru: "Как мы создаём быстрый и минималистичный плеер для собственной фонотеки на Android."
      },
      body: [
        {
          en: "Modern music apps are overloaded with streaming feeds, mandatory accounts, and background telemetry. EvenAudio was started to solve a personal need: playing local audio files cleanly and immediately.",
          ru: "Современные музыкальные сервисы перегружены навязчивыми алгоритмическими лентами, обязательными облачными аккаунтами и фоновой телеметрией. EvenAudio создаётся для простой задачи — удобного и быстрого прослушивания собственной локальной медиатеки."
        },
        {
          heading: { en: "Built for Android", ru: "Архитектура под Android" },
          text: {
            en: "Built with Flutter and Dart, EvenAudio delivers a clean, minimalist interface and smooth performance on Android while keeping resource usage minimal.",
            ru: "Благодаря связке Flutter и Dart приложение сохраняет чистый минималистичный интерфейс и высокую скорость работы на Android при минимальном расходе ресурсов."
          }
        }
      ],
      screenshots: [],
      links: []
    },
  ]
};
