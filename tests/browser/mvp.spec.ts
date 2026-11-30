import { expect, test } from '@playwright/test';

test('home exposes only the required destination structure', async ({ page }) => {
	await page.goto('/');
	await expect(page.locator('header')).toHaveCount(0);
	await expect(page.locator('footer')).toHaveCount(0);
	await expect(page.getByRole('link', { name: 'BLOG' })).toHaveAttribute('href', '/blog/');
	await expect(page.getByRole('link', { name: 'PORTFOLIO' })).toHaveAttribute('href', '/portfolio/');
});

test('blog, translation, toc, code and diagram render without console errors', async ({ page, context }) => {
	await context.grantPermissions(['clipboard-read', 'clipboard-write']);
	const errors: string[] = [];
	page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
	await page.goto('/blog/ko-post/');
	await expect(page.getByRole('heading', { name: '한국어 테스트 글' })).toBeVisible();
	await expect(page.locator('.toc a:visible').first()).toContainText('테스트 섹션');
	await expect(page.locator('pre.mermaid svg')).toBeVisible();
	await page.getByRole('button', { name: 'Copy' }).click();
	await expect(page.getByRole('status')).toContainText('Code copied');
	await expect(page.getByRole('link', { name: 'EN' })).toHaveAttribute('href', '/en/blog/en-post/');
	expect(errors).toEqual([]);
});

test('search overlay supports keyboard open, escape and focus restore', async ({ page }) => {
	await page.goto('/blog/');
	const trigger = page.getByRole('button', { name: /Search/ });
	await trigger.focus();
	await page.keyboard.press('Control+K');
	await expect(page.locator('#search-overlay')).toHaveAttribute('open', '');
	const input = page.locator('#search-overlay pagefind-searchbox input');
	await expect(input).toBeVisible();
	await input.fill('한국어');
	await expect(page.locator('#search-overlay pagefind-searchbox a').filter({ hasText: '한국어 테스트 글' })).toBeVisible();
	await page.keyboard.press('Escape');
	await expect(page.locator('#search-overlay')).not.toHaveAttribute('open', '');
	await expect(trigger).toBeFocused();
});

test('theme persists and English routes remain isolated', async ({ page }) => {
	await page.goto('/blog/');
	await page.getByRole('button', { name: 'Toggle color theme' }).click();
	const theme = await page.locator('html').getAttribute('data-theme');
	await page.goto('/portfolio/');
	await expect(page.locator('html')).toHaveAttribute('data-theme', theme ?? 'dark');
	await page.goto('/en/blog/');
	await expect(page.getByRole('link', { name: 'English fixture post' })).toBeVisible();
	await expect(page.getByRole('link', { name: '한국어 테스트 글' })).toHaveCount(0);
});

for (const width of [320, 375, 768, 1024, 1440]) {
	test(`no horizontal page overflow at ${width}px`, async ({ page }) => {
		await page.setViewportSize({ width, height: 900 });
		for (const path of ['/blog/', '/blog/ko-post/', '/portfolio/', '/search/']) {
			await page.goto(path);
			const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
			expect(overflow, path).toBeLessThanOrEqual(1);
		}
	});
}

test('404 and portfolio details are available', async ({ page }) => {
	await page.goto('/404.html');
	await expect(page.getByRole('heading', { name: '404' })).toBeVisible();
	await page.goto('/portfolio/projects/ko-project/');
	await expect(page.getByRole('heading', { name: '한국어 테스트 프로젝트' })).toBeVisible();
	await expect(page.getByText('테스트로 검증된 fixture 결과')).toBeVisible();
});
