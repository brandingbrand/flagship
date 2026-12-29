import storage from '@react-native-async-storage/async-storage';
import React, {useCallback, useEffect, useMemo, useState} from 'react';

import {DataView} from '../components/ui';
import {defineDevMenuScreen} from '../lib/define-screen';

// v3 renamed multiGet/multiRemove to getMany/removeMany
type StorageCompat = {
  getMany?: (keys: string[]) => Promise<Record<string, string | null>>;
  removeMany?: (keys: string[]) => Promise<void>;
  multiGet?: (
    keys: readonly string[],
  ) => Promise<readonly (readonly [string, string | null])[]>;
  multiRemove?: (keys: readonly string[]) => Promise<void>;
};

const compat = storage as unknown as StorageCompat;

async function getMany(keys: string[]): Promise<Record<string, string | null>> {
  if (compat.getMany) return compat.getMany(keys);
  return Object.fromEntries((await compat.multiGet?.(keys)) ?? []);
}

async function removeMany(keys: string[]): Promise<void> {
  if (compat.removeMany) return compat.removeMany(keys);
  await compat.multiRemove?.(keys);
}

export const AsyncStorageDevScreen = defineDevMenuScreen(
  'AsyncStorage',
  function AsyncStorageDevScreen() {
    const [content, setContent] = useState('Loading...');

    const fetchContent = useCallback(async () => {
      const keys = await storage.getAllKeys();
      const data = await getMany([...keys]);
      setContent(JSON.stringify(data, null, 2));
    }, []);

    const deleteAll = useCallback(async () => {
      const keys = await storage.getAllKeys();
      await removeMany([...keys]);
      await fetchContent();
    }, [fetchContent]);

    useEffect(() => {
      fetchContent();
    }, []);

    const actions = useMemo(
      () => [
        {
          label: 'Clear AsyncStorage',
          onPress: deleteAll,
        },
      ],
      [],
    );

    return <DataView content={content} actions={actions} />;
  },
);
