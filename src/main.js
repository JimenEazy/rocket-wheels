import { registerSW } from 'virtual:pwa-register';
import './game.js';

// Keep the installed app up to date: when a new version is published,
// it downloads in the background and switches over on the next launch.
registerSW({ immediate: true });
