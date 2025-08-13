#!/usr/bin/env node

// Force production environment
process.env.NODE_ENV = 'production';
process.env.PORT = process.env.PORT || '5000';

console.log('Starting Nesto Banks website in production mode...');
console.log('NODE_ENV:', process.env.NODE_ENV);
console.log('PORT:', process.env.PORT);

// Import and start the production server
import('./dist/index.js').catch(err => {
  console.error('Failed to start production server:', err);
  process.exit(1);
});