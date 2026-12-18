import {
  CreateUserSchema,
  DeleteUserEnvelopeSchema,
  HealthEnvelopeSchema,
  PaginatedUsersEnvelopeSchema,
  UpdateUserSchema,
  UserCountEnvelopeSchema,
  UserEnvelopeSchema,
  type TCreateUserFormInput,
  type TDeleteUserData,
  type THealthData,
  type TPaginatedUsersResponse,
  type TUpdateUserValues,
  type TUser,
  type TUserCountData,
} from '../types/user.schema';
import { API_URLS } from './apiUrls';
import { baseApi } from './baseApi';

export interface IGetUsersParams {
  page: number;
  limit: number;
}

export interface IUpdateUserRequest {
  userId: number;
  payload: TUpdateUserValues;
}

export const usersApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getUsers: builder.query<TPaginatedUsersResponse, IGetUsersParams>({
      query: ({ page, limit }) => ({
        url: API_URLS.USERS.LIST,
        method: 'GET',
        params: { page, limit },
      }),
      transformResponse: (response: unknown): TPaginatedUsersResponse => {
        const parsed = PaginatedUsersEnvelopeSchema.parse(response);
        return { users: parsed.data, meta: parsed.meta };
      },
      providesTags: ['Users'],
    }),

    getUserCount: builder.query<TUserCountData, void>({
      query: () => ({
        url: API_URLS.USERS.COUNT,
        method: 'GET',
      }),
      transformResponse: (response: unknown): TUserCountData =>
        UserCountEnvelopeSchema.parse(response).data,
      providesTags: ['UserCount'],
    }),

    createUser: builder.mutation<TUser, TCreateUserFormInput>({
      query: (payload) => ({
        url: API_URLS.USERS.CREATE,
        method: 'POST',
        data: CreateUserSchema.parse(payload),
      }),
      transformResponse: (response: unknown): TUser =>
        UserEnvelopeSchema.parse(response).data,
      invalidatesTags: ['Users', 'UserCount'],
    }),

    updateUser: builder.mutation<TUser, IUpdateUserRequest>({
      query: ({ userId, payload }) => ({
        url: API_URLS.USERS.BY_ID(userId),
        method: 'PUT',
        data: UpdateUserSchema.parse(payload),
      }),
      transformResponse: (response: unknown): TUser =>
        UserEnvelopeSchema.parse(response).data,
      invalidatesTags: ['Users'],
    }),

    deleteUser: builder.mutation<TDeleteUserData, number>({
      query: (userId) => ({
        url: API_URLS.USERS.BY_ID(userId),
        method: 'DELETE',
      }),
      transformResponse: (response: unknown): TDeleteUserData =>
        DeleteUserEnvelopeSchema.parse(response).data,
      invalidatesTags: ['Users', 'UserCount'],
    }),

    getHealth: builder.query<THealthData, void>({
      query: () => ({
        url: API_URLS.HEALTH.CHECK,
        method: 'GET',
      }),
      transformResponse: (response: unknown): THealthData =>
        HealthEnvelopeSchema.parse(response).data,
      providesTags: ['Health'],
    }),
  }),
});

export const {
  useGetUsersQuery,
  useGetUserCountQuery,
  useCreateUserMutation,
  useUpdateUserMutation,
  useDeleteUserMutation,
  useGetHealthQuery,
} = usersApi;
