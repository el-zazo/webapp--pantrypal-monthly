'use client';

// Component imports
import { PantryManager } from '@/components/pantry/pantry-manager';

// Data handling imports
import { getAvailableItems, getHistory, getCommonEssentials } from '@/lib/data';

// React hooks
import { useEffect, useState } from 'react';

// Types
import type { GroceryItem } from '@/lib/types';

// Constants
import { UI_TEXT } from '@/lib/constants';



export default function NewListPage() {
  const [availableItems, setAvailableItems] = useState<GroceryItem[]>([]);
  const [pastLists, setPastLists] = useState<string[]>([]);
  const [commonEssentials, setCommonEssentials] = useState<string>('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Fetch all required data from localStorage
    // This needs to be in useEffect because localStorage is only available on the client side
    const loadData = async () => {
      const items = await getAvailableItems();
      setAvailableItems(items);
      const historyData = await getHistory();
      const essentials = await getCommonEssentials();
      
      setPastLists(historyData.map((list) => list.items.map((item) => item.item.name).join(', ')));
      setCommonEssentials(essentials);
      setLoading(false);
    };

    loadData();
  }, []);

  if (loading) {
    return <div>{UI_TEXT.LOADING}</div>; // Loading indicator while data is being fetched
  }

  return (
    <PantryManager
      availableItems={availableItems}
      pastLists={pastLists}
      commonEssentials={commonEssentials}
    />
  );
}
