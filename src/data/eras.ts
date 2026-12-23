import { EraId, EraMeta } from '../types/history';

export const ERAS: EraMeta[] = [
  {
    id: 'ancient',
    guTitle: 'પ્રાચીન ભારત',
    enTitle: 'Ancient India',
    period: 'ઈ.સ.પૂ. 2600 – ઈ.સ. 750',
    pageRange: 'પેજ 1 – 25',
    accentHex: '#E8C55A',
    imagePath: '/src/assets/images/era_ancient_india_1798035591980.jpg',
    monumentName: 'અશોક સ્તંભ અને ધર્મચક્ર',
    monumentDesc: 'મૌર્યકાલીન સારનાથ સ્તંભ અને 24 આરાનું સુવર્ણ ધર્મચક્ર.',
  },
  {
    id: 'medieval',
    guTitle: 'મધ્યકાલીન ભારત',
    enTitle: 'Medieval India',
    period: 'ઈ.સ. 750 – 1707',
    pageRange: 'પેજ 26 – 45',
    accentHex: '#F0B44C',
    imagePath: '/src/assets/images/era_medieval_india_1798035592171.jpg',
    monumentName: 'ઇન્ડો-ઇસ્લામિક ગુંબજ મંડપ',
    monumentDesc: 'ચારબાગ શૈલી, મિનારા અને સુવર્ણ કળશયુક્ત ડબલ ડોમ સ્થાપત્ય.',
  },
  {
    id: 'modern',
    guTitle: 'આધુનિક ભારત',
    enTitle: 'Modern India',
    period: 'ઈ.સ. 1707 – 1950',
    pageRange: 'પેજ 46 – 75',
    accentHex: '#D4AF37',
    imagePath: '/src/assets/images/era_modern_india_1798035595103.jpg',
    monumentName: 'સ્વરાજ ચરખો અને સંસદ સ્તંભ',
    monumentDesc: 'સ્વાતંત્ર્ય સંગ્રામ, સ્વદેશી અને બંધારણીય વિકાસનું પ્રતીક.',
  },
  {
    id: 'art',
    guTitle: 'કલા અને સંસ્કૃતિ',
    enTitle: 'Art & Culture',
    period: 'વારસો અને સ્થાપત્ય',
    pageRange: 'પેજ 76 – 88',
    accentHex: '#E5B95C',
    imagePath: '/src/assets/images/era_art_culture_1798035593504.jpg',
    monumentName: 'દ્રવિડ ગોપુરમ અને પ્રભામંડળ',
    monumentDesc: 'મંદિર સ્થાપત્ય, શાસ્ત્રીય કળા અને સુવર્ણ અગ્નિમંડળ.',
  },
  {
    id: 'world',
    guTitle: 'વિશ્વ ઇતિહાસ',
    enTitle: 'World History',
    period: '1450 – 1991',
    pageRange: 'પેજ 89 – 100',
    accentHex: '#C9A96E',
    imagePath: '/src/assets/images/era_world_history_1798035595073.jpg',
    monumentName: 'ખગોળીય આર્મિલરી ગોળો',
    monumentDesc: 'પુનર્જાગરણ, ઔદ્યોગિક ક્રાંતિ અને વૈશ્વિક રાજનીતિનું પ્રતીક.',
  },
];

export const ERA_MAP: Record<EraId, EraMeta> = ERAS.reduce((acc, e) => {
  acc[e.id] = e;
  return acc;
}, {} as Record<EraId, EraMeta>);
