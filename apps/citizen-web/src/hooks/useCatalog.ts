import { useEffect, useState } from "react";
import { categories, type Category } from "@hawassa/demo-data";
import { useApp } from "@/context/AppContext";
import { listCategories } from "@/services/citizenApi";

export function useCatalog() {
  const { isLiveApiMode } = useApp();
  const [items, setItems] = useState<Category[]>(categories);
  useEffect(() => {
    if (!isLiveApiMode) {
      setItems(categories);
      return;
    }
    void listCategories()
      .then(setItems)
      .catch(() => setItems(categories));
  }, [isLiveApiMode]);
  return items;
}
