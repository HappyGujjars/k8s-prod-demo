import {
  AuthTokenEnvelopeSchema,
  LoginSchema,
  RegisterSchema,
  type TAuthTokenData,
  type TLoginValues,
  type TRegisterValues,
} from '../types/auth.schema';
import { UserEnvelopeSchema, type TUser } from '../types/user.schema';
import { API_URLS } from './apiUrls';
import { baseApi } from './baseApi';

export const authApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    login: builder.mutation<TAuthTokenData, TLoginValues>({
      query: (credentials) => ({
        url: API_URLS.AUTH.LOGIN,
        method: 'POST',
        data: LoginSchema.parse(credentials),
      }),
      transformResponse: (response: unknown): TAuthTokenData =>
        AuthTokenEnvelopeSchema.parse(response).data,
      invalidatesTags: ['Profile', 'Users', 'UserCount'],
    }),

    register: builder.mutation<TAuthTokenData, TRegisterValues>({
      query: (payload) => ({
        url: API_URLS.AUTH.REGISTER,
        method: 'POST',
        data: RegisterSchema.parse(payload),
      }),
      transformResponse: (response: unknown): TAuthTokenData =>
        AuthTokenEnvelopeSchema.parse(response).data,
      invalidatesTags: ['Profile', 'Users', 'UserCount'],
    }),

    getProfile: builder.query<TUser, void>({
      query: () => ({
        url: API_URLS.AUTH.ME,
        method: 'GET',
      }),
      transformResponse: (response: unknown): TUser =>
        UserEnvelopeSchema.parse(response).data,
      providesTags: ['Profile'],
    }),
  }),
});

export const {
  useLoginMutation,
  useRegisterMutation,
  useGetProfileQuery,
} = authApi;
