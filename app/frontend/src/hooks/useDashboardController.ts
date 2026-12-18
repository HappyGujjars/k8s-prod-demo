import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { DEFAULT_PAGE_SIZE } from '../constants/app.constants';
import {
  useGetProfileQuery,
  useLoginMutation,
  useRegisterMutation,
} from '../services/authApi';
import {
  useCreateUserMutation,
  useDeleteUserMutation,
  useGetHealthQuery,
  useGetUserCountQuery,
  useGetUsersQuery,
  useUpdateUserMutation,
} from '../services/usersApi';
import {
  clearSession,
  setApiBaseUrl,
  setBearerToken,
  setCurrentUser,
} from '../store/authSlice';
import type { TLoginValues, TRegisterValues } from '../types/auth.schema';
import type {
  TCreateUserFormInput,
  TUpdateUserValues,
  TUser,
} from '../types/user.schema';
import { extractApiErrorMessage } from '../utils/error.utils';
import { useAppDispatch, useAppSelector } from './useAppStore';

export function useDashboardController() {
  const dispatch = useAppDispatch();
  const { apiBaseUrl, bearerToken, currentUser } = useAppSelector(
    (state) => state.auth,
  );
  const traces = useAppSelector((state) => state.inspector.traces);

  const [page, setPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<TUser | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [modalError, setModalError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const hasToken = bearerToken.trim().length > 0;

  const healthQuery = useGetHealthQuery();
  const usersQuery = useGetUsersQuery(
    { page, limit: DEFAULT_PAGE_SIZE },
    { skip: !hasToken },
  );
  const countQuery = useGetUserCountQuery(undefined, { skip: !hasToken });
  const profileQuery = useGetProfileQuery(undefined, {
    skip: !hasToken || Boolean(currentUser),
  });

  const [loginMutation, loginState] = useLoginMutation();
  const [registerMutation, registerState] = useRegisterMutation();
  const [createUserMutation, createState] = useCreateUserMutation();
  const [updateUserMutation, updateState] = useUpdateUserMutation();
  const [deleteUserMutation] = useDeleteUserMutation();

  useEffect(() => {
    if (profileQuery.data && !currentUser) {
      dispatch(setCurrentUser(profileQuery.data));
    }
  }, [profileQuery.data, currentUser, dispatch]);

  const queryError = hasToken
    ? usersQuery.error
      ? extractApiErrorMessage(usersQuery.error, 'Failed to load users')
      : countQuery.error
        ? extractApiErrorMessage(countQuery.error, 'Failed to load userCount')
        : null
    : null;
  const bannerError = actionError ?? queryError;

  const handleLogin = useCallback(
    async (values: TLoginValues): Promise<void> => {
      setAuthError(null);
      setActionError(null);
      try {
        const res = await loginMutation(values).unwrap();
        dispatch(setBearerToken(res.accessToken));
        dispatch(setCurrentUser(res.user));
        toast.success(`Signed in as ${res.user.name}`);
      } catch (err) {
        const message = extractApiErrorMessage(err, 'Login failed');
        setAuthError(message);
        toast.error(message);
      }
    },
    [dispatch, loginMutation],
  );

  const handleRegister = useCallback(
    async (values: TRegisterValues): Promise<void> => {
      setAuthError(null);
      setActionError(null);
      try {
        const res = await registerMutation(values).unwrap();
        dispatch(setBearerToken(res.accessToken));
        dispatch(setCurrentUser(res.user));
        toast.success(`Registered ${res.user.name} & issued JWT`);
      } catch (err) {
        const message = extractApiErrorMessage(err, 'Registration failed');
        setAuthError(message);
        toast.error(message);
      }
    },
    [dispatch, registerMutation],
  );

  const handleLogout = useCallback((): void => {
    dispatch(clearSession());
    setActionError(null);
    setAuthError(null);
    toast.info('Session cleared');
  }, [dispatch]);

  const handleCreateUser = useCallback(
    async (values: TCreateUserFormInput): Promise<void> => {
      setModalError(null);
      try {
        const created = await createUserMutation(values).unwrap();
        setModalOpen(false);
        setPage(1);
        toast.success(`Created user ${created.name}`);
      } catch (err) {
        const message = extractApiErrorMessage(err, 'Failed to create user');
        setModalError(message);
        toast.error(message);
      }
    },
    [createUserMutation],
  );

  const handleUpdateUser = useCallback(
    async (userId: number, values: TUpdateUserValues): Promise<void> => {
      setModalError(null);
      try {
        const updated = await updateUserMutation({
          userId,
          payload: values,
        }).unwrap();
        setModalOpen(false);
        setEditingUser(null);
        toast.success(`Updated user ${updated.name}`);
      } catch (err) {
        const message = extractApiErrorMessage(err, 'Failed to update user');
        setModalError(message);
        toast.error(message);
      }
    },
    [updateUserMutation],
  );

  const handleDeleteUser = useCallback(
    async (user: TUser): Promise<void> => {
      setDeletingId(user.userId);
      setActionError(null);
      try {
        await deleteUserMutation(user.userId).unwrap();
        toast.success(`Deleted user ${user.name}`);
      } catch (err) {
        const message = extractApiErrorMessage(err, 'Failed to delete user');
        setActionError(message);
        toast.error(message);
      } finally {
        setDeletingId(null);
      }
    },
    [deleteUserMutation],
  );

  const openCreateModal = useCallback((): void => {
    setEditingUser(null);
    setModalError(null);
    setModalOpen(true);
  }, []);

  const openEditModal = useCallback((user: TUser): void => {
    setEditingUser(user);
    setModalError(null);
    setModalOpen(true);
  }, []);

  const closeModal = useCallback((): void => {
    setModalOpen(false);
    setEditingUser(null);
    setModalError(null);
  }, []);

  const refreshAll = useCallback((): void => {
    void healthQuery.refetch();
    if (hasToken) {
      void usersQuery.refetch();
      void countQuery.refetch();
    }
  }, [countQuery, hasToken, healthQuery, usersQuery]);

  const healthData = healthQuery.isError
    ? { status: 'degraded' as const, postgres: 'down' as const, redis: 'down' as const }
    : (healthQuery.data ?? null);

  return {
    apiBaseUrl,
    bearerToken,
    currentUser,
    hasToken,
    traces,
    users: hasToken ? (usersQuery.data?.users ?? []) : [],
    meta: hasToken ? (usersQuery.data?.meta ?? null) : null,
    countData: hasToken ? (countQuery.data ?? null) : null,
    health: healthData,
    loadingUsers: usersQuery.isFetching,
    loadingCount: countQuery.isFetching,
    authSubmitting: loginState.isLoading || registerState.isLoading,
    submitting: createState.isLoading || updateState.isLoading,
    deletingId,
    authError,
    bannerError,
    modalError,
    modalOpen,
    editingUser,
    setPage,
    onApiBaseUrlChange: (value: string) => dispatch(setApiBaseUrl(value)),
    onBearerTokenChange: (value: string) => dispatch(setBearerToken(value)),
    onCheckHealth: () => void healthQuery.refetch(),
    onRefreshCount: () => void countQuery.refetch(),
    onRefreshAll: refreshAll,
    onLogin: handleLogin,
    onRegister: handleRegister,
    onLogout: handleLogout,
    onCreateUser: handleCreateUser,
    onUpdateUser: handleUpdateUser,
    onDeleteUser: handleDeleteUser,
    openCreateModal,
    openEditModal,
    closeModal,
  };
}
