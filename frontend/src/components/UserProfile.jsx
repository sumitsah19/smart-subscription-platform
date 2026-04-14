import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { fetchProfile, updateProfile, changePassword, getCurrentUser } from '../services/api';
import Navbar from './Navbar';

const UserProfile = () => {
    const navigate = useNavigate();
    const user = getCurrentUser();
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(false);
    const [editing, setEditing] = useState(false);
    const [form, setForm] = useState({ fullName: '', phone: '', address: '' });
    const [passwordForm, setPasswordForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
    const [changingPassword, setChangingPassword] = useState(false);
    const [passwordError, setPasswordError] = useState(null);
    const [passwordSuccess, setPasswordSuccess] = useState(false);

    useEffect(() => {
        if (!user) {
            navigate('/login');
            return;
        }
        loadProfile();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const loadProfile = async () => {
        try {
            const data = await fetchProfile();
            setProfile(data);
            setForm({
                fullName: data.fullName || '',
                phone: data.phone || '',
                address: data.address || '',
            });
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        setError(null);
        try {
            const updated = await updateProfile(form);
            setProfile(updated);
            setEditing(false);
            setSuccess(true);
            // Update localStorage with new name
            const storedUser = getCurrentUser();
            if (storedUser) {
                storedUser.fullName = updated.fullName;
                localStorage.setItem('user', JSON.stringify(storedUser));
            }
            setTimeout(() => setSuccess(false), 3000);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to update profile');
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar />
            <div className="max-w-3xl mx-auto px-4 py-8">
                <h1 className="text-3xl font-bold text-gray-800 mb-8">My Profile</h1>

                {loading && (
                    <div className="flex justify-center items-center py-20">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
                    </div>
                )}

                {error && (
                    <div className="bg-red-50 border border-red-200 text-red-700 px-6 py-4 rounded-xl mb-6">
                        {error}
                    </div>
                )}

                {success && (
                    <div className="bg-green-50 border border-green-200 text-green-700 px-6 py-4 rounded-xl mb-6">
                        ✅ Profile updated successfully!
                    </div>
                )}

                {!loading && profile && (<>
                    <div className="bg-white rounded-xl shadow-sm overflow-hidden">
                        {/* Profile Header */}
                        <div className="bg-gradient-to-r from-purple-600 to-blue-600 p-8 text-white">
                            <div className="flex items-center gap-4">
                                <div className="w-20 h-20 bg-white bg-opacity-20 rounded-full flex items-center justify-center">
                                    <span className="text-4xl">👤</span>
                                </div>
                                <div>
                                    <h2 className="text-2xl font-bold">{profile.fullName}</h2>
                                    <p className="text-purple-100">{profile.email}</p>
                                    <span className="inline-block mt-1 px-3 py-1 bg-white bg-opacity-20 rounded-full text-xs font-medium">
                                        {profile.role}
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Profile Body */}
                        <div className="p-8">
                            {!editing ? (
                                <div className="space-y-6">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        <div>
                                            <label className="text-sm text-gray-500 block mb-1">Full Name</label>
                                            <p className="text-gray-800 font-medium">{profile.fullName}</p>
                                        </div>
                                        <div>
                                            <label className="text-sm text-gray-500 block mb-1">Email</label>
                                            <p className="text-gray-800 font-medium">{profile.email}</p>
                                        </div>
                                        <div>
                                            <label className="text-sm text-gray-500 block mb-1">Phone</label>
                                            <p className="text-gray-800 font-medium">{profile.phone || 'Not provided'}</p>
                                        </div>
                                        <div>
                                            <label className="text-sm text-gray-500 block mb-1">Member Since</label>
                                            <p className="text-gray-800 font-medium">
                                                {profile.createdAt ? new Date(profile.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }) : 'N/A'}
                                            </p>
                                        </div>
                                    </div>
                                    <div>
                                        <label className="text-sm text-gray-500 block mb-1">Address</label>
                                        <p className="text-gray-800 font-medium">{profile.address || 'Not provided'}</p>
                                    </div>
                                    <button
                                        onClick={() => setEditing(true)}
                                        className="px-6 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg hover:from-purple-700 hover:to-blue-700 font-medium transition-all"
                                    >
                                        ✏️ Edit Profile
                                    </button>
                                </div>
                            ) : (
                                <form onSubmit={handleSubmit} className="space-y-6">
                                    <div>
                                        <label className="text-sm font-medium text-gray-700 block mb-2">Full Name *</label>
                                        <input
                                            type="text"
                                            value={form.fullName}
                                            onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                                            required
                                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                                        />
                                    </div>
                                    <div>
                                        <label className="text-sm font-medium text-gray-700 block mb-2">Phone</label>
                                        <input
                                            type="tel"
                                            value={form.phone}
                                            onChange={(e) => setForm({ ...form, phone: e.target.value })}
                                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                                            placeholder="e.g., 9876543210"
                                        />
                                    </div>
                                    <div>
                                        <label className="text-sm font-medium text-gray-700 block mb-2">Address</label>
                                        <textarea
                                            value={form.address}
                                            onChange={(e) => setForm({ ...form, address: e.target.value })}
                                            rows={3}
                                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                                            placeholder="Enter your delivery address"
                                        />
                                    </div>
                                    <div className="flex gap-3">
                                        <button
                                            type="submit"
                                            disabled={saving}
                                            className="px-6 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg hover:from-purple-700 hover:to-blue-700 font-medium disabled:opacity-50 transition-all"
                                        >
                                            {saving ? 'Saving...' : '💾 Save Changes'}
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setEditing(false);
                                                setForm({
                                                    fullName: profile.fullName || '',
                                                    phone: profile.phone || '',
                                                    address: profile.address || '',
                                                });
                                            }}
                                            className="px-6 py-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 font-medium transition-all"
                                        >
                                            Cancel
                                        </button>
                                    </div>
                                </form>
                            )}
                        </div>
                    </div>

                    {/* Change Password Section */}
                    <div className="bg-white rounded-xl shadow-sm overflow-hidden mt-6">
                        <div className="p-8">
                            <h3 className="text-xl font-bold text-gray-800 mb-6">Change Password</h3>
                            
                            {passwordError && (
                                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4">
                                    {passwordError}
                                </div>
                            )}
                            {passwordSuccess && (
                                <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg mb-4">
                                    Password changed successfully!
                                </div>
                            )}

                            <form onSubmit={async (e) => {
                                e.preventDefault();
                                setPasswordError(null);
                                if (passwordForm.newPassword !== passwordForm.confirmPassword) {
                                    setPasswordError('New passwords do not match');
                                    return;
                                }
                                if (passwordForm.newPassword.length < 6) {
                                    setPasswordError('New password must be at least 6 characters');
                                    return;
                                }
                                setChangingPassword(true);
                                try {
                                    await changePassword(passwordForm.currentPassword, passwordForm.newPassword);
                                    setPasswordSuccess(true);
                                    setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
                                    setTimeout(() => setPasswordSuccess(false), 3000);
                                } catch (err) {
                                    setPasswordError(err.response?.data?.error || 'Failed to change password');
                                } finally {
                                    setChangingPassword(false);
                                }
                            }} className="space-y-4 max-w-md">
                                <div>
                                    <label className="text-sm font-medium text-gray-700 block mb-2">Current Password</label>
                                    <input
                                        type="password"
                                        value={passwordForm.currentPassword}
                                        onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                                        required
                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                                    />
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-gray-700 block mb-2">New Password</label>
                                    <input
                                        type="password"
                                        value={passwordForm.newPassword}
                                        onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                                        required
                                        minLength={6}
                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                                    />
                                </div>
                                <div>
                                    <label className="text-sm font-medium text-gray-700 block mb-2">Confirm New Password</label>
                                    <input
                                        type="password"
                                        value={passwordForm.confirmPassword}
                                        onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                                        required
                                        minLength={6}
                                        className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                                    />
                                </div>
                                <button
                                    type="submit"
                                    disabled={changingPassword}
                                    className="px-6 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg hover:from-purple-700 hover:to-blue-700 font-medium disabled:opacity-50 transition-all"
                                >
                                    {changingPassword ? 'Changing...' : 'Change Password'}
                                </button>
                            </form>
                        </div>
                    </div>
                </>)}
            </div>
        </div>
    );
};

export default UserProfile;
