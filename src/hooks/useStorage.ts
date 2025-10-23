import { useState, useEffect } from 'react';
import { SavedPokemon, PokemonAPI } from '../types/pokemon';
import { loadPokemons, savePokemons } from '../services/storage';
import {
  showSuccessAlert,
  showLimitAlert,
  showDeleteConfirmation,
  showDeleteAllConfirmation,
} from '../utils/alerts';
import { startTransaction, addLabels, captureError } from '../services/elasticRum';

const MAX_POKEMONS = 6;

export const useStorage = () => {
  const [savedPokemons, setSavedPokemons] = useState<SavedPokemon[]>([]);

  useEffect(() => {
    loadSavedPokemons();
  }, []);

  const loadSavedPokemons = async () => {
    const transaction = startTransaction('Load Saved Pokemons (Hook)', 'storage');
    
    try {
      const pokemons = await loadPokemons();
      setSavedPokemons(pokemons);
      
      addLabels({
        hook: 'useStorage',
        action: 'load',
        pokemons_loaded: pokemons.length,
      });
      
      transaction?.end();
    } catch (error) {
      captureError(
        error instanceof Error ? error : new Error('Error loading pokemons'),
        {
          hook: 'useStorage',
          action: 'loadSavedPokemons',
        }
      );
      transaction?.end();
    }
  };

  const createSavedPokemon = (pokemon: PokemonAPI): SavedPokemon => ({
    id: Date.now().toString(),
    pokemon_id: pokemon.id,
    name: pokemon.name,
    height: pokemon.height / 10,
    weight: pokemon.weight / 10,
    types: pokemon.types.map((t) => t.type.name).join(', '),
    sprite_url: pokemon.sprites.front_default,
    created_at: new Date().toISOString(),
  });

  const savePokemon = async (pokemon: PokemonAPI): Promise<boolean> => {
    const transaction = startTransaction('Save Pokemon (Hook)', 'storage');
    
    try {
      if (savedPokemons.length >= MAX_POKEMONS) {
        addLabels({
          hook: 'useStorage',
          action: 'save_failed',
          reason: 'max_limit_reached',
          current_count: savedPokemons.length,
        });
        
        showLimitAlert();
        transaction?.end();
        return false;
      }

      const newPokemon = createSavedPokemon(pokemon);
      const updatedPokemons = [newPokemon, ...savedPokemons];
      
      setSavedPokemons(updatedPokemons);
      await savePokemons(updatedPokemons);
      
      addLabels({
        hook: 'useStorage',
        action: 'save_success',
        pokemon_name: pokemon.name,
        pokemon_id: pokemon.id,
        total_saved: updatedPokemons.length,
      });
      
      showSuccessAlert('Pokémon guardado correctamente');
      transaction?.end();
      return true;
    } catch (error) {
      captureError(
        error instanceof Error ? error : new Error('Error saving pokemon'),
        {
          hook: 'useStorage',
          action: 'savePokemon',
          pokemon_name: pokemon.name,
        }
      );
      transaction?.end();
      return false;
    }
  };

  const replacePokemon = async (
    oldPokemonId: string,
    pokemon: PokemonAPI
  ): Promise<void> => {
    const transaction = startTransaction('Replace Pokemon (Hook)', 'storage');
    
    try {
      const oldPokemon = savedPokemons.find(p => p.id === oldPokemonId);
      
      const updatedPokemons = savedPokemons.map((saved) => {
        if (saved.id === oldPokemonId) {
          return {
            ...saved,
            pokemon_id: pokemon.id,
            name: pokemon.name,
            height: pokemon.height / 10,
            weight: pokemon.weight / 10,
            types: pokemon.types.map((t) => t.type.name).join(', '),
            sprite_url: pokemon.sprites.front_default,
            created_at: new Date().toISOString(),
          };
        }
        return saved;
      });

      setSavedPokemons(updatedPokemons);
      await savePokemons(updatedPokemons);
      
      addLabels({
        hook: 'useStorage',
        action: 'replace_success',
        old_pokemon_name: oldPokemon?.name || 'unknown',
        new_pokemon_name: pokemon.name,
        new_pokemon_id: pokemon.id,
      });
      
      showSuccessAlert('Pokémon reemplazado correctamente');
      transaction?.end();
    } catch (error) {
      captureError(
        error instanceof Error ? error : new Error('Error replacing pokemon'),
        {
          hook: 'useStorage',
          action: 'replacePokemon',
          new_pokemon_name: pokemon.name,
        }
      );
      transaction?.end();
    }
  };

  const deletePokemon = (id: string) => {
    const pokemonToDelete = savedPokemons.find(p => p.id === id);
    
    showDeleteConfirmation(async () => {
      const transaction = startTransaction('Delete Pokemon (Hook)', 'storage');
      
      try {
        const updatedPokemons = savedPokemons.filter((p) => p.id !== id);
        setSavedPokemons(updatedPokemons);
        await savePokemons(updatedPokemons);
        
        addLabels({
          hook: 'useStorage',
          action: 'delete_success',
          pokemon_name: pokemonToDelete?.name || 'unknown',
          remaining_count: updatedPokemons.length,
        });
        
        showSuccessAlert('Pokémon eliminado correctamente');
        transaction?.end();
      } catch (error) {
        captureError(
          error instanceof Error ? error : new Error('Error deleting pokemon'),
          {
            hook: 'useStorage',
            action: 'deletePokemon',
            pokemon_id: id,
          }
        );
        transaction?.end();
      }
    });
  };

  const clearAllPokemons = () => {
    const countToDelete = savedPokemons.length;
    
    showDeleteAllConfirmation(async () => {
      const transaction = startTransaction('Clear All Pokemons (Hook)', 'storage');
      
      try {
        setSavedPokemons([]);
        await savePokemons([]);
        
        addLabels({
          hook: 'useStorage',
          action: 'clear_all_success',
          pokemons_deleted: countToDelete,
        });
        
        showSuccessAlert('Todos los Pokémon han sido eliminados');
        transaction?.end();
      } catch (error) {
        captureError(
          error instanceof Error ? error : new Error('Error clearing all pokemons'),
          {
            hook: 'useStorage',
            action: 'clearAllPokemons',
            count_attempted: countToDelete,
          }
        );
        transaction?.end();
      }
    });
  };

  return {
    savedPokemons,
    savePokemon,
    replacePokemon,
    deletePokemon,
    clearAllPokemons,
    hasMaxPokemons: savedPokemons.length >= MAX_POKEMONS,
  };
};