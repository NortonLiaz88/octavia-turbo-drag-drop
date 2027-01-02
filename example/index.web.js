import { AppRegistry } from 'react-native';
import App from './src/App';
import { name as appName } from './app.json';
import black from './assets/fonts/Nunito-Black.ttf';
import bold from './assets/fonts/Nunito-Bold.ttf';
import semiBold from './assets/fonts/Nunito-SemiBold.ttf';

AppRegistry.registerComponent(appName, () => App);

const fonts = {
  'Nunito-Black': black,
  'Nunito-Bold': bold,
  'Nunito-SemiBold': semiBold,
};

// The words are measured on the first render, so the font must be there first
Promise.allSettled(
  Object.entries(fonts).map(([family, url]) => {
    const font = new window.FontFace(family, `url(${url})`);
    document.fonts.add(font);
    return font.load();
  })
).then(() => {
  AppRegistry.runApplication(appName, {
    rootTag: document.getElementById('root'),
  });
});
