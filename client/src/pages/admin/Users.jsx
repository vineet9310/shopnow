import React from 'react';
import { Users as UsersIcon, Shield, Mail, Calendar, MapPin, ShieldCheck, AlertTriangle } from 'lucide-react';
import { useGetAllUsersQuery } from '../../api/apiSlice';
import AdminSidebar from '../../components/admin/AdminSidebar';
import Loader from '../../components/common/Loader';

const Users = () => {
  const { data: response, isLoading, error } = useGetAllUsersQuery();
  const users = response?.data || [];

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
          <AlertTriangle className="mx-auto text-red-500" size={48} />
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
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Sidebar */}
        <div className="lg:col-span-3">
          <AdminSidebar />
        </div>

        {/* Right Content */}
        <div className="lg:col-span-9 space-y-6">
          <div>
            <h1 className="text-3xl font-extrabold text-dark-900 tracking-tight">Customer Database</h1>
            <p className="text-xs text-dark-500 mt-1">Review accounts, roles, addresses count and registration timelines</p>
          </div>

          {users.length === 0 ? (
            <div className="text-center py-16 bg-white border border-dashed rounded-3xl">
              <UsersIcon className="mx-auto text-dark-400 mb-2" size={32} />
              <h3 className="text-base font-bold text-dark-900">No registered users</h3>
              <p className="text-xs text-dark-500 mt-1">As accounts sign up, listings populate in real-time.</p>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-dark-150 bg-white">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-dark-50 text-dark-500 font-extrabold uppercase border-b border-dark-150">
                    <th className="p-4">Customer Name</th>
                    <th className="p-4">Email Address</th>
                    <th className="p-4">Role status</th>
                    <th className="p-4">Saved Locations</th>
                    <th className="p-4">Join Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-dark-100 font-semibold text-dark-700">
                  {users.map((usr) => {
                    const dateStr = new Date(usr.createdAt).toLocaleDateString('en-IN', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric'
                    });

                    const isAdmin = usr.role === 'admin';

                    return (
                      <tr key={usr._id} className="hover:bg-dark-50/50 transition-colors">
                        <td className="p-4">
                          <div className="flex items-center gap-2.5">
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs shrink-0 ${
                              isAdmin ? 'bg-indigo-100 text-indigo-600' : 'bg-dark-100 text-dark-700'
                            }`}>
                              {usr.name?.[0]?.toUpperCase() || 'U'}
                            </div>
                            <span className="font-bold text-dark-900">{usr.name}</span>
                          </div>
                        </td>
                        <td className="p-4">
                          <div className="flex items-center gap-1.5 text-dark-500 font-medium select-all">
                            <Mail size={12} className="text-dark-400 shrink-0" />
                            <span>{usr.email}</span>
                          </div>
                        </td>
                        <td className="p-4">
                          {isAdmin ? (
                            <span className="inline-flex items-center gap-1 text-[9px] bg-indigo-50 border border-indigo-100 text-indigo-600 font-extrabold px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                              <Shield size={9} /> Administrator
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-[9px] bg-dark-50 border border-dark-100 text-dark-600 font-extrabold px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                              Customer
                            </span>
                          )}
                        </td>
                        <td className="p-4 text-dark-500">
                          <div className="flex items-center gap-1">
                            <MapPin size={12} className="text-dark-400 shrink-0" />
                            <span>{usr.addresses?.length || 0} address(es)</span>
                          </div>
                        </td>
                        <td className="p-4 text-dark-400">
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
