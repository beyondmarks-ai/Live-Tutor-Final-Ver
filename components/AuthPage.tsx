import React, { useState } from 'react';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, updateProfile, signInWithPopup, GoogleAuthProvider } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { auth, db } from '../config/firebase';
import { Mail, Lock, User, ArrowRight, Trophy, Zap, CheckCircle2, Eye, EyeOff, Loader2 } from 'lucide-react';

interface AuthPageProps {
    onAuthSuccess: (user: any) => void;
}

export const AuthPage: React.FC<AuthPageProps> = ({ onAuthSuccess }) => {
    const [isLogin, setIsLogin] = useState(true);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [showPassword, setShowPassword] = useState(false);

    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        confirmPassword: ''
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            if (isLogin) {
                // Login
                const userCredential = await signInWithEmailAndPassword(auth, formData.email, formData.password);
                onAuthSuccess(userCredential.user);
            } else {
                // Sign up
                if (formData.password !== formData.confirmPassword) {
                    setError('Passwords do not match');
                    setLoading(false);
                    return;
                }

                if (formData.password.length < 6) {
                    setError('Password must be at least 6 characters');
                    setLoading(false);
                    return;
                }

                const userCredential = await createUserWithEmailAndPassword(auth, formData.email, formData.password);

                // Update profile with name
                await updateProfile(userCredential.user, {
                    displayName: formData.name
                });

                // Save user data to Firestore
                await setDoc(doc(db, 'users', userCredential.user.uid), {
                    name: formData.name,
                    email: formData.email,
                    createdAt: new Date().toISOString(),
                    lastLogin: new Date().toISOString()
                });

                onAuthSuccess(userCredential.user);
            }
        } catch (err: any) {
            console.error('Auth error:', err);
            // Simplify error messages for mobile
            if (err.code === 'auth/email-already-in-use') setError('Email already registered.');
            else if (err.code === 'auth/invalid-email') setError('Invalid email.');
            else if (err.code === 'auth/user-not-found') setError('No account found.');
            else if (err.code === 'auth/wrong-password') setError('Incorrect password.');
            else setError(err.message || 'Error occurred.');
        } finally {
            setLoading(false);
        }
    };

    const handleGoogleLogin = async () => {
        setLoading(true);
        setError('');
        try {
            const provider = new GoogleAuthProvider();
            const result = await signInWithPopup(auth, provider);

            // Check if user exists in Firestore, if not create them
            const userDoc = doc(db, 'users', result.user.uid);
            await setDoc(userDoc, {
                name: result.user.displayName,
                email: result.user.email,
                lastLogin: new Date().toISOString()
            }, { merge: true }); // merge: true prevents overwriting existing data fields like createdAt if exists

            onAuthSuccess(result.user);
        } catch (err: any) {
            console.error('Google Auth error:', err);
            setError(err.message || 'Failed to sign in with Google');
        } finally {
            setLoading(false);
        }
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
        setError('');
    };

    return (
        <div className="min-h-screen w-full flex items-stretch md:items-center justify-center bg-[#0B0F19] text-white font-['Inter'] overflow-hidden selection:bg-orange-500/30">

            {/* Background Ambience */}
            {/* Background Image */}
            <div className="fixed inset-0 pointer-events-none z-0">
                <div
                    className="absolute inset-0 bg-cover bg-center bg-no-repeat"
                    style={{ backgroundImage: "url('/abstract-modern-digital-blurred-soft-600nw-2148027989.jpg')" }}
                />

                {/* Overlay Gradient for readability */}
                <div className="absolute inset-0 bg-[#0B0F19]/90 backdrop-blur-[1px]" />

                {/* Constellation Grid */}
                <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff05_1px,transparent_1px),linear-gradient(to_bottom,#ffffff05_1px,transparent_1px)] bg-[size:40px_40px] opacity-20" />
            </div>

            <div className="relative z-10 w-full max-w-[1200px] flex gap-20 p-4 md:p-8 lg:p-0 items-center justify-center">

                {/* Left Side: Brand Experience (Desktop Only) */}
                <div className="hidden lg:flex flex-col gap-10 flex-1 max-w-lg">
                    <div>
                        <div className="flex items-center gap-0 mb-0">
                            <div className="relative -mr-4">
                                <img src="/bm-ai-logo.png" alt="Beyond Marks AI Logo" className="relative w-56 h-56 object-contain drop-shadow-2xl hover:scale-105 transition-transform duration-500 -ml-6" />
                            </div>
                            <div className="flex flex-col justify-center">
                                <h1 className="text-6xl font-black tracking-tighter drop-shadow-sm uppercase leading-none">
                                    <span className="text-transparent bg-clip-text bg-gradient-to-br from-indigo-300 via-white to-purple-200">Beyond Marks</span>
                                    <span className="ml-4 text-transparent bg-clip-text bg-gradient-to-l from-indigo-300 via-white to-purple-200">AI</span>
                                </h1>
                            </div>
                        </div>
                        <p className="text-2xl text-white font-medium leading-relaxed tracking-tight drop-shadow-md max-w-md -mt-6 ml-4">
                            Experience the future of intelligent learning. Not just grades, but <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-300 to-white font-bold drop-shadow-sm">true mastery</span>.
                        </p>
                    </div>

                    <div className="grid gap-6">
                        {[
                            { title: "Adaptive Intelligence", desc: "AI that evolves with your unique learning pace.", icon: <Zap size={20} /> },
                            { title: "Visual Mastery", desc: "Canvas-quality notes generated instantly.", icon: <Trophy size={20} /> },
                            { title: "Live Sync", desc: "Real-time tutoring with zero latency.", icon: <CheckCircle2 size={20} /> }
                        ].map((item, i) => (
                            <div key={i} className="flex gap-6 items-start group">
                                <div className="mt-1 w-10 h-10 rounded-full bg-gradient-to-tr from-orange-500/20 to-red-500/20 flex items-center justify-center text-orange-400 border border-orange-500/20 shadow-[0_0_15px_rgba(234,88,12,0.1)] group-hover:scale-105 transition-transform">
                                    {item.icon}
                                </div>
                                <div>
                                    <h3 className="text-lg font-bold text-white tracking-tight mb-1">{item.title}</h3>
                                    <p className="text-sm text-slate-300 font-medium leading-relaxed">{item.desc}</p>
                                </div>
                            </div>
                        ))}
                    </div>


                </div>

                {/* Right Side: Auth Form (Mobile Optimized) */}
                <div className="w-full max-w-md flex flex-col justify-center min-h-[100dvh] md:min-h-0">
                    <div className="bg-[#0f1522] md:bg-[#0f1522]/80 md:backdrop-blur-xl md:border md:border-white/10 p-6 md:p-8 rounded-none md:rounded-3xl shadow-2xl relative">

                        {/* Mobile Brand Header */}
                        <div className="lg:hidden flex flex-col items-center mb-8 mt-4 md:mt-0">
                            <div className="relative">
                                <img src="/bm-ai-logo.png" alt="Logo" className="relative w-40 h-40 object-contain drop-shadow-xl" />
                            </div>
                            <div className="flex flex-col items-center leading-none text-center -mt-6">
                                <h2 className="text-4xl font-black tracking-tight uppercase">
                                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 via-red-500 to-purple-600">Beyond Marks</span>
                                    <span className="ml-2 text-transparent bg-clip-text bg-gradient-to-l from-orange-400 via-red-500 to-purple-600">AI</span>
                                </h2>
                            </div>
                            <p className="text-sm text-slate-500 mt-3 font-medium tracking-wide">Elevating Intelligence</p>
                        </div>

                        {/* Tab Switcher */}
                        <div className="flex bg-[#1a202e] p-1 rounded-xl mb-8">
                            <button
                                onClick={() => setIsLogin(true)}
                                className={`flex-1 py-3 text-sm font-bold uppercase tracking-wider rounded-lg transition-all ${isLogin ? 'bg-gradient-to-r from-orange-500 via-red-500 to-purple-600 text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}
                            >
                                Login
                            </button>
                            <button
                                onClick={() => setIsLogin(false)}
                                className={`flex-1 py-3 text-sm font-bold uppercase tracking-wider rounded-lg transition-all ${!isLogin ? 'bg-gradient-to-r from-orange-500 via-red-500 to-purple-600 text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}
                            >
                                Sign Up
                            </button>
                        </div>

                        {/* Form */}
                        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                            {!isLogin && (
                                <div className="relative group">
                                    <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-orange-400 transition-colors" size={20} />
                                    <input
                                        name="name" type="text" placeholder="Full Name" required
                                        value={formData.name} onChange={handleInputChange}
                                        className="w-full bg-[#1a202e] border border-transparent focus:border-orange-500/50 text-white placeholder:text-slate-600 pl-12 pr-4 py-4 rounded-xl outline-none transition-all font-medium text-[16px]" // 16px prevents zoom on iOS
                                    />
                                </div>
                            )}

                            <div className="relative group">
                                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-orange-400 transition-colors" size={20} />
                                <input
                                    name="email" type="email" placeholder="Email Address" required
                                    value={formData.email} onChange={handleInputChange}
                                    className="w-full bg-[#1a202e] border border-transparent focus:border-orange-500/50 text-white placeholder:text-slate-600 pl-12 pr-4 py-4 rounded-xl outline-none transition-all font-medium text-[16px]"
                                />
                            </div>

                            <div className="relative group">
                                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-orange-400 transition-colors" size={20} />
                                <input
                                    name="password" type={showPassword ? "text" : "password"} placeholder="Password" required
                                    value={formData.password} onChange={handleInputChange}
                                    className="w-full bg-[#1a202e] border border-transparent focus:border-orange-500/50 text-white placeholder:text-slate-600 pl-12 pr-12 py-4 rounded-xl outline-none transition-all font-medium text-[16px]"
                                />
                                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 p-1">
                                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                </button>
                            </div>

                            {!isLogin && (
                                <div className="relative group">
                                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-orange-400 transition-colors" size={20} />
                                    <input
                                        name="confirmPassword" type={showPassword ? "text" : "password"} placeholder="Confirm Password" required
                                        value={formData.confirmPassword} onChange={handleInputChange}
                                        className="w-full bg-[#1a202e] border border-transparent focus:border-orange-500/50 text-white placeholder:text-slate-600 pl-12 pr-4 py-4 rounded-xl outline-none transition-all font-medium text-[16px]"
                                    />
                                </div>
                            )}

                            {error && (
                                <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-sm font-medium text-center">
                                    {error}
                                </div>
                            )}

                            <button
                                type="submit" disabled={loading}
                                className="mt-4 w-full bg-gradient-to-r from-orange-500 via-red-500 to-purple-600 hover:from-orange-400 hover:to-red-500 text-white font-bold py-4 rounded-xl shadow-lg shadow-red-500/25 active:scale-[0.98] transition-all flex items-center justify-center gap-2 uppercase tracking-wide text-sm"
                            >
                                {loading ? <Loader2 className="animate-spin" size={20} /> : (isLogin ? 'Access Account' : 'Start Journey')}
                                {!loading && <ArrowRight size={18} />}
                            </button>

                            <div className="relative my-6">
                                <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-slate-700/50"></div></div>
                                <div className="relative flex justify-center text-xs uppercase"><span className="bg-[#0f1522] px-2 text-slate-500">Or continue with</span></div>
                            </div>

                            <button
                                type="button"
                                onClick={handleGoogleLogin}
                                disabled={loading}
                                className="w-full bg-white text-slate-900 border border-slate-200 hover:bg-slate-50 font-bold py-4 rounded-xl shadow-lg active:scale-[0.98] transition-all flex items-center justify-center gap-2 uppercase tracking-wide text-sm"
                            >
                                <svg className="w-5 h-5" viewBox="0 0 24 24">
                                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                                </svg>
                                Start with Google
                            </button>
                        </form>

                        <div className="mt-8 text-center">
                            <p className="text-slate-500 text-sm">
                                {isLogin ? "New to Beyond Marks?" : "Already a scholar?"}
                                <button onClick={() => setIsLogin(!isLogin)} className="text-orange-400 font-bold ml-2 hover:underline">
                                    {isLogin ? "Join Now" : "Sign In"}
                                </button>
                            </p>
                        </div>

                    </div>
                </div>

            </div>
        </div>
    );
};
