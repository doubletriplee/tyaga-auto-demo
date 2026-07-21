import { defineConfig } from 'sanity';
import { visionTool } from '@sanity/vision';
import { schemaTypes } from './schemaTypes/index.js';
export default defineConfig({ name: 'default', title: 'Тяга — контент', projectId: 'r81dpvyu', dataset: 'production', plugins: [visionTool()], schema: { types: schemaTypes } });
