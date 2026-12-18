import { ChevronLeft, ChevronRight, Pencil, Trash2 } from 'lucide-react';
import type { TPaginationMeta, TUser } from '../../types/user.schema';
import { formatDateTime } from '../../utils/date.utils';
import styles from './UserTable.module.scss';

export interface IUserTableProps {
  users: TUser[];
  meta: TPaginationMeta | null;
  loading: boolean;
  deletingId: number | null;
  onEdit: (user: TUser) => void;
  onDelete: (user: TUser) => void;
  onPageChange: (nextPage: number) => void;
}

export function UserTable({
  users,
  meta,
  loading,
  deletingId,
  onEdit,
  onDelete,
  onPageChange,
}: IUserTableProps) {
  return (
    <section className="card">
      <div className={styles.tableHeader}>
        <div>
          <h2>Postgres Users</h2>
          <p className="muted-text">
            Paginated records from <code>GET /users</code>
          </p>
        </div>
        {meta && (
          <span className="pill-neutral">
            Total in DB: <strong>{meta.total}</strong>
          </span>
        )}
      </div>

      <div className={styles.tableScroll}>
        <table className={styles.userTable}>
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Status</th>
              <th>Created</th>
              <th className={styles.actionsCol}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading && users.length === 0 ? (
              <tr>
                <td colSpan={7} className={styles.emptyCell}>
                  Loading users...
                </td>
              </tr>
            ) : users.length === 0 ? (
              <tr>
                <td colSpan={7} className={styles.emptyCell}>
                  No users found yet. Click <strong>New User</strong> to create
                  one in Postgres and increment Redis.
                </td>
              </tr>
            ) : (
              users.map((user) => (
                <tr key={user.userId}>
                  <td className="mono">#{user.userId}</td>
                  <td className="font-medium">{user.name}</td>
                  <td className="mono text-muted">{user.email}</td>
                  <td>
                    <span
                      className={`role-badge ${
                        user.role === 'admin' ? 'role-admin' : 'role-user'
                      }`}
                    >
                      {user.role}
                    </span>
                  </td>
                  <td>
                    <span
                      className={`${styles.statusDot} ${
                        user.isActive
                          ? styles.statusActive
                          : styles.statusInactive
                      }`}
                    >
                      {user.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="mono text-muted">
                    {formatDateTime(user.createdAt)}
                  </td>
                  <td className={styles.actionsCol}>
                    <div className="action-group">
                      <button
                        type="button"
                        className="icon-btn"
                        title="Edit user"
                        onClick={() => onEdit(user)}
                      >
                        <Pencil size={15} />
                      </button>
                      <button
                        type="button"
                        className="icon-btn icon-btn-danger"
                        title="Delete user"
                        disabled={deletingId === user.userId}
                        onClick={() => onDelete(user)}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {meta && (
        <div className={styles.paginationBar}>
          <span className="muted-text">
            Page {meta.page} of {meta.totalPages}
          </span>
          <div className="action-group">
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              disabled={meta.page <= 1 || loading}
              onClick={() => onPageChange(meta.page - 1)}
            >
              <ChevronLeft size={14} />
              <span>Prev</span>
            </button>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              disabled={meta.page >= meta.totalPages || loading}
              onClick={() => onPageChange(meta.page + 1)}
            >
              <span>Next</span>
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
