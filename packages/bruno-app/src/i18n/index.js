import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import translationEn from './translation/en.json';
import translationZh from './translation/zh-CN.json';

const resources = {
  'en': {
    translation: translationEn
  },
  'zh-CN': {
    translation: translationZh
  }
};

/**
 * 解析初始语言。
 * 优先使用用户此前主动选择的语言（i18next 持久化在 localStorage 的 i18nextLng），
 * 不被产品默认值覆盖；仅在用户从未选择过时，才回落到简体中文。
 */
const resolveInitialLanguage = () => {
  try {
    const stored = window.localStorage.getItem('i18nextLng');
    if (stored && resources[stored]) {
      return stored;
    }
  } catch {
    // localStorage 不可用（如受限环境）时忽略，走默认值
  }
  return 'zh-CN';
};

i18n
  .use(initReactI18next) // passes i18n down to react-i18next
  .init({
    resources,
    lng: resolveInitialLanguage(),

    ns: 'translation', // Use translation as the default Namespace that will be loaded by default

    interpolation: {
      escapeValue: false // react already safes from xss
    }
  });

export default i18n;
