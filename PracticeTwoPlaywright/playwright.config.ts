import {defineConfig, devices} from '@playwright/test';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({path: path.join(__dirname, '.env')});

export default defineConfig({
    testDir: './e2e',
    fullyParallel: false,
    retries: 0,
    workers: 7,
    timeout: 20_000,
    reporter: 'html',
    use: {
        baseURL: process.env.BASE_URL,
        trace: 'on-first-retry',
        screenshot: 'only-on-failure',
        locale: 'en-ES',
        testIdAttribute: 'data-test',
    },

    projects: [
        {
            name: 'setup',
            testMatch: /.*\.setup\ts/
        },
        {
            name: 'chromium',
            use: {
                channel: 'chromium',
                viewport: null,
                launchOptions: {
                    args: ['--start-maximized'],
                }
            },
            dependencies: ['setup'],
        },
    ],

    /* Run your local dev server before starting the tests */
    // webServer: {
    //   command: 'npm run start',
    //   url: 'http://localhost:3000',
    //   reuseExistingServer: !process.env.CI,
    // },
});
