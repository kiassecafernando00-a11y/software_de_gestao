import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import '@/styles/globals.css';
import { Providers } from '@/components/providers/Providers';
import { Toaster } from 'sonner';
import { NextIntlClientProvider } from 'next-intl';
import { getMessages } from 'next-intl/server';
import { isRTL, defaultLocale } from '@/i18n/config';

const inter = Inter({ subsets: ['latin'] });

import { prisma } from '@/lib/prisma';

export async function generateMetadata(): Promise<Metadata> {
  try {
    const config = await prisma.systemConfig.findFirst();
    return {
      title: config?.companyName || 'Kiasoft Management',
      description: 'Sistema Integrado de Gestão',
    };
  } catch (error) {
    console.warn('Failed to fetch system config for metadata:', error);
    return {
      title: 'Kiasoft Management',
      description: 'Sistema Integrado de Gestão',
    };
  }
}

import { cookies } from 'next/headers';

export default async function RootLayout({
  children,
  params
}: {
  children: React.ReactNode;
  params: Promise<{ locale?: string }>;
}) {
  const { locale: rawLocale } = await params;

  // Garantir que o locale nunca cause crash
  const cookieStore = await cookies();
  const savedLocale = cookieStore.get('NEXT_LOCALE')?.value;

  // Fallback para o locale
  const locale = rawLocale || savedLocale || defaultLocale;

  let messages;
  try {
    messages = await getMessages({ locale });
  } catch (error) {
    console.error(`Failed to load messages for locale ${locale}, falling back to ${defaultLocale}:`, error);
    messages = await getMessages({ locale: defaultLocale });
  }

  // Determinar direção do texto
  const direction = isRTL(locale) ? 'rtl' : 'ltr';

  return (
    <html lang={locale} dir={direction} suppressHydrationWarning>
      <body className={inter.className}>
        <NextIntlClientProvider messages={messages} locale={locale}>
          <Providers>
            {children}
            <Toaster position="top-right" richColors />
          </Providers>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
