/* =====================================================================
   Every visible string, one dictionary per language.
   Uzbek is the default and is pre-rendered into index.html at build time.
   Use the ASCII apostrophe in o', g'.  {g} = grade number.
   ===================================================================== */
const I18N = {
  uz: {
    meta: {
      title: "Matematika Markazi — Prezident maktabi va Al-Xorazmiyga tayyorlov | Samarqand",
      description: "Samarqandda 2-3-4-sinf o'quvchilarini Prezident maktabi, Al-Xorazmiy va ixtisoslashtirilgan maktablarga tayyorlaymiz. 2025: 60 nafar 2-bosqichga o'tdi, 13 nafar Al-Xorazmiyga, 67 nafar ixtisoslashtirilgan maktablarga qabul qilindi."
    },
    nav: { signup: "Yozilish", call: "Qo'ng'iroq", langLabel: "Til", home: "Matematika Markazi — bosh sahifa" },
    hero: {
      kicker: "SAMARQANDLIKLAR DIQQATIGA!",
      h1a: "Farzandingizni Prezident maktabi, Al-Xorazmiy va Ixtisoslashtirilgan maktablarga tayyorlashni ",
      h1b: " bilan boshlang!",
      cta: "Farzandimni yozdirish",
      call: "Qo'ng'iroq qilish",
      hint: "Pastga suring — maktabga yo'l",
      path: "Maktabga yo'l",
      proofTitle: "2025-yil natijalari",
      proof: { pm: "nafar — Prezident maktabi 2-bosqichiga", alx: "nafar — Al-Xorazmiy maktabiga", ixt: "nafar — ixtisoslashtirilgan maktablarga" }
    },
    ms: {
      g2: { label: "2-sinf", short: "2-sinf", title: "2-sinf", text: "Eng erta start. Tayyorgarlikni qancha erta boshlasangiz, farzandingiz imtihonga shuncha xotirjam boradi." },
      g3: { label: "3-sinf", short: "3-sinf", title: "3-sinf", text: "Bilimni mustahkamlash yili. Imtihongacha hali vaqt bor — undan unumli foydalanamiz." },
      g4: { label: "4-sinf", short: "4-sinf", title: "4-sinf", text: "Imtihon yili. Endi asosiysi — tizimli tayyorgarlik va o'ziga ishonch." },
      stage1: { label: "1-bosqich imtihoni", short: "1-bosqich", title: "1-bosqich imtihoni", text: "60 nafar o'quvchimiz 2-bosqichga o'tdi (2025)." },
      school: { label: "Prezident maktabi / Al-Xorazmiy / Ixtisoslashtirilgan maktab", short: "Maktab", title: "Maqsad — orzudagi maktab", text: "2025-yilda 13 nafar o'quvchimiz Al-Xorazmiy maktabiga, 67 nafari ixtisoslashtirilgan maktablarga qabul qilindi." },
      cta: "Farzandimni yozdirish",
      close: "Yopish"
    },
    banner: { a: "Tayyorlov kurslariga qabul 2-3-4-sinflar uchun boshlandi", b: "o'rinlar soni cheklangan", link: "Ariza qoldirish" },
    results: {
      title: "Natijalarimiz",
      lead: "Har bir raqam ortida — o'quvchimizning mehnati va ustozining sabri.",
      yearsLabel: "Yilni tanlang",
      soon: "Natijalar tez orada e'lon qilinadi",
      soonSub: "2026-yil natijalari imtihonlardan so'ng shu yerda chiqadi.",
      items: {
        pm: { label: "Prezident maktabi 1-bosqich imtihonidan 2-bosqichga o'tdi" },
        alx: { label: "Al-Xorazmiy maktabiga qabul qilindi", note: "shundan 1 nafari — Toshkent shahriga" },
        ixt: { label: "Ixtisoslashtirilgan maktablarga qabul qilindi" },
        lang: { label: "Xorijiy tillarga ixtisoslashgan maktabga qabul qilindi" }
      },
      highlights: { alxTop: { badge: "1-o'rin", text: "Al-Xorazmiy maktabiga qabul qilingan o'quvchilarimizdan biri — 100% natija bilan 1-o'rinda." } },
      ctaText: "Farzandingiz ham shu yo'lni bosib o'tishi mumkin.",
      cta: "Farzandimni yozdirish"
    },
    photos: {
      title: "O'quvchilarimiz",
      lead: "Prezident maktabi oldida va maktab zalida — Matematika Markazi formasida.",
      swipe: "Suring",
      captions: ["Matematika Markazi o'quvchilari — Samarqand", "Prezident maktabi (SAMPS) zalida", "Qabul-2025 kunlarida maktab oldida", "Katta jamoamiz bilan"],
      alts: ["Oq kepka va futbolka kiygan o'quvchilar Matematika Markazi bayrog'i bilan", "O'quvchilar Samarqand Prezident maktabi zalidagi zinapoyada", "O'quvchilar Qabul-2025 banneri osilgan maktab oldida", "Katta guruh o'quvchilar shisha bino zinapoyasi oldida"]
    },
    courses: {
      title: "Kurslar",
      lead: "2-, 3- va 4-sinf o'quvchilari uchun tayyorlov kurslari.",
      grade: "{g}-sinf",
      tags: { 2: "Eng erta start", 3: "Mustahkam poydevor", 4: "Imtihon yili" },
      meta: { duration: "Davomiyligi", schedule: "Dars jadvali", price: "Narxi", teacher: "O'qituvchi" },
      details: {
        2: { duration: "[DURATION]", schedule: "[SCHEDULE]", price: "[PRICE]", teacher: "[TEACHER]" },
        3: { duration: "[DURATION]", schedule: "[SCHEDULE]", price: "[PRICE]", teacher: "[TEACHER]" },
        4: { duration: "[DURATION]", schedule: "[SCHEDULE]", price: "[PRICE]", teacher: "[TEACHER]" }
      },
      cta: "{g}-sinfga yozilish"
    },
    branches: {
      title: "Manzillarimiz",
      lead: "Uyingizga yaqin filialni tanlang.",
      call: "Qo'ng'iroq",
      telegram: "Telegram",
      map: "Xaritada ochish",
      items: {
        dagbetskiy: { name: "Dagbetskiy chorrahasi", land: "Mo'ljal: Eski Xavasi bekati" },
        pavarot: { name: "Pavarot chorrahasi", land: "Mo'ljal: Zafar restorani ro'parasi" },
        qorasuv: { name: "Qorasuv massivi", land: "Mo'ljal: 81-maktab ro'parasi" }
      }
    },
    form: {
      title: "Farzandingizni yozdiring",
      lead: "Ariza qoldiring — tanlagan filialingiz administratori siz bilan bog'lanadi.",
      quick: "Hozir gaplashmoqchimisiz?",
      quickSub: "Filialga to'g'ridan-to'g'ri qo'ng'iroq qiling:",
      name: "Ismingiz",
      namePh: "Masalan: Dilnoza",
      phone: "Telefon raqamingiz",
      grade: "Farzandingiz nechanchi sinfda?",
      gradeOpt: "{g}-sinf",
      branch: "Qaysi filial qulay?",
      comment: "Izoh",
      optional: "ixtiyoriy",
      commentPh: "Savolingiz yoki qo'ng'iroq uchun qulay vaqt",
      submit: "Farzandimni yozdirish",
      sending: "Yuborilmoqda…",
      errors: {
        name: "Ismingizni kiriting",
        phone: "Raqamni to'liq kiriting: +998 90 123 45 67",
        grade: "Sinfni tanlang",
        branch: "Filialni tanlang",
        send: "Yuborib bo'lmadi. Qayta urinib ko'ring yoki filialga qo'ng'iroq qiling."
      },
      okTitle: "Rahmat! Tez orada siz bilan bog'lanamiz",
      okSub: "Kutishni istamasangiz, filialga hoziroq qo'ng'iroq qiling:",
      again: "Yana bir ariza qoldirish"
    },
    footer: {
      about: "Samarqanddagi matematika tayyorlov markazi: Prezident maktabi, Al-Xorazmiy va ixtisoslashtirilgan maktablarga tayyorlov.",
      follow: "Bizni kuzating",
      contacts: "Filiallar",
      rights: "Matematika Markazi, Samarqand",
      tg: "Telegram kanal"
    },
    bar: { signup: "Yozilish", call: "Qo'ng'iroq" },
    sheet: { title: "Qaysi filialga qo'ng'iroq qilamiz?", close: "Yopish" }
  },

  ru: {
    meta: {
      title: "Matematika Markazi — подготовка к Президентской школе и Аль-Хорезми | Самарканд",
      description: "Готовим учеников 2–4 классов в Самарканде к Президентской школе, Аль-Хорезми и специализированным школам. 2025: 60 прошли во 2-й этап, 13 поступили в Аль-Хорезми, 67 — в специализированные школы."
    },
    nav: { signup: "Записаться", call: "Позвонить", langLabel: "Язык", home: "Matematika Markazi — на главную" },
    hero: {
      kicker: "ВНИМАНИЕ, РОДИТЕЛИ САМАРКАНДА!",
      h1a: "Начните готовить ребёнка к Президентской школе, Аль-Хорезми и специализированным школам вместе с ",
      h1b: "!",
      cta: "Записать ребёнка",
      call: "Позвонить",
      hint: "Листайте вниз — путь к школе",
      path: "Путь к школе",
      proofTitle: "Результаты 2025 года",
      proof: { pm: "прошли во 2-й этап в Президентскую школу", alx: "поступили в Аль-Хорезми", ixt: "поступили в специализированные школы" }
    },
    ms: {
      g2: { label: "2 класс", short: "2 класс", title: "2 класс", text: "Самый ранний старт. Чем раньше начать подготовку, тем спокойнее ребёнок пойдёт на экзамен." },
      g3: { label: "3 класс", short: "3 класс", title: "3 класс", text: "Год, чтобы укрепить знания. До экзамена ещё есть время — используем его с толком." },
      g4: { label: "4 класс", short: "4 класс", title: "4 класс", text: "Год экзамена. Сейчас главное — системная подготовка и уверенность в себе." },
      stage1: { label: "1-й этап экзамена", short: "1-й этап", title: "1-й этап экзамена", text: "60 наших учеников прошли во 2-й этап (2025)." },
      school: { label: "Президентская школа / Аль-Хорезми / специализированная школа", short: "Школа", title: "Цель — школа мечты", text: "В 2025 году 13 наших учеников поступили в школу Аль-Хорезми, 67 — в специализированные школы." },
      cta: "Записать ребёнка",
      close: "Закрыть"
    },
    banner: { a: "Начался набор на подготовительные курсы для 2, 3 и 4 классов", b: "количество мест ограничено", link: "Оставить заявку" },
    results: {
      title: "Наши результаты",
      lead: "За каждой цифрой — труд ученика и терпение его преподавателя.",
      yearsLabel: "Выберите год",
      soon: "Результаты скоро будут опубликованы",
      soonSub: "Итоги 2026 года появятся здесь после экзаменов.",
      items: {
        pm: { label: "прошли из 1-го во 2-й этап экзамена в Президентскую школу" },
        alx: { label: "поступили в школу Аль-Хорезми", note: "из них 1 — в Ташкенте" },
        ixt: { label: "поступили в специализированные школы" },
        lang: { label: "поступили в специализированную школу иностранных языков" }
      },
      highlights: { alxTop: { badge: "1-е место", text: "Один из наших учеников, поступивших в Аль-Хорезми, занял 1-е место со 100% результатом." } },
      ctaText: "Ваш ребёнок тоже может пройти этот путь.",
      cta: "Записать ребёнка"
    },
    photos: {
      title: "Наши ученики",
      lead: "У Президентской школы и в школьном зале — в форме Matematika Markazi.",
      swipe: "Листайте",
      captions: ["Ученики Matematika Markazi — Самарканд", "В зале Президентской школы (SAMPS)", "У школы в дни приёма-2025", "Вместе с нашей большой командой"],
      alts: ["Ученики в белых кепках и футболках с флагом Matematika Markazi", "Ученики на ступенях в зале Президентской школы Самарканда", "Ученики у школы с баннером «Qabul-2025»", "Большая группа учеников у стеклянного здания"]
    },
    courses: {
      title: "Курсы",
      lead: "Подготовительные курсы для учеников 2, 3 и 4 классов.",
      grade: "{g} класс",
      tags: { 2: "Самый ранний старт", 3: "Крепкая база", 4: "Год экзамена" },
      meta: { duration: "Длительность", schedule: "Расписание", price: "Стоимость", teacher: "Преподаватель" },
      details: {
        2: { duration: "[DURATION]", schedule: "[SCHEDULE]", price: "[PRICE]", teacher: "[TEACHER]" },
        3: { duration: "[DURATION]", schedule: "[SCHEDULE]", price: "[PRICE]", teacher: "[TEACHER]" },
        4: { duration: "[DURATION]", schedule: "[SCHEDULE]", price: "[PRICE]", teacher: "[TEACHER]" }
      },
      cta: "Записаться в {g} класс"
    },
    branches: {
      title: "Наши филиалы",
      lead: "Выберите филиал рядом с домом.",
      call: "Позвонить",
      telegram: "Telegram",
      map: "Открыть на карте",
      items: {
        dagbetskiy: { name: "Дагбетский перекрёсток", land: "Ориентир: остановка «Эски Хаваси»" },
        pavarot: { name: "Перекрёсток «Поворот»", land: "Ориентир: напротив ресторана «Зафар»" },
        qorasuv: { name: "Массив Карасу", land: "Ориентир: напротив школы №81" }
      }
    },
    form: {
      title: "Запишите ребёнка",
      lead: "Оставьте заявку — администратор выбранного филиала свяжется с вами.",
      quick: "Хотите поговорить сейчас?",
      quickSub: "Позвоните прямо в филиал:",
      name: "Ваше имя",
      namePh: "Например: Дильноза",
      phone: "Номер телефона",
      grade: "В каком классе ребёнок?",
      gradeOpt: "{g} класс",
      branch: "Какой филиал удобнее?",
      comment: "Комментарий",
      optional: "необязательно",
      commentPh: "Ваш вопрос или удобное время для звонка",
      submit: "Записать ребёнка",
      sending: "Отправляем…",
      errors: {
        name: "Укажите ваше имя",
        phone: "Введите номер полностью: +998 90 123 45 67",
        grade: "Выберите класс",
        branch: "Выберите филиал",
        send: "Не удалось отправить. Попробуйте ещё раз или позвоните в филиал."
      },
      okTitle: "Спасибо! Мы скоро с вами свяжемся",
      okSub: "Не хотите ждать? Позвоните в филиал прямо сейчас:",
      again: "Оставить ещё одну заявку"
    },
    footer: {
      about: "Центр подготовки по математике в Самарканде: подготовка к Президентской школе, Аль-Хорезми и специализированным школам.",
      follow: "Мы в соцсетях",
      contacts: "Филиалы",
      rights: "Matematika Markazi, Самарканд",
      tg: "Telegram-канал"
    },
    bar: { signup: "Записаться", call: "Позвонить" },
    sheet: { title: "В какой филиал позвонить?", close: "Закрыть" }
  }
};

if (typeof module !== 'undefined') module.exports = { I18N };
