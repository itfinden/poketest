import React from 'react';
import { View, Text, Button, StyleSheet, ScrollView, Image } from 'react-native';
import { SavedPokemon } from '../types/pokemon';
import { startTransaction, addLabels } from '../services/elasticRum';

interface ReplaceSectionProps {
  savedPokemons: SavedPokemon[];
  onReplace: (id: string) => void;
}

export const ReplaceSection: React.FC<ReplaceSectionProps> = ({
  savedPokemons,
  onReplace,
}) => {
  const handleReplace = (id: string, pokemonName: string, pokemonId: number) => {
    const transaction = startTransaction(
      `Replace Pokemon: ${pokemonName}`,
      'user-interaction'
    );
    
    try {
      addLabels({
        action: 'replace',
        pokemon_name: pokemonName,
        pokemon_id: pokemonId,
        saved_count: savedPokemons.length,
      });
      
      onReplace(id);
      transaction?.end();
    } catch (error) {
      transaction?.end();
      throw error;
    }
  };

  if (savedPokemons.length === 0) return null;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Reemplazar Pokémon existente:</Text>
      <ScrollView horizontal style={styles.list}>
        {savedPokemons.map((saved) => (
          <View key={saved.id} style={styles.item}>
            <Image
              source={{ uri: saved.sprite_url }}
              style={styles.image}
            />
            <Text style={styles.name}>{saved.name.toUpperCase()}</Text>
            <Button
              title="Reemplazar"
              onPress={() => handleReplace(saved.id, saved.name, saved.pokemon_id)}
            />
          </View>
        ))}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginTop: 15,
    paddingTop: 15,
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  title: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
    textAlign: 'center',
  },
  list: {
    flexDirection: 'row',
  },
  item: {
    alignItems: 'center',
    marginRight: 15,
    padding: 10,
    backgroundColor: '#f8f8f8',
    borderRadius: 8,
    minWidth: 100,
  },
  image: {
    width: 60,
    height: 60,
    marginBottom: 5,
  },
  name: {
    fontSize: 12,
    fontWeight: 'bold',
    marginBottom: 8,
    textAlign: 'center',
  },
});