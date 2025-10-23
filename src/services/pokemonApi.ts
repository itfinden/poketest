import { PokemonAPI } from '../types/pokemon';
import { startTransaction, startSpan, captureError } from './elasticRum';

const BASE_URL = 'https://pokeapi.co/api/v2/pokemon';
const MAX_POKEMON_ID = 151; // Primera generación

export const fetchRandomPokemon = async (): Promise<PokemonAPI> => {
  const transaction = startTransaction('Fetch Random Pokemon', 'http-request');
  
  try {
    const randomId = Math.floor(Math.random() * MAX_POKEMON_ID) + 1;
    
    const span = startSpan('API Call - Random Pokemon', 'external.http');
    const response = await fetch(`${BASE_URL}/${randomId}`);
    span?.end();
    
    if (!response.ok) {
      throw new Error('Error al obtener el Pokémon');
    }
    
    const parseSpan = startSpan('Parse JSON Response', 'app');
    const data = await response.json();
    parseSpan?.end();
    
    transaction?.end();
    return data;
  } catch (error) {
    captureError(error as Error, {
      action: 'fetchRandomPokemon',
      url: BASE_URL,
    });
    transaction?.end();
    throw error;
  }
};

export const fetchPokemonById = async (id: number): Promise<PokemonAPI> => {
  const transaction = startTransaction(`Fetch Pokemon #${id}`, 'http-request');
  
  try {
    const span = startSpan(`API Call - Pokemon #${id}`, 'external.http');
    const response = await fetch(`${BASE_URL}/${id}`);
    span?.end();
    
    if (!response.ok) {
      throw new Error(`Error al obtener el Pokémon con ID ${id}`);
    }
    
    const parseSpan = startSpan('Parse JSON Response', 'app');
    const data = await response.json();
    parseSpan?.end();
    
    transaction?.end();
    return data;
  } catch (error) {
    captureError(error as Error, {
      action: 'fetchPokemonById',
      pokemonId: id,
      url: `${BASE_URL}/${id}`,
    });
    transaction?.end();
    throw error;
  }
};