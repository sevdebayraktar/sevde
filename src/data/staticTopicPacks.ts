import type { CefrLevel, GeneratedLessonPayload, LanguageCode } from '../types/learning';

const STATIC_PACKS: Record<LanguageCode, GeneratedLessonPayload[]> = {
  en: [
    {
      language: 'en',
      level: 'B1',
      topic: 'Havaalanı ve Otel Girişi',
      title: 'Havaalanı ve Otel Giriş Diyalogları',
      sceneKey: 'travel',
      vocab: [
        {
          term: 'Boarding pass',
          phonetic: '/ˈbɔːrdɪŋ pæs/',
          translation: 'Biniş kartı',
          partOfSpeech: 'İsim Tamlaması',
          exampleSentence: 'Please have your passport and boarding pass ready at the gate.',
          exampleTranslation: 'Lütfen kapıda pasaportunuzu ve biniş kartınızı hazır bulundurun.',
          grammarNote: 'Hem dijital hem basılı biniş kartları için aynı ifade kullanılır.',
        },
        {
          term: 'Check in',
          phonetic: '/tʃek ɪn/',
          translation: 'Kayıt / giriş yaptırmak',
          partOfSpeech: 'Deyimsel Fiil',
          exampleSentence: 'We can check in to our hotel after three o’clock.',
          exampleTranslation: 'Saat üçten sonra otelimize giriş yapabiliriz.',
          grammarNote: 'İsim olarak kullanıldığında bitişik veya tireli yazılır: "check-in".',
        },
        {
          term: 'Luggage claim',
          phonetic: '/ˈlʌɡɪdʒ kleɪm/',
          translation: 'Bagaj teslim alanı',
          partOfSpeech: 'İsim Tamlaması',
          exampleSentence: 'Follow the signs to luggage claim after passport control.',
          exampleTranslation: 'Pasaport kontrolünden sonra bagaj teslim tabelalarını takip edin.',
          grammarNote: 'İngiliz İngilizcesinde "baggage reclaim" da sık duyulur.',
        },
        {
          term: 'Delayed',
          phonetic: '/dɪˈleɪd/',
          translation: 'Gecikmiş, rötarlı',
          partOfSpeech: 'Sıfat',
          exampleSentence: 'The evening flight was delayed by forty minutes due to fog.',
          exampleTranslation: 'Akşam uçuşu sis nedeniyle kırk dakika rötar yaptı.',
          grammarNote: 'Uçuş ve trenler için "be delayed" kalıbıyla kullanılır.',
        },
      ],
      dialogue: [
        {
          speaker: 'Görevli',
          line: 'Good afternoon. May I see your passport and reservation, please?',
          translation: 'İyi günler. Pasaportunuzu ve rezervasyonunuzu görebilir miyim lütfen?',
        },
        {
          speaker: 'Yolcu',
          line: 'Here you are. Could I get a quiet room on a higher floor?',
          translation: 'Buyurun. Üst katlardan sessiz bir oda alabilir miyim?',
        },
        {
          speaker: 'Görevli',
          line: 'Certainly. Breakfast is served from seven to ten every morning.',
          translation: 'Elbette. Kahvaltı her sabah yediden ona kadar servis edilmektedir.',
        },
      ],
      tips: [
        '"Here you are" bir belge veya nesne uzatırken en doğal ifadedir.',
        'Kat ve oda tercihlerinde "on a higher floor" kalıbı kullanılır.',
        'Uçuş kapısı sorarken "Which gate does flight ... depart from?" kalıbını kullanabilirsiniz.',
      ],
    },
    {
      language: 'en',
      level: 'B1',
      topic: 'İş Toplantısı ve Sunum',
      title: 'İş Toplantısı ve Sunum İfadeleri',
      sceneKey: 'study',
      vocab: [
        {
          term: 'Agenda',
          phonetic: '/əˈdʒendə/',
          translation: 'Toplantı gündemi',
          partOfSpeech: 'İsim',
          exampleSentence: 'Let’s review today’s agenda before we start the discussion.',
          exampleTranslation: 'Tartışmaya başlamadan önce bugünün gündemini gözden geçirelim.',
          grammarNote: '"On the agenda" = gündemde anlamında kullanılır.',
        },
        {
          term: 'Follow up',
          phonetic: '/ˈfɑːloʊ ʌp/',
          translation: 'Takip etmek, dönüş yapmak',
          partOfSpeech: 'Deyimsel Fiil',
          exampleSentence: 'I will follow up with an email summarizing our next steps.',
          exampleTranslation: 'Sonraki adımlarımızı özetleyen bir e-posta ile dönüş yapacağım.',
          grammarNote: 'İsim olarak "follow-up email" şeklinde sıfatlaşabilir.',
        },
        {
          term: 'Deadline',
          phonetic: '/ˈdedlaɪn/',
          translation: 'Son teslim tarihi',
          partOfSpeech: 'İsim',
          exampleSentence: 'Can we meet the Friday deadline without extra overtime?',
          exampleTranslation: 'Fazla mesai yapmadan Cuma son teslim tarihine yetişebilir miyiz?',
          grammarNote: '"Meet a deadline" (yetişmek) ve "extend a deadline" (uzatmak) sık eşleşir.',
        },
        {
          term: 'Key takeaway',
          phonetic: '/kiː ˈteɪkəweɪ/',
          translation: 'Ana çıkarım, temel sonuç',
          partOfSpeech: 'İsim Tamlaması',
          exampleSentence: 'The key takeaway from the meeting is our new daily schedule.',
          exampleTranslation: 'Toplantıdan çıkan temel sonuç yeni günlük programımızdır.',
          grammarNote: 'Sunum kapanışlarında özet yaparken çok yaygın kullanılır.',
        },
      ],
      dialogue: [
        {
          speaker: 'Deniz',
          line: 'Thanks everyone for joining on time. Let’s start with the first item on the agenda.',
          translation: 'Zamanında katıldığınız için herkese teşekkürler. Gündemin ilk maddesiyle başlayalım.',
        },
        {
          speaker: 'Alex',
          line: 'Before we move on, could you clarify the deadline for the design draft?',
          translation: 'Devam etmeden önce, tasarım taslağının son teslim tarihini netleştirebilir misiniz?',
        },
        {
          speaker: 'Deniz',
          line: 'Sure, Thursday afternoon works best. I will follow up with the notes today.',
          translation: 'Elbette, Perşembe öğleden sonra en uygunu. Bugün notlarla dönüş yapacağım.',
        },
      ],
      tips: [
        'Söz isterken "May I add a quick point?" nazik ve profesyoneldir.',
        'Onay alırken "Are we all aligned on this?" ifadesi iş toplantılarında sık geçer.',
      ],
    },
  ],
  de: [
    {
      language: 'de',
      level: 'A2',
      topic: 'Havaalanı ve Otel Girişi',
      title: 'Almanca Seyahat ve Konaklama',
      sceneKey: 'travel',
      vocab: [
        {
          term: 'Die Buchung',
          phonetic: '/diː ˈbuːxʊŋ/',
          translation: 'Rezervasyon',
          partOfSpeech: 'İsim (die)',
          exampleSentence: 'Ich habe eine Buchung auf den Namen Yılmaz.',
          exampleTranslation: 'Yılmaz adına bir rezervasyonum var.',
          grammarNote: '-ung ile biten tüm isimlerin artikeli "die" olur.',
        },
        {
          term: 'Der Ausweis',
          phonetic: '/deːɐ̯ ˈaʊ̯svaɪ̯s/',
          translation: 'Kimlik belgesi',
          partOfSpeech: 'İsim (der)',
          exampleSentence: 'Darf ich kurz Ihren Ausweis sehen?',
          exampleTranslation: 'Kısaca kimliğinizi görebilir miyim?',
          grammarNote: 'Pasaport için "der Reisepass" kullanılır.',
        },
        {
          term: 'Die Verspätung',
          phonetic: '/diː fɛɐ̯ˈʃpɛːtʊŋ/',
          translation: 'Gecikme, rötar',
          partOfSpeech: 'İsim (die)',
          exampleSentence: 'Der Zug hat leider zehn Minuten Verspätung.',
          exampleTranslation: 'Trenin ne yazık ki on dakika gecikmesi var.',
          grammarNote: '"Verspätung haben" kalıbı ile kullanılır.',
        },
      ],
      dialogue: [
        {
          speaker: 'Rezeption',
          line: 'Guten Tag! Willkommen im Hotel. Haben Sie eine Buchung?',
          translation: 'İyi günler! Otele hoş geldiniz. Rezervasyonunuz var mı?',
        },
        {
          speaker: 'Gast',
          line: 'Ja, ich habe ein Einzelzimmer für drei Nächte gebucht.',
          translation: 'Evet, üç gece için tek kişilik bir oda ayırttım.',
        },
      ],
      tips: [
        'Resmi ortamlarda daima "Sie" (Siz) hitabı ve büyük baş harf kullanılır.',
        '"Für + süre" (für drei Nächte) konaklama süresi belirtirken çok pratiktir.',
      ],
    },
  ],
  es: [
    {
      language: 'es',
      level: 'A2',
      topic: 'Havaalanı ve Otel Girişi',
      title: 'İspanyolca Seyahat ve Otel',
      sceneKey: 'travel',
      vocab: [
        {
          term: 'El equipaje',
          phonetic: '/el ekiˈpaxe/',
          translation: 'Bagaj, valizler',
          partOfSpeech: 'İsim (el)',
          exampleSentence: '¿Dónde puedo recoger mi equipaje?',
          exampleTranslation: 'Bagajımı nereden alabilirim?',
          grammarNote: 'Tekil olarak tüm bavulları kapsar.',
        },
        {
          term: 'La reserva',
          phonetic: '/la reˈseɾβa/',
          translation: 'Rezervasyon',
          partOfSpeech: 'İsim (la)',
          exampleSentence: 'Tengo una reserva para esta noche.',
          exampleTranslation: 'Bu gece için bir rezervasyonum var.',
          grammarNote: '"Hacer una reserva" = rezervasyon yaptırmak.',
        },
      ],
      dialogue: [
        {
          speaker: 'Recepcionista',
          line: 'Buenas tardes, ¿en qué puedo ayudarle?',
          translation: 'İyi günler, size nasıl yardımcı olabilirim?',
        },
        {
          speaker: 'Viajero',
          line: 'Hola, tengo una reserva a nombre de Kaya.',
          translation: 'Merhaba, Kaya adına bir rezervasyonum var.',
        },
      ],
      tips: [
        'Konum sorarken her zaman "estar" fiili kullanılır: "¿Dónde está la puerta?"',
      ],
    },
  ],
  fr: [
    {
      language: 'fr',
      level: 'A2',
      topic: 'Günlük Sabah Rutini',
      title: 'Fransızca Günlük Rutin',
      sceneKey: 'study',
      vocab: [
        {
          term: 'Se réveiller',
          phonetic: '/sə ʁeveje/',
          translation: 'Uyanmak',
          partOfSpeech: 'Dönüşlü Fiil',
          exampleSentence: 'Je me réveille à sept heures tous les jours.',
          exampleTranslation: 'Her gün saat yedide uyanıyorum.',
          grammarNote: 'Günlük rutin fiillerinin çoğu dönüşlüdür (se + fiil).',
        },
        {
          term: 'Prendre le petit-déjeuner',
          phonetic: '/pʁɑ̃dʁ lə pəti deʒœne/',
          translation: 'Kahvaltı yapmak',
          partOfSpeech: 'Fiil Öbeği',
          exampleSentence: 'Nous prenons le petit-déjeuner avant d’aller au travail.',
          exampleTranslation: 'İşe gitmeden önce kahvaltı yapıyoruz.',
          grammarNote: 'Öğünlerde "manger" yerine "prendre" fiili daha doğaldır.',
        },
      ],
      dialogue: [
        {
          speaker: 'Camille',
          line: 'À quelle heure te réveilles-tu en semaine ?',
          translation: 'Hafta içi saat kaçta uyanıyorsun?',
        },
        {
          speaker: 'Tom',
          line: 'Je me réveille vers sept heures et je prends un café.',
          translation: 'Yedi gibi uyanıyorum ve bir kahve içiyorum.',
        },
      ],
      tips: [
        '"Tous les jours" (her gün) sıklık zarfı cümle başında veya sonunda yer alabilir.',
      ],
    },
  ],
  it: [
    {
      language: 'it',
      level: 'A2',
      topic: 'Günlük Sabah Rutini',
      title: 'İtalyanca Günlük Yaşam',
      sceneKey: 'study',
      vocab: [
        {
          term: 'Ogni giorno',
          phonetic: '/ˈoɲɲi ˈdʒorno/',
          translation: 'Her gün',
          partOfSpeech: 'Zaman İfadesi',
          exampleSentence: 'Studio italiano ogni giorno per venti minuti.',
          exampleTranslation: 'Her gün yirmi dakika İtalyanca çalışıyorum.',
          grammarNote: '"Ogni" kelimesinden sonra gelen isim daima tekildir.',
        },
        {
          term: 'Fare colazione',
          phonetic: '/ˈfaːre kolatˈtsjoːne/',
          translation: 'Kahvaltı yapmak',
          partOfSpeech: 'Fiil Öbeği',
          exampleSentence: 'Faccio colazione alle otto con un cappuccino.',
          exampleTranslation: 'Saat sekizde bir kapuçino ile kahvaltı yapıyorum.',
          grammarNote: 'İtalyancada kahvaltı için "fare" fiili kullanılır.',
        },
      ],
      dialogue: [
        {
          speaker: 'Giulia',
          line: 'Cosa fai ogni mattina prima di lavorare?',
          translation: 'Her sabah işe gitmeden önce ne yaparsın?',
        },
        {
          speaker: 'Luca',
          line: 'Faccio colazione e leggo dieci parole nuove.',
          translation: 'Kahvaltı yaparım ve on yeni kelime okurum.',
        },
      ],
      tips: [
        'İtalyancada kişi zamirleri ("io, tu") vurgu gerekmedikçe düşürülür.',
      ],
    },
  ],
  ja: [
    {
      language: 'ja',
      level: 'A1',
      topic: 'Günlük Sabah Rutini',
      title: 'Japonca Günlük Alışkanlıklar',
      sceneKey: 'study',
      vocab: [
        {
          term: '起きます (おきます)',
          phonetic: 'okimasu',
          translation: 'Uyanmak / kalkmak',
          partOfSpeech: 'Fiil (-masu)',
          exampleSentence: '毎朝七時に起きます。',
          exampleTranslation: 'Her sabah saat yedide kalkarım.',
          grammarNote: 'Saatlerin yanına "に (ni)" zaman edatı getirilir.',
        },
        {
          term: '勉強します (べんきょうします)',
          phonetic: 'benkyou shimasu',
          translation: 'Ders çalışmak',
          partOfSpeech: 'Fiil (します)',
          exampleSentence: '毎日少し日本語を勉強します。',
          exampleTranslation: 'Her gün biraz Japonca çalışıyorum.',
          grammarNote: 'İsim + します yapısı ile pek çok eylem fiilleşir.',
        },
      ],
      dialogue: [
        {
          speaker: 'Yuki',
          line: '毎朝何時に起きますか。',
          translation: 'Her sabah saat kaçta kalkarsınız?',
        },
        {
          speaker: 'Mert',
          line: '七時に起きます。それから日本語を勉強します。',
          translation: 'Yedide kalkarım. Ardından Japonca çalışırım.',
        },
      ],
      tips: [
        'Soru yapmak için cümlenin sonuna "か (ka)" eklemeniz yeterlidir.',
      ],
    },
  ],
};

export function getStaticTopicLesson(
  language: LanguageCode,
  level: CefrLevel,
  topic: string
): GeneratedLessonPayload {
  const list = STATIC_PACKS[language] || STATIC_PACKS.en;
  const normalized = topic.toLowerCase();
  const matched =
    list.find(
      (item) =>
        item.topic.toLowerCase().includes(normalized) ||
        normalized.includes(item.topic.toLowerCase().split(' ')[0])
    ) || list[0];

  return {
    ...matched,
    level,
    topic: topic.trim() || matched.topic,
  };
}
