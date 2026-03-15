import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { supabase } from './services/supabaseClient';

/**
 * OAuth Callback Handler
 * 
 * This page handles the redirect from Supabase after OAuth authentication.
 * It exchanges the OAuth code for a session and handles errors.
 */
const AuthCallback: React.FC = () => {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const [error, setError] = useState<string | null>(null);
    const [isProcessing, setIsProcessing] = useState(true);

    useEffect(() => {
        const handleCallback = async () => {
            try {
                // Check for OAuth error parameters in URL search params OR hash OR window.location.search
                const hash = window.location.hash;
                const hashParams = new URLSearchParams(hash.includes('?') ? hash.split('?')[1] : '');
                const searchParamsManual = new URLSearchParams(window.location.search);
                
                const errorCode = searchParams.get('error_code') || hashParams.get('error_code') || searchParamsManual.get('error_code');
                const errorDescription = searchParams.get('error_description') || hashParams.get('error_description') || searchParamsManual.get('error_description');
                
                if (errorCode) {
                    console.error('[AuthCallback] OAuth error detected:', {
                        error_code: errorCode,
                        error_description: errorDescription
                    });
                    
                    // Display user-friendly error message
                    let userMessage = 'Authentication failed. Please try again.';
                    
                    if (errorCode === 'unexpected_failure' || errorCode === 'access_denied' || errorCode === '403') {
                        userMessage = 'Access Denied: Please ensure your email is added as a "Test User" in the Google Cloud Console OAuth settings.';
                    } else if (errorDescription) {
                        userMessage = `Authentication error: ${decodeURIComponent(errorDescription)}`;
                    }
                    
                    setError(userMessage);
                    setIsProcessing(false);
                    return;
                }

                console.log('[AuthCallback] Processing OAuth callback. Hash:', hash, 'Search:', window.location.search);

                // Explicitly check for code and exchange it if present
                const code = searchParams.get('code') || hashParams.get('code') || searchParamsManual.get('code');
                if (code) {
                    console.log('[AuthCallback] Code found, exchanging for session...');
                    const { error: exchangeError } = await supabase.auth.exchangeCodeForSession(code);
                    if (exchangeError) {
                        console.error('[AuthCallback] Code exchange error:', exchangeError);
                        setError(`Exchange error: ${exchangeError.message}`);
                        setIsProcessing(false);
                        return;
                    }
                }

                // Exchange the code and get the session
                // Supabase handles the code/token exchange automatically when getSession is called
                const { data, error: sessionError } = await supabase.auth.getSession();

                if (sessionError) {
                    console.error('[AuthCallback] Session exchange error:', sessionError);
                    setError(`Session error: ${sessionError.message}`);
                    setIsProcessing(false);
                    return;
                }

                if (data?.session?.user) {
                    console.log('[AuthCallback] Session confirmed for user:', {
                        id: data.session.user.id,
                        email: data.session.user.email
                    });
                    // Session is established, redirect to dashboard
                    navigate('/dashboard', { replace: true });
                } else {
                    console.warn('[AuthCallback] No session found after callback');
                    setError('No session established. Please try logging in again.');
                    setIsProcessing(false);
                }
            } catch (err) {
                console.error('[AuthCallback] Unexpected error:', err);
                setError(`Unexpected error: ${err instanceof Error ? err.message : 'Unknown error'}`);
                setIsProcessing(false);
            }
        };

        handleCallback();
    }, [navigate, searchParams]);

    return (
        <div className="w-full h-screen flex items-center justify-center bg-black text-white">
            <div className="max-w-md mx-auto text-center space-y-4 p-6">
                {isProcessing ? (
                    <>
                        <div className="w-8 h-8 border-2 border-zinc-600 border-t-white rounded-full animate-spin mx-auto"></div>
                        <p className="text-sm text-zinc-400">Completing sign in...</p>
                    </>
                ) : error ? (
                    <>
                        <div className="text-red-400 text-lg font-semibold">⚠️ Sign In Failed</div>
                        <p className="text-sm text-zinc-300 leading-relaxed">{error}</p>
                        <button
                            onClick={() => navigate('/', { replace: true })}
                            className="mt-4 px-4 py-2 bg-white text-black rounded-lg font-semibold hover:bg-zinc-100 transition"
                        >
                            Return to Login
                        </button>
                    </>
                ) : null}
            </div>
        </div>
    );
};

export default AuthCallback;
