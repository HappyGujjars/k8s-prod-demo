import { useState } from 'react';
import { LogIn, LogOut, ShieldCheck, UserPlus } from 'lucide-react';
import { useZodForm } from '../../hooks/useZodForm';
import {
  LoginSchema,
  RegisterSchema,
  type TLoginValues,
  type TRegisterValues,
} from '../../types/auth.schema';
import type { TUser } from '../../types/user.schema';
import styles from './AuthPanel.module.scss';

export interface IAuthPanelProps {
  currentUser: TUser | null;
  hasToken: boolean;
  submitting: boolean;
  errorMessage: string | null;
  onLogin: (payload: TLoginValues) => Promise<void>;
  onRegister: (payload: TRegisterValues) => Promise<void>;
  onLogout: () => void;
}

export function AuthPanel({
  currentUser,
  hasToken,
  submitting,
  errorMessage,
  onLogin,
  onRegister,
  onLogout,
}: IAuthPanelProps) {
  const [mode, setMode] = useState<'login' | 'register'>('login');

  const loginForm = useZodForm<TLoginValues>({
    initialValues: { email: '', password: '' },
    schema: LoginSchema,
    onSubmit: async (values) => {
      await onLogin(LoginSchema.parse(values));
    },
  });

  const registerForm = useZodForm<TRegisterValues>({
    initialValues: { name: '', email: '', password: '', role: 'admin' },
    schema: RegisterSchema,
    onSubmit: async (values) => {
      await onRegister(RegisterSchema.parse(values));
    },
  });

  if (hasToken) {
    return (
      <section className={`card ${styles.authCard} ${styles.authActive}`}>
        <div className={styles.authSessionRow}>
          <div className={styles.authSessionInfo}>
            <div className={`badge ${styles.badgeAuth}`}>
              <ShieldCheck size={14} />
              <span>Bearer JWT Active</span>
            </div>
            <div className={styles.authUserLine}>
              <strong>{currentUser?.name ?? 'Authenticated User'}</strong>
              {currentUser?.email && (
                <span className="mono text-muted">{currentUser.email}</span>
              )}
              {currentUser?.role && (
                <span
                  className={`role-badge ${
                    currentUser.role === 'admin' ? 'role-admin' : 'role-user'
                  }`}
                >
                  role: {currentUser.role}
                </span>
              )}
            </div>
            <p className="muted-text">
              Every <code>/users</code> and <code>/userCount</code> call sends{' '}
              <code>Authorization: Bearer &lt;jwt&gt;</code>
            </p>
          </div>

          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={onLogout}
          >
            <LogOut size={14} />
            <span>Logout</span>
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className={`card ${styles.authCard}`}>
      <div className={styles.authHeader}>
        <div>
          <h2>Authenticate to Get RS256 JWT</h2>
          <p className="muted-text">
            Login via <code>POST /auth/login</code> or register via{' '}
            <code>POST /auth/register</code> to authorize API calls
          </p>
        </div>

        <div className={styles.tabGroup}>
          <button
            type="button"
            className={`${styles.tabBtn} ${mode === 'login' ? styles.tabActive : ''}`}
            onClick={() => setMode('login')}
          >
            <LogIn size={14} />
            <span>Login</span>
          </button>
          <button
            type="button"
            className={`${styles.tabBtn} ${mode === 'register' ? styles.tabActive : ''}`}
            onClick={() => setMode('register')}
          >
            <UserPlus size={14} />
            <span>Register</span>
          </button>
        </div>
      </div>

      {errorMessage && <div className="alert alert-error">{errorMessage}</div>}

      {mode === 'login' ? (
        <form
          onSubmit={loginForm.handleSubmit}
          className={styles.authFormGrid}
          noValidate
        >
          <label className="field">
            <span>Email</span>
            <input
              type="email"
              name="email"
              placeholder="admin@example.com"
              value={loginForm.values.email}
              onChange={loginForm.handleChange}
              onBlur={loginForm.handleBlur}
            />
            {loginForm.touched.email && loginForm.errors.email && (
              <span className="field-error" role="alert">
                {loginForm.errors.email}
              </span>
            )}
          </label>

          <label className="field">
            <span>Password</span>
            <input
              type="password"
              name="password"
              placeholder="Password@123"
              value={loginForm.values.password}
              onChange={loginForm.handleChange}
              onBlur={loginForm.handleBlur}
            />
            {loginForm.touched.password && loginForm.errors.password && (
              <span className="field-error" role="alert">
                {loginForm.errors.password}
              </span>
            )}
          </label>

          <div className={styles.authSubmitCell}>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={submitting}
            >
              {submitting ? 'Authenticating...' : 'Login & Get JWT'}
            </button>
          </div>
        </form>
      ) : (
        <form
          onSubmit={registerForm.handleSubmit}
          className={styles.authFormGrid}
          noValidate
        >
          <label className="field">
            <span>Full Name</span>
            <input
              type="text"
              name="name"
              placeholder="Aarav Admin"
              value={registerForm.values.name}
              onChange={registerForm.handleChange}
              onBlur={registerForm.handleBlur}
            />
            {registerForm.touched.name && registerForm.errors.name && (
              <span className="field-error" role="alert">
                {registerForm.errors.name}
              </span>
            )}
          </label>

          <label className="field">
            <span>Email</span>
            <input
              type="email"
              name="email"
              placeholder="admin@example.com"
              value={registerForm.values.email}
              onChange={registerForm.handleChange}
              onBlur={registerForm.handleBlur}
            />
            {registerForm.touched.email && registerForm.errors.email && (
              <span className="field-error" role="alert">
                {registerForm.errors.email}
              </span>
            )}
          </label>

          <label className="field">
            <span>Password</span>
            <input
              type="password"
              name="password"
              placeholder="Password@123"
              value={registerForm.values.password}
              onChange={registerForm.handleChange}
              onBlur={registerForm.handleBlur}
            />
            {registerForm.touched.password && registerForm.errors.password && (
              <span className="field-error" role="alert">
                {registerForm.errors.password}
              </span>
            )}
          </label>

          <label className="field">
            <span>Role</span>
            <select
              name="role"
              value={registerForm.values.role}
              onChange={registerForm.handleChange}
              onBlur={registerForm.handleBlur}
            >
              <option value="admin">admin</option>
              <option value="user">user</option>
            </select>
            {registerForm.touched.role && registerForm.errors.role && (
              <span className="field-error" role="alert">
                {registerForm.errors.role}
              </span>
            )}
          </label>

          <div className={styles.authSubmitCell}>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={submitting}
            >
              {submitting ? 'Authenticating...' : 'Register & Get JWT'}
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
