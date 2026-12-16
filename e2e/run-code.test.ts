import { expect } from '@playwright/test';
import { createFile, mockJudge, test, waitForIDE } from './helpers';

test.describe('running code', () => {
	test('is possible in a file that is view only', async ({ page, browser }) => {
		await createFile(page, { permission: 'Public View Only' });
		await waitForIDE(page);
		await expect(page.getByRole('button', { name: 'Run Code' })).toBeEnabled();

		// A visitor can only view the file ...
		const visitorContext = await browser.newContext();
		const visitor = await visitorContext.newPage();
		const compileRequests = await mockJudge(visitor);
		await visitor.goto(page.url());
		await waitForIDE(visitor);
		await expect(visitor.getByText('View Only')).toBeVisible();

		// ... but can run it, and gets the output
		const runButton = visitor.getByRole('button', { name: 'Run Code' });
		await expect(runButton).toBeEnabled();
		await runButton.click();
		await expect(visitor.getByText('output from the judge')).toBeVisible();
		expect(compileRequests).toHaveLength(1);

		await visitorContext.close();
	});
});
