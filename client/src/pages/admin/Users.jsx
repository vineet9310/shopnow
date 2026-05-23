import React from 'react';
import { Users as UsersIcon, Shield, Mail, Calendar, MapPin, ShieldCheck, AlertTriangle, User } from 'lucide-react';
import { useGetAllUsersQuery } from '../../api/apiSlice';
import AdminSidebar from '../../components/admin/AdminSidebar';
import Loader from '../../components/common/Loader';

const Users = () => {
  const { data: response, isLoading, error } = useGetAllUsersQuery();
  const users = response?.data || [];

  // Elegant HSL generator based on user's name hash
  const getAvatarColor = (name) => {
    if (!name) return { bg: 'hsl(220, 60%, 95%)', text: 'hsl(220, 60%, 40%)' };
    let hash = 0;
    for (let i = 0; i < name.length; i++) {
      hash = name.charCodeAt(i) + ((hash << 5) - hash);
    }
    const h = Math.abs(hash % 360);
    // HSL: nice soft pastel background, and a matching rich dark text
    return {
      bg: `hsl(${h}, 75%, 95%)`,
      text: `hsl(${h}, 75%, 35%)`,
      border: `hsl(${h}, 75%, 85%)`
    };
  };

  if (isLoading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <Loader />
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <div className="glass-card max-w-md mx-auto p-8 space-y-4">
          <AlertTriangle className="mx-auto text-red-500 animate-bounce" size={48} />
          <h2 className="text-2xl font-bold text-dark-900">Failed to Retrieve Users</h2>
          <p className="text-dark-600 text-sm">
            An unexpected error occurred while loading the registered customer base.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Sidebar */}
        <div className="lg:col-span-3">
          <AdminSidebar />
        </div>

        {/* Right Content */}
        <div className="lg:col-span-9 space-y-6">
          <div className="pb-4 border-b border-slate-200/60">
            <h1 className="text-2xl font-black text-dark-900 tracking-tight flex items-center gap-2">
              <UsersIcon className="text-primary-500 animate-pulse-slow" size={24} />
              <span>Customer Registry</span>
            </h1>
            <p className="text-xs text-dark-500 font-medium mt-0.5">Audit verified client profiles, structural roles, saved shipping coordinates, and sign-up dates</p>
          </div>

          {users.length === 0 ? (
            <div className="text-center py-16 bg-white border border-dashed border-slate-200 rounded-2xl p-6">
              <UsersIcon className="mx-auto text-dark-300 mb-2" size={36} />
              <h3 className="text-base font-extrabold text-dark-900">No registered profiles</h3>
              <p className="text-xs text-dark-500 mt-1">As customer credentials sign up, profiles will register and populate here.</p>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-slate-200/60 bg-white shadow-premium">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50/80 text-dark-400 font-extrabold uppercase border-b border-slate-200/50 text-[10px] tracking-wider">
                    <th className="p-4">Customer Name</th>
                    <th className="p-4">Email Coordinates</th>
                    <th className="p-4">System Role</th>
                    <th className="p-4">Shipping Coordinates</th>
                    <th className="p-4">Registry Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-semibold text-dark-750">
                  {users.map((usr) => {
                    const dateStr = new Date(usr.createdAt).toLocaleDateString('en-IN', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric'
                    });

                    const isAdmin = usr.role === 'admin';
                    const avatarColor = getAvatarColor(usr.name);

                    return (
                      <tr key={usr._id} className="hover:bg-slate-50/30 transition-colors duration-200 group">
                        <td className="p-4">
                          <div className="flex items-center gap-3">
                            <div 
                              className="w-8 h-8 rounded-xl flex items-center justify-center font-black text-xs shrink-0 shadow-sm border"
                              style={{ 
                                backgroundColor: avatarColor.bg, 
                                color: avatarColor.text,
                                borderColor: avatarColor.border
                              }}
                            >
                              {usr.name?.[0]?.toUpperCase() || 'U'}
                            </div>
                            <span className="font-bold text-dark-900 text-xs truncate max-w-[150px]" title={usr.name}>
                              {usr.name}
                            </span>
                          </div>
                        </td>
                        <td className="p-4 font-medium">
                          <div className="flex items-center gap-1.5 text-dark-600 font-mono select-all text-xs">
                            <Mail size={12} className="text-dark-400 shrink-0" />
                            <span>{usr.email}</span>
                          </div>
                        </td>
                        <td className="p-4">
                          {isAdmin ? (
                            <span className="inline-flex items-center gap-1 text-[9px] bg-indigo-50 border border-indigo-150 text-indigo-650 font-black px-2.5 py-0.5 rounded-full uppercase tracking-wider shadow-sm">
                              <Shield size={9} className="text-indigo-500 animate-pulse" /> 
                              <span>Administrator</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-[9px] bg-slate-50 border border-slate-200/60 text-slate-500 font-black px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                              <User size={9} className="text-slate-400" />
                              <span>Retail Customer</span>
                            </span>
                          )}
                        </td>
                        <td className="p-4 text-dark-600">
                          <div className="flex items-center gap-1 font-medium">
                            <MapPin size={12} className="text-dark-400 shrink-0" />
                            <span>{usr.addresses?.length || 0} address(es)</span>
                          </div>
                        </td>
                        <td className="p-4 text-dark-500 font-medium">
                          <div className="flex items-center gap-1">
                            <Calendar size={12} className="text-dark-400 shrink-0" />
                            <span>{dateStr}</span>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Users;

