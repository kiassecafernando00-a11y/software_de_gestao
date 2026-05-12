import { getRequestConfig } from 'next-intl/server';
import { cookies } from 'next/headers';
import { defaultLocale } from './i18n/config';

export default getRequestConfig(async ({ locale }) => {
    let currentLocale = locale;

    if (!currentLocale) {
        try {
            const cookieStore = await cookies();
            currentLocale = cookieStore.get('NEXT_LOCALE')?.value;
        } catch (e) {
            currentLocale = defaultLocale;
        }
    }

    if (!currentLocale) {
        currentLocale = defaultLocale;
    }

    try {
        const messages = (await import(`../messages/${currentLocale}.json`)).default;
        return { locale: currentLocale, messages };
    } catch (error) {
        console.warn(`Missing message file for ${currentLocale}, using ${defaultLocale}`);
        const fallbackMessages = (await import(`../messages/${defaultLocale}.json`)).default;
        return { locale: defaultLocale, messages: fallbackMessages };
    }
});
