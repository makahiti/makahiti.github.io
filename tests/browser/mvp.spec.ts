import { expect, test } from '@playwright/test';

test('home exposes only the required destination structure', async ({ page }) => {
	await page.goto('/');
	await expect(page.locator('header')).toHaveCount(0);
	await expect(page.locator('footer')).toHaveCount(0);
	await expect(page.getByRole('heading', { name: 'MAKAHITI' })).toBeVisible();
	const logo = page.locator('main img');
	await expect(logo).toHaveAttribute('src', '/brand-concept.png');
	await expect.poll(() => logo.evaluate((image: HTMLImageElement) => image.naturalWidth)).toBe(1448);
	await expect(page.getByRole('link', { name: 'BLOG' })).toHaveAttribute('href', '/blog/');
	await expect(page.getByRole('link', { name: 'PORTFOLIO' })).toHaveAttribute('href', '/portfolio/');
	await page.keyboard.press('Tab');
	await expect(page.getByRole('link', { name: 'BLOG' })).toBeFocused();
	await page.goto('/en/');
	await expect(page.getByRole('link', { name: 'PORTFOLIO' })).toHaveAttribute('href', '/en/portfolio/');
});

test('home works without JavaScript', async ({ browser, baseURL }) => {
	const context = await browser.newContext({ javaScriptEnabled: false, viewport: { width: 320, height: 568 } });
	try {
		const fallback = await context.newPage();
		await fallback.goto(new URL('/en/', baseURL).href);
		await expect(fallback.locator('main img')).toBeVisible();
		await fallback.getByRole('link', { name: 'BLOG' }).click();
		await expect(fallback).toHaveURL(/\/en\/blog\/$/);
	} finally {
		await context.close();
	}
});

test('blog, translation, toc, code and diagram render without console errors', async ({ page, context }) => {
	await context.grantPermissions(['clipboard-read', 'clipboard-write']);
	const errors: string[] = [];
	page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
	await page.goto('/blog/ko-post/');
	await expect(page.getByRole('heading', { name: '한국어 테스트 글' })).toBeVisible();
	await expect(page.locator('.hero-image img')).toHaveAttribute('src', '/content-media/fixture-image.svg');
	await expect(page.locator('.toc a:visible').first()).toContainText('테스트 섹션');
	await expect(page.locator('pre.mermaid svg')).toBeVisible();
	await page.getByRole('button', { name: 'Copy' }).click();
	await expect(page.getByRole('status')).toContainText('Code copied');
	await expect(page.getByRole('link', { name: 'EN' })).toHaveAttribute('href', '/en/blog/en-post/');
	expect(errors).toEqual([]);
});

test('content images render in blog and portfolio surfaces', async ({ page }) => {
	await page.goto('/blog/page/2/');
	await expect(page.locator('.post-list li').filter({ hasText: '한국어 테스트 글' }).locator('.post-cover img')).toHaveAttribute('src', '/content-media/fixture-image.svg');
	await page.goto('/portfolio/');
	await expect(page.locator('.profile-image')).toHaveAttribute('src', '/content-media/fixture-image.svg');
	await expect(page.locator('.project-cover img').first()).toHaveAttribute('src', '/content-media/fixture-image.svg');
	await page.goto('/portfolio/projects/ko-project/');
	await expect(page.locator('.project-hero')).toHaveAttribute('src', '/content-media/fixture-image.svg');
});

test('header search supports keyboard open, escape and focus restore', async ({ page }) => {
	await page.goto('/blog/');
	const search = page.getByRole('search', { name: '검색' });
	const trigger = search.getByRole('button', { name: '검색' });
	await trigger.focus();
	await page.keyboard.press('Control+K');
	await expect(trigger).toHaveAttribute('aria-expanded', 'true');
	const input = search.locator('pagefind-input input');
	await expect(input).toBeFocused();
	await input.fill('한국어');
	await expect(search.locator('pagefind-summary')).toContainText('12건');
	await search.locator('.search-results').evaluate((panel) => { panel.scrollTop = panel.scrollHeight; });
	await expect(search.getByRole('link', { name: '한국어 테스트 글', exact: true })).toBeVisible();
	await search.getByRole('button', { name: '비우기' }).click();
	await expect(input).toHaveValue('');
	await expect(search.locator('.search-results')).toBeHidden();
	await page.keyboard.press('Escape');
	await expect(trigger).toHaveAttribute('aria-expanded', 'false');
	await expect(trigger).toBeFocused();
});

test('theme persists and English routes remain isolated', async ({ page }) => {
	await page.goto('/blog/');
	await page.getByRole('button', { name: /^(Dark|Light)$/ }).click();
	const theme = await page.locator('html').getAttribute('data-theme');
	await page.goto('/portfolio/');
	await expect(page.locator('html')).toHaveAttribute('data-theme', theme ?? 'dark');
	await page.goto('/en/blog/');
	await expect(page.getByRole('link', { name: 'English MDX fixture 10' })).toBeVisible();
	await expect(page.getByRole('link', { name: '한국어 테스트 글' })).toHaveCount(0);
});

for (const locale of [
	{ prefix: '', newest: 'ko-fixture-10', middle: 'ko-fixture-05', older: 'ko-fixture-04', newer: 'ko-fixture-06', oldest: 'ko-post' },
	{ prefix: '/en', newest: 'en-fixture-10', middle: 'en-fixture-05', older: 'en-fixture-04', newer: 'en-fixture-06', oldest: 'en-post' },
]) {
	test(`${locale.prefix || '/ko'} pagination and same-language post boundaries`, async ({ page }) => {
		const blogBase = `${locale.prefix}/blog`;
		await page.goto(`${blogBase}/`);
		await expect(page.getByRole('navigation', { name: 'Pagination' })).toContainText('1 / 2');
		await expect(page.getByRole('link', { name: 'Next' })).toHaveAttribute('href', `${blogBase}/page/2/`);

		await page.goto(`${blogBase}/page/2/`);
		await expect(page.getByRole('navigation', { name: 'Pagination' })).toContainText('2 / 2');
		await expect(page.getByRole('link', { name: 'Previous' })).toHaveAttribute('href', `${blogBase}/`);

		await page.goto(`${blogBase}/${locale.middle}/`);
		const postNavigation = page.getByRole('navigation', { name: 'Post navigation' });
		await expect(postNavigation.locator('a[rel="prev"]')).toHaveAttribute('href', `${blogBase}/${locale.older}/`);
		await expect(postNavigation.locator('a[rel="next"]')).toHaveAttribute('href', `${blogBase}/${locale.newer}/`);

		await page.goto(`${blogBase}/${locale.newest}/`);
		await expect(page.locator(`[data-mdx-fixture="${locale.prefix ? 'en' : 'ko'}"]`)).toBeVisible();
		await expect(page.locator('a[rel="next"]')).toHaveCount(0);
		await expect(page.locator('a[rel="prev"]')).toHaveAttribute('href', `${blogBase}/${locale.prefix ? 'en-fixture-09' : 'ko-fixture-09'}/`);

		await page.goto(`${blogBase}/${locale.oldest}/`);
		await expect(page.locator('a[rel="prev"]')).toHaveCount(0);
		await expect(page.locator('a[rel="next"]')).toHaveAttribute('href', `${blogBase}/${locale.prefix ? 'en-fixture-01' : 'ko-fixture-01'}/`);
	});
}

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
