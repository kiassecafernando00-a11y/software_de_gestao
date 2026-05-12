// Configuração de idiomas do Kiasoft
// 50 idiomas de todos os continentes

export interface Language {
    code: string;
    name: string;
    nativeName: string;
    flag: string;
    currency: string;
    region: 'Africa' | 'Europe' | 'Americas' | 'Asia';
    rtl?: boolean;
}

export const languages: Language[] = [
    // ÁFRICA (50 idiomas) ⭐⭐⭐

    // África Lusófona (8)
    { code: 'pt-AO', name: 'Portuguese (Angola)', nativeName: 'Português (Angola)', flag: '🇦🇴', currency: 'AOA', region: 'Africa' },
    { code: 'pt-MZ', name: 'Portuguese (Mozambique)', nativeName: 'Português (Moçambique)', flag: '🇲🇿', currency: 'MZN', region: 'Africa' },
    { code: 'pt-GW', name: 'Portuguese (Guinea-Bissau)', nativeName: 'Português (Guiné-Bissau)', flag: '🇬🇼', currency: 'XOF', region: 'Africa' },
    { code: 'pt-ST', name: 'Portuguese (São Tomé)', nativeName: 'Português (São Tomé)', flag: '🇸🇹', currency: 'STN', region: 'Africa' },
    { code: 'pt-CV', name: 'Portuguese (Cape Verde)', nativeName: 'Português (Cabo Verde)', flag: '🇨🇻', currency: 'CVE', region: 'Africa' },
    { code: 'pt-GQ', name: 'Portuguese (Eq. Guinea)', nativeName: 'Português (Guiné Eq.)', flag: '🇬🇶', currency: 'XAF', region: 'Africa' },
    { code: 'kea-CV', name: 'Cape Verdean Creole', nativeName: 'Kriolu', flag: '🇨🇻', currency: 'CVE', region: 'Africa' },
    { code: 'gcr-GW', name: 'Guinea-Bissau Creole', nativeName: 'Kriol', flag: '🇬🇼', currency: 'XOF', region: 'Africa' },

    // África Ocidental (15)
    { code: 'ha-NG', name: 'Hausa (Nigeria)', nativeName: 'Hausa', flag: '🇳🇬', currency: 'NGN', region: 'Africa' },
    { code: 'yo-NG', name: 'Yoruba (Nigeria)', nativeName: 'Yorùbá', flag: '🇳🇬', currency: 'NGN', region: 'Africa' },
    { code: 'ig-NG', name: 'Igbo (Nigeria)', nativeName: 'Igbo', flag: '🇳🇬', currency: 'NGN', region: 'Africa' },
    { code: 'ff-NG', name: 'Fulfulde (Nigeria)', nativeName: 'Fulfulde', flag: '🇳🇬', currency: 'NGN', region: 'Africa' },
    { code: 'wo-SN', name: 'Wolof (Senegal)', nativeName: 'Wolof', flag: '🇸🇳', currency: 'XOF', region: 'Africa' },
    { code: 'ff-SN', name: 'Pulaar (Senegal)', nativeName: 'Pulaar', flag: '🇸🇳', currency: 'XOF', region: 'Africa' },
    { code: 'bm-ML', name: 'Bambara (Mali)', nativeName: 'Bamanankan', flag: '🇲🇱', currency: 'XOF', region: 'Africa' },
    { code: 'ff-ML', name: 'Fulfulde (Mali)', nativeName: 'Fulfulde', flag: '🇲🇱', currency: 'XOF', region: 'Africa' },
    { code: 'dyu-CI', name: 'Dyula (Côte d\'Ivoire)', nativeName: 'Jula', flag: '🇨🇮', currency: 'XOF', region: 'Africa' },
    { code: 'bci-CI', name: 'Baoulé (Côte d\'Ivoire)', nativeName: 'Baoulé', flag: '🇨🇮', currency: 'XOF', region: 'Africa' },
    { code: 'ee-GH', name: 'Ewe (Ghana)', nativeName: 'Eʋegbe', flag: '🇬🇭', currency: 'GHS', region: 'Africa' },
    { code: 'tw-GH', name: 'Twi (Ghana)', nativeName: 'Twi', flag: '🇬🇭', currency: 'GHS', region: 'Africa' },
    { code: 'dag-GH', name: 'Dagbani (Ghana)', nativeName: 'Dagbanli', flag: '🇬🇭', currency: 'GHS', region: 'Africa' },
    { code: 'mos-BF', name: 'Mossi (Burkina Faso)', nativeName: 'Mòoré', flag: '🇧🇫', currency: 'XOF', region: 'Africa' },
    { code: 'dje-NE', name: 'Zarma (Niger)', nativeName: 'Zarma', flag: '🇳🇪', currency: 'XOF', region: 'Africa' },

    // África Oriental (10)
    { code: 'sw-KE', name: 'Swahili (Kenya)', nativeName: 'Kiswahili', flag: '🇰🇪', currency: 'KES', region: 'Africa' },
    { code: 'sw-TZ', name: 'Swahili (Tanzania)', nativeName: 'Kiswahili', flag: '🇹🇿', currency: 'TZS', region: 'Africa' },
    { code: 'sw-UG', name: 'Swahili (Uganda)', nativeName: 'Kiswahili', flag: '🇺🇬', currency: 'UGX', region: 'Africa' },
    { code: 'am-ET', name: 'Amharic (Ethiopia)', nativeName: 'አማርኛ', flag: '🇪🇹', currency: 'ETB', region: 'Africa' },
    { code: 'om-ET', name: 'Oromo (Ethiopia)', nativeName: 'Oromoo', flag: '🇪🇹', currency: 'ETB', region: 'Africa' },
    { code: 'ti-ET', name: 'Tigrinya (Ethiopia)', nativeName: 'ትግርኛ', flag: '🇪🇹', currency: 'ETB', region: 'Africa' },
    { code: 'ti-ER', name: 'Tigrinya (Eritrea)', nativeName: 'ትግርኛ', flag: '🇪🇷', currency: 'ERN', region: 'Africa' },
    { code: 'so-SO', name: 'Somali (Somalia)', nativeName: 'Soomaali', flag: '🇸🇴', currency: 'SOS', region: 'Africa' },
    { code: 'rw-RW', name: 'Kinyarwanda (Rwanda)', nativeName: 'Kinyarwanda', flag: '🇷🇼', currency: 'RWF', region: 'Africa' },
    { code: 'rn-BI', name: 'Kirundi (Burundi)', nativeName: 'Ikirundi', flag: '🇧🇮', currency: 'BIF', region: 'Africa' },

    // África Austral (8)
    { code: 'zu-ZA', name: 'Zulu (South Africa)', nativeName: 'isiZulu', flag: '🇿🇦', currency: 'ZAR', region: 'Africa' },
    { code: 'xh-ZA', name: 'Xhosa (South Africa)', nativeName: 'isiXhosa', flag: '🇿🇦', currency: 'ZAR', region: 'Africa' },
    { code: 'af-ZA', name: 'Afrikaans (South Africa)', nativeName: 'Afrikaans', flag: '🇿🇦', currency: 'ZAR', region: 'Africa' },
    { code: 'st-ZA', name: 'Sotho (South Africa)', nativeName: 'Sesotho', flag: '🇿🇦', currency: 'ZAR', region: 'Africa' },
    { code: 'tn-ZA', name: 'Tswana (South Africa)', nativeName: 'Setswana', flag: '🇿🇦', currency: 'ZAR', region: 'Africa' },
    { code: 'sn-ZW', name: 'Shona (Zimbabwe)', nativeName: 'chiShona', flag: '🇿🇼', currency: 'ZWL', region: 'Africa' },
    { code: 'nd-ZW', name: 'Ndebele (Zimbabwe)', nativeName: 'isiNdebele', flag: '🇿🇼', currency: 'ZWL', region: 'Africa' },
    { code: 'ny-MW', name: 'Chichewa (Malawi)', nativeName: 'Chichewa', flag: '🇲🇼', currency: 'MWK', region: 'Africa' },

    // África Central (5)
    { code: 'ln-CD', name: 'Lingala (DR Congo)', nativeName: 'Lingála', flag: '🇨🇩', currency: 'CDF', region: 'Africa' },
    { code: 'kg-CD', name: 'Kikongo (DR Congo)', nativeName: 'Kikongo', flag: '🇨🇩', currency: 'CDF', region: 'Africa' },
    { code: 'lua-CD', name: 'Tshiluba (DR Congo)', nativeName: 'Tshiluba', flag: '🇨🇩', currency: 'CDF', region: 'Africa' },
    { code: 'sg-CF', name: 'Sango (Central African)', nativeName: 'Sängö', flag: '🇨🇫', currency: 'XAF', region: 'Africa' },
    { code: 'ln-CG', name: 'Lingala (Congo)', nativeName: 'Lingála', flag: '🇨🇬', currency: 'XAF', region: 'Africa' },

    // África do Norte (4)
    { code: 'ar-SA', name: 'Arabic', nativeName: 'العربية', flag: '🇸🇦', currency: 'SAR', region: 'Africa', rtl: true },
    { code: 'ar-EG', name: 'Arabic (Egypt)', nativeName: 'العربية (مصر)', flag: '🇪🇬', currency: 'EGP', region: 'Africa', rtl: true },
    { code: 'ar-MA', name: 'Arabic (Morocco)', nativeName: 'العربية (المغرب)', flag: '🇲🇦', currency: 'MAD', region: 'Africa', rtl: true },
    { code: 'ber-DZ', name: 'Berber (Algeria)', nativeName: 'Tamaziɣt', flag: '🇩🇿', currency: 'DZD', region: 'Africa' },

    // EUROPA (10 idiomas)
    { code: 'pt-PT', name: 'Portuguese (Portugal)', nativeName: 'Português (Portugal)', flag: '🇵🇹', currency: 'EUR', region: 'Europe' },
    { code: 'en-GB', name: 'English (UK)', nativeName: 'English (UK)', flag: '🇬🇧', currency: 'GBP', region: 'Europe' },
    { code: 'es-ES', name: 'Spanish', nativeName: 'Español', flag: '🇪🇸', currency: 'EUR', region: 'Europe' },
    { code: 'fr-FR', name: 'French', nativeName: 'Français', flag: '🇫🇷', currency: 'EUR', region: 'Europe' },
    { code: 'de-DE', name: 'German', nativeName: 'Deutsch', flag: '🇩🇪', currency: 'EUR', region: 'Europe' },
    { code: 'it-IT', name: 'Italian', nativeName: 'Italiano', flag: '🇮🇹', currency: 'EUR', region: 'Europe' },
    { code: 'ru-RU', name: 'Russian', nativeName: 'Русский', flag: '🇷🇺', currency: 'RUB', region: 'Europe' },
    { code: 'pl-PL', name: 'Polish', nativeName: 'Polski', flag: '🇵🇱', currency: 'PLN', region: 'Europe' },
    { code: 'ro-RO', name: 'Romanian', nativeName: 'Română', flag: '🇷🇴', currency: 'RON', region: 'Europe' },
    { code: 'nl-NL', name: 'Dutch', nativeName: 'Nederlands', flag: '🇳🇱', currency: 'EUR', region: 'Europe' },

    // AMÉRICAS (10 idiomas)
    { code: 'pt-BR', name: 'Portuguese (Brazil)', nativeName: 'Português (Brasil)', flag: '🇧🇷', currency: 'BRL', region: 'Americas' },
    { code: 'en-US', name: 'English (USA)', nativeName: 'English (USA)', flag: '🇺🇸', currency: 'USD', region: 'Americas' },
    { code: 'es-MX', name: 'Spanish (Mexico)', nativeName: 'Español (México)', flag: '🇲🇽', currency: 'MXN', region: 'Americas' },
    { code: 'es-AR', name: 'Spanish (Argentina)', nativeName: 'Español (Argentina)', flag: '🇦🇷', currency: 'ARS', region: 'Americas' },
    { code: 'es-CO', name: 'Spanish (Colombia)', nativeName: 'Español (Colombia)', flag: '🇨🇴', currency: 'COP', region: 'Americas' },
    { code: 'fr-CA', name: 'French (Canada)', nativeName: 'Français (Canada)', flag: '🇨🇦', currency: 'CAD', region: 'Americas' },
    { code: 'en-CA', name: 'English (Canada)', nativeName: 'English (Canada)', flag: '🇨🇦', currency: 'CAD', region: 'Americas' },
    { code: 'qu-PE', name: 'Quechua', nativeName: 'Runasimi', flag: '🇵🇪', currency: 'PEN', region: 'Americas' },
    { code: 'gn-PY', name: 'Guarani', nativeName: 'Avañe\'ẽ', flag: '🇵🇾', currency: 'PYG', region: 'Americas' },
    { code: 'ht-HT', name: 'Haitian Creole', nativeName: 'Kreyòl Ayisyen', flag: '🇭🇹', currency: 'HTG', region: 'Americas' },

    // ÁSIA (10 idiomas)
    { code: 'zh-CN', name: 'Chinese (Simplified)', nativeName: '中文 (简体)', flag: '🇨🇳', currency: 'CNY', region: 'Asia' },
    { code: 'ja-JP', name: 'Japanese', nativeName: '日本語', flag: '🇯🇵', currency: 'JPY', region: 'Asia' },
    { code: 'hi-IN', name: 'Hindi', nativeName: 'हिन्दी', flag: '🇮🇳', currency: 'INR', region: 'Asia' },
    { code: 'bn-BD', name: 'Bengali', nativeName: 'বাংলা', flag: '🇧🇩', currency: 'BDT', region: 'Asia' },
    { code: 'pa-IN', name: 'Punjabi', nativeName: 'ਪੰਜਾਬੀ', flag: '🇮🇳', currency: 'INR', region: 'Asia' },
    { code: 'vi-VN', name: 'Vietnamese', nativeName: 'Tiếng Việt', flag: '🇻🇳', currency: 'VND', region: 'Asia' },
    { code: 'ko-KR', name: 'Korean', nativeName: '한국어', flag: '🇰🇷', currency: 'KRW', region: 'Asia' },
    { code: 'th-TH', name: 'Thai', nativeName: 'ไทย', flag: '🇹🇭', currency: 'THB', region: 'Asia' },
    { code: 'tl-PH', name: 'Tagalog', nativeName: 'Tagalog', flag: '🇵🇭', currency: 'PHP', region: 'Asia' },
    { code: 'id-ID', name: 'Indonesian', nativeName: 'Bahasa Indonesia', flag: '🇮🇩', currency: 'IDR', region: 'Asia' },
];

export const defaultLocale = 'pt-AO'; // Angola como padrão
export const locales = languages.map(l => l.code);

// Agrupar idiomas por região
export const languagesByRegion = {
    Africa: languages.filter(l => l.region === 'Africa'),
    Europe: languages.filter(l => l.region === 'Europe'),
    Americas: languages.filter(l => l.region === 'Americas'),
    Asia: languages.filter(l => l.region === 'Asia'),
};

// Helper para obter moeda por locale
export function getCurrencyByLocale(locale: string): string {
    return languages.find(l => l.code === locale)?.currency || 'AOA';
}

// Helper para verificar se é RTL
export function isRTL(locale: string): boolean {
    return languages.find(l => l.code === locale)?.rtl || false;
}
