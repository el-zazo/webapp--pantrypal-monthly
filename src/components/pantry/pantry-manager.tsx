
'use client';

// Types
import type { GroceryItem, ListItem, GroceryCategory, GroceryList } from '@/lib/types';

// React and Next.js imports
import { useState, useReducer, useMemo, Suspense, useEffect } from 'react';
import { useRouter } from 'next/navigation';

// UI Components
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Badge } from '../ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';

// Icons
import { Plus, Trash2, Download, Sparkles, X, Search } from 'lucide-react';
import { GroceryIcon } from './grocery-icon';

// Utilities and hooks
import { getAiSuggestions } from '@/app/actions';
import { useToast } from '@/hooks/use-toast';
import { exportToCsv } from '@/lib/utils';
import { saveList, getCategories } from '@/lib/data';

// Constants
import { UI_TEXT } from '@/lib/constants';

type State = {
  id?: string;
  currentList: ListItem[];
  listName: string;
};

type Action =
  | { type: 'ADD_ITEM'; payload: { item: GroceryItem } }
  | { type: 'REMOVE_ITEM'; payload: { itemId: string } }
  | { type: 'UPDATE_QUANTITY'; payload: { itemId: string; quantity: string } }
  | { type: 'SET_LIST_NAME'; payload: { name: string } }
  | { type: 'LOAD_LIST'; payload: { id?: string; items: ListItem[]; name: string } }
  | { type: 'ADD_SUGGESTED_ITEMS'; payload: { items: GroceryItem[] } }
  | { type: 'CLEAR_LIST' };

const listReducer = (state: State, action: Action): State => {
  switch (action.type) {
    case 'ADD_ITEM': {
      const exists = state.currentList.find(
        (i) => i.item.id === action.payload.item.id
      );
      if (exists) return state;
      return {
        ...state,
        currentList: [
          ...state.currentList,
          { item: action.payload.item, quantity: '' },
        ],
      };
    }
    case 'REMOVE_ITEM':
      return {
        ...state,
        currentList: state.currentList.filter(
          (i) => i.item.id !== action.payload.itemId
        ),
      };
    case 'UPDATE_QUANTITY':
      return {
        ...state,
        currentList: state.currentList.map((i) =>
          i.item.id === action.payload.itemId
            ? { ...i, quantity: action.payload.quantity }
            : i
        ),
      };
    case 'SET_LIST_NAME':
      return { ...state, listName: action.payload.name };
    case 'LOAD_LIST':
      return { id: action.payload.id, listName: action.payload.name, currentList: action.payload.items };
    case 'ADD_SUGGESTED_ITEMS': {
        const newItems = action.payload.items
          .filter(newItem => !state.currentList.some(existing => existing.item.id === newItem.id))
          .map(item => ({ item, quantity: '' }));
        return {
          ...state,
          currentList: [...state.currentList, ...newItems]
        }
    }
    case 'CLEAR_LIST':
        return { listName: '', currentList: [] };
    default:
      return state;
  }
};

interface PantryManagerProps {
  availableItems: GroceryItem[];
  pastLists: string[];
  commonEssentials: string;
  initialList?: { id?: string; name: string, items: ListItem[] };
}

function PantryManagerComponent({ availableItems, pastLists, commonEssentials, initialList }: PantryManagerProps) {
  const router = useRouter();
  const { toast } = useToast();
  
  const [state, dispatch] = useReducer(listReducer, {
    id: initialList?.id,
    currentList: initialList?.items || [],
    listName: initialList?.name || `قائمتي - ${new Date().toLocaleString('en-US', { month: 'long', year: 'numeric' })}`,
  });
  
  const [categories, setCategories] = useState<GroceryCategory[]>([]);

  useEffect(() => {
    if (initialList) {
      dispatch({ type: 'LOAD_LIST', payload: initialList });
    }
    const fetchCategories = async () => {
        const cats = await getCategories();
        setCategories(cats);
    };
    fetchCategories();
  }, [initialList]);

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [isSuggestionLoading, setIsSuggestionLoading] = useState(false);

  const getCategoryName = (categoryId: string) => {
    return categories.find(c => c.id === categoryId)?.name || 'غير مصنف';
  }

  const handleCategoryChange = (categoryId: string) => {
    setSelectedCategories(prev => 
      prev.includes(categoryId) 
        ? prev.filter(c => c !== categoryId)
        : [...prev, categoryId]
    );
  };
  
  const filteredItems = useMemo(() => {
    return availableItems.filter(item => {
      const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = selectedCategories.length === 0 || selectedCategories.includes(item.categoryId);
      return matchesSearch && matchesCategory;
    });
  }, [availableItems, searchTerm, selectedCategories]);

  const handleAddItem = (item: GroceryItem) => {
    const exists = state.currentList.some((i) => i.item.id === item.id);
    if (exists) {
      toast({
        title: 'العنصر موجود بالفعل في القائمة',
        description: `"${item.name}" موجود بالفعل في قائمتك.`,
        variant: 'destructive',
      });
    } else {
      dispatch({ type: 'ADD_ITEM', payload: { item } });
      toast({
        title: 'تمت إضافة العنصر',
        description: `تمت إضافة "${item.name}" إلى قائمتك.`,
      });
    }
  };

  const handleSaveList = async () => {
    if (state.currentList.length === 0) {
        toast({ title: 'قائمة فارغة', description: 'أضف بعض العناصر قبل الحفظ.', variant: 'destructive' });
        return;
    }
    const listToSave: Omit<GroceryList, 'createdAt'> = {
        id: state.id || `list-${Date.now()}`,
        name: state.listName,
        items: state.currentList,
    }
    await saveList(listToSave);
    toast({
      title: 'تم حفظ القائمة!',
      description: `تم حفظ "${state.listName}".`,
    });
    router.push('/history');
  };

  const handleExport = () => {
    if (state.currentList.length === 0) {
        toast({ title: 'قائمة فارغة', description: 'أضف بعض العناصر قبل التصدير.', variant: 'destructive' });
        return;
    }
    const rows = state.currentList.map(i => [i.item.name, i.quantity, getCategoryName(i.item.categoryId)]);
    exportToCsv(`${state.listName}.csv`, [['العنصر', 'الكمية', 'الفئة'], ...rows]);
  };

  const handleGetSuggestions = async () => {
    setIsSuggestionLoading(true);
    const result = await getAiSuggestions({ pastLists, commonEssentials });
    setIsSuggestionLoading(false);
    if ('error' in result) {
      toast({ title: 'خطأ في الذكاء الاصطناعي', description: result.error, variant: 'destructive' });
    } else {
      setSuggestions(result.suggestedItems);
    }
  };

  const addSuggestedItems = () => {
    const itemsToAdd = availableItems.filter(item => suggestions.includes(item.name));
    dispatch({ type: 'ADD_SUGGESTED_ITEMS', payload: { items: itemsToAdd }});
    setSuggestions([]);
  };

  return (
    <div className="flex-1 p-4 md:p-6">
      <div className="grid gap-6 lg:grid-cols-2 xl:grid-cols-5">
        <div className="space-y-6 xl:col-span-3">
          <Card>
            <CardHeader>
              <CardTitle className="font-headline text-2xl">تصفح العناصر</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="md:col-span-1 space-y-6">
                  <div>
                    <h3 className="text-lg font-semibold mb-2">بحث</h3>
                    <Input
                      placeholder="ابحث عن عناصر..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold mb-2">الفئات</h3>
                    <ScrollArea className="h-64">
                      <div className="space-y-2 pr-4">
                        {categories.map((cat) => (
                          <div key={cat.id} className="flex items-center gap-x-2">
                            <Checkbox 
                              id={cat.id}
                              checked={selectedCategories.includes(cat.id)}
                              onCheckedChange={() => handleCategoryChange(cat.id)}
                            />
                            <Label htmlFor={cat.id} className="font-normal cursor-pointer flex-1">{cat.name}</Label>
                          </div>
                        ))}
                      </div>
                    </ScrollArea>
                  </div>
                </div>
                <div className="md:col-span-3">
                  <ScrollArea className="h-[550px] pr-4">
                    {filteredItems.length > 0 ? (
                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {filteredItems.map((item) => (
                            <Card key={item.id} className="overflow-hidden">
                            <CardContent className="p-4">
                                <div className="flex items-center gap-4">
                                <GroceryIcon categoryName={getCategoryName(item.categoryId)} className="h-8 w-8 text-accent"/>
                                <div className="flex-1">
                                    <h3 className="font-semibold">{item.name}</h3>
                                    <p className="text-sm text-muted-foreground">{getCategoryName(item.categoryId)}</p>
                                </div>
                                <Button
                                    size="icon"
                                    variant="ghost"
                                    onClick={() => handleAddItem(item)}
                                >
                                    <Plus className="h-4 w-4" />
                                </Button>
                                </div>
                            </CardContent>
                            </Card>
                        ))}
                        </div>
                    ) : (
                        <div className="flex flex-col items-center justify-center h-full text-center text-muted-foreground">
                            <Search className="h-12 w-12 mb-4" />
                            <h3 className="text-lg font-semibold">لم يتم العثور على عناصر</h3>
                            <p>حاول تعديل بحثك أو فلاتر الفئات.</p>
                        </div>
                    )}
                  </ScrollArea>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6 xl:col-span-2">
          <Card className="sticky top-20">
            <CardHeader className="flex-row items-center justify-between">
              <CardTitle className="font-headline text-2xl">قائمتي الشهرية</CardTitle>
              <Button variant="ghost" size="icon" onClick={handleGetSuggestions} disabled={isSuggestionLoading}>
                <Sparkles className={`h-5 w-5 ${isSuggestionLoading ? 'animate-spin' : ''}`} />
                <span className="sr-only">احصل على اقتراحات الذكاء الاصطناعي</span>
              </Button>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <Input
                  value={state.listName}
                  onChange={(e) => dispatch({ type: 'SET_LIST_NAME', payload: { name: e.target.value } })}
                  className="font-headline text-lg"
                />
                <Separator />
                <ScrollArea className="h-[350px] pr-4">
                  {state.currentList.length > 0 ? (
                    <div className="space-y-2">
                      {state.currentList.map(({ item, quantity }) => (
                        <div key={item.id} className="flex items-center gap-4 rounded-md p-2 hover:bg-muted">
                           <GroceryIcon categoryName={getCategoryName(item.categoryId)} className="h-6 w-6 text-muted-foreground"/>
                           <p className="flex-1 font-medium">{item.name}</p>
                           <Input
                                placeholder="الكمية"
                                className="w-24"
                                value={quantity}
                                onChange={(e) => dispatch({ type: 'UPDATE_QUANTITY', payload: { itemId: item.id, quantity: e.target.value }})}
                            />
                           <Button variant="ghost" size="icon" onClick={() => dispatch({ type: 'REMOVE_ITEM', payload: { itemId: item.id }})}>
                               <Trash2 className="h-4 w-4 text-destructive"/>
                           </Button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center text-muted-foreground py-16">
                      <p>قائمتك فارغة.</p>
                      <p>أضف عناصر من اليسار أو احصل على اقتراحات الذكاء الاصطناعي!</p>
                    </div>
                  )}
                </ScrollArea>
              </div>
            </CardContent>
            <CardFooter className="flex-col items-stretch gap-2">
                <Button onClick={handleSaveList}>حفظ القائمة</Button>
                <div className="flex gap-2">
                    <Button variant="outline" className="w-full" onClick={handleExport}>
                        <Download className="mr-2 h-4 w-4"/> تصدير كـ CSV
                    </Button>
                    <Button variant="destructive" className="w-full" onClick={() => dispatch({ type: 'CLEAR_LIST' })}>
                        <X className="mr-2 h-4 w-4"/> مسح القائمة
                    </Button>
                </div>
            </CardFooter>
          </Card>
        </div>
      </div>
      <Dialog open={suggestions.length > 0} onOpenChange={() => setSuggestions([])}>
        <DialogContent>
            <DialogHeader>
                <DialogTitle className="font-headline text-2xl">اقتراحات أساسية</DialogTitle>
                <DialogDescription>
                    بناءً على سجلك والعناصر الشائعة، نقترح إضافة هذه الأساسيات.
                </DialogDescription>
            </DialogHeader>
            <div className="max-h-[300px] overflow-y-auto p-1">
                <div className="flex flex-wrap gap-2">
                    {suggestions.map(s => <Badge key={s} variant="secondary">{s}</Badge>)}
                </div>
            </div>
            <DialogFooter>
                <Button variant="outline" onClick={() => setSuggestions([])}>إلغاء</Button>
                <Button onClick={addSuggestedItems}>أضف إلى القائمة</Button>
            </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export const PantryManager = (props: PantryManagerProps) => (
  <Suspense fallback={<div>{UI_TEXT.LOADING}</div>}>
    <PantryManagerComponent {...props} />
  </Suspense>
)

    