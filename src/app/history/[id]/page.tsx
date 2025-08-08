'use client';

// Components
import { PantryManager } from '@/components/pantry/pantry-manager';

// Data utilities
import { getAvailableItems, getHistory, getCommonEssentials, getListById } from '@/lib/data';

// Next.js utilities
import { notFound } from 'next/navigation';

// React hooks
import { useEffect, useState } from 'react';

// Types
import type { GroceryItem, ListItem, GroceryList } from '@/lib/types';

// Constants
import { UI_TEXT } from '@/lib/constants';

export default function EditListPage({ params }: { params: { id: string } }) {
  const [list, setList] = useState<GroceryList | null | undefined>(undefined);
  const [availableItems, setAvailableItems] = useState<GroceryItem[]>([]);
  const [pastLists, setPastLists] = useState<string[]>([]);
  const [commonEssentials, setCommonEssentials] = useState<string>('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // localStorage can only be accessed on the client
    const loadData = async () => {
      const listData = await getListById(params.id);
      if (listData === undefined) {
          setList(null);
          setLoading(false);
          return;
      }
      setList(listData);

      const items = await getAvailableItems();
      setAvailableItems(items);
      const historyData = await getHistory();
      const essentials = await getCommonEssentials();
      
      setPastLists(historyData.map((h) => h.items.map((item) => item.item.name).join(', ')));
      setCommonEssentials(essentials);
      setLoading(false);
    };

    loadData();
  }, [params.id]);

  if (loading) {
    return <div>{UI_TEXT.LOADING}</div>; // Or a spinner component
  }
  
  if (list === null) {
    notFound();
  }

  return (
    <PantryManager
      availableItems={availableItems}
      pastLists={pastLists}
      commonEssentials={commonEssentials}
      initialList={list}
    />
  );
}
