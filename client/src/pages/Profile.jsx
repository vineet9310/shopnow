import React, { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { User, Mail, ShieldAlert, Plus, Trash2, MapPin, AlertCircle, CheckCircle } from 'lucide-react';
import { selectCurrentUser, updateProfile } from '../redux/slices/authSlice';
import UserSidebar from '../components/common/UserSidebar';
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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Sidebar */}
        <div className="lg:col-span-3">
          <UserSidebar />
        </div>

        {/* Right Content */}
        <div className="lg:col-span-9 space-y-6">
          <div className="pb-4 border-b border-slate-200/60">
            <h1 className="text-2xl font-black text-dark-900 tracking-tight flex items-center gap-2">
              <User className="text-primary-500" size={24} />
              <span>Personal Settings</span>
            </h1>
            <p className="text-xs text-dark-500 font-medium mt-0.5">
              Configure shipping destinations, primary contact channels, and secure credential overrides
            </p>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
            
            {/* Left Side: General Profile Edit form */}
            <div className="xl:col-span-2 glass-card p-6 sm:p-8 bg-white border border-slate-200/60 shadow-premium rounded-2xl">
              <h3 className="text-sm font-black uppercase text-dark-900 mb-6 flex items-center gap-2 border-b border-slate-100 pb-3 tracking-wider">
                <User size={16} className="text-primary-500" />
                <span>Account Credentials</span>
              </h3>

              <form onSubmit={handleUpdateProfile} className="space-y-4">
                {profileSuccess && (
                  <div className="bg-emerald-50 border border-emerald-100 text-emerald-700 text-xs px-4 py-3 rounded-xl flex items-center gap-2 font-bold animate-scale-up">
                    <CheckCircle size={15} />
                    <span>{profileSuccess}</span>
                  </div>
                )}
                {profileError && (
                  <div className="bg-rose-50 border border-rose-100 text-rose-650 text-xs px-4 py-3 rounded-xl flex items-center gap-2 font-bold animate-scale-up">
                    <AlertCircle size={15} />
                    <span>{profileError}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black text-dark-400 uppercase tracking-widest block">Full Name</label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-dark-400 pointer-events-none">
                        <User size={14} />
                      </div>
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="form-input pl-9 text-xs py-2.5"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black text-dark-400 uppercase tracking-widest block">Email Address</label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-dark-400 pointer-events-none">
                        <Mail size={14} />
                      </div>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="form-input pl-9 text-xs py-2.5"
                      />
                    </div>
                  </div>
                </div>

                <div className="border-t border-slate-100 my-6 pt-5">
                  <span className="block text-[9px] uppercase font-black tracking-widest text-dark-400 mb-4">
                    Change Password (leave blank to keep current)
                  </span>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-[9px] font-black text-dark-400 uppercase tracking-widest block">New Password</label>
                      <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="form-input text-xs py-2.5 px-3.5"
                        placeholder="••••••••"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[9px] font-black text-dark-400 uppercase tracking-widest block">Confirm Password</label>
                      <input
                        type="password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        className="form-input text-xs py-2.5 px-3.5"
                        placeholder="••••••••"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex justify-end pt-2">
                  <button type="submit" disabled={profileLoading} className="btn-primary py-2.5 px-5 text-[10px] font-black uppercase tracking-wider shadow-md border-0 rounded-xl cursor-pointer">
                    {profileLoading ? 'Updating Details...' : 'Save Profile Details'}
                  </button>
                </div>
              </form>
            </div>

            {/* Right Side: Saved Addresses manager */}
            <div className="xl:col-span-1 space-y-6">
              
              {/* Address manager card */}
              <div className="glass-card p-6 bg-white border border-slate-200/60 shadow-premium rounded-2xl">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-sm font-black uppercase text-dark-900 flex items-center gap-2 tracking-wider">
                    <MapPin size={16} className="text-primary-500" />
                    <span>Saved Addresses</span>
                  </h3>
                  {!showAddressForm && (
                    <button
                      onClick={() => setShowAddressForm(true)}
                      className="p-1.5 bg-primary-50 text-primary-500 hover:bg-primary-100 rounded-lg transition-colors border-0 cursor-pointer"
                    >
                      <Plus size={14} />
                    </button>
                  )}
                </div>

                {addressSuccess && (
                  <div className="bg-emerald-50 border border-emerald-100 text-emerald-700 text-[10px] px-3 py-2 rounded-xl flex items-center gap-2 mb-4 font-bold animate-scale-up">
                    <CheckCircle size={13} />
                    <span>{addressSuccess}</span>
                  </div>
                )}
                {addressError && (
                  <div className="bg-rose-50 border border-rose-100 text-rose-650 text-[10px] px-3 py-2 rounded-xl flex items-center gap-2 mb-4 font-bold animate-scale-up">
                    <AlertCircle size={13} />
                    <span>{addressError}</span>
                  </div>
                )}

                {/* Address Inline Form */}
                {showAddressForm && (
                  <form onSubmit={handleAddAddress} className="space-y-3 p-4 bg-slate-50 rounded-xl border border-slate-200/80 mb-4 animate-scale-up">
                    <div className="space-y-1">
                      <label className="text-[9px] font-black uppercase text-dark-500 tracking-wider">Label (e.g. Home, Work)</label>
                      <input
                        type="text"
                        required
                        value={label}
                        onChange={(e) => setLabel(e.target.value)}
                        className="form-input py-2 px-3 text-xs"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[9px] font-black uppercase text-dark-500 tracking-wider">Street Address</label>
                      <input
                        type="text"
                        required
                        value={line1}
                        onChange={(e) => setLine1(e.target.value)}
                        className="form-input py-2 px-3 text-xs"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div className="space-y-1">
                        <label className="text-[9px] font-black uppercase text-dark-500 tracking-wider">City</label>
                        <input
                          type="text"
                          required
                          value={city}
                          onChange={(e) => setCity(e.target.value)}
                          className="form-input py-2 px-3 text-xs"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[9px] font-black uppercase text-dark-500 tracking-wider">State</label>
                        <input
                          type="text"
                          required
                          value={state}
                          onChange={(e) => setState(e.target.value)}
                          className="form-input py-2 px-3 text-xs"
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div className="space-y-1">
                        <label className="text-[9px] font-black uppercase text-dark-500 tracking-wider">Pincode</label>
                        <input
                          type="text"
                          required
                          value={pincode}
                          onChange={(e) => setPincode(e.target.value)}
                          className="form-input py-2 px-3 text-xs"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[9px] font-black uppercase text-dark-500 tracking-wider">Phone</label>
                        <input
                          type="text"
                          required
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          className="form-input py-2 px-3 text-xs"
                        />
                      </div>
                    </div>
                    <div className="flex gap-2 justify-end pt-1">
                      <button
                        type="button"
                        onClick={() => setShowAddressForm(false)}
                        className="px-3.5 py-2 border border-slate-200 text-[9px] uppercase tracking-wider font-extrabold text-dark-600 rounded-xl hover:bg-slate-50 transition-colors"
                      >
                        Cancel
                      </button>
                      <button type="submit" disabled={addressLoading} className="btn-primary py-2 px-3.5 text-[9px] font-black uppercase tracking-wider border-0 rounded-xl">
                        {addressLoading ? 'Saving...' : 'Save'}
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
                        className="p-3.5 border border-slate-200/80 rounded-xl relative hover:border-primary-300 transition-colors flex gap-2.5 bg-white group"
                      >
                        <MapPin className="text-dark-400 mt-0.5 shrink-0" size={14} />
                        <div className="text-xs space-y-0.5">
                          <span className="font-extrabold text-[9px] uppercase bg-primary-50 border border-primary-100 text-primary-600 px-2 py-0.5 rounded-md mb-1 inline-block">
                            {addr.label}
                          </span>
                          <p className="text-dark-900 font-bold leading-snug">{addr.line1}</p>
                          <p className="text-dark-500 text-[10px] font-semibold">
                            {addr.city}, {addr.state} — {addr.pincode}
                          </p>
                          <p className="text-dark-500 text-[10px] font-black">📞 {addr.phone}</p>
                        </div>
                        <button
                          onClick={() => handleDeleteAddress(addr._id)}
                          className="absolute top-3.5 right-3.5 text-dark-400 hover:text-red-500 transition-colors border-0 cursor-pointer"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="py-8 text-center text-dark-400 text-sm flex flex-col items-center gap-1 border border-dashed border-slate-200 rounded-2xl">
                    <MapPin size={24} className="text-dark-300 animate-bounce" />
                    <p className="font-bold text-xs mt-1">No coordinates saved</p>
                    <p className="text-[10px]">Add shipping details to ease checkouts.</p>
                  </div>
                )}
              </div>

              {/* Admin role privilege warning badge */}
              {currentUser?.role === 'admin' && (
                <div className="bg-gradient-to-r from-indigo-500/5 to-primary-500/5 border border-indigo-200/50 rounded-2xl p-4 flex gap-3 text-indigo-700">
                  <ShieldAlert className="shrink-0 mt-0.5" size={16} />
                  <div className="text-[10px] leading-relaxed font-semibold">
                    <span className="font-black block uppercase text-[9px] tracking-wider mb-0.5">Verified Admin Privilege</span>
                    You possess advanced privilege tokens. Review stats, seed garments, and trigger dispatch sequences from the central operations console.
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;

