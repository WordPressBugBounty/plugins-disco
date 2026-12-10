import { apiSlice } from '../api/apiSlice';
import { idPath, invalidIdResult } from '../../utilities/restPath';

export const imageUploadApi = apiSlice.injectEndpoints({
	endpoints: (builder) => ({
		uploadImage: builder.mutation({
			query: ({ file, type }) => {
				const formData = new FormData();
				formData.append('image', file);
				formData.append('type', type);
				return {
					url: 'image-upload',
					method: 'POST',
					body: formData,
				};
			},
			invalidatesTags: (result, error, { type }) => [
				{ type: 'UploadedImages', id: type },
			],
		}),
		deleteImage: builder.mutation({
			queryFn: (id, api, extraOptions, fetchWithBQ) => {
				const url = idPath('image-upload', id);

				return url
					? fetchWithBQ({ url, method: 'DELETE' })
					: invalidIdResult;
			},
			invalidatesTags: ['UploadedImages'],
		}),
		getUploadedImages: builder.query({
			query: (type) => `image-upload/${encodeURIComponent(type)}`,
			providesTags: (result, error, type) => [
				{ type: 'UploadedImages', id: type },
			],
		}),
	}),
});

export const {
	useUploadImageMutation,
	useDeleteImageMutation,
	useGetUploadedImagesQuery,
} = imageUploadApi;
