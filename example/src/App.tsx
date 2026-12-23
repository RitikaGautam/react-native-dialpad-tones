import { StyleSheet, View } from 'react-native';
import { Dialer } from 'react-native-dialpad-tones';

export default function App() {
  return (
    <View style={styles.container}>
      <Dialer />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#ffffff',
  },
});
