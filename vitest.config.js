import { defineConfig } from 'vitest/config';
import { playwright } from '@vitest/browser-playwright';
import { promises as Fs } from 'node:fs';

// fetch ttl files
const ttlFiles = {};
for await (const file of Fs.glob( '**/*.ttl', { exclude: ['node_modules/**'] } ) ) {
  ttlFiles[ file ] = await Fs.readFile( file, 'utf8' );
}

export default defineConfig({
  test: {
    projects: [

      {
        extends: true,
        test:{
          name: 'browser',
          include: [
            'test/**/*.browser.{test,spec}.js',
          ],
          browser: {
            enabled: true,
            provider: playwright(),
            instances: [
              { browser: 'chromium' },
            ],
            headless: true,
            screenshotFailures: false,
          }
        }
      },

      {
        extends: true,
        test:{
          name: 'node',
          include: [
            'test/**/*.unit.{test,spec}.js',
          ],
          environment: 'node',
        }
      },

    ],
    provide: {
      ttl: ttlFiles,
    }
  },
});
