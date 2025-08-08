
// Types
import type { GroceryItem, GroceryList, GroceryCategory } from './types';

// Constants
import { STORAGE_KEYS } from './constants';

// Use centralized storage keys from constants
const { LIST_HISTORY: LIST_HISTORY_KEY, CATEGORIES: CATEGORIES_KEY, ITEMS: ITEMS_KEY } = STORAGE_KEYS;

// Initial data for when a user first visits.
const initialCategories: GroceryCategory[] = [
  { id: 'cat-1', name: 'خضروات', createdAt: new Date().toISOString() },
  { id: 'cat-2', name: 'ألبان وبيض', createdAt: new Date().toISOString() },
  { id: 'cat-3', name: 'لحوم ودواجن', createdAt: new Date().toISOString() },
  { id: 'cat-4', name: 'فواكه', createdAt: new Date().toISOString() },
  { id: 'cat-5', name: 'حبوب ومعكرونة', createdAt: new Date().toISOString() },
  { id: 'cat-6', name: 'زيوت وخل', createdAt: new Date().toISOString() },
  { id: 'cat-7', name: 'بهارات', createdAt: new Date().toISOString() },
  { id: 'cat-8', name: 'مخبوزات', createdAt: new Date().toISOString() },
  { id: 'cat-9', name: 'أخرى', createdAt: new Date().toISOString() },
];

const initialItems: GroceryItem[] = [
  { id: '1', name: 'زيت زيتون', categoryId: 'cat-6', isEssential: true, createdAt: new Date().toISOString() },
  { id: '2', name: 'دقيق لجميع الأغراض', categoryId: 'cat-8', isEssential: true, createdAt: new Date().toISOString() },
  { id: '3', name: 'سكر حبيبات', categoryId: 'cat-8', isEssential: true, createdAt: new Date().toISOString() },
  { id: '4', name: 'ملح', categoryId: 'cat-7', isEssential: true, createdAt: new Date().toISOString() },
  { id: '5', name: 'فلفل أسود', categoryId: 'cat-7', isEssential: true, createdAt: new Date().toISOString() },
  { id: '6', name: 'ثوم', categoryId: 'cat-1', isEssential: true, createdAt: new Date().toISOString() },
  { id: '7', name: 'بصل', categoryId: 'cat-1', isEssential: true, createdAt: new Date().toISOString() },
  { id: '8', name: 'طماطم', categoryId: 'cat-1', isEssential: false, createdAt: new Date().toISOString() },
  { id: '9', name: 'بطاطس', categoryId: 'cat-1', isEssential: false, createdAt: new Date().toISOString() },
  { id: '10', name: 'أرز بسمتي', categoryId: 'cat-5', isEssential: true, createdAt: new Date().toISOString() },
  { id: '11', name: 'سباغيتي', categoryId: 'cat-5', isEssential: false, createdAt: new Date().toISOString() },
  { id: '12', name: 'بيض', categoryId: 'cat-2', isEssential: true, createdAt: new Date().toISOString() },
  { id: '13', name: 'حليب', categoryId: 'cat-2', isEssential: true, createdAt: new Date().toISOString() },
  { id: '14', name: 'زبدة', categoryId: 'cat-2', isEssential: true, createdAt: new Date().toISOString() },
  { id: '15', name: 'صدور دجاج', categoryId: 'cat-3', isEssential: false, createdAt: new Date().toISOString() },
  { id: '16', name: 'لحم مفروم', categoryId: 'cat-3', isEssential: false, createdAt: new Date().toISOString() },
  { id: '17', name: 'تفاح', categoryId: 'cat-4', isEssential: false, createdAt: new Date().toISOString() },
  { id: '18', name: 'موز', categoryId: 'cat-4', isEssential: false, createdAt: new Date().toISOString() },
  { id: '19', name: 'بيكنج بودر', categoryId: 'cat-8', isEssential: false, createdAt: new Date().toISOString() },
  { id: '20', name: 'خلاصة الفانيليا', categoryId: 'cat-8', isEssential: false, createdAt: new Date().toISOString() },
  { id: '21', name: 'قرفة', categoryId: 'cat-7', isEssential: false, createdAt: new Date().toISOString() },
  { id: '22', name: 'خل بلسمي', categoryId: 'cat-6', isEssential: false, createdAt: new Date().toISOString() },
  { id: '23', name: 'عدس', categoryId: 'cat-5', isEssential: false, createdAt: new Date().toISOString() },
  { id: '24', name: 'جبنة شيدر', categoryId: 'cat-2', isEssential: false, createdAt: new Date().toISOString() },
  { id: '25', name: 'خس', categoryId: 'cat-1', isEssential: false, createdAt: new Date().toISOString() },
];

function getFromStorage<T>(key: string, initialData: T[]): T[] {
    if (typeof window === 'undefined') {
        return initialData;
    }
    const storedData = window.localStorage.getItem(key);
    if (storedData) {
        return JSON.parse(storedData);
    }
    window.localStorage.setItem(key, JSON.stringify(initialData));
    return initialData;
}

function saveToStorage<T>(key: string, data: T[]): void {
    if (typeof window !== 'undefined') {
        window.localStorage.setItem(key, JSON.stringify(data));
    }
}

// ====== Category Management ======
export async function getCategories(): Promise<GroceryCategory[]> {
    const categories = getFromStorage<GroceryCategory>(CATEGORIES_KEY, initialCategories);
    return Promise.resolve(categories.sort((a,b) => a.name.localeCompare(b.name, 'ar')));
}

export async function saveCategory(categoryData: Omit<GroceryCategory, 'createdAt'>): Promise<GroceryCategory> {
    const categories = await getCategories();
    const existingIndex = categories.findIndex(c => c.id === categoryData.id);
    let newCategory: GroceryCategory;

    if (existingIndex > -1) {
        const existingCat = categories[existingIndex];
        newCategory = { ...existingCat, ...categoryData };
        categories[existingIndex] = newCategory;
    } else {
        newCategory = { ...categoryData, createdAt: new Date().toISOString() };
        categories.push(newCategory);
    }
    saveToStorage(CATEGORIES_KEY, categories);
    return Promise.resolve(newCategory);
}

export async function deleteCategory(id: string): Promise<{success: boolean, error?: string}> {
    const items = await getAvailableItems();
    if (items.some(item => item.categoryId === id)) {
        return Promise.resolve({ success: false, error: "لا يمكن حذف الفئة لأنها تحتوي على عناصر." });
    }
    
    let categories = await getCategories();
    categories = categories.filter(cat => cat.id !== id);
    saveToStorage(CATEGORIES_KEY, categories);
    return Promise.resolve({ success: true });
}

interface DeleteCategoriesResult {
    success: boolean;
    deletedCount: number;
    undeletableCount: number;
    error?: string;
}

export async function deleteCategories(ids: string[]): Promise<DeleteCategoriesResult> {
    const items = await getAvailableItems();
    const allCategories = await getCategories();
    
    const itemsPerCategory = new Map<string, number>();
    items.forEach(item => {
        itemsPerCategory.set(item.categoryId, (itemsPerCategory.get(item.categoryId) || 0) + 1);
    });

    const deletableIds = new Set<string>();
    const undeletableIds = new Set<string>();

    ids.forEach(id => {
        if (itemsPerCategory.has(id) && itemsPerCategory.get(id)! > 0) {
            undeletableIds.add(id);
        } else {
            deletableIds.add(id);
        }
    });

    if (deletableIds.size > 0) {
        const remainingCategories = allCategories.filter(cat => !deletableIds.has(cat.id));
        saveToStorage(CATEGORIES_KEY, remainingCategories);
    }

    return Promise.resolve({
        success: true,
        deletedCount: deletableIds.size,
        undeletableCount: undeletableIds.size,
    });
}


// ====== Item Management ======
export async function getAvailableItems(): Promise<GroceryItem[]> {
    const items = getFromStorage<GroceryItem>(ITEMS_KEY, initialItems);
    return Promise.resolve(items);
}

export async function saveItem(itemData: Omit<GroceryItem, 'createdAt'>): Promise<GroceryItem> {
    const items = await getAvailableItems();
    const existingIndex = items.findIndex(i => i.id === itemData.id);
    let newItem: GroceryItem;

    if (existingIndex > -1) {
        const existingItem = items[existingIndex];
        newItem = { ...existingItem, ...itemData };
        items[existingIndex] = newItem;
    } else {
        newItem = { ...itemData, createdAt: new Date().toISOString() };
        items.push(newItem);
    }
    saveToStorage(ITEMS_KEY, items);
    return Promise.resolve(newItem);
}

export async function deleteItems(ids: string[]): Promise<void> {
    let items = await getAvailableItems();
    const lists = await getHistory();
    const itemsInLists = new Set<string>();
    lists.forEach(list => {
        list.items.forEach(listItem => itemsInLists.add(listItem.item.id));
    });

    const deletableIds = ids.filter(id => !itemsInLists.has(id));
    const undeletableCount = ids.length - deletableIds.length;

    if (undeletableCount > 0) {
        console.warn(`Attempted to delete ${undeletableCount} item(s) that are in saved lists. These items were not deleted.`);
    }

    if (deletableIds.length > 0) {
        items = items.filter(item => !deletableIds.includes(item.id));
        saveToStorage(ITEMS_KEY, items);
    }

    return Promise.resolve();
}


// ====== List History Management ======
export async function getHistory(): Promise<GroceryList[]> {
    const history = getFromStorage<GroceryList>(LIST_HISTORY_KEY, []);
    return Promise.resolve(history.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
}

export async function getListById(id: string): Promise<GroceryList | undefined> {
    const history = await getHistory();
    return Promise.resolve(history.find(list => list.id === id));
}

export async function saveList(listData: Omit<GroceryList, 'createdAt'>): Promise<GroceryList> {
    const history = await getHistory();
    const existingListIndex = history.findIndex(l => l.id === listData.id);
    let newList: GroceryList;

    if (existingListIndex > -1) {
        const existingList = history[existingListIndex];
        newList = { ...existingList, ...listData, createdAt: existingList.createdAt };
        history[existingListIndex] = newList;
    } else {
        newList = { ...listData, createdAt: new Date().toISOString() };
        history.push(newList);
    }
    saveToStorage(LIST_HISTORY_KEY, history);
    return Promise.resolve(newList);
}

export async function deleteList(id: string): Promise<void> {
    let history = await getHistory();
    history = history.filter(list => list.id !== id);
    saveToStorage(LIST_HISTORY_KEY, history);
    return Promise.resolve();
}

// ====== AI Related ======
export async function getCommonEssentials(): Promise<string> {
    const items = await getAvailableItems();
    return Promise.resolve(
        items
            .filter(item => item.isEssential)
            .map(item => item.name)
            .join(', ')
    );
}

    
