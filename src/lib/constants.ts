/**
 * Application-wide constants
 */

// UI text constants
export const UI_TEXT = {
  // Loading states
  LOADING: 'جار التحميل...',
  
  // Common actions
  SAVE: 'حفظ',
  CANCEL: 'إلغاء',
  DELETE: 'حذف',
  EDIT: 'تعديل',
  ADD: 'إضافة',
  
  // Page titles
  APP_NAME: 'رفيق المؤونة',
  APP_SUBTITLE: 'شهري',
  NEW_LIST_TITLE: 'قائمة جديدة',
  SAVED_LISTS_TITLE: 'القوائم المحفوظة',
  CATEGORIES_TITLE: 'إدارة الفئات',
  ITEMS_TITLE: 'إدارة العناصر',
  
  // Default values
  DEFAULT_LIST_NAME: (month: string, year: string) => `قائمتي - ${month} ${year}`,
};

// Local storage keys
export const STORAGE_KEYS = {
  LIST_HISTORY: 'pantrypal_list_history',
  CATEGORIES: 'pantrypal_categories',
  ITEMS: 'pantrypal_items',
};