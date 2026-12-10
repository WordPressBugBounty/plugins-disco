import { idPath, invalidIdResult } from '../../../Main/utilities/restPath';
import { analyticsApi } from '../api/analyticsApi';

export const customersApi = analyticsApi.injectEndpoints({
	endpoints: (builder) => ({
		// GET /analytics/customers
		getCustomers: builder.query({
			query: ({
				date_from,
				date_to,
				search,
				sort_by = 'total_spent',
				order = 'asc',
				campaign_id,
				order_id,
				page = 1,
				limit = 10,
			} = {}) => ({
				url: '/customers',
				params: { date_from, date_to, search, sort_by, order, campaign_id, order_id, page, limit },
			}),
		}),

		// GET /analytics/customers/{id}
		getCustomer: builder.query({
			queryFn: ({ id, date_from, date_to }, api, extraOptions, fetchWithBQ) => {
				const url = idPath('/customers', id);

				return url
					? fetchWithBQ({ url, params: { date_from, date_to } })
					: invalidIdResult;
			},
		}),
	}),
});

export const {
	useGetCustomersQuery,
	useGetCustomerQuery,
} = customersApi;
