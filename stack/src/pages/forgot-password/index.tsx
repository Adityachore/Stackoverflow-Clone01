import React, { useState } from 'react';
import { forgotPassword, verifyPasswordResetOTP } from '../../lib/api';
import { useRouter } from 'next/router';
import Link from 'next/link';

const ForgotPassword = () => {
    const router = useRouter();
    const [email, setEmail] = useState('');
    const [mobile, setMobile] = useState('');
    const [otp, setOtp] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [requiresOTP, setRequiresOTP] = useState(false);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [devOtp, setDevOtp] = useState('');

    const handleRequestOTP = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setMessage('');
        setError('');

        try {
            const { data } = await forgotPassword({ email, mobile });
            setMessage(data.message);
            if (data.requiresOTP) {
                setRequiresOTP(true);
                if (data.devOtp) setDevOtp(data.devOtp);
            }
        } catch (err: any) {
            setError(err.response?.data?.message || "Something went wrong");
        } finally {
            setLoading(false);
        }
    };

    const handleVerifyAndReset = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!otp || !newPassword) {
            setError("OTP and new password are required");
            return;
        }

        setLoading(true);
        setError('');

        try {
            const { data } = await verifyPasswordResetOTP({ 
                email: email || undefined, 
                otp, 
                newPassword 
            });
            setMessage(data.message);
            setTimeout(() => {
                router.push('/auth');
            }, 3000);
        } catch (err: any) {
            setError(err.response?.data?.message || "Verification failed");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex justify-center items-center min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
            <div className="bg-white p-8 rounded-lg shadow-lg w-full max-w-md">
                <h2 className="text-3xl font-bold mb-2 text-center text-gray-800">
                    {requiresOTP ? "Reset Password" : "Forgot Password?"}
                </h2>
                <p className="text-center text-gray-600 mb-6 text-sm">
                    {requiresOTP 
                        ? "Enter the code sent to your email and choose a new password"
                        : "Recover your account using email or phone"
                    }
                </p>

                {message && (
                    <div className={`mb-4 p-4 rounded-lg ${message.includes("Warning") ? "bg-yellow-50 border border-yellow-200 text-yellow-800" : "bg-green-50 border border-green-200 text-green-800"}`}>
                        <p className="font-semibold">{message.includes("Warning") ? "⚠️ " : "✓ "}{message}</p>
                    </div>
                )}

                {error && (
                    <div className="mb-4 p-4 rounded-lg bg-red-50 border border-red-200 text-red-800">
                        <p className="font-semibold">❌ {error}</p>
                    </div>
                )}

                {devOtp && (
                    <div className="mb-4 p-2 bg-amber-50 border border-amber-200 rounded text-amber-800 text-xs text-center">
                        Dev OTP: <strong>{devOtp}</strong>
                    </div>
                )}

                {!requiresOTP ? (
                    <form onSubmit={handleRequestOTP}>
                        <div className="mb-4">
                            <label className="block text-gray-700 text-sm font-bold mb-2">Email Address</label>
                            <input
                                type="email"
                                className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="your@email.com"
                                required
                            />
                        </div>

                        <div className="mb-6">
                            <label className="block text-gray-700 text-sm font-bold mb-2">Mobile (Optional)</label>
                            <input
                                type="tel"
                                className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                value={mobile}
                                onChange={(e) => setMobile(e.target.value)}
                                placeholder="+91 XXXXX XXXXX"
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={loading || (!email && !mobile)}
                            className={`w-full text-white p-3 rounded-lg font-bold transition ${
                                loading || (!email && !mobile)
                                    ? 'bg-gray-400 cursor-not-allowed'
                                    : 'bg-blue-600 hover:bg-blue-700 active:bg-blue-800'
                            }`}
                        >
                            {loading ? 'Processing...' : 'Send Verification Code'}
                        </button>
                    </form>
                ) : (
                    <form onSubmit={handleVerifyAndReset}>
                        <div className="mb-4">
                            <label className="block text-gray-700 text-sm font-bold mb-2">Verification Code (OTP)</label>
                            <input
                                type="text"
                                className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-center text-xl tracking-widest"
                                value={otp}
                                onChange={(e) => setOtp(e.target.value)}
                                placeholder="000000"
                                maxLength={6}
                                required
                            />
                        </div>

                        <div className="mb-6">
                            <label className="block text-gray-700 text-sm font-bold mb-2">New Password</label>
                            <input
                                type="password"
                                className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                value={newPassword}
                                onChange={(e) => setNewPassword(e.target.value)}
                                placeholder="Min 8 characters, letter + number"
                                required
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className={`w-full text-white p-3 rounded-lg font-bold transition ${
                                loading ? 'bg-gray-400 cursor-not-allowed' : 'bg-green-600 hover:bg-green-700'
                            }`}
                        >
                            {loading ? 'Resetting...' : 'Update Password'}
                        </button>
                        
                        <button
                            type="button"
                            onClick={() => setRequiresOTP(false)}
                            className="w-full mt-2 text-gray-500 text-sm hover:underline"
                        >
                            Change Email/Phone
                        </button>
                    </form>
                )}

                <div className="mt-6 text-center">
                    <Link href="/auth" className="text-blue-600 hover:underline text-sm font-medium">
                        ← Back to Login
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default ForgotPassword;
