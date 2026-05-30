import React, { useState } from "react";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/lib/auth";
import { useListSuppliers, useListAgents, useRecruitUser, getListSuppliersQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "@/hooks/use-toast";

export default function AggregatorDashboard() {
  const queryClient = useQueryClient();
  const { data: suppliersData, isLoading: isLoadingSuppliers } = useListSuppliers();
  const { data: agentsData, isLoading: isLoadingAgents } = useListAgents();
  const recruitUser = useRecruitUser();

  const suppliers = suppliersData?.data || [];
  const agents = agentsData?.data || [];

  const [recruitEmail, setRecruitEmail] = useState("");

  const handleRecruit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!recruitEmail) return;

    recruitUser.mutate({ data: { targetEmail: recruitEmail, targetRole: "supplier" } }, {
      onSuccess: () => {
        toast({ title: "Recruitment invitation sent to " + recruitEmail });
        setRecruitEmail("");
        queryClient.invalidateQueries({ queryKey: getListSuppliersQueryKey() });
      },
      onError: (err: any) => {
        toast({ title: "Failed to send invitation", description: err.message, variant: "destructive" });
      }
    });
  };

  return (
    <DashboardLayout>
      <div className="p-6 md:p-8 max-w-6xl mx-auto space-y-8">
        <div>
          <h1 className="text-3xl font-serif font-bold text-foreground">Aggregator Portal</h1>
          <p className="text-muted-foreground mt-1">Manage your network of farmers and track performance.</p>
        </div>

        <Tabs defaultValue="farmers" className="w-full">
          <TabsList className="mb-6">
            <TabsTrigger value="farmers">My Farmers</TabsTrigger>
            <TabsTrigger value="recruit">Recruit</TabsTrigger>
            <TabsTrigger value="performance">Performance</TabsTrigger>
          </TabsList>

          <TabsContent value="farmers" className="space-y-4">
            <div className="bg-card border border-border rounded-lg p-6">
              <h2 className="text-xl font-medium mb-4">Farmer Network</h2>
              {isLoadingSuppliers ? (
                <div>Loading...</div>
              ) : (
                <div className="space-y-4">
                  {suppliers.length === 0 ? (
                    <p className="text-muted-foreground">You haven't recruited any farmers yet.</p>
                  ) : (
                    suppliers.map(s => (
                      <div key={s.userId} className="p-4 border border-border rounded-md flex justify-between items-center">
                        <div>
                          <div className="font-medium">{s.businessName || s.fullName}</div>
                          <div className="text-sm text-muted-foreground">{s.email} · {s.locationLabel || "No location set"}</div>
                        </div>
                        <div className="text-xs px-2 py-1 bg-secondary text-secondary-foreground rounded-full">
                          Joined {new Date(s.createdAt).toLocaleDateString()}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          </TabsContent>

          <TabsContent value="recruit" className="space-y-4">
            <div className="bg-card border border-border rounded-lg p-6">
              <h2 className="text-xl font-medium mb-4">Recruit New Farmer</h2>
              <form onSubmit={handleRecruit} className="max-w-md space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email">Farmer Email Address</Label>
                  <Input 
                    id="email" 
                    type="email"
                    value={recruitEmail} 
                    onChange={e => setRecruitEmail(e.target.value)} 
                    placeholder="farmer@example.com"
                  />
                </div>
                <Button type="submit" disabled={!recruitEmail || recruitUser.isPending}>
                  {recruitUser.isPending ? "Sending..." : "Send Invitation"}
                </Button>
              </form>
            </div>
          </TabsContent>

          <TabsContent value="performance" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-card border border-border rounded-lg p-6 flex flex-col justify-center">
                <div className="text-sm text-muted-foreground">Total Recruited Farmers</div>
                <div className="text-4xl font-bold text-primary mt-2">{suppliers.length}</div>
              </div>
              <div className="bg-card border border-border rounded-lg p-6 flex flex-col justify-center">
                <div className="text-sm text-muted-foreground">Total Active Agents</div>
                <div className="text-4xl font-bold text-accent-foreground mt-2">{agents.length}</div>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
}
