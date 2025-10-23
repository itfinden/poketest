import React, { useState, useEffect } from 'react';
import { View, Text, Button, StyleSheet, ActivityIndicator } from 'react-native';
import { usePokemon } from '../hooks/usePokemon';
import { useStorage } from '../hooks/useStorage';
import { PokemonCard } from '../components/PokemonCard';
import { ReplaceSection } from '../components/ReplaceSection';
import { SavedPokemonList } from '../components/SavedPokemonList';
import { startTransaction, addLabels } from '../services/elasticRum';

export const HomeScreen = () => {
  const [showSaved, setShowSaved] = useState(false);
  const { pokemon, loading, error, fetchPokemon, clearPokemon } = usePokemon();
  const {
    savedPokemons,
    savePokemon,
    replacePokemon,
    deletePokemon,
    clearAllPokemons,
    hasMaxPokemons,
  } = useStorage();

  // Trackear carga inicial de la pantalla
  useEffect(() => {
    const transaction = startTransaction('Home Screen Mount', 'page-load');
    
    addLabels({
      screen: 'HomeScreen',
      initial_saved_count: savedPokemons.length,
    });
    
    transaction?.end();
  }, []);

  const handleFetchPokemon = async () => {
    const transaction = startTransaction('Fetch Random Pokemon Button', 'user-interaction');
    
    try {
      addLabels({
        action: 'fetch_pokemon',
        current_saved: savedPokemons.length,
        has_max: hasMaxPokemons,
      });
      
      await fetchPokemon();
      transaction?.end();
    } catch (err) {
      transaction?.end();
      throw err;
    }
  };

  const handleSavePokemon = async () => {
    const transaction = startTransaction('Save Pokemon Action', 'user-interaction');
    
    try {
      if (pokemon) {
        addLabels({
          action: 'save_pokemon',
          pokemon_name: pokemon.name,
          pokemon_id: pokemon.id,
          saved_count_before: savedPokemons.length,
        });
        
        const success = await savePokemon(pokemon);
        if (success) {
          clearPokemon();
        }
      }
      transaction?.end();
    } catch (err) {
      transaction?.end();
      throw err;
    }
  };

  const handleReplacePokemon = async (id: string) => {
    const transaction = startTransaction('Replace Pokemon Action', 'user-interaction');
    
    try {
      if (pokemon) {
        const replacedPokemon = savedPokemons.find(p => p.id === id);
        
        addLabels({
          action: 'replace_pokemon',
          new_pokemon_name: pokemon.name,
          new_pokemon_id: pokemon.id,
          replaced_pokemon_name: replacedPokemon?.name || 'unknown',
        });
        
        await replacePokemon(id, pokemon);
        clearPokemon();
      }
      transaction?.end();
    } catch (err) {
      transaction?.end();
      throw err;
    }
  };

  const handleToggleSaved = () => {
    const transaction = startTransaction(
      showSaved ? 'Hide Saved Pokemon' : 'Show Saved Pokemon',
      'user-interaction'
    );
    
    try {
      addLabels({
        action: showSaved ? 'hide_saved' : 'show_saved',
        saved_count: savedPokemons.length,
      });
      
      setShowSaved(!showSaved);
      transaction?.end();
    } catch (err) {
      transaction?.end();
      throw err;
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>PokeAPI Test</Text>

      <View style={styles.buttonRow}>
        <Button
          title="Obtener Pokémon Aleatorio"
          onPress={handleFetchPokemon}
          disabled={loading}
        />

        <Button
          title={showSaved ? 'Ocultar Guardados' : 'Ver Guardados'}
          onPress={handleToggleSaved}
        />
      </View>

      {loading && (
        <ActivityIndicator size="large" color="#0000ff" style={styles.loader} />
      )}

      {error && <Text style={styles.error}>{error}</Text>}

      {pokemon && !loading && (
        <View>
          <PokemonCard
            pokemon={pokemon}
            onSave={handleSavePokemon}
            canSave={!hasMaxPokemons}
            showWarning={hasMaxPokemons}
          />

          <ReplaceSection
            savedPokemons={savedPokemons}
            onReplace={handleReplacePokemon}
          />
        </View>
      )}

      {showSaved && (
        <SavedPokemonList
          savedPokemons={savedPokemons}
          onDelete={deletePokemon}
          onClearAll={clearAllPokemons}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#f5f5f5',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 20,
  },
  loader: {
    marginTop: 20,
  },
  error: {
    color: 'red',
    marginTop: 20,
    textAlign: 'center',
  },
});