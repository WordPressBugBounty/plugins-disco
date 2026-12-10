/**
 * Campaign ids reach these endpoints from the URL hash. An id must never be
 * able to add query pairs (rest_route, _method…) to the nonce-authenticated
 * REST request. See restPath.js.
 */
import { configureStore } from '@reduxjs/toolkit';
import { Headers, Request, Response } from 'whatwg-fetch';

// jest.setup-globals.js stubs fetch, so whatwg-fetch does not install these.
global.Headers = Headers;
global.Request = Request;
global.Response = Response;

const INJECTION =
	'1?rest_route=/wp/v2/users&_method=POST&username=x&roles=administrator&x=';

// Plain permalinks: the base URL already carries a query string.
global.DISCO.json_url = 'https://example.test/index.php?rest_route=/disco/v1';
global.DISCO.is_pretty_url = false;

const { apiSlice } = require('../../api/apiSlice');
const { campaignsApi } = require('../campaignsApi');
const { analyticsApi } = require('../../../../Analytics/features/api/analyticsApi');
const analyticsCampaigns =
	require('../../../../Analytics/features/campaigns/campaignsApi').campaignsApi;
const { customersApi } = require('../../../../Analytics/features/customers/customersApi');
const { productsApi } = require('../../../../Analytics/features/products/productsApi');
const { ordersApi } = require('../../../../Analytics/features/orders/ordersApi');

const makeStore = () =>
	configureStore({
		reducer: {
			[apiSlice.reducerPath]: apiSlice.reducer,
			[analyticsApi.reducerPath]: analyticsApi.reducer,
		},
		middleware: (getDefault) =>
			getDefault({ immutableCheck: false, serializableCheck: false }).concat(
				apiSlice.middleware,
				analyticsApi.middleware
			),
	});

let store;

beforeEach(() => {
	global.fetch = jest.fn(
		async () =>
			new Response(JSON.stringify({ id: 1 }), {
				status: 200,
				headers: { 'Content-Type': 'application/json' },
			})
	);
	store = makeStore();
});

const requested = () =>
	global.fetch.mock.calls.map(([req]) => ({ url: req.url, method: req.method }));

describe('Main campaigns API', () => {
	it('requests a valid campaign id', async () => {
		await store.dispatch(campaignsApi.endpoints.getCampaign.initiate('5'));

		expect(requested()).toEqual([
			{
				url: 'https://example.test/index.php?rest_route=/disco/v1/campaigns/5',
				method: 'GET',
			},
		]);
	});

	it.each([
		['getCampaign', () => campaignsApi.endpoints.getCampaign.initiate(INJECTION)],
		['deleteCampaign', () => campaignsApi.endpoints.deleteCampaign.initiate(INJECTION)],
		[
			'patchCampaign',
			() =>
				campaignsApi.endpoints.patchCampaign.initiate({
					id: INJECTION,
					data: { status: '1' },
				}),
		],
		[
			'updateCampaign',
			() =>
				campaignsApi.endpoints.updateCampaign.initiate({
					id: INJECTION,
					data: { status: '1' },
				}),
		],
	])('%s sends nothing for an injected id', async (name, action) => {
		const result = await store.dispatch(action());

		expect(global.fetch).not.toHaveBeenCalled();
		expect(result.error.data.code).toBe('disco_invalid_id');
	});
});

describe('Analytics single-record endpoints', () => {
	it('requests a valid id with its date params', async () => {
		await store.dispatch(
			customersApi.endpoints.getCustomer.initiate({
				id: '9',
				date_from: '2026-12-01',
			})
		);

		expect(requested()).toEqual([
			{
				url:
					'https://example.test/index.php?rest_route=/disco/v1/analytics/customers/9&date_from=2026-12-01',
				method: 'GET',
			},
		]);
	});

	it.each([
		['getCampaign', () => analyticsCampaigns.endpoints.getCampaign.initiate({ id: INJECTION })],
		['getCustomer', () => customersApi.endpoints.getCustomer.initiate({ id: INJECTION })],
		['getProduct', () => productsApi.endpoints.getProduct.initiate({ id: INJECTION })],
		['getOrder', () => ordersApi.endpoints.getOrder.initiate({ id: INJECTION })],
	])('%s sends nothing for an injected id', async (name, action) => {
		const result = await store.dispatch(action());

		expect(global.fetch).not.toHaveBeenCalled();
		expect(result.error.data.code).toBe('disco_invalid_id');
	});
});
