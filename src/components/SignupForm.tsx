// Signup form component
// Handles new user registration

import { useState, FormEvent } from 'react';
import { useAuth } from '../context/AuthContext';
import Notification from './Notification';

interface SignupFormProps {
  onSwitchToLogin: () => void;
}

const SignupForm = ({ onSwitchToLogin }: SignupFormProps) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const { signup } = useAuth();

  // Clear form when switching to login (via parent component)
  // This will be handled by resetting state when component unmounts/remounts

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await signup(username, password);
      setShowSuccess(true);
      // Clear form inputs
      setUsername('');
      setPassword('');
      // Redirect to login after showing notification
      setTimeout(() => {
        setShowSuccess(false);
        onSwitchToLogin();
      }, 100);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Signup failed');
      setLoading(false);
    }
  };

  return (
    <>
      {showSuccess && (
        <Notification
          message={`Account created successfully! Welcome, ${username}!`}
          type="success"
          onClose={() => setShowSuccess(false)}
        />
      )}
      <form onSubmit={handleSubmit} className="auth-form">
        <h2>Sign Up</h2>
        {error && <div className="error-message">{error}</div>}
        <div className="form-group">
          <label htmlFor="signup-username">Username</label>
          <input
            id="signup-username"
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
            autoFocus
            placeholder="Choose a username"
            minLength={3}
            maxLength={20}
          />
        </div>
        <div className="form-group">
          <label htmlFor="signup-password">Password</label>
          <input
            id="signup-password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            placeholder="Enter your password"
            minLength={6}
          />
        </div>
        <button type="submit" className="auth-btn" disabled={loading}>
          {loading ? 'Creating account...' : 'Sign Up'}
        </button>
        <p className="auth-switch">
          Already have an account?{' '}
          <button type="button" onClick={onSwitchToLogin} className="link-btn">
            Login
          </button>
        </p>
      </form>
    </>
  );
};

export default SignupForm;

