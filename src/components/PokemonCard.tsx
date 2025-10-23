import React from 'react';
import { View, Text, Button, StyleSheet, Image } from 'react-native';
import { PokemonAPI } from '../types/pokemon';
import { startTransaction, addLabels } from '../services/elasticRum';

interface PokemonCardProps {
  pokemon: PokemonAPI;
  onSave: () => void;
  canSave: boolean;
  showWarning: boolean;
}

export const PokemonCard: React.FC<PokemonCardProps> = ({
  pokemon,
  onSave,
  canSave,
  showWarning,
}) => {
  const handleSave = () => {
    const transaction = startTransaction(
      `Save Pokemon: ${pokemon.name}`, 
      'user-interaction'
    );
    
    try {
      // Agregar metadata del Pokémon
      addLabels({
        pokemon_id: pokemon.id,
        pokemon_name: pokemon.name,
        pokemon_type: pokemon.types[0]?.type.name || 'unknown',
      });
      
      onSave();
      transaction?.end();
    } catch (error) {
      transaction?.end();
      throw error;
    }
  };

  return (
    <View style={styles.card}>
      <Text style={styles.name}>{pokemon.name.toUpperCase()}</Text>
      
      {pokemon.sprites?.front_default && (
        <Image
          source={{ uri: pokemon.sprites.front_default }}
          style={styles.image}
        />
      )}
      
      <Text style={styles.info}>ID: #{pokemon.id}</Text>
      <Text style={styles.info}>Altura: {pokemon.height / 10}m</Text>
      <Text style={styles.info}>Peso: {pokemon.weight / 10}kg</Text>
      <Text style={styles.info}>
        Tipos: {pokemon.types.map((t) => t.type.name).join(', ')}
      </Text>

      <View style={styles.saveButtons}>
        <Button 
          title="Guardar Pokémon" 
          onPress={handleSave} 
          disabled={!canSave} 
        />
        
        {showWarning && (
          <Text style={styles.warning}>
            Máximo 6 Pokémon. Elimina uno o usa "Reemplazar"
          </Text>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    marginTop: 20,
    padding: 20,
    backgroundColor: 'white',
    borderRadius: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  name: {
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 10,
    color: '#333',
  },
  image: {
    width: 100,
    height: 100,
    alignSelf: 'center',
    marginBottom: 10,
  },
  info: {
    fontSize: 16,
    marginVertical: 5,
    color: '#666',
  },
  saveButtons: {
    marginTop: 15,
  },
  warning: {
    color: 'orange',
    textAlign: 'center',
    marginTop: 10,
    fontSize: 12,
  },
});