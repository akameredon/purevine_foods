import React, { useState } from "react";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useGetAdminStats, useListAdminUsers, useListOrders, useListAdminDispatches, useListCommissions } from "@workspace/api-client-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function AdminDashboard() {
  const [userRoleFilter, setUserRoleFilter] = useState<string>("all");
  
  const { data: statsData } = useGetAdminStats();
  const { data: usersData } = useListAdminUsers(userRoleFilter !== "all" ? { role: userRoleFilter } : undefined);
  const { data: ordersData } = useListOrders();
  const { data: dispatchesData } = useListAdminDispatches();
  const { data: commissionsData } = useListCommissions();

  const stats = statsData?.data;
  const users = usersData?.data?.users || [];
  const orders = ordersData?.data || [];
  const dispatches = dispatchesData?.data || [];
  const commissionsObj = commissionsData?.data;
  const commissions = commissionsObj?.commissions || [];

  return (
    <DashboardLayout>
      <div className="p-6 md:p-8 max-w-[1400px] mx-auto space-y-8">
        <div>
          <h1 className="text-3xl font-serif font-bold text-foreground">Admin Control Panel</h1>
          <p className="text-muted-foreground mt-1">Platform overview and management.</p>
        </div>

        <Tabs defaultValue="stats" className="w-full">
          <TabsList className="mb-6 flex flex-wrap h-auto">
            <TabsTrigger value="stats">Platform Stats</TabsTrigger>
            <TabsTrigger value="users">All Users</TabsTrigger>
            <TabsTrigger value="orders">All Orders</TabsTrigger>
            <TabsTrigger value="dispatch">Dispatch Log</TabsTrigger>
            <TabsTrigger value="commissions">Commissions</TabsTrigger>
          </TabsList>

          <TabsContent value="stats" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-card border border-border rounded-lg p-6">
                <div className="text-sm text-muted-foreground">Total Users</div>
                <div className="text-3xl font-bold mt-2">{String(stats?.totalUsers || 0)}</div>
              </div>
              <div className="bg-card border border-border rounded-lg p-6">
                <div className="text-sm text-muted-foreground">Total Orders</div>
                <div className="text-3xl font-bold mt-2">{String(stats?.totalOrders || 0)}</div>
              </div>
              <div className="bg-card border border-border rounded-lg p-6">
                <div className="text-sm text-muted-foreground">Total Revenue</div>
                <div className="text-3xl font-bold mt-2 text-primary">₦{String(stats?.totalRevenue || 0)}</div>
              </div>
              <div className="bg-card border border-border rounded-lg p-6">
                <div className="text-sm text-muted-foreground">Pending Orders</div>
                <div className="text-3xl font-bold mt-2">{String(stats?.pendingOrders || 0)}</div>
              </div>
              <div className="bg-card border border-border rounded-lg p-6">
                <div className="text-sm text-muted-foreground">Active Products</div>
                <div className="text-3xl font-bold mt-2">{String(stats?.activeProducts || 0)}</div>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="users" className="space-y-4">
            <div className="bg-card border border-border rounded-lg p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-medium">Platform Users</h2>
                <div className="w-48">
                  <Select value={userRoleFilter} onValueChange={setUserRoleFilter}>
                    <SelectTrigger>
                      <SelectValue placeholder="Filter by role" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Roles</SelectItem>
                      <SelectItem value="customer">Customer</SelectItem>
                      <SelectItem value="supplier">Supplier</SelectItem>
                      <SelectItem value="agent">Agent</SelectItem>
                      <SelectItem value="aggregator">Aggregator</SelectItem>
                      <SelectItem value="admin">Admin</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-border text-muted-foreground">
                      <th className="pb-3 font-medium">Name</th>
                      <th className="pb-3 font-medium">Email</th>
                      <th className="pb-3 font-medium">Role</th>
                      <th className="pb-3 font-medium">Joined</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((u: any) => (
                      <tr key={u.id} className="border-b border-border/50">
                        <td className="py-3">{u.fullName}</td>
                        <td className="py-3 text-muted-foreground">{u.email}</td>
                        <td className="py-3 capitalize">{u.role}</td>
                        <td className="py-3 text-muted-foreground">{new Date(u.createdAt).toLocaleDateString()}</td>
                      </tr>
                    ))}
                    {users.length === 0 && (
                      <tr>
                        <td colSpan={4} className="py-8 text-center text-muted-foreground">No users found.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="orders" className="space-y-4">
            <div className="bg-card border border-border rounded-lg p-6">
              <h2 className="text-xl font-medium mb-4">All Orders</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-border text-muted-foreground">
                      <th className="pb-3 font-medium">Order ID</th>
                      <th className="pb-3 font-medium">Amount</th>
                      <th className="pb-3 font-medium">Status</th>
                      <th className="pb-3 font-medium">Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.map((o: any) => (
                      <tr key={o.id} className="border-b border-border/50">
                        <td className="py-3">{o.id.substring(0,8)}</td>
                        <td className="py-3 font-medium">₦{o.totalAmount}</td>
                        <td className="py-3 capitalize">{o.status}</td>
                        <td className="py-3 text-muted-foreground">{new Date(o.createdAt).toLocaleDateString()}</td>
                      </tr>
                    ))}
                    {orders.length === 0 && (
                      <tr>
                        <td colSpan={4} className="py-8 text-center text-muted-foreground">No orders found.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="dispatch" className="space-y-4">
            <div className="bg-card border border-border rounded-lg p-6">
              <h2 className="text-xl font-medium mb-4">Dispatch Log</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-border text-muted-foreground">
                      <th className="pb-3 font-medium">Dispatch ID</th>
                      <th className="pb-3 font-medium">Order ID</th>
                      <th className="pb-3 font-medium">Supplier Dist.</th>
                      <th className="pb-3 font-medium">Agent Dist.</th>
                      <th className="pb-3 font-medium">Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {dispatches.map((d: any) => (
                      <tr key={d.id} className="border-b border-border/50">
                        <td className="py-3">{d.id.substring(0,8)}</td>
                        <td className="py-3">{d.orderId.substring(0,8)}</td>
                        <td className="py-3">{d.supplierDistanceKm || '-'} km</td>
                        <td className="py-3">{d.agentDistanceKm || '-'} km</td>
                        <td className="py-3 text-muted-foreground">{new Date(d.createdAt).toLocaleDateString()}</td>
                      </tr>
                    ))}
                    {dispatches.length === 0 && (
                      <tr>
                        <td colSpan={5} className="py-8 text-center text-muted-foreground">No dispatch records found.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="commissions" className="space-y-4">
            <div className="bg-card border border-border rounded-lg p-6">
              <h2 className="text-xl font-medium mb-4">Commissions</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-border text-muted-foreground">
                      <th className="pb-3 font-medium">Agent</th>
                      <th className="pb-3 font-medium">Order ID</th>
                      <th className="pb-3 font-medium">Amount</th>
                      <th className="pb-3 font-medium">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {commissions.map((c: any) => (
                      <tr key={c.id} className="border-b border-border/50">
                        <td className="py-3">{c.agentName}</td>
                        <td className="py-3">{c.orderId.substring(0,8)}</td>
                        <td className="py-3 font-medium">₦{c.amount}</td>
                        <td className="py-3 capitalize">{c.status}</td>
                      </tr>
                    ))}
                    {commissions.length === 0 && (
                      <tr>
                        <td colSpan={4} className="py-8 text-center text-muted-foreground">No commissions found.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
}
