import { getRequestConfig } from 'next-intl/server';
import { cookies } from 'next/headers';
import { resolveLocale } from './config';
import en from '../../messages/en-MY/common.json';
import ms from '../../messages/ms-MY/common.json';
export default getRequestConfig(async () => {
  const locale = resolveLocale((await cookies()).get('ruqio_locale')?.value);
  return {
    locale,
    messages: { common: locale === 'ms-MY' ? ms : en },
    timeZone: 'Asia/Kuala_Lumpur',
  };
});
