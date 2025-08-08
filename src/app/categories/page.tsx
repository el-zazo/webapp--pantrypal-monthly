
'use client';

// React hooks
import { useEffect, useState, useMemo } from 'react';

// UI Components
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

// Icons
import { Trash2, Edit, Plus, Package } from 'lucide-react';

// Utilities and hooks
import { useToast } from '@/hooks/use-toast';

// Constants
import { UI_TEXT } from '@/lib/constants';
import type { GroceryCategory, GroceryItem } from '@/lib/types';
import { getCategories, saveCategory, deleteCategories, getAvailableItems } from '@/lib/data';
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
import { Checkbox } from '@/components/ui/checkbox';


export default function CategoriesPage() {
  const [categories, setCategories] = useState<GroceryCategory[]>([]);
  const [items, setItems] = useState<GroceryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingCategory, setEditingCategory] = useState<GroceryCategory | null>(null);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [isFormOpen, setIsFormOpen] = useState(false);

  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const { toast } = useToast();

  useEffect(() => {
    const loadData = async () => {
      const [cats, itemData] = await Promise.all([getCategories(), getAvailableItems()]);
      setCategories(cats);
      setItems(itemData);
      setLoading(false);
    };
    loadData();
  }, []);

  const itemCounts = useMemo(() => {
    const counts = new Map<string, number>();
    items.forEach(item => {
        counts.set(item.categoryId, (counts.get(item.categoryId) || 0) + 1);
    });
    return counts;
  }, [items]);

  const handleEdit = (category: GroceryCategory) => {
    setEditingCategory(category);
    setNewCategoryName(category.name);
    setIsFormOpen(true);
  };

  const handleAddNew = () => {
    setEditingCategory(null);
    setNewCategoryName('');
    setIsFormOpen(true);
  }

  const handleSave = async () => {
    if (!newCategoryName.trim()) {
      toast({ title: 'اسم الفئة مطلوب', variant: 'destructive' });
      return;
    }

    const categoryToSave: Omit<GroceryCategory, 'createdAt'> = {
      id: editingCategory?.id || `cat-${Date.now()}`,
      name: newCategoryName,
    };

    await saveCategory(categoryToSave);
    const updatedCategories = await getCategories();
    setCategories(updatedCategories);
    setSelectedCategories([]);

    toast({ title: editingCategory ? 'تم تحديث الفئة' : 'تمت إضافة الفئة' });
    setIsFormOpen(false);
    setEditingCategory(null);
    setNewCategoryName('');
  };

  const handleDeleteConfirm = async () => {
    if (selectedCategories.length === 0) return;

    const result = await deleteCategories(selectedCategories);
    
    if (result.success) {
      toast({ title: `تم حذف ${result.deletedCount} فئة` });
       if (result.undeletableCount > 0) {
        toast({
            title: `تعذر حذف ${result.undeletableCount} فئة`,
            description: "لا يمكن حذف الفئات التي تحتوي على عناصر.",
            variant: "destructive"
        });
       }
    } else {
        toast({ title: 'خطأ في الحذف', description: result.error, variant: 'destructive' });
    }
    
    const updatedCategories = await getCategories();
    setCategories(updatedCategories);
    setSelectedCategories([]);
    setShowDeleteConfirm(false);
  };

  const handleSelectItem = (catId: string, isSelected: boolean | 'indeterminate') => {
    if (isSelected) {
      setSelectedCategories(prev => [...prev, catId]);
    } else {
      setSelectedCategories(prev => prev.filter(id => id !== catId));
    }
  };

  const handleSelectAll = (isChecked: boolean | 'indeterminate') => {
    if (isChecked) {
      setSelectedCategories(categories.map(cat => cat.id));
    } else {
      setSelectedCategories([]);
    }
  };

  const isAllSelected = categories.length > 0 && selectedCategories.length === categories.length;

  if (loading) {
    return <div>{UI_TEXT.LOADING}</div>;
  }

  return (
    <div className="p-4 md:p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="font-headline text-3xl font-bold">إدارة الفئات</h1>
        <div className="flex items-center gap-2">
            {selectedCategories.length > 0 && (
                <Button variant="destructive" onClick={() => setShowDeleteConfirm(true)}>
                    <Trash2 className="ml-2 h-4 w-4" />
                    حذف ({selectedCategories.length})
                </Button>
            )}
            <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
            <DialogTrigger asChild>
                <Button onClick={handleAddNew}>
                <Plus className="ml-2 h-4 w-4" />
                إضافة فئة جديدة
                </Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                <DialogTitle>{editingCategory ? 'تعديل الفئة' : 'إضافة فئة جديدة'}</DialogTitle>
                <DialogDescription>
                    {editingCategory ? 'قم بتحديث اسم الفئة.' : 'أدخل اسمًا للفئة الجديدة.'}
                </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="name" className="text-right">
                    الاسم
                    </Label>
                    <Input
                    id="name"
                    value={newCategoryName}
                    onChange={(e) => setNewCategoryName(e.target.value)}
                    className="col-span-3"
                    />
                </div>
                </div>
                <DialogFooter>
                <DialogClose asChild>
                    <Button variant="outline">إلغاء</Button>
                </DialogClose>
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
        {categories.map((cat) => (
          <Card key={cat.id} className={`relative ${selectedCategories.includes(cat.id) ? 'border-primary ring-2 ring-primary' : ''}`}>
            <div className="absolute top-2 right-2">
                <Checkbox 
                  checked={selectedCategories.includes(cat.id)}
                  onCheckedChange={(checked) => handleSelectItem(cat.id, checked)}
                  aria-label={`Select ${cat.name}`}
                />
             </div>
            <CardHeader className="pr-10">
              <CardTitle>{cat.name}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2 text-muted-foreground">
                <Package className="h-4 w-4" />
                <span>{itemCounts.get(cat.id) || 0} عناصر</span>
              </div>
            </CardContent>
            <CardFooter className="flex gap-2 justify-end">
              <Button variant="ghost" size="icon" onClick={() => handleEdit(cat)}>
                <Edit className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="icon" color="destructive" onClick={() => { setSelectedCategories([cat.id]); setShowDeleteConfirm(true); }}>
                <Trash2 className="h-4 w-4 text-destructive" />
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
            لا يمكن التراجع عن هذا الإجراء. سيؤدي هذا إلى حذف {selectedCategories.length} فئة (فئات) نهائيًا. لن يتم حذف الفئات التي تحتوي على عناصر.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => {setShowDeleteConfirm(false); setSelectedCategories([])}}>إلغاء</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteConfirm}>حذف</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
