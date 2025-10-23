import { Alert } from 'react-native';

export const showSuccessAlert = (message: string) => {
  Alert.alert('¡Éxito!', message);
};

export const showErrorAlert = (message: string) => {
  Alert.alert('Error', message);
};

export const showConfirmDialog = (
  title: string,
  message: string,
  onConfirm: () => void
) => {
  Alert.alert(title, message, [
    { text: 'Cancelar', style: 'cancel' },
    { text: 'Confirmar', style: 'destructive', onPress: onConfirm },
  ]);
};

export const showDeleteConfirmation = (onConfirm: () => void) => {
  showConfirmDialog(
    'Eliminar Pokémon',
    '¿Estás seguro de que quieres eliminar este Pokémon?',
    onConfirm
  );
};

export const showDeleteAllConfirmation = (onConfirm: () => void) => {
  showConfirmDialog(
    'Eliminar Todos',
    '¿Estás seguro de que quieres eliminar todos los Pokémon?',
    onConfirm
  );
};

export const showLimitAlert = () => {
  Alert.alert(
    'Límite alcanzado',
    'Ya tienes 6 Pokémon guardados. Elimina uno o reemplázalo.'
  );
};