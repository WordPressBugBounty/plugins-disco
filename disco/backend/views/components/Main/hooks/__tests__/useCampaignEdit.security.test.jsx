/**
 * Reported issue: opening admin.php?page=disco-create-discount#/disco?edit=<payload>
 * made the editor fetch `campaigns/<payload>` with the admin's REST nonce, and
 * the payload could add rest_route/_method pairs to that request.
 */
import { waitFor } from '@testing-library/react';
import { Headers, Request, Response } from 'whatwg-fetch';

global.Headers = Headers;
global.Request = Request;
global.Response = Response;
global.DISCO.json_url = 'https://example.test/index.php?rest_route=/disco/v1';
global.DISCO.is_pretty_url = false;

const { renderWithProviders } = require('../../utilities/utils-for-tests');
const useEditCampaign = require('../useCampaignEdit').default;

const INJECTION =
	'1?rest_route=/wp/v2/users&rest_route=/wp/v2/users&_method=POST&username=attacker&roles=administrator&x=';

const Editor = () => {
	useEditCampaign();
	return null;
};

const requestedUrls = () => global.fetch.mock.calls.map(([req]) => req.url);

beforeEach(() => {
	global.fetch = jest.fn(
		async () =>
			new Response(JSON.stringify([]), {
				status: 200,
				headers: { 'Content-Type': 'application/json' },
			})
	);
});

it('fetches the campaign for a numeric edit id', async () => {
	window.location.hash = '#/disco?edit=5';
	renderWithProviders(<Editor />);

	await waitFor(() =>
		expect(requestedUrls()).toContain(
			'https://example.test/index.php?rest_route=/disco/v1/campaigns/5'
		)
	);
});

it('ignores an edit value that would rewrite the REST request', async () => {
	window.location.hash = '#/disco?edit=' + encodeURIComponent(INJECTION);
	renderWithProviders(<Editor />);

	// Let the editor's other lookups (filters, intents…) go out first.
	await waitFor(() => expect(global.fetch).toHaveBeenCalled());

	const urls = requestedUrls();
	expect(urls.some((url) => url.includes('/campaigns'))).toBe(false);
	expect(urls.some((url) => url.includes('wp/v2'))).toBe(false);
	expect(urls.some((url) => /[?&]_method=/.test(url))).toBe(false);
});
