/**
 * One question of Janmejai's, in his own Hindi and in the language a visitor's
 * browser already asks for. The lines are stored here, so nothing is looked up.
 * Every line but Hindi and English was machine-written and machine-checked:
 * nobody who speaks it has read it yet.
 */
export const HINDI = 'क्या zeros और ones दूसरे zeros और ones को सिखा सकते हैं?';
export const LINES: readonly { id: string; name: string; text: string; rtl?: true }[] = [
  { id: 'en', name: 'English', text: 'Can zeros and ones teach other zeros and ones?' },
  { id: 'bn', name: 'বাংলা', text: 'শূন্য আর এক কি অন্য শূন্য আর এককে শেখাতে পারে?' },
  { id: 'gu', name: 'ગુજરાતી', text: 'શું 0 અને 1 બીજા 0 અને 1ને શીખવી શકે?' },
  { id: 'kn', name: 'ಕನ್ನಡ', text: 'ಸೊನ್ನೆಗಳು ಮತ್ತು ಒಂದುಗಳು ಬೇರೆ ಸೊನ್ನೆಗಳಿಗೆ ಮತ್ತು ಒಂದುಗಳಿಗೆ ಕಲಿಸಬಲ್ಲವೇ?' },
  { id: 'ml', name: 'മലയാളം', text: 'പൂജ്യങ്ങൾക്കും ഒന്നുകൾക്കും മറ്റു പൂജ്യങ്ങളെയും ഒന്നുകളെയും പഠിപ്പിക്കാൻ കഴിയുമോ?' },
  { id: 'mr', name: 'मराठी', text: 'शून्य आणि एक, इतर शून्यांना आणि एकांना शिकवू शकतात का?' },
  { id: 'ne', name: 'नेपाली', text: 'के शून्य र एकले अरू शून्य र एकलाई सिकाउन सक्छन्?' },
  { id: 'pa', name: 'ਪੰਜਾਬੀ', text: 'ਕੀ ਜ਼ੀਰੋ ਤੇ ਇੱਕ, ਹੋਰ ਜ਼ੀਰੋਆਂ ਤੇ ਇੱਕਾਂ ਨੂੰ ਸਿਖਾ ਸਕਦੇ ਹਨ?' },
  { id: 'ta', name: 'தமிழ்', text: 'பூஜ்ஜியங்களாலும் ஒன்றுகளாலும் மற்ற பூஜ்ஜியங்களுக்கும் ஒன்றுகளுக்கும் கற்பிக்க முடியுமா?' },
  { id: 'te', name: 'తెలుగు', text: 'సున్నాలు, ఒకట్లు ఇతర సున్నాలకు, ఒకట్లకు నేర్పగలవా?' },
  { id: 'ur', name: 'اردو', text: 'کیا زیرو اور ون دوسرے زیرو اور ون کو سکھا سکتے ہیں؟', rtl: true },
  { id: 'ar', name: 'العربية', text: 'هل يمكن للأصفار والآحاد أن تُعلّم أصفارًا وآحادًا أخرى؟', rtl: true },
  { id: 'de', name: 'Deutsch', text: 'Können Nullen und Einsen anderen Nullen und Einsen etwas beibringen?' },
  { id: 'es', name: 'Español', text: '¿Pueden los ceros y unos enseñar a otros ceros y unos?' },
  { id: 'fa', name: 'فارسی', text: 'آیا صفرها و یک‌ها می‌توانند به صفرها و یک‌های دیگر یاد بدهند؟', rtl: true },
  { id: 'fr', name: 'Français', text: 'Des zéros et des uns peuvent-ils enseigner à d’autres zéros et à d’autres uns ?' },
  { id: 'he', name: 'עברית', text: 'האם 0 ו-1 יכולים ללמד 0 ו-1 אחרים?', rtl: true },
  { id: 'id', name: 'Bahasa Indonesia', text: 'Bisakah 0 dan 1 mengajari 0 dan 1 yang lain?' },
  { id: 'it', name: 'Italiano', text: 'Zeri e uni possono insegnare ad altri zeri e uni?' },
  { id: 'ja', name: '日本語', text: '0と1は、ほかの0と1に教えることができるだろうか？' },
  { id: 'ko', name: '한국어', text: '0과 1이 다른 0과 1을 가르칠 수 있을까?' },
  { id: 'nl', name: 'Nederlands', text: 'Kunnen nullen en enen andere nullen en enen iets leren?' },
  { id: 'pl', name: 'Polski', text: 'Czy zera i jedynki mogą uczyć inne zera i jedynki?' },
  { id: 'pt', name: 'Português', text: 'Zeros e uns podem ensinar outros zeros e uns?' },
  { id: 'ru', name: 'Русский', text: 'Могут ли нули и единицы обучать другие нули и единицы?' },
  { id: 'sw', name: 'Kiswahili', text: 'Je, 0 na 1 zinaweza kufundisha 0 na 1 nyingine?' },
  { id: 'th', name: 'ไทย', text: 'เลข 0 กับเลข 1 สอนอะไรให้เลข 0 กับเลข 1 ตัวอื่นๆ ได้ไหม' },
  { id: 'tr', name: 'Türkçe', text: 'Sıfırlar ve birler, başka sıfırlara ve birlere bir şey öğretebilir mi?' },
  { id: 'uk', name: 'Українська', text: 'Чи можуть нулі й одиниці навчати інші нулі й одиниці?' },
  { id: 'vi', name: 'Tiếng Việt', text: 'Những số 0 và số 1 có thể dạy cho những số 0 và số 1 khác được không?' },
  { id: 'zh-Hans', name: '简体中文', text: '0 和 1 能教会别的 0 和 1 吗？' },
  { id: 'zh-Hant', name: '繁體中文', text: '0 和 1 能教會別的 0 和 1 嗎？' },
];

/** The line for the first language in a browser's own list that is stored here. Hindi is always shown, so it is skipped. */
export function lineFor(langs: readonly string[]): string {
  for (const l of langs) {
    const [base, ...rest] = l.toLowerCase().split('-');
    if (base === 'zh') return rest.some((r) => r === 'hant' || r === 'tw' || r === 'hk' || r === 'mo') ? 'zh-Hant' : 'zh-Hans';
    const id = base === 'iw' ? 'he' : base === 'in' ? 'id' : base;
    if (LINES.some((x) => x.id === id)) return id;
  }
  return 'en';
}
