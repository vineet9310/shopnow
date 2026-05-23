import React, { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { User, Mail, ShieldAlert, Plus, Trash2, MapPin, AlertCircle, CheckCircle } from 'lucide-react';
import { selectCurrentUser, updateProfile } from '../redux/slices/authSlice';
import axiosClient from '../utils/axios';

const Profile = () => {
  const dispatch = useDispatch();
  const currentUser = useSelector(selectCurrentUser);

  // Profile Edit fields
  const [name, setName] = useState(currentUser?.name || '');
  const [email, setEmail] = useState(currentUser?.email || '');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  // Status notifications
  const [profileSuccess, setProfileSuccess] = useState('');
  const [profileError, setProfileError] = useState('');
  const [profileLoading, setProfileLoading] = useState(false);

  // Address fields
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [label, setLabel] = useState('Home');
  const [line1, setLine1] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [pincode, setPincode] = useState('');
  const [phone, setPhone] = useState('');
  
  const [addressSuccess, setAddressSuccess] = useState('');
  const [addressError, setAddressError] = useState('');
  const [addressLoading, setAddressLoading] = useState(false);

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setProfileSuccess('');
    setProfileError('');

    if (password && password !== confirmPassword) {
      setProfileError('Passwords do not match. Please verify.');
      return;
    }

    try {
      setProfileLoading(true);
      const payload = { name, email };
      if (password) payload.password = password;

      const response = await axiosClient.put('/auth/profile', payload);
      
      // Update Redux state
      dispatch(updateProfile({ data: response.data }));
      
      setProfileSuccess('Profile details successfully updated');
      setPassword('');
      setConfirmPassword('');
    } catch (error) {
      console.error('Profile Update Failure:', error.message);
      setProfileError(error.message || 'Failed to update profile details.');
    } finally {
      setProfileLoading(false);
    }
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    setAddressSuccess('');
    setAddressError('');

    if (!line1 || !city || !state || !pincode || !phone) {
      setAddressError('Please fill in all shipping address fields');
      return;
    }

    try {
      setAddressLoading(true);
      const response = await axiosClient.post('/auth/address', {
        label,
        line1,
        city,
        state,
        pincode,
        phone
      });

      // Update addresses in Redux user state
      dispatch(updateProfile({ data: { ...currentUser, addresses: response.data } }));
      
      setAddressSuccess('New shipping address successfully saved');
      setShowAddressForm(false);
      
      // Reset form fields
      setLabel('Home');
      setLine1('');
      setCity('');
      setState('');
      setPincode('');
      setPhone('');
    } catch (error) {
      console.error('Address Add Failure:', error.message);
      setAddressError(error.message || 'Failed to save shipping address.');
    } finally {
      setAddressLoading(false);
    }
  };

  const handleDeleteAddress = async (addressId) => {
    if (!window.confirm('Are you sure you want to delete this shipping address?')) return;
    
    setAddressSuccess('');
    setAddressError('');

    try {
      const response = await axiosClient.delete(`/auth/address/${addressId}`);
      
      // Update Redux user state
      dispatch(updateProfile({ data: { ...currentUser, addresses: response.data } }));
      
      setAddressSuccess('Shipping address removed successfully');
    } catch (error) {
      console.error('Address Delete Failure:', error.message);
      setAddressError(error.message || 'Failed to delete shipping address.');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="text-3xl font-extrabold text-dark-900 tracking-tight mb-8">
        My Profile
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Side: General Profile Edit form */}
        <div className="lg:col-span-2 glass-card p-6 sm:p-8 bg-white border border-dark-100 shadow-premium">
          <h3 className="text-lg font-bold text-dark-900 mb-6 flex items-center gap-2">
            <User size={18} className="text-primary-500" />
            Account Details
          </h3>

          <form onSubmit={handleUpdateProfile} className="space-y-4">
            {profileSuccess && (
              <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm px-4 py-3 rounded-xl flex items-center gap-2">
                <CheckCircle size={18} />
                <span>{profileSuccess}</span>
              </div>
            )}
            {profileError && (
              <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-xl flex items-center gap-2">
                <AlertCircle size={18} />
                <span>{profileError}</span>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="form-label">Full Name</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center text-dark-400">
                    <User size={16} />
                  </div>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="form-input pl-9"
                  />
                </div>
              </div>

              <div>
                <label className="form-label">Email Address</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center text-dark-400">
                    <Mail size={16} />
                  </div>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="form-input pl-9"
                  />
                </div>
              </div>
            </div>

            <div className="border-t border-dark-100 my-6 pt-5">
              <span className="block text-xs uppercase font-extrabold tracking-wider text-dark-400 mb-4">
                Change Password (leave blank to keep current)
              </span>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="form-label">New Password</label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="form-input"
                    placeholder="••••••••"
                  />
                </div>

                <div>
                  <label className="form-label">Confirm New Password</label>
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="form-input"
                    placeholder="••••••••"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button type="submit" disabled={profileLoading} className="btn-primary">
                {profileLoading ? 'Updating Details...' : 'Save Profile Details'}
              </button>
            </div>
          </form>
        </div>

        {/* Right Side: Saved Addresses manager */}
        <div className="space-y-6">
          {/* Address manager card */}
          <div className="glass-card p-6 bg-white border border-dark-100 shadow-premium">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-bold text-dark-900 flex items-center gap-2">
                <MapPin size={18} className="text-primary-500" />
                Shipping Addresses
              </h3>
              {!showAddressForm && (
                <button
                  onClick={() => setShowAddressForm(true)}
                  className="p-1.5 bg-primary-50 text-primary-500 rounded-lg hover:bg-primary-100 transition-colors"
                >
                  <Plus size={16} />
                </button>
              )}
            </div>

            {addressSuccess && (
              <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs px-3 py-2 rounded-xl flex items-center gap-2 mb-4">
                <CheckCircle size={15} />
                <span>{addressSuccess}</span>
              </div>
            )}
            {addressError && (
              <div className="bg-red-50 border border-red-200 text-red-700 text-xs px-3 py-2 rounded-xl flex items-center gap-2 mb-4">
                <AlertCircle size={15} />
                <span>{addressError}</span>
              </div>
            )}

            {/* Address Inline Form */}
            {showAddressForm && (
              <form onSubmit={handleAddAddress} className="space-y-3 p-4 bg-dark-50 rounded-xl border border-dark-250 mb-4">
                <div>
                  <label className="text-[10px] uppercase font-bold text-dark-500">Label (e.g. Home, Work)</label>
                  <input
                    type="text"
                    required
                    value={label}
                    onChange={(e) => setLabel(e.target.value)}
                    className="form-input py-1.5 px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="text-[10px] uppercase font-bold text-dark-500">Street Address</label>
                  <input
                    type="text"
                    required
                    value={line1}
                    onChange={(e) => setLine1(e.target.value)}
                    className="form-input py-1.5 px-3 text-sm"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[10px] uppercase font-bold text-dark-500">City</label>
                    <input
                      type="text"
                      required
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="form-input py-1.5 px-3 text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] uppercase font-bold text-dark-500">State</label>
                    <input
                      type="text"
                      required
                      value={state}
                      onChange={(e) => setState(e.target.value)}
                      className="form-input py-1.5 px-3 text-sm"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[10px] uppercase font-bold text-dark-500">Pincode</label>
                    <input
                      type="text"
                      required
                      value={pincode}
                      onChange={(e) => setPincode(e.target.value)}
                      className="form-input py-1.5 px-3 text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] uppercase font-bold text-dark-500">Phone</label>
                    <input
                      type="text"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="form-input py-1.5 px-3 text-sm"
                    />
                  </div>
                </div>
                <div className="flex gap-2 justify-end pt-1">
                  <button
                    type="button"
                    onClick={() => setShowAddressForm(false)}
                    className="btn-secondary py-1.5 px-3 text-xs"
                  >
                    Cancel
                  </button>
                  <button type="submit" disabled={addressLoading} className="btn-primary py-1.5 px-3 text-xs">
                    {addressLoading ? 'Saving...' : 'Save Address'}
                  </button>
                </div>
              </form>
            )}

            {/* List of saved addresses */}
            {currentUser?.addresses && currentUser.addresses.length > 0 ? (
              <div className="space-y-3">
                {currentUser.addresses.map((addr) => (
                  <div
                    key={addr._id}
                    className="p-3 border border-dark-250 rounded-xl relative hover:border-primary-200 transition-colors flex gap-2.5"
                  >
                    <MapPin className="text-dark-400 mt-1 shrink-0" size={16} />
                    <div className="text-sm">
                      <span className="font-bold text-xs uppercase bg-primary-50 text-primary-600 px-2 py-0.5 rounded-full mb-1 inline-block">
                        {addr.label}
                      </span>
                      <p className="text-dark-700 font-medium leading-snug">{addr.line1}</p>
                      <p className="text-dark-500 text-xs mt-0.5">
                        {addr.city}, {addr.state} — {addr.pincode}
                      </p>
                      <p className="text-dark-500 text-xs mt-0.5 font-bold">Call: {addr.phone}</p>
                    </div>
                    <button
                      onClick={() => handleDeleteAddress(addr._id)}
                      className="absolute top-3 right-3 text-dark-400 hover:text-red-500 transition-colors"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-8 text-center text-dark-400 text-sm flex flex-col items-center gap-1">
                <MapPin size={28} className="text-dark-300" />
                <p>No saved addresses found.</p>
                <p className="text-xs">Add an address to speed up checkout.</p>
              </div>
            )}
          </div>

          {/* Admin role badge */}
          {currentUser?.role === 'admin' && (
            <div className="bg-primary-50 border border-primary-100 rounded-2xl p-4 flex gap-3 text-primary-700">
              <ShieldAlert className="shrink-0 mt-0.5" size={20} />
              <div className="text-xs">
                <span className="font-bold block mb-0.5">Administrator Account:</span>
                You possess advanced MERN role privileges. You can manage products, view customers, and update order tracking states.
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Profile;
