import { idPath, invalidIdResult } from '../../utilities/restPath';
import { apiSlice } from './../api/apiSlice';

export const campaignsApi = apiSlice.injectEndpoints({
	endpoints: (builder) => ({
		getCampaigns: builder.query({
			queryFn: async (arg, api, extraOptions, fetchWithBQ) => {
				const result = await fetchWithBQ('campaigns');

				// the REST API responds 404 when no campaign exists yet
				if (
					result.error?.data?.code === 'rest_campaign_not_available'
				) {
					return { data: [] };
				}

				if (result.error) {
					return { error: result.error };
				}

				return {
					data: Array.isArray(result.data)
						? result.data.sort(
								(a, b) =>
									Number(b.priority) - Number(a.priority)
						  )
						: [],
				};
			},
			providesTags: ['Campaigns'],
		}),
		getCampaign: builder.query({
			queryFn: (id, api, extraOptions, fetchWithBQ) => {
				const url = idPath('campaigns', id);

				return url ? fetchWithBQ(url) : invalidIdResult;
			},
			providesTags: ['Campaign'],
		}),
		addCampaign: builder.mutation({
			query: (data) => ({
				url: 'campaigns',
				method: 'POST',
				body: data,
			}),
			invalidatesTags: ['Campaigns'],
		}),
		deleteCampaign: builder.mutation({
			queryFn: (id, api, extraOptions, fetchWithBQ) => {
				const url = idPath('campaigns', id);

				return url
					? fetchWithBQ({ url, method: 'DELETE' })
					: invalidIdResult;
			},
			invalidatesTags: ['Campaigns'],
		}),
		patchCampaign: builder.mutation({
			queryFn: ({ id, data }, api, extraOptions, fetchWithBQ) => {
				const url = idPath('campaigns', id);

				return url
					? fetchWithBQ({ url, method: 'PATCH', body: data })
					: invalidIdResult;
			},
			invalidatesTags: ['Campaigns'],
		}),
		updateCampaign: builder.mutation({
			queryFn: ({ id, data }, api, extraOptions, fetchWithBQ) => {
				const url = idPath('campaigns', id);

				return url
					? fetchWithBQ({ url, method: 'PUT', body: data })
					: invalidIdResult;
			},
			invalidatesTags: ['Campaigns', 'Campaign'],
		}),
	}),
});

export const {
	useGetCampaignsQuery,
	useGetCampaignQuery,
	useAddCampaignMutation,
	useDeleteCampaignMutation,
	usePatchCampaignMutation,
	useUpdateCampaignMutation,
} = campaignsApi;
