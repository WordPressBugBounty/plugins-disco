/**
 * Build REST paths that end in a record id.
 *
 * Ids reach the API slices from the URL hash (`#/disco?edit=…`, Analytics
 * route params), and anyone can send an admin a link with a hash of their
 * choosing. The REST base URL may itself carry a query string
 * (`index.php?rest_route=/disco/v1`), and WordPress reads `rest_route` and
 * `_method` from the query string, so an id such as
 * `1?rest_route=/wp/v2/users&_method=POST&…` would turn a nonce-authenticated
 * GET into a different request. Only positive integers are accepted here.
 */

/**
 * @param {unknown} value Candidate id.
 * @return {string|null} The id as a string of digits, or null when invalid.
 */
export const toPositiveId = (value) => {
	const id = typeof value === 'number' ? String(value) : value;

	if (typeof id !== 'string' || !/^[1-9]\d*$/.test(id)) {
		return null;
	}

	return id;
};

/**
 * @param {string}  base Path before the id, e.g. 'campaigns' or '/orders'.
 * @param {unknown} id   Candidate id.
 * @return {string|null} `${base}/${id}`, or null when the id is invalid.
 */
export const idPath = (base, id) => {
	const safeId = toPositiveId(id);

	if (null === safeId) {
		return null;
	}

	return `${base}/${encodeURIComponent(safeId)}`;
};

/**
 * RTK Query result returned instead of sending a request for a bad id.
 *
 * @type {{error: {status: number, data: {code: string, message: string}}}}
 */
export const invalidIdResult = {
	error: {
		status: 400,
		data: {
			code: 'disco_invalid_id',
			message: 'Invalid id.',
		},
	},
};
