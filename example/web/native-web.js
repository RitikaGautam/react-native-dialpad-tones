// The same App as on iOS and Android, through react-native-web.
import { AppRegistry } from 'react-native';
import App from '../src/App';

AppRegistry.registerComponent('App', () => App);
AppRegistry.runApplication('App', {
  rootTag: document.getElementById('root'),
});
