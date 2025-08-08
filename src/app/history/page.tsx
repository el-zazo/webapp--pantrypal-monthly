
'use client';

import { getHistory, deleteList as deleteListFromDb, getCategories } from '@/lib/data';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { FileText, Calendar, Trash2, Download } from 'lucide-react';
import type { GroceryList, GroceryCategory } from '@/lib/types';
import Link from 'next/link';
import { useEffect, useState, useMemo } from 'react';
import { useToast } from '@/hooks/use-toast';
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
import { exportToCsv } from '@/lib/utils';


const HistoryClientWrapper = () => {
  const [lists, setLists] = useState<GroceryList[]>([]);
  const [categories, setCategories] = useState<GroceryCategory[]>([]);
  const [listToDelete, setListToDelete] = useState<string | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    const loadData = async () => {
      const [historyLists, categoryData] = await Promise.all([
        getHistory(),
        getCategories(),
      ]);
      setLists(historyLists);
      setCategories(categoryData);
    };
    loadData();
  }, []);
  
  const categoryMap = useMemo(() => {
    return new Map(categories.map(c => [c.id, c.name]));
  }, [categories]);

  const getCategoryName = (categoryId: string) => {
    return categoryMap.get(categoryId) || 'غير مصنف';
  }

  const handleDelete = async () => {
    if (!listToDelete) return;

    await deleteListFromDb(listToDelete);
    setLists(lists.filter(list => list.id !== listToDelete));
    toast({
      title: 'تم حذف القائمة',
      description: 'تم حذف قائمة البقالة بنجاح.',
    });
    setListToDelete(null); // Close the dialog
  };

  const handleExport = (list: GroceryList) => {
    if (list.items.length === 0) {
        toast({ title: 'قائمة فارغة', description: 'لا توجد عناصر في هذه القائمة للتصدير.', variant: 'destructive' });
        return;
    }
    const rows = list.items.map(i => [i.item.name, i.quantity, getCategoryName(i.item.categoryId)]);
    exportToCsv(`${list.name}.csv`, [['العنصر', 'الكمية', 'الفئة'], ...rows]);
  };


  return (
    <div className="p-4 md:p-6">
      <h1 className="font-headline text-3xl font-bold mb-6">القوائم المحفوظة</h1>
      {lists.length > 0 ? (
        <>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {lists.map((list) => (
              <Card key={list.id} className="flex flex-col">
                <Link href={`/history/${list.id}`} className="flex-grow">
                  <CardHeader>
                    <CardTitle className="font-headline">{list.name}</CardTitle>
                    <CardDescription className="flex items-center gap-2 pt-1">
                      <Calendar className="h-4 w-4" />
                      {new Date(list.createdAt).toLocaleDateString('ar-EG', { year: 'numeric', month: 'long', day: 'numeric', numberingSystem: 'latn' })}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center gap-2 text-muted-foreground">
                      <FileText className="h-4 w-4" />
                      <span>{list.items.length} عناصر</span>
                    </div>
                  </CardContent>
                </Link>
                <CardFooter className="flex gap-2">
                    <Button variant="outline" className="w-full" onClick={() => handleExport(list)}>
                        <Download className="ml-2 h-4 w-4" /> تصدير
                    </Button>
                    <Button variant="destructive" className="w-full" onClick={() => setListToDelete(list.id)}>
                        <Trash2 className="ml-2 h-4 w-4" /> حذف
                    </Button>
                </CardFooter>
              </Card>
            ))}
          </div>
          <AlertDialog open={!!listToDelete} onOpenChange={(isOpen) => !isOpen && setListToDelete(null)}>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>هل أنت متأكد؟</AlertDialogTitle>
                <AlertDialogDescription>
                  لا يمكن التراجع عن هذا الإجراء. سيؤدي هذا إلى حذف قائمة البقالة الخاصة بك نهائيًا.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel onClick={() => setListToDelete(null)}>إلغاء</AlertDialogCancel>
                <AlertDialogAction onClick={handleDelete}>حذف</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </>
      ) : (
        <div className="text-center py-16 border-2 border-dashed rounded-lg">
          <h2 className="text-xl font-semibold text-muted-foreground">
            لا توجد قوائم محفوظة بعد.
          </h2>
          <p className="text-muted-foreground mt-2">
            قم بإنشاء وحفظ قائمة لرؤيتها هنا.
          </p>
          <Button asChild className="mt-4">
            <Link href="/">إنشاء قائمة جديدة</Link>
          </Button>
        </div>
      )}
    </div>
  );
};

export default function HistoryPage() {
  return <HistoryClientWrapper />;
}
