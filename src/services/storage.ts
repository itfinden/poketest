import AsyncStorage from '@react-native-async-storage/async-storage';
import { SavedPokemon } from '../types/pokemon';
import { startTransaction, startSpan, captureError } from './elasticRum';

const STORAGE_KEY = 'savedPokemons';

export const loadPokemons = async (): Promise<SavedPokemon[]> => {
  const transaction = startTransaction('Load Pokemons', 'storage');
  
  try {
    const span = startSpan('AsyncStorage getItem', 'storage.asyncstorage');
    const saved = await AsyncStorage.getItem(STORAGE_KEY);
    span?.end();
    
    const parseSpan = startSpan('Parse stored data', 'app');
    const result = saved !== null ? JSON.parse(saved) : [];
    parseSpan?.end();
    
    transaction?.end();
    return result;
  } catch (error) {
    console.error('Error cargando Pokémon:', error);
    captureError(error as Error, {
      action: 'loadPokemons',
      storageKey: STORAGE_KEY,
    });
    transaction?.end();
    return [];
  }
};

export const savePokemons = async (pokemons: SavedPokemon[]): Promise<void> => {
  const transaction = startTransaction('Save Pokemons', 'storage');
  
  try {
    const stringifySpan = startSpan('Stringify data', 'app');
    const data = JSON.stringify(pokemons);
    stringifySpan?.end();
    
    const span = startSpan('AsyncStorage setItem', 'storage.asyncstorage');
    await AsyncStorage.setItem(STORAGE_KEY, data);
    span?.end();
    
    transaction?.end();
  } catch (error) {
    console.error('Error guardando Pokémon:', error);
    captureError(error as Error, {
      action: 'savePokemons',
      storageKey: STORAGE_KEY,
      pokemonCount: pokemons.length,
    });
    transaction?.end();
    throw error;
  }
};

export const clearPokemons = async (): Promise<void> => {
  const transaction = startTransaction('Clear Pokemons', 'storage');
  
  try {
    const span = startSpan('AsyncStorage removeItem', 'storage.asyncstorage');
    await AsyncStorage.removeItem(STORAGE_KEY);
    span?.end();
    
    transaction?.end();
  } catch (error) {
    console.error('Error eliminando Pokémon:', error);
    captureError(error as Error, {
      action: 'clearPokemons',
      storageKey: STORAGE_KEY,
    });
    transaction?.end();
    throw error;
  }
};