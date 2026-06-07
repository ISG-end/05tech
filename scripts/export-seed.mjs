import { seedProducts, seedSlides } from '../src/constants/seedData.js';
import fs from 'node:fs';
fs.writeFileSync(new URL('../data/seed-products.json', import.meta.url), JSON.stringify(seedProducts, null, 2));
fs.writeFileSync(new URL('../data/seed-slides.json', import.meta.url), JSON.stringify(seedSlides, null, 2));
