
import { AppSettings } from './types';

export const TOTAL_MONTHS = 12;
export const MONTH_NAMES = [
  "Janvier", "Février", "Mars", "Avril", "Mai", "Juin", 
  "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre"
];

export const STORAGE_KEY = 'assogestion_members_data';
export const EXPENSES_STORAGE_KEY = 'assogestion_expenses_data';
export const SETTINGS_STORAGE_KEY = 'assogestion_app_settings';

export const DEFAULT_SETTINGS: AppSettings = {
  monthlyFee: 10000,
  currency: 'MGA'
};

export const AVAILABLE_CURRENCIES = [
  { code: 'MGA', name: 'Ariary (MGA)', symbol: 'Ar' },
  { code: 'EUR', name: 'Euro (€)', symbol: '€' },
  { code: 'USD', name: 'Dollar ($)', symbol: '$' },
  { code: 'JPY', name: 'Yen (¥)', symbol: '¥' },
  { code: 'GBP', name: 'Livre (£)', symbol: '£' },
  { code: 'XAF', name: 'Franc CFA (FCFA)', symbol: 'FCFA' }
];
