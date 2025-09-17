import React, { useState, useEffect } from 'react';
import { Eye, EyeOff, User, Lock, Shield, AlertCircle, Train, ArrowRight } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import './login.css';

const TrainWiseLogin: React.FC = () => {
  const { login } = useAuth();
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    rememberMe: false
  });
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Trigger entrance animation
    const timer = setTimeout(() => {
      setIsVisible(true);
    }, 100);
    return () => clearTimeout(timer);
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    
    // Email validation
    if (!formData.email) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }
    
    // Password validation
    if (!formData.password) {
      newErrors.password = 'Password is required';
    }
    
    return newErrors;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    if (e) {
      e.preventDefault();
    }
    
    const newErrors = validateForm();
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }
    
    setIsLoading(true);
    setErrors({});
    
    try {
      const success = await login(formData.email, formData.password);
      
      if (!success) {
        setErrors({ general: 'Invalid email or password. Please try again.' });
      }
    } catch (error: any) {
      console.error('Login error:', error);
      setErrors({ general: 'Login failed. Please try again.' });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={`login-container ${isVisible ? 'visible' : ''}`}>
      {/* Background Video */}
      <div className="video-background">
        <video 
          autoPlay 
          muted 
          loop 
          playsInline
          className="background-video"
        >
          <source src="/train_bg.mp4" type="video/mp4" />
          Your browser does not support the video tag.
        </video>
        <div className="video-overlay"></div>
      </div>

      {/* Animated Background Elements */}
      <div className="bg-elements">
        <div className="floating-element element-1"></div>
        <div className="floating-element element-2"></div>
        <div className="floating-element element-3"></div>
        <div className="grid-overlay"></div>
      </div>

      {/* Main Content */}
      <div className={`main-content ${isVisible ? 'visible' : ''}`}>
        
        {/* Header Section */}
        <div className="header-section">
          <div className="logo-container">
            <Train className="logo-icon" />
            <h1 className="main-title">
              Train<span className="brand-accent">Wise</span>
            </h1>
          </div>
          <div className="title-divider"></div>
          <h2 className="subtitle">Railway Management System</h2>
          <p className="tagline">Secure Access Portal</p>
        </div>

        {/* Login Form */}
        <div className="login-form-container">
          <div className="form-glow"></div>
          <form className="login-form" onSubmit={handleSubmit}>
            
            {/* General Error */}
            {errors.general && (
              <div className="error-alert">
                <AlertCircle className="error-icon" />
                {errors.general}
              </div>
            )}

            {/* Email Field */}
            <div className="input-group">
              <div className="input-container">
                <User className="input-icon" />
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  className={`form-input ${errors.email ? 'error' : ''}`}
                  placeholder="Enter your email address"
                  autoComplete="email"
                  required
                />
              </div>
              {errors.email && (
                <div className="field-error">
                  <AlertCircle className="field-error-icon" />
                  {errors.email}
                </div>
              )}
            </div>

            {/* Password Field */}
            <div className="input-group">
              <div className="input-container">
                <Lock className="input-icon" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  className={`form-input ${errors.password ? 'error' : ''}`}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="password-toggle"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff /> : <Eye />}
                </button>
              </div>
              {errors.password && (
                <div className="field-error">
                  <AlertCircle className="field-error-icon" />
                  {errors.password}
                </div>
              )}
            </div>

            {/* Remember Me Checkbox */}
            <div className="form-options">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  name="rememberMe"
                  checked={formData.rememberMe}
                  onChange={handleInputChange}
                  className="checkbox-input"
                />
                <span className="checkbox-custom"></span>
                Remember me
              </label>
              <button type="button" className="forgot-link">
                Forgot Password?
              </button>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className={`submit-button ${isLoading ? 'loading' : ''}`}
            >
              <div className="button-content">
                {isLoading ? (
                  <>
                    <div className="spinner"></div>
                    Authenticating...
                  </>
                ) : (
                  <>
                    <Shield className="button-icon" />
                    Sign In
                    <ArrowRight className="button-arrow" />
                  </>
                )}
              </div>
              <div className="button-shine"></div>
            </button>


          </form>
        </div>

      </div>
    </div>
  );
};

export default TrainWiseLogin;
