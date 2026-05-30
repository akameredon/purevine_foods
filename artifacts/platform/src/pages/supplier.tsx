import React, { useState } from "react";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/lib/auth";
import { 
  useListProducts, 
  useListInventory, 
  useListOrders, 
  useCreateProduct, 
  useUpdateProduct, 
  useUpsertInventory, 
  useUpdateOrderStatus,
  getListProductsQueryKey,
  getListInventoryQueryKey,
  getListOrdersQueryKey
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { toast } from "@/hooks/use-toast";
import { Plus, Edit2, Package, MapPin } from "lucide-react";

const productSchema = z.object({
  name: z.string().min(1, "Name is required"),
  category: z.string().min(1, "Category is required"),
  unit: z.string().min(1, "Unit is required"),
  basePrice: z.string().min(1, "Base price is required"),
  description: z.string().optional(),
});

const inventorySchema = z.object({
  productId: z.string().min(1, "Product is required"),
  quantityAvailable: z.coerce.number().min(0, "Quantity must be 0 or more"),
  priceOverride: z.string().optional(),
  locationLabel: z.string().optional(),
});

export default function SupplierDashboard() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  
  const { data: productsData, isLoading: isLoadingProducts } = useListProducts({ supplierId: user?.id });
  const { data: inventoryData, isLoading: isLoadingInventory } = useListInventory({ supplierId: user?.id });
  const { data: ordersData, isLoading: isLoadingOrders } = useListOrders();

  const createProduct = useCreateProduct();
  const updateProduct = useUpdateProduct();
  const upsertInventory = useUpsertInventory();
  const updateOrderStatus = useUpdateOrderStatus();

  const products = productsData?.data || [];
  const inventory = inventoryData?.data || [];
  const orders = ordersData?.data || [];

  const [isProductDialogOpen, setIsProductDialogOpen] = useState(false);
  const [isInventoryDialogOpen, setIsInventoryDialogOpen] = useState(false);
  const [editingProductId, setEditingProductId] = useState<string | null>(null);

  const productForm = useForm<z.infer<typeof productSchema>>({
    resolver: zodResolver(productSchema),
    defaultValues: { name: "", category: "", unit: "", basePrice: "", description: "" },
  });

  const inventoryForm = useForm<z.infer<typeof inventorySchema>>({
    resolver: zodResolver(inventorySchema),
    defaultValues: { productId: "", quantityAvailable: 0, priceOverride: "", locationLabel: "" },
  });

  const handleOpenEditProduct = (product: any) => {
    setEditingProductId(product.id);
    productForm.reset({
      name: product.name,
      category: product.category,
      unit: product.unit,
      basePrice: product.basePrice,
      description: product.description || "",
    });
    setIsProductDialogOpen(true);
  };

  const handleOpenAddProduct = () => {
    setEditingProductId(null);
    productForm.reset({ name: "", category: "", unit: "", basePrice: "", description: "" });
    setIsProductDialogOpen(true);
  };

  const onProductSubmit = (values: z.infer<typeof productSchema>) => {
    if (editingProductId) {
      updateProduct.mutate({ id: editingProductId, data: values }, {
        onSuccess: () => {
          toast({ title: "Product updated successfully" });
          setIsProductDialogOpen(false);
          queryClient.invalidateQueries({ queryKey: getListProductsQueryKey() });
        },
        onError: (err: any) => toast({ title: "Failed to update product", description: err.message, variant: "destructive" })
      });
    } else {
      createProduct.mutate({ data: values }, {
        onSuccess: () => {
          toast({ title: "Product created successfully" });
          setIsProductDialogOpen(false);
          queryClient.invalidateQueries({ queryKey: getListProductsQueryKey() });
        },
        onError: (err: any) => toast({ title: "Failed to create product", description: err.message, variant: "destructive" })
      });
    }
  };

  const onInventorySubmit = (values: z.infer<typeof inventorySchema>) => {
    upsertInventory.mutate({ data: values }, {
      onSuccess: () => {
        toast({ title: "Inventory updated successfully" });
        setIsInventoryDialogOpen(false);
        queryClient.invalidateQueries({ queryKey: getListInventoryQueryKey() });
      },
      onError: (err: any) => toast({ title: "Failed to update inventory", description: err.message, variant: "destructive" })
    });
  };

  const handleUpdateOrderStatus = (orderId: string, status: "confirmed" | "dispatched") => {
    updateOrderStatus.mutate({ id: orderId, data: { status, supplierId: user?.id } }, {
      onSuccess: () => {
        toast({ title: `Order marked as ${status}` });
        queryClient.invalidateQueries({ queryKey: getListOrdersQueryKey() });
      },
      onError: (err: any) => toast({ title: "Failed to update order", description: err.message, variant: "destructive" })
    });
  };

  return (
    <DashboardLayout>
      <div className="p-6 md:p-8 max-w-[1400px] mx-auto space-y-8">
        <div>
          <h1 className="text-3xl font-serif font-bold text-foreground">Supplier Portal</h1>
          <p className="text-muted-foreground mt-1">Manage your products, inventory, and incoming orders.</p>
        </div>

        <Tabs defaultValue="products" className="w-full">
          <TabsList className="mb-6 flex flex-wrap h-auto">
            <TabsTrigger value="products">My Products</TabsTrigger>
            <TabsTrigger value="inventory">Inventory</TabsTrigger>
            <TabsTrigger value="orders">Incoming Orders</TabsTrigger>
          </TabsList>

          <TabsContent value="products" className="space-y-4">
            <div className="flex justify-between items-center bg-card border border-border rounded-lg p-6 mb-4">
              <div>
                <h2 className="text-xl font-medium">Product Catalog</h2>
                <p className="text-sm text-muted-foreground mt-1">Products you offer on the platform.</p>
              </div>
              <Dialog open={isProductDialogOpen} onOpenChange={setIsProductDialogOpen}>
                <DialogTrigger asChild>
                  <Button onClick={handleOpenAddProduct} data-testid="button-add-product"><Plus className="w-4 h-4 mr-2" /> Add Product</Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>{editingProductId ? "Edit Product" : "Add New Product"}</DialogTitle>
                  </DialogHeader>
                  <Form {...productForm}>
                    <form onSubmit={productForm.handleSubmit(onProductSubmit)} className="space-y-4">
                      <FormField control={productForm.control} name="name" render={({ field }) => (
                        <FormItem><FormLabel>Product Name</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                      )} />
                      <div className="grid grid-cols-2 gap-4">
                        <FormField control={productForm.control} name="category" render={({ field }) => (
                          <FormItem><FormLabel>Category</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                        )} />
                        <FormField control={productForm.control} name="unit" render={({ field }) => (
                          <FormItem><FormLabel>Unit (e.g., kg, bag, liter)</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                        )} />
                      </div>
                      <FormField control={productForm.control} name="basePrice" render={({ field }) => (
                        <FormItem><FormLabel>Base Price (₦)</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>
                      )} />
                      <FormField control={productForm.control} name="description" render={({ field }) => (
                        <FormItem><FormLabel>Description</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                      )} />
                      <div className="flex justify-end pt-4">
                        <Button type="submit" disabled={createProduct.isPending || updateProduct.isPending}>
                          Save Product
                        </Button>
                      </div>
                    </form>
                  </Form>
                </DialogContent>
              </Dialog>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {isLoadingProducts ? (
                <div className="col-span-full p-8 text-center text-muted-foreground">Loading products...</div>
              ) : products.length === 0 ? (
                <div className="col-span-full p-8 text-center border border-dashed rounded-lg text-muted-foreground">
                  No products found. Add your first product to start selling.
                </div>
              ) : (
                products.map((p: any) => (
                  <div key={p.id} className="bg-card border border-border rounded-lg p-5 hover-elevate transition-all">
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="font-serif font-bold text-lg">{p.name}</h3>
                      <Button variant="ghost" size="icon" onClick={() => handleOpenEditProduct(p)} className="h-8 w-8">
                        <Edit2 className="h-4 w-4" />
                      </Button>
                    </div>
                    <div className="flex items-center text-sm text-muted-foreground mb-4">
                      <Package className="w-4 h-4 mr-1" /> {p.category}
                    </div>
                    <div className="text-xl font-medium text-primary">
                      ₦{p.basePrice} <span className="text-sm font-normal text-muted-foreground">/ {p.unit}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </TabsContent>

          <TabsContent value="inventory" className="space-y-4">
            <div className="flex justify-between items-center bg-card border border-border rounded-lg p-6 mb-4">
              <div>
                <h2 className="text-xl font-medium">Inventory Management</h2>
                <p className="text-sm text-muted-foreground mt-1">Track and update your available stock.</p>
              </div>
              <Dialog open={isInventoryDialogOpen} onOpenChange={setIsInventoryDialogOpen}>
                <DialogTrigger asChild>
                  <Button onClick={() => {
                    inventoryForm.reset({ productId: "", quantityAvailable: 0, priceOverride: "", locationLabel: "" });
                  }} data-testid="button-update-inventory">Update Stock</Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Update Inventory</DialogTitle>
                  </DialogHeader>
                  <Form {...inventoryForm}>
                    <form onSubmit={inventoryForm.handleSubmit(onInventorySubmit)} className="space-y-4">
                      <FormField control={inventoryForm.control} name="productId" render={({ field }) => (
                        <FormItem>
                          <FormLabel>Product</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger><SelectValue placeholder="Select product" /></SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {products.map((p: any) => (
                                <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )} />
                      <FormField control={inventoryForm.control} name="quantityAvailable" render={({ field }) => (
                        <FormItem><FormLabel>Quantity Available</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>
                      )} />
                      <FormField control={inventoryForm.control} name="priceOverride" render={({ field }) => (
                        <FormItem><FormLabel>Price Override (Optional)</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>
                      )} />
                      <FormField control={inventoryForm.control} name="locationLabel" render={({ field }) => (
                        <FormItem><FormLabel>Location Label</FormLabel><FormControl><Input placeholder="e.g. Main Warehouse" {...field} /></FormControl><FormMessage /></FormItem>
                      )} />
                      <div className="flex justify-end pt-4">
                        <Button type="submit" disabled={upsertInventory.isPending}>Save Inventory</Button>
                      </div>
                    </form>
                  </Form>
                </DialogContent>
              </Dialog>
            </div>

            <div className="bg-card border border-border rounded-lg overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-border bg-muted/20 text-muted-foreground">
                      <th className="px-6 py-4 font-medium">Product</th>
                      <th className="px-6 py-4 font-medium">Available Stock</th>
                      <th className="px-6 py-4 font-medium">Price</th>
                      <th className="px-6 py-4 font-medium">Location</th>
                      <th className="px-6 py-4 font-medium">Last Updated</th>
                    </tr>
                  </thead>
                  <tbody>
                    {isLoadingInventory ? (
                      <tr><td colSpan={5} className="px-6 py-8 text-center text-muted-foreground">Loading inventory...</td></tr>
                    ) : inventory.length === 0 ? (
                      <tr><td colSpan={5} className="px-6 py-8 text-center text-muted-foreground">No inventory records found.</td></tr>
                    ) : (
                      inventory.map((inv: any) => (
                        <tr key={inv.id} className="border-b border-border/50 hover:bg-muted/10 transition-colors">
                          <td className="px-6 py-4 font-medium">{inv.productName}</td>
                          <td className="px-6 py-4">
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${inv.quantityAvailable > 10 ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'}`}>
                              {inv.quantityAvailable} {inv.productUnit}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            {inv.priceOverride ? `₦${inv.priceOverride} (Override)` : 'Base Price'}
                          </td>
                          <td className="px-6 py-4 text-muted-foreground flex items-center">
                            {inv.locationLabel ? <><MapPin className="w-3 h-3 mr-1" /> {inv.locationLabel}</> : '-'}
                          </td>
                          <td className="px-6 py-4 text-muted-foreground">{new Date(inv.updatedAt).toLocaleDateString()}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="orders" className="space-y-4">
            <div className="bg-card border border-border rounded-lg overflow-hidden">
              <div className="p-6 border-b border-border">
                <h2 className="text-xl font-medium">Incoming Orders</h2>
                <p className="text-sm text-muted-foreground mt-1">Process orders assigned to your stock.</p>
              </div>
              <div className="divide-y divide-border">
                {isLoadingOrders ? (
                  <div className="p-8 text-center text-muted-foreground">Loading orders...</div>
                ) : orders.length === 0 ? (
                  <div className="p-8 text-center text-muted-foreground">No incoming orders found.</div>
                ) : (
                  orders.map((o: any) => (
                    <div key={o.id} className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-muted/5 transition-colors">
                      <div>
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="font-medium text-lg">Order #{o.id.substring(0,8)}</h3>
                          <span className={`px-2 py-1 text-xs rounded-md uppercase tracking-wider font-medium
                            ${o.status === 'pending' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-500' : 
                              o.status === 'confirmed' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400' : 
                              o.status === 'dispatched' ? 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400' : 
                              'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'}`}>
                            {o.status}
                          </span>
                        </div>
                        <div className="text-sm text-muted-foreground flex flex-wrap gap-x-4 gap-y-1">
                          <span><strong>Total:</strong> ₦{o.totalAmount}</span>
                          <span><strong>Date:</strong> {new Date(o.createdAt).toLocaleString()}</span>
                        </div>
                        {o.items && o.items.length > 0 && (
                          <div className="mt-3 text-sm">
                            <span className="font-medium text-foreground">Items: </span>
                            {o.items.map((item: any) => `${item.quantity}x ${item.productName}`).join(", ")}
                          </div>
                        )}
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {o.status === 'pending' && (
                          <Button onClick={() => handleUpdateOrderStatus(o.id, 'confirmed')} variant="outline" size="sm">
                            Confirm Order
                          </Button>
                        )}
                        {(o.status === 'pending' || o.status === 'confirmed') && (
                          <Button onClick={() => handleUpdateOrderStatus(o.id, 'dispatched')} size="sm">
                            Mark Dispatched
                          </Button>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
}
