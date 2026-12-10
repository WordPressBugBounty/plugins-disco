import { idPath, toPositiveId } from '../restPath';

// The `edit` value from the reported proof of concept, after URL decoding.
const INJECTION =
	'1?rest_route=/wp/v2/users&_method=POST&username=x&roles=administrator&x=';

describe('toPositiveId', () => {
	it.each([
		['12', '12'],
		[12, '12'],
		['1', '1'],
		['9007199254740993', '9007199254740993'],
	])('accepts %p', (value, expected) => {
		expect(toPositiveId(value)).toBe(expected);
	});

	it.each([
		[INJECTION],
		['1&_method=DELETE'],
		['1/../../wp/v2/users'],
		['1#x'],
		['1%3F'],
		[' 1'],
		['1 '],
		['01'],
		['0'],
		['-1'],
		['1.5'],
		[1.5],
		[0],
		[-3],
		[NaN],
		[''],
		[null],
		[undefined],
		[{}],
		[['1']],
	])('rejects %p', (value) => {
		expect(toPositiveId(value)).toBeNull();
	});
});

describe('idPath', () => {
	it('joins a valid id to the base path', () => {
		expect(idPath('campaigns', '7')).toBe('campaigns/7');
		expect(idPath('/orders', 42)).toBe('/orders/42');
	});

	it('returns null for an id that could change the request', () => {
		expect(idPath('campaigns', INJECTION)).toBeNull();
	});
});
