
export interface GroceryCategory {
  id: string;
  name: string;
  createdAt: string;
}

export interface GroceryItem {
  id: string;
  name: string;
  categoryId: string;
  isEssential: boolean;
  createdAt: string;
}

export interface ListItem {
  item: GroceryItem;
  quantity: string;
}

export interface GroceryList {
  id: string;
  name: string;
  createdAt: string;
  items: ListItem[];
}
