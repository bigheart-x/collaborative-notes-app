// Auth page - login/signup

import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import LoginForm from '../components/LoginForm';
import SignupForm from '../components/SignupForm';

const AuthPage = () => {
  const [isLogin, setIsLogin] = useState(true);
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  // Redirect to home if already authenticated
  useEffect(() => {
    if (isAuthenticated) {
      navigate('/', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  // Reset to login when switching from signup
  const handleSwitchToLogin = () => {
    setIsLogin(true);
  };

  const handleSwitchToSignup = () => {
    setIsLogin(false);
  };

  if (isAuthenticated) {
    return null; // Will redirect
  }

  return (
    <div className="auth-page">
      <div className="auth-container">
        {isLogin ? (
          <LoginForm key="login" onSwitchToSignup={handleSwitchToSignup} />
        ) : (
          <SignupForm key="signup" onSwitchToLogin={handleSwitchToLogin} />
        )}
      </div>
    </div>
  );
};

export default AuthPage;

