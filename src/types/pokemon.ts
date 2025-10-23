export interface PokemonAPI {
    id: number;
    name: string;
    height: number;
    weight: number;
    types: Array<{
      type: {
        name: string;
      };
    }>;
    sprites: {
      front_default: string;
    };
  }
  
  export interface SavedPokemon {
    id: string;
    pokemon_id: number;
    name: string;
    height: number;
    weight: number;
    types: string;
    sprite_url: string;
    created_at: string;
  }