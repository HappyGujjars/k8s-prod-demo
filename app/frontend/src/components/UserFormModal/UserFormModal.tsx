import { X } from 'lucide-react';
import { useMemo } from 'react';
import { useZodForm } from '../../hooks/useZodForm';
import {
  CreateUserSchema,
  UpdateUserSchema,
  type TCreateUserFormInput,
  type TUpdateUserValues,
  type TUser,
  type TUserRole,
} from '../../types/user.schema';
import styles from './UserFormModal.module.scss';

export interface IUserFormModalProps {
  isOpen: boolean;
  editingUser: TUser | null;
  submitting: boolean;
  errorMessage: string | null;
  onClose: () => void;
  onCreate: (payload: TCreateUserFormInput) => Promise<void>;
  onUpdate: (userId: number, payload: TUpdateUserValues) => Promise<void>;
}

interface IUserModalFormValues {
  name: string;
  email: string;
  password: string;
  role: TUserRole;
  isActive: boolean;
}

export function UserFormModal({
  isOpen,
  editingUser,
  submitting,
  errorMessage,
  onClose,
  onCreate,
  onUpdate,
}: IUserFormModalProps) {
  const initialValues = useMemo<IUserModalFormValues>(
    () =>
      editingUser
        ? {
            name: editingUser.name,
            email: editingUser.email,
            password: '',
            role: editingUser.role,
            isActive: editingUser.isActive,
          }
        : {
            name: '',
            email: '',
            password: '',
            role: 'user',
            isActive: true,
          },
    [editingUser],
  );

  const formik = useZodForm<IUserModalFormValues, unknown>({
    initialValues,
    schema: editingUser ? UpdateUserSchema : CreateUserSchema,
    enableReinitialize: true,
    onSubmit: async (values) => {
      if (editingUser) {
        const parsed = UpdateUserSchema.parse({
          name: values.name,
          email: values.email,
          role: values.role,
          isActive: values.isActive,
        });
        await onUpdate(editingUser.userId, parsed);
        return;
      }

      await onCreate({
        name: values.name,
        email: values.email,
        role: values.role,
        password: values.password,
      });
    },
  });

  if (!isOpen) return null;

  return (
    <div className={styles.modalBackdrop} role="dialog" aria-modal="true">
      <div className={styles.modalPanel}>
        <div className={styles.modalHeader}>
          <div>
            <h2>
              {editingUser ? `Edit User #${editingUser.userId}` : 'Create User'}
            </h2>
            <p className="muted-text">
              {editingUser
                ? 'Updates Postgres record via PUT /users/:id'
                : 'Inserts into Postgres and increments Redis users:total_count'}
            </p>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label="Close modal"
          >
            <X size={18} />
          </button>
        </div>

        <form
          onSubmit={formik.handleSubmit}
          className={styles.formStack}
          noValidate
        >
          {errorMessage && (
            <div className="alert alert-error">{errorMessage}</div>
          )}

          <label className="field">
            <span>Full Name</span>
            <input
              type="text"
              name="name"
              placeholder="Aarav Sharma"
              value={formik.values.name}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
            />
            {formik.touched.name && formik.errors.name && (
              <span className="field-error" role="alert">
                {formik.errors.name}
              </span>
            )}
          </label>

          <label className="field">
            <span>Email Address</span>
            <input
              type="email"
              name="email"
              placeholder="aarav@example.com"
              value={formik.values.email}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
            />
            {formik.touched.email && formik.errors.email && (
              <span className="field-error" role="alert">
                {formik.errors.email}
              </span>
            )}
          </label>

          {!editingUser && (
            <label className="field">
              <span>Password (optional, defaults to Password@123)</span>
              <input
                type="password"
                name="password"
                placeholder="Password@123"
                value={formik.values.password}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
              />
              {formik.touched.password && formik.errors.password && (
                <span className="field-error" role="alert">
                  {formik.errors.password}
                </span>
              )}
            </label>
          )}

          <label className="field">
            <span>Role</span>
            <select
              name="role"
              value={formik.values.role}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
            >
              <option value="user">user</option>
              <option value="admin">admin</option>
            </select>
            {formik.touched.role && formik.errors.role && (
              <span className="field-error" role="alert">
                {formik.errors.role}
              </span>
            )}
          </label>

          {editingUser && (
            <label className={styles.checkboxField}>
              <input
                type="checkbox"
                name="isActive"
                checked={formik.values.isActive}
                onChange={formik.handleChange}
              />
              <span>Active account</span>
            </label>
          )}

          <div className={styles.modalActions}>
            <button
              type="button"
              className="btn btn-ghost"
              onClick={onClose}
              disabled={submitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={submitting}
            >
              {submitting
                ? 'Saving...'
                : editingUser
                  ? 'Save Changes'
                  : 'Create User'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
