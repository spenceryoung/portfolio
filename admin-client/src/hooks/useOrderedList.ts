import { useEffect, useState } from "react";

type OrderedListOptions<T> = {
  load: () => Promise<T[]>;
  remove: (id: string) => Promise<void>;
  saveOrder: (ids: string[]) => Promise<void>;
  getId: (item: T) => string;
};

export function useOrderedList<T>({ load, remove, saveOrder, getId }: OrderedListOptions<T>) {
  const [items, setItems] = useState<T[]>([]);
  const [savedItems, setSavedItems] = useState<T[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSavingOrder, setIsSavingOrder] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const hasOrderChanges = items.some((item, index) => savedItems[index] === undefined || getId(item) !== getId(savedItems[index]));

  useEffect(() => {
    load()
      .then(loaded => {
        setItems(loaded);
        setSavedItems(loaded);
      })
      .catch((err: Error) => setError(err.message))
      .finally(() => setIsLoading(false));
  }, [load]);

  function moveItem(index: number, offset: -1 | 1) {
    setItems(current => {
      const next = [...current];
      [next[index], next[index + offset]] = [next[index + offset], next[index]];
      return next;
    });
  }

  async function saveItemOrder() {
    setIsSavingOrder(true);
    setError(null);

    try {
      await saveOrder(items.map(getId));
      setSavedItems(items);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Saving the order failed");
    } finally {
      setIsSavingOrder(false);
    }
  }

  function cancelOrderChanges() {
    setItems(savedItems);
  }

  async function removeItem(item: T) {
    const id = getId(item);

    try {
      await remove(id);
      setItems(current => current.filter(i => getId(i) !== id));
      setSavedItems(current => current.filter(i => getId(i) !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Delete failed");
    }
  }

  return { items, isLoading, error, hasOrderChanges, isSavingOrder, moveItem, saveItemOrder, cancelOrderChanges, removeItem };
}