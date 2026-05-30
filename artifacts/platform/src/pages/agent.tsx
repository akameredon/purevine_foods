import React, { useState } from "react";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/lib/auth";
import { useListOrders, useUpdateOrderStatus, useListCommissions, useGetNearestDispatch, getListOrdersQueryKey, getGetNearestDispatchQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "@/hooks/use-toast";

export default function AgentDashboard() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { data: ordersData, isLoading: isLoadingOrders } = useListOrders();
  const { data: commissionsData, isLoading: isLoadingCommissions } = useListCommissions();
  const updateOrder = useUpdateOrderStatus();

  const [dispatchOrderId, setDispatchOrderId] = useState("");
  const { data: dispatchData, isLoading: isLoadingDispatch, refetch: getDispatch } = useGetNearestDispatch(
    { orderId: dispatchOrderId },
    { query: { enabled: false, queryKey: getGetNearestDispatchQueryKey({ orderId: dispatchOrderId }) } }
  );

  const orders = ordersData?.data || [];
  const commissionsObj = commissionsData?.data;
  const commissions = commissionsObj?.commissions || [];
  const totalEarnings = commissionsObj?.summary?.totalPaid || "0";
  const pendingEarnings = commissionsObj?.summary?.totalPending || "0";

  const handleMarkDelivered = (orderId: string) => {
    updateOrder.mutate({ id: orderId, data: { status: "delivered" } }, {
      onSuccess: () => {
        toast({ title: "Order updated to delivered" });
        queryClient.invalidateQueries({ queryKey: getListOrdersQueryKey() });
      },
      onError: (err: any) => {
        toast({ title: "Failed to update order", description: err.message, variant: "destructive" });
      }
    });
  };

  const handleFindNearest = (e: React.FormEvent) => {
    e.preventDefault();
    if (dispatchOrderId) {
      getDispatch();
    }
  };

  return (
    <DashboardLayout>
      <div className="p-6 md:p-8 max-w-6xl mx-auto space-y-8">
        <div>
          <h1 className="text-3xl font-serif font-bold text-foreground">Agent Portal</h1>
          <p className="text-muted-foreground mt-1">Manage orders, track commissions, and optimize routing.</p>
        </div>

        <Tabs defaultValue="orders" className="w-full">
          <TabsList className="mb-6">
            <TabsTrigger value="orders">My Orders</TabsTrigger>
            <TabsTrigger value="earnings">My Earnings</TabsTrigger>
            <TabsTrigger value="routing">Nearest Supplier</TabsTrigger>
          </TabsList>

          <TabsContent value="orders" className="space-y-4">
            <div className="bg-card border border-border rounded-lg p-6">
              <h2 className="text-xl font-medium mb-4">Assigned Orders</h2>
              {isLoadingOrders ? (
                <div>Loading...</div>
              ) : (
                <div className="space-y-4">
                  {orders.length === 0 ? (
                    <p className="text-muted-foreground">No orders assigned to you yet.</p>
                  ) : (
                    orders.map(o => (
                      <div key={o.id} className="p-4 border border-border rounded-md flex justify-between items-center">
                        <div>
                          <div className="font-medium">Order #{o.id.substring(0,8)}</div>
                          <div className="text-sm text-muted-foreground">
                            Status: <span className="capitalize">{o.status}</span> · Total: ₦{o.totalAmount}
                          </div>
                          <div className="text-sm text-muted-foreground mt-1">
                            Deliver to: {o.deliveryAddress}, {o.deliveryCity}, {o.deliveryState}
                          </div>
                        </div>
                        {o.status === "dispatched" && (
                          <Button onClick={() => handleMarkDelivered(o.id)} disabled={updateOrder.isPending}>
                            Mark Delivered
                          </Button>
                        )}
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          </TabsContent>

          <TabsContent value="earnings" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              <div className="bg-card border border-border rounded-lg p-6 flex flex-col justify-center">
                <div className="text-sm text-muted-foreground">Total Paid Earnings</div>
                <div className="text-3xl font-bold text-primary mt-2">₦{totalEarnings}</div>
              </div>
              <div className="bg-card border border-border rounded-lg p-6 flex flex-col justify-center">
                <div className="text-sm text-muted-foreground">Pending Earnings</div>
                <div className="text-3xl font-bold text-accent-foreground mt-2">₦{pendingEarnings}</div>
              </div>
            </div>

            <div className="bg-card border border-border rounded-lg p-6">
              <h2 className="text-xl font-medium mb-4">Commission History</h2>
              {isLoadingCommissions ? (
                <div>Loading...</div>
              ) : (
                <div className="space-y-4">
                  {commissions.length === 0 ? (
                    <p className="text-muted-foreground">No commissions recorded.</p>
                  ) : (
                    commissions.map(c => (
                      <div key={c.id} className="p-4 border border-border rounded-md flex justify-between items-center">
                        <div>
                          <div className="font-medium">Order #{c.orderId.substring(0,8)}</div>
                          <div className="text-sm text-muted-foreground">
                            Status: <span className="capitalize">{c.status}</span> · Rate: {c.rate}%
                          </div>
                        </div>
                        <div className="text-lg font-medium">₦{c.amount}</div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          </TabsContent>

          <TabsContent value="routing" className="space-y-4">
            <div className="bg-card border border-border rounded-lg p-6">
              <h2 className="text-xl font-medium mb-4">Find Nearest Supplier</h2>
              <form onSubmit={handleFindNearest} className="flex gap-4 items-end mb-6">
                <div className="flex-1 space-y-2">
                  <Label htmlFor="orderId">Order ID</Label>
                  <Input 
                    id="orderId" 
                    value={dispatchOrderId} 
                    onChange={e => setDispatchOrderId(e.target.value)} 
                    placeholder="Enter order ID..."
                  />
                </div>
                <Button type="submit" disabled={!dispatchOrderId || isLoadingDispatch}>Find</Button>
              </form>

              {dispatchData?.data && (
                <div className="p-4 border border-border rounded-md bg-muted/30">
                  <h3 className="font-medium mb-2">Nearest Supplier Results</h3>
                  {dispatchData.data.nearestSupplier ? (
                    <div className="space-y-1 text-sm">
                      <p><span className="font-medium">Supplier:</span> {dispatchData.data.nearestSupplier.name}</p>
                      <p><span className="font-medium">Location:</span> {dispatchData.data.nearestSupplier.location}</p>
                      <p><span className="font-medium">Distance:</span> {dispatchData.data.nearestSupplier.distanceKm} km</p>
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground">No suppliers available for this order.</p>
                  )}
                </div>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
}
