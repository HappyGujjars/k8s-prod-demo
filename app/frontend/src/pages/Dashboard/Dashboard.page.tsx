import { Plus, RefreshCw, Users } from 'lucide-react';
import { ApiInspectorPanel } from '../../components/ApiInspectorPanel';
import { AuthPanel } from '../../components/AuthPanel';
import { RedisCountCard } from '../../components/RedisCountCard';
import { UserFormModal } from '../../components/UserFormModal';
import { UserTable } from '../../components/UserTable';
import { APP_METADATA } from '../../constants/routes.constants';
import { useDashboardController } from '../../hooks/useDashboardController';
import styles from './Dashboard.module.scss';

export function DashboardPage() {
  const controller = useDashboardController();

  return (
    <div className={styles.appShell}>
      <header className={styles.topBar}>
        <div className={styles.brand}>
          <div className={styles.brandIcon}>
            <Users size={20} />
          </div>
          <div>
            <h1>{APP_METADATA.TITLE}</h1>
            <p className="muted-text">
              NestJS + Postgres CRUD + Redis <code>/userCount</code> + RS256
              Bearer JWT
            </p>
          </div>
        </div>

        <div className="action-group">
          <button
            type="button"
            className="btn btn-ghost"
            onClick={controller.onRefreshAll}
          >
            <RefreshCw size={15} />
            <span>Sync All</span>
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={controller.openCreateModal}
          >
            <Plus size={16} />
            <span>New User</span>
          </button>
        </div>
      </header>

      {controller.bannerError && (
        <div className={`alert alert-error ${styles.bannerAlert}`}>
          {controller.bannerError}
        </div>
      )}

      <main className={styles.mainGrid}>
        <AuthPanel
          currentUser={controller.currentUser}
          hasToken={controller.hasToken}
          submitting={controller.authSubmitting}
          errorMessage={controller.authError}
          onLogin={controller.onLogin}
          onRegister={controller.onRegister}
          onLogout={controller.onLogout}
        />

        <div className={styles.topCards}>
          <RedisCountCard
            countData={controller.countData}
            loading={controller.loadingCount}
            onRefresh={controller.onRefreshCount}
          />
          <ApiInspectorPanel
            apiBaseUrl={controller.apiBaseUrl}
            bearerToken={controller.bearerToken}
            health={controller.health}
            traces={controller.traces}
            onApiBaseUrlChange={controller.onApiBaseUrlChange}
            onBearerTokenChange={controller.onBearerTokenChange}
            onCheckHealth={controller.onCheckHealth}
          />
        </div>

        <UserTable
          users={controller.users}
          meta={controller.meta}
          loading={controller.loadingUsers}
          deletingId={controller.deletingId}
          onEdit={controller.openEditModal}
          onDelete={(user) => void controller.onDeleteUser(user)}
          onPageChange={controller.setPage}
        />
      </main>

      <UserFormModal
        isOpen={controller.modalOpen}
        editingUser={controller.editingUser}
        submitting={controller.submitting}
        errorMessage={controller.modalError}
        onClose={controller.closeModal}
        onCreate={controller.onCreateUser}
        onUpdate={controller.onUpdateUser}
      />
    </div>
  );
}
