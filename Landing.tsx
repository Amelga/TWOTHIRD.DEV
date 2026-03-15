import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Github, Chrome, ArrowRight, ShieldCheck, Mail, Lock } from 'lucide-react';
import Logo from './src/components/Logo';
import './pages/landing.css';
import { supabase } from './services/supabaseClient';
import ThemeToggle from './src/components/ThemeToggle';


/**
 * Landing Page with Supabase Authentication
 * 
 * REQUIRED SUPABASE CONFIGURATION:
 * 
 * 1. Go to Supabase Dashboard > Authentication > URL Configuration
 * 
 * 2. Set:
 *    - Site URL: http://localhost:3000 (development) or your domain (production)
 *    - Redirect URLs:
 *      * http://localhost:3000/#/auth/callback (development)
 *      * https://yourdomain.com/#/auth/callback (production)
 * 
 * 3. This ensures OAuth and magic links redirect to /auth/callback,
 *    which properly exchanges the session before routing to /dashboard.
 * 
 * Without this configuration, OAuth callbacks will not work correctly.
 */
const Landing: React.FC = () => {
    const navigate = useNavigate();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [isSignUp, setIsSignUp] = useState(false);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [checkingSession, setCheckingSession] = useState(true);

    const handleOAuth = async (provider: 'google' | 'github') => {
        if (loading) return;
        setLoading(true);
        setError(null);
        try {
            // Use a clean redirect URL. HashRouter needs the /#/ prefix for the callback route.
            const redirectUrl = `${window.location.origin}/#/auth/callback`;
            console.log(`[Landing] Initiating ${provider} OAuth. Redirect URL:`, redirectUrl);

            const { error } = await supabase.auth.signInWithOAuth({
                provider,
                options: {
                    redirectTo: redirectUrl,
                    queryParams: provider === 'google' ? { 
                        prompt: 'select_account',
                        access_type: 'offline' 
                    } : undefined
                }
            });

            if (error) throw error;
        } catch (err: any) {
            console.error(`[Landing] ${provider} sign-in error:`, err.message);
            
            // Special handling for common Google 403 / Access Denied issues
            const errorMessage = err.message || '';
            if (errorMessage.includes('403') || errorMessage.includes('access_denied') || errorMessage.includes('not_allowed')) {
                setError('Access Denied (403): Google is blocking this request. \n\nFIX: Go to Google Cloud Console > OAuth Consent Screen and add your email to "Test Users", or set the app to "External".');
            } else {
                setError(err.message || `${provider} sign-in failed. Please check your connection.`);
            }
        } finally {
            setLoading(false);
        }
    };

    const handleEmailAuth = async (e: React.FormEvent) => {
        e.preventDefault();
        if (loading) return;

        if (!email || !email.includes('@')) {
            setError('Please enter a valid email address');
            return;
        }

        if (password.length < 6) {
            setError('Password must be at least 6 characters');
            return;
        }

        setLoading(true);
        setError(null);
        setMessage(null);

        try {
            if (isSignUp) {
                const { data, error } = await supabase.auth.signUp({
                    email,
                    password,
                    options: {
                        emailRedirectTo: `${window.location.origin}/#/auth/callback`
                    }
                });

                if (error) throw error;

                if (data?.user?.identities?.length === 0) {
                    setError('This email is already registered. Please sign in instead.');
                } else {
                    setMessage('✓ Account created! Please check your email for verification.');
                }
            } else {
                const { error } = await supabase.auth.signInWithPassword({
                    email,
                    password
                });

                if (error) throw error;
                navigate('/dashboard');
            }
        } catch (err: any) {
            console.error('[Landing] Auth error:', err.message);
            setError(err.message || 'Authentication failed.');
        } finally {
            setLoading(false);
        }
    };

    // Redirect if user already signed in, and listen for future auth changes
    useEffect(() => {
        let mounted = true;

        // Check for OAuth errors in hash (HashRouter fallback)
        const hash = window.location.hash;
        if (hash.includes('error=') || hash.includes('error_code=')) {
            const params = new URLSearchParams(hash.substring(1));
            const errorCode = params.get('error_code');
            const errorDescription = params.get('error_description');
            
            console.warn('[Landing] OAuth error in hash:', { errorCode, errorDescription });
            
            if (errorCode === 'unexpected_failure' && errorDescription?.includes('exchange')) {
                setError('OAuth Configuration Error: Redirect URI mismatch. Please check:\n1. Google Cloud Console OAuth credentials\n2. Supabase Authentication > Providers > Google (verify callback URL)\n3. Supabase Authentication > URL Configuration (verify site URL)');
            } else if (errorDescription) {
                setError(`OAuth Error: ${decodeURIComponent(errorDescription)}`);
            }
        }

        const check = async () => {
            try {
                const { data } = await supabase.auth.getSession();
                if (!mounted) return;

                // If session exists, redirect to dashboard
                if (data?.session?.user) {
                    console.log('[Landing] Session found on mount, redirecting to dashboard');
                    navigate('/dashboard', { replace: true });
                    return;
                }
                console.log('[Landing] No session found on mount');
            } catch (err) {
                console.warn('[Landing] Session check error:', err);
            } finally {
                if (mounted) setCheckingSession(false);
            }
        };

        check();

        // Listen for auth state changes (including OAuth callbacks and magic links)
        const { data: listener } = supabase.auth.onAuthStateChange((event, session) => {
            if (!mounted) return;

            console.log('[Landing] Auth state changed:', event, session?.user?.id);

            // Redirect on successful authentication
            if (session?.user) {
                console.log('[Landing] User detected, redirecting to dashboard');
                navigate('/dashboard', { replace: true });
            }
        });

        return () => {
            mounted = false;
            listener?.subscription?.unsubscribe?.();
        };
    }, [navigate]);

    return (
        <div className="landing-root">
            <div className="fixed top-8 right-8 z-[100]">
                <ThemeToggle />
            </div>
            <div className="landing-left">
                <div className="left-inner">
                    <Logo 
                        size="lg" 
                        centered
                        className="mb-10 cursor-pointer" 
                        onClick={() => navigate('/')} 
                    />

                    <div className="headline">
                        <div className="line1">Think fast,</div>
                        <div className="line2">Learn Better</div>
                    </div>

                    <div className="auth-card">
                        <div className="auth-header-text">
                            <h3>{isSignUp ? 'Create your account' : 'Welcome back'}</h3>
                            <p>{isSignUp ? 'Start your learning journey today' : 'Sign in to access your dashboard'}</p>
                        </div>

                        <div className="social-grid">
                            <button
                                className="social-btn"
                                onClick={() => handleOAuth('google')}
                                disabled={loading}
                                type="button"
                            >
                                <Chrome size={18} />
                                <span>Google</span>
                            </button>
                            <button
                                className="social-btn"
                                onClick={() => handleOAuth('github')}
                                disabled={loading}
                                type="button"
                            >
                                <Github size={18} />
                                <span>GitHub</span>
                            </button>
                        </div>

                        <div className="divider"><span>OR CONTINUE WITH EMAIL</span></div>

                        <form onSubmit={handleEmailAuth} className="email-form">
                            <div className="input-group">
                                <Mail className="input-icon" size={16} />
                                <input
                                    id="email"
                                    className="email-input"
                                    placeholder="Email address"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    type="email"
                                    required
                                    disabled={loading}
                                />
                            </div>
                            
                            <div className="input-group">
                                <Lock className="input-icon" size={16} />
                                <input
                                    id="password"
                                    className="email-input"
                                    placeholder="Password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    type={showPassword ? 'text' : 'password'}
                                    required
                                    disabled={loading}
                                />
                                <button 
                                    type="button"
                                    className="password-toggle"
                                    onClick={() => setShowPassword(!showPassword)}
                                >
                                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                                </button>
                            </div>

                            {!isSignUp && (
                                <div className="forgot-password">
                                    <button type="button" className="text-link">Forgot password?</button>
                                </div>
                            )}

                            <button
                                className="continue-btn"
                                type="submit"
                                disabled={loading || !email || !password}
                            >
                                <span>{loading ? (isSignUp ? 'Creating...' : 'Signing in...') : (isSignUp ? 'Create Account' : 'Sign In')}</span>
                                {!loading && <ArrowRight size={18} />}
                            </button>
                        </form>

                        <div className="auth-toggle">
                            <button 
                                onClick={() => setIsSignUp(!isSignUp)}
                                className="toggle-btn"
                            >
                                {isSignUp ? 'Already have an account? ' : "Don't have an account? "}
                                <span>{isSignUp ? 'Sign In' : 'Sign Up'}</span>
                            </button>
                        </div>

                        {message && (
                            <div className="notice success">
                                <ShieldCheck size={16} />
                                <span>{message}</span>
                            </div>
                        )}
                        {error && (
                            <div className="notice error">
                                <span>{error}</span>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <div className="landing-right">
                <div className="video-hero">
                    <video
                        className="video-element"
                        playsInline
                        muted
                        loop
                        autoPlay
                        preload="metadata"
                        poster="https://images.unsplash.com/photo-1504384308090-c894fdcc538d?q=80&w=1400&auto=format&fit=crop&ixlib=rb-4.0.3&s=6c6f2c7f4f1b1b18d6e2b5d1e9d3f2c7"
                    >
                        <source src="https://samplelib.com/lib/preview/mp4/sample-5s.mp4" type="video/mp4" />
                        <source src="https://samplelib.com/lib/preview/mp4/sample-5s.mp4" type="video/webm" />
                    </video>

                    <div className="video-overlay" aria-hidden />

                    <div className="video-content">
                        <h1 className="video-title">Master concepts faster.</h1>
                        <p className="video-sub">On-demand tutoring that adapts to your pace — practical, focused, and efficient.</p>
                        <div className="video-cta"><button className="btn cta" onClick={() => navigate('/dashboard')}>Get Started</button></div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Landing;
