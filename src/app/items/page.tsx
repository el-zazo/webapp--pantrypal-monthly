
'use client';

// React hooks
import { useEffect, useState, useMemo } from 'react';

// UI Components
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';

// Icons
import { Trash2, Edit, Plus, Package } from 'lucide-react';

// Constants
import { UI_TEXT } from '@/lib/constants';
import { useToast } from '@/hooks/use-toast';
import type { GroceryItem, GroceryCategory } from '@/lib/types';
import { getAvailableItems, saveItem, deleteItems, getCategories } from '@/lib/data';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogTrigger,
  DialogClose,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';

const initialFormState = {
  id: '',
  name: '',
  categoryId: '',
  isEssential: false,
}

export default function ItemsPage() {
  const [items, setItems] = useState<GroceryItem[]>([]);
  const [categories, setCategories] = useState<GroceryCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingItem, setEditingItem] = useState<GroceryItem | null>(null);
  const [formData, setFormData] = useState<Omit<GroceryItem, 'category'>>(initialFormState);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const { toast } = useToast();
  
  const [selectedItems, setSelectedItems] = useState<string[]>([]);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);


  useEffect(() => {
    const loadData = async () => {
      const [itemData, categoryData] = await Promise.all([getAvailableItems(), getCategories()]);
      setItems(itemData);
      setCategories(categoryData);
      setLoading(false);
    };
    loadData();
  }, []);

  const handleEdit = (item: GroceryItem) => {
    setEditingItem(item);
    setFormData({
        id: item.id,
        name: item.name,
        categoryId: item.categoryId,
        isEssential: item.isEssential,
    });
    setIsFormOpen(true);
  };

  const handleAddNew = () => {
    setEditingItem(null);
    setFormData(initialFormState);
    setIsFormOpen(true);
  }

  const handleFormChange = (field: keyof typeof formData, value: string | boolean) => {
    setFormData(prev => ({...prev, [field]: value}));
  }
  
  const handleSelectItem = (itemId: string, isSelected: boolean | 'indeterminate') => {
    if (isSelected) {
      setSelectedItems(prev => [...prev, itemId]);
    } else {
      setSelectedItems(prev => prev.filter(id => id !== itemId));
    }
  };

  const handleSelectAll = (isChecked: boolean | 'indeterminate') => {
    if (isChecked) {
      setSelectedItems(items.map(item => item.id));
    } else {
      setSelectedItems([]);
    }
  };

  const handleSave = async () => {
    if (!formData.name.trim() || !formData.categoryId) {
      toast({ title: 'الاسم والفئة مطلوبان', variant: 'destructive' });
      return;
    }

    const itemToSave: Omit<GroceryItem, 'category' | 'createdAt'> = {
      id: editingItem?.id || `item-${Date.now()}`,
      name: formData.name,
      categoryId: formData.categoryId,
      isEssential: formData.isEssential,
    };

    await saveItem(itemToSave);
    const updatedItems = await getAvailableItems();
    setItems(updatedItems);
    setSelectedItems([]); // Deselect after potential edit
    toast({ title: editingItem ? 'تم تحديث العنصر' : 'تمت إضافة العنصر' });
    setIsFormOpen(false);
  };

  const handleDeleteConfirm = async () => {
    if (selectedItems.length === 0) return;
    await deleteItems(selectedItems);
    const updatedItems = await getAvailableItems();
    setItems(updatedItems);
    toast({ title: `تم حذف ${selectedItems.length} عنصر` });
    setSelectedItems([]);
    setShowDeleteConfirm(false);
  };
  
  const getCategoryName = (categoryId: string) => {
    return categories.find(c => c.id === categoryId)?.name || 'غير مصنف';
  }

  const isAllSelected = items.length > 0 && selectedItems.length === items.length;

  if (loading) {
    return <div>{UI_TEXT.LOADING}</div>;
  }

  return (
    <div className="p-4 md:p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="font-headline text-3xl font-bold">إدارة العناصر</h1>
        <div className="flex items-center gap-2">
            {selectedItems.length > 0 && (
                <Button variant="destructive" onClick={() => setShowDeleteConfirm(true)}>
                    <Trash2 className="ml-2 h-4 w-4" />
                    حذف ({selectedItems.length})
                </Button>
            )}
            <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
            <DialogTrigger asChild>
                <Button onClick={handleAddNew}>
                <Plus className="ml-2 h-4 w-4" />
                إضافة عنصر جديد
                </Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                <DialogTitle>{editingItem ? 'تعديل العنصر' : 'إضافة عنصر جديد'}</DialogTitle>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="name" className="text-right">الاسم</Label>
                    <Input id="name" value={formData.name} onChange={(e) => handleFormChange('name', e.target.value)} className="col-span-3" />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="category" className="text-right">الفئة</Label>
                     <Select
                        value={formData.categoryId}
                        onValueChange={(value) => handleFormChange('categoryId', value)}
                        >
                        <SelectTrigger className="col-span-3">
                            <SelectValue placeholder="اختر فئة" />
                        </SelectTrigger>
                        <SelectContent className="max-h-48">
                            {categories.map((cat) => (
                            <SelectItem key={cat.id} value={cat.id}>
                                {cat.name}
                            </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="essential" className="text-right">عنصر أساسي</Label>
                    <Switch id="essential" checked={formData.isEssential} onCheckedChange={(val) => handleFormChange('isEssential', val)} />
                </div>
                </div>
                <DialogFooter>
                <DialogClose asChild><Button variant="outline">إلغاء</Button></DialogClose>
                <Button onClick={handleSave}>حفظ</Button>
                </DialogFooter>
            </DialogContent>
            </Dialog>
        </div>
      </div>
      
      <div className="flex items-center gap-2 mb-4">
        <Checkbox
            id="select-all"
            checked={isAllSelected}
            onCheckedChange={handleSelectAll}
        />
        <Label htmlFor="select-all" className="cursor-pointer">
            تحديد الكل
        </Label>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {items.map((item) => (
          <Card key={item.id} className={`relative ${selectedItems.includes(item.id) ? 'border-primary ring-2 ring-primary' : ''}`}>
             <div className="absolute top-2 right-2">
                <Checkbox 
                  checked={selectedItems.includes(item.id)}
                  onCheckedChange={(checked) => handleSelectItem(item.id, checked)}
                  aria-label={`Select ${item.name}`}
                />
             </div>
             <CardHeader className="flex flex-row items-center gap-4 pr-10">
                <Package className="h-8 w-8 text-accent"/>
                <div>
                    <CardTitle>{item.name}</CardTitle>
                    <p className="text-sm text-muted-foreground">{getCategoryName(item.categoryId)}</p>
                </div>
            </CardHeader>
            <CardContent>
                {item.isEssential && <p className="text-sm font-semibold text-primary">عنصر أساسي</p>}
            </CardContent>
            <CardFooter className="flex gap-2 justify-end">
              <Button variant="ghost" size="icon" onClick={() => handleEdit(item)}><Edit className="h-4 w-4" /></Button>
              <Button variant="ghost" size="icon" color="destructive" onClick={() => { setSelectedItems([item.id]); setShowDeleteConfirm(true); }}>
                <Trash2 className="h-4 w-4 text-destructive"/>
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>
      
      <AlertDialog open={showDeleteConfirm} onOpenChange={setShowDeleteConfirm}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>هل أنت متأكد؟</AlertDialogTitle>
            <AlertDialogDescription>
            لا يمكن التراجع عن هذا الإجراء. سيؤدي هذا إلى حذف {selectedItems.length} عنصر (عناصر) نهائيًا من قائمة العناصر المتاحة.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => {setShowDeleteConfirm(false); setSelectedItems([])}}>إلغاء</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteConfirm}>حذف</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
