import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/inter/400.css';
import '@fontsource/inter/500.css';
import '@fontsource/inter/600.css';
import '@fontsource/inter/700.css';
import '@fontsource/inter/800.css';
import '@fontsource/playfair-display/700-italic.css';
import '@fontsource/playfair-display/800-italic.css';
import './styles.css';
import App from './App';

// Canvas textures (sign, prints) need the brand fonts before they are drawn.
const fonts = [
  'italic 700 40px "Playfair Display"',
  'italic 800 40px "Playfair Display"',
  '600 20px Inter',
  '700 20px Inter',
  '800 20px Inter',
];
const timeout = new Promise((r) => setTimeout(r, 2500));
Promise.race([Promise.all(fonts.map((f) => document.fonts.load(f))), timeout]).finally(() => {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
});
