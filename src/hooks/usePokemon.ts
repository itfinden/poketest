import { useState } from 'react';
import { PokemonAPI } from '../types/pokemon';
import { fetchRandomPokemon } from '../services/pokemonApi';
import { captureError, addLabels } from '../services/elasticRum';

export const usePokemon = () => {
  const [pokemon, setPokemon] = useState<PokemonAPI | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchPokemon = async () => {
    setLoading(true);
    setError(null);

    try {
      const data = await fetchRandomPokemon();
      setPokemon(data);
      
      // Agregar labels con info del Pokémon obtenido
      addLabels({
        hook: 'usePokemon',
        pokemon_fetched: data.name,
        pokemon_id: data.id,
      });
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Error desconocido';
      setError(errorMessage);
      
      // Capturar el error con contexto
      captureError(
        err instanceof Error ? err : new Error(errorMessage),
        {
          hook: 'usePokemon',
          action: 'fetchPokemon',
          error_message: errorMessage,
        }
      );
    } finally {
      setLoading(false);
    }
  };

  const clearPokemon = () => {
    setPokemon(null);
    
    addLabels({
      hook: 'usePokemon',
      action: 'clear_pokemon',
    });
  };

  return {
    pokemon,
    loading,
    error,
    fetchPokemon,
    clearPokemon,
  };
};