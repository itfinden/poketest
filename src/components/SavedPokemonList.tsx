import React from 'react';
import { View, Text, Button, StyleSheet, ScrollView, Image } from 'react-native';
import { SavedPokemon } from '../types/pokemon';
import { startTransaction, addLabels } from '../services/elasticRum';

interface SavedPokemonListProps {
  savedPokemons: SavedPokemon[];
  onDelete: (id: string) => void;
  onClearAll: () => void;
}

export const SavedPokemonList: React.FC<SavedPokemonListProps> = ({
  savedPokemons,
  onDelete,
  onClearAll,
}) => {
  const handleDelete = (id: string, pokemonName: string) => {
    const transaction = startTransaction(
      `Delete Pokemon: ${pokemonName}`,
      'user-interaction'
    );
    
    try {
      addLabels({
        action: 'delete_single',
        pokemon_name: pokemonName,
        saved_count: savedPokemons.length,
      });
      
      onDelete(id);
      transaction?.end();
    } catch (error) {
      transaction?.end();
      throw error;
    }
  };

  const handleClearAll = () => {
    const transaction = startTransaction(
      'Clear All Pokemon',
      'user-interaction'
    );
    
    try {
      addLabels({
        action: 'clear_all',
        pokemon_count: savedPokemons.length,
      });
      
      onClearAll();
      transaction?.end();
    } catch (error) {
      transaction?.end();
      throw error;
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>
        Pokémon Guardados ({savedPokemons.length}/6)
      </Text>

      {savedPokemons.length > 0 && (
        <Button 
          title="Eliminar Todos" 
          onPress={handleClearAll} 
          color="#ff4444" 
        />
      )}

      <ScrollView style={styles.list}>
        {savedPokemons.map((saved) => (
          <View key={saved.id} style={styles.card}>
            <Text style={styles.name}>{saved.name.toUpperCase()}</Text>
            
            {saved.sprite_url && (
              <Image
                source={{ uri: saved.sprite_url }}
                style={styles.image}
              />
            )}
            
            <Text style={styles.info}>ID: #{saved.pokemon_id}</Text>
            <Text style={styles.info}>Altura: {saved.height}m</Text>
            <Text style={styles.info}>Peso: {saved.weight}kg</Text>
            <Text style={styles.info}>Tipos: {saved.types}</Text>
            <Text style={styles.info}>
              Guardado: {new Date(saved.created_at).toLocaleDateString()}
            </Text>

            <View style={styles.buttons}>
              <Button
                title="Eliminar"
                onPress={() => handleDelete(saved.id, saved.name)}
                color="#ff4444"
              />
            </View>
          </View>
        ))}
      </ScrollView>

      {savedPokemons.length === 0 && (
        <Text style={styles.emptyText}>No hay Pokémon guardados</Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginTop: 20,
    flex: 1,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 10,
    textAlign: 'center',
  },
  list: {
    flex: 1,
    marginTop: 10,
  },
  card: {
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 3,
  },
  name: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 5,
    color: '#333',
    textAlign: 'center',
  },
  image: {
    width: 80,
    height: 80,
    alignSelf: 'center',
    marginBottom: 5,
  },
  info: {
    fontSize: 14,
    marginVertical: 2,
    color: '#666',
  },
  buttons: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 10,
  },
  emptyText: {
    textAlign: 'center',
    color: '#999',
    marginTop: 20,
    fontSize: 16,
  },
});