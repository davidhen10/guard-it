
import { useEffect, useState } from "react";
import { RefreshCw, Users as UsersIcon } from "lucide-react";
import api from "../services/api";

interface User {
  id: number;
  email: string;
  full_name: string;
  role: string;
  is_active: boolean;
}

export default function Users() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadUsers() {
    try {
      setError("");
      const response = await api.get<User[]>("/admin/users");
      setUsers(response.data);
    } catch {
      setError("Unable to load users. Administrator access may be required.");
    } finally {
      setLoading(false);
    }
  }

  async function updateUser(
    userId: number,
    role: string,
    isActive: boolean
  ) {
    try {
      const response = await api.patch<User>(
        `/admin/users/${userId}`,
        {
          role,
          is_active: isActive,
        }
      );

      setUsers((currentUsers) =>
        currentUsers.map((user) =>
          user.id === userId ? response.data : user
        )
      );
    } catch {
      setError("Unable to update user.");
      await loadUsers();
    }
  }

  useEffect(() => {
    loadUsers();
  }, []);

  return (
    <div className="p-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">
            User Management
          </h1>
          <p className="text-slate-400 mt-1">
            Manage user accounts, roles, and access permissions.
          </p>
        </div>

        <button
          onClick={loadUsers}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/30 text-red-400 rounded-lg p-4">
          {error}
        </div>
      )}

      <div className="bg-[#101a2b] border border-slate-800 rounded-xl overflow-hidden">
        {loading ? (
          <p className="p-6 text-slate-400">Loading users...</p>
        ) : users.length === 0 ? (
          <div className="p-10 text-center">
            <UsersIcon className="mx-auto text-slate-500 mb-3" size={32} />
            <p className="text-white font-medium">No users found</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#0b1120] text-slate-400">
                <tr>
                  <th className="px-6 py-4">Name</th>
                  <th className="px-6 py-4">Email</th>
                  <th className="px-6 py-4">Role</th>
                  <th className="px-6 py-4">Account Status</th>
                </tr>
              </thead>

              <tbody>
                {users.map((user) => (
                  <tr
                    key={user.id}
                    className="border-t border-slate-800 text-slate-300"
                  >
                    <td className="px-6 py-4 text-white font-medium">
                      {user.full_name}
                    </td>

                    <td className="px-6 py-4">{user.email}</td>

                    <td className="px-6 py-4">
                      <select
                        value={user.role}
                        onChange={(e) =>
                          updateUser(
                            user.id,
                            e.target.value,
                            user.is_active
                          )
                        }
                        className="bg-[#0b1120] border border-slate-700 rounded-lg px-3 py-2 text-white"
                      >
                        <option value="analyst">Analyst</option>
                        <option value="admin">Administrator</option>
                      </select>
                    </td>

                    <td className="px-6 py-4">
                      <select
                        value={String(user.is_active)}
                        onChange={(e) =>
                          updateUser(
                            user.id,
                            user.role,
                            e.target.value === "true"
                          )
                        }
                        className="bg-[#0b1120] border border-slate-700 rounded-lg px-3 py-2 text-white"
                      >
                        <option value="true">Active</option>
                        <option value="false">Inactive</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
