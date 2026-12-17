import { mergeTests } from '@playwright/test';
import { test as adBlockTest } from './adBlock';
import { test as pagesTest } from './pages';
import { test as testUserTest } from './testUser';

/**
 * The project's single `test`: ad blocking, every page object, `apiClient` and `testUser`
 * (testUser builds on apiClient). Import from '@fixtures' in every spec.
 */
export const test = mergeTests(adBlockTest, pagesTest, testUserTest);
export { expect } from '@playwright/test';
export type { PageFixtures } from './pages';
