/**
 * Language Configuration for ReVamPp
 * Defines language-specific settings, labels, and UI strings
 */

export const LANGUAGE_CONFIG = {
  hi: {
    name: 'हिंदी',
    nativeName: 'Hindi',
    code: 'hi-IN',
    direction: 'ltr',
    labels: {
      'Choose Language': 'भाषा चुनें',
      'Tap and describe your shop': 'अपनी दुकान का वर्णन करें',
      'Listening...': 'सुन रहे हैं...',
      'Creating your site': 'आपकी साइट बना रहे हैं',
      'Generate My Site': 'मेरी साइट बनाएं',
    },
    helpText: 'उदाहरण: मेरा नाम राज है, मैं दिल्ली में एक फार्मेसी चलाता हूं, सुबह 9 से रात 10 बजे तक खुला रहता है।'
  },
  es: {
    name: 'Español',
    nativeName: 'Spanish',
    code: 'es-ES',
    direction: 'ltr',
    labels: {
      'Choose Language': 'Elegir idioma',
      'Tap and describe your shop': 'Describe tu tienda',
      'Listening...': 'Escuchando...',
      'Creating your site': 'Creando tu sitio',
      'Generate My Site': 'Generar Mi Sitio',
    },
    helpText: 'Ejemplo: Mi nombre es Raj, dirijo una farmacia en Madrid, abierto de 9 AM a 10 PM diariamente.'
  },
  fr: {
    name: 'Français',
    nativeName: 'French',
    code: 'fr-FR',
    direction: 'ltr',
    labels: {
      'Choose Language': 'Choisir la langue',
      'Tap and describe your shop': 'Décrivez votre magasin',
      'Listening...': 'À l\'écoute...',
      'Creating your site': 'Création de votre site',
      'Generate My Site': 'Générer Mon Site',
    },
    helpText: 'Exemple: Mon nom est Raj, je gère une pharmacie à Paris, ouverte de 9h à 22h quotidiennement.'
  },
  pt: {
    name: 'Português',
    nativeName: 'Portuguese',
    code: 'pt-BR',
    direction: 'ltr',
    labels: {
      'Choose Language': 'Escolher idioma',
      'Tap and describe your shop': 'Descreva sua loja',
      'Listening...': 'Ouvindo...',
      'Creating your site': 'Criando seu site',
      'Generate My Site': 'Gerar Meu Site',
    },
    helpText: 'Exemplo: Meu nome é Raj, gerencio uma farmacia em São Paulo, aberta de 9h às 22h diariamente.'
  },
  de: {
    name: 'Deutsch',
    nativeName: 'German',
    code: 'de-DE',
    direction: 'ltr',
    labels: {
      'Choose Language': 'Sprache wählen',
      'Tap and describe your shop': 'Beschreiben Sie Ihren Laden',
      'Listening...': 'Hört zu...',
      'Creating your site': 'Erstelle deine Website',
      'Generate My Site': 'Meine Website generieren',
    },
    helpText: 'Beispiel: Mein Name ist Raj, ich betreibe eine Apotheke in Berlin, täglich von 9 bis 22 Uhr geöffnet.'
  },
  ja: {
    name: '日本語',
    nativeName: 'Japanese',
    code: 'ja-JP',
    direction: 'ltr',
    labels: {
      'Choose Language': '言語を選択',
      'Tap and describe your shop': 'お店の説明',
      'Listening...': '聞いています...',
      'Creating your site': 'サイトの作成',
      'Generate My Site': 'サイトを作成',
    },
    helpText: '例：私の名前はRajです。東京で薬局を運営しており、毎日午前9時から午後10時まで営業しています。'
  },
  en: {
    name: 'English',
    nativeName: 'English',
    code: 'en-US',
    direction: 'ltr',
    labels: {
      'Choose Language': 'Choose Language',
      'Tap and describe your shop': 'Describe your shop',
      'Listening...': 'Listening...',
      'Creating your site': 'Creating your site',
      'Generate My Site': 'Generate My Site',
    },
    helpText: 'Example: My name is Raj, I run a pharmacy in London, open from 9 AM to 10 PM daily.'
  }
};

/**
 * Get label in specified language
 */
export function getLabel(key, language = 'en') {
  const config = LANGUAGE_CONFIG[language] || LANGUAGE_CONFIG.en;
  return config.labels[key] || key;
}

/**
 * Get help text in specified language
 */
export function getHelpText(language = 'en') {
  const config = LANGUAGE_CONFIG[language] || LANGUAGE_CONFIG.en;
  return config.helpText;
}

/**
 * Language direction (ltr/rtl)
 */
export function getLanguageDirection(language = 'en') {
  const config = LANGUAGE_CONFIG[language] || LANGUAGE_CONFIG.en;
  return config.direction;
}

export default LANGUAGE_CONFIG;
