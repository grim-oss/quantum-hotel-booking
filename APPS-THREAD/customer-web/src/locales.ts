// APPS-THREAD/customer-web/src/types/locales.ts
export type LanguageCode = 'en' | 'am' | 'ti' | 'om' | 'so';

export interface LocaleMeta {
  language: string;
  region: string;
  encoding: string;
  rtl: boolean;
}

export interface QuantumTranslations {
  superposition: string;
  entanglement: string;
  state: string;
  circuit: string;
  measurement: string;
  quantumSearch: string;
  parallelWorlds: string;
}

export interface HotelTranslations {
  booking: string;
  checkIn: string;
  checkOut: string;
  room: string;
  suite: string;
  villa: string;
  penthouse: string;
  quantumSuite: string;
  entangledRoom: string;
}

export interface LocaleFile {
  meta: LocaleMeta;
  quantum: QuantumTranslations;
  ai: {
    eva: string;
    assistant: string;
    personalized: string;
    emotion: string;
    memory: string;
    wisdom: string;
    consciousness: string;
  };
  hotel: HotelTranslations;
  nft: {
    experience: string;
    mint: string;
    collectible: string;
    provenance: string;
    blockchain: string;
    quantumProof: string;
  };
  spatial: {
    ar: string;
    vr: string;
    hologram: string;
    teleport: string;
    dimension: string;
  };
  auth: {
    login: string;
    signup: string;
    quantumAuth: string;
    biometric: string;
    retina: string;
  };
  common: {
    search: string;
    filter: string;
    sort: string;
    bookNow: string;
    cancel: string;
    confirm: string;
    loading: string;
    error: string;
    success: string;
  };
  time: {
    quantumTime: string;
    superpositionTime: string;
    temporal: string;
  };
  currency: {
    nakfa: string;
    birr: string;
    quantumToken: string;
    nftCredit: string;
  };
}

export type TranslationKey = 
  | keyof QuantumTranslations
  | keyof LocaleFile['ai']
  | keyof HotelTranslations
  | keyof LocaleFile['nft']
  | keyof LocaleFile['spatial']
  | keyof LocaleFile['auth']
  | keyof LocaleFile['common']
  | keyof LocaleFile['time']
  | keyof LocaleFile['currency'];