import { defineBoot } from "#q-app";
import { createI18n } from "vue-i18n";

import messages from "@/i18n";

export type MessageLanguages = keyof typeof messages;
export type MessageSchema = (typeof messages)["en-US"];

export default defineBoot(({ app }) => {
  const browserLocale =
    typeof navigator !== "undefined" ? navigator.language : "en-US";
  const normalizedLocale = browserLocale.replace("_", "-");
  const availableLocales = Object.keys(messages) as MessageLanguages[];

  function isMessageLanguage(value: string): value is MessageLanguages {
    return availableLocales.includes(value as MessageLanguages);
  }

  const defaultLocale = isMessageLanguage(normalizedLocale)
    ? normalizedLocale
    : (availableLocales.find(locale => {
        const languagePrefix = normalizedLocale.split("-")[0] || "";
        return locale.startsWith(languagePrefix);
      }) ?? "en-US");

  const i18n = createI18n<{ message: MessageSchema }, MessageLanguages>({
    locale: defaultLocale,
    legacy: false,
    messages
  });

  app.use(i18n);
});
