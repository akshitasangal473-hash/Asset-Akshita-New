import { Layout } from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertAssetRequestSchema } from "@shared/schema";
import { api } from "@shared/routes";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, Loader2, Search, Send, Upload } from "lucide-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

export default function AssetRequest() {
  const [searchTerm, setSearchTerm] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: requests, isLoading } = useQuery({
    queryKey: [api.planning.requests.list.path],
    queryFn: async () => {
      const res = await fetch(api.planning.requests.list.path);
      return api.planning.requests.list.responses[200].parse(await res.json());
    }
  });

  const createMutation = useMutation({
    mutationFn: async (data: any) => {
      const res = await fetch(api.planning.requests.create.path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
      });
      return api.planning.requests.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.planning.requests.list.path] });
      setIsDialogOpen(false);
      form.reset();
      toast({ title: "Success", description: "Request submitted successfully" });
    }
  });

  const form = useForm({
    resolver: zodResolver(insertAssetRequestSchema),
    defaultValues: { title: "", description: "", quantity: 1, status: "pending", priority: "medium" }
  });

  const filtered = requests?.filter(r => r.title.toLowerCase().includes(searchTerm.toLowerCase()));

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 flex items-center gap-2">
              <Send className="h-8 w-8 text-blue-600" />
              Asset Requests
            </h1>
            <p className="text-slate-500">Manage and track asset purchase requests</p>
          </div>

          <div className="flex gap-2">
            <Button variant="outline" onClick={() => toast({ title: "Info", description: "Bulk upload feature coming soon" })}>
              <Upload className="mr-2 h-4 w-4" /> Bulk Upload
            </Button>
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button className="bg-blue-600 hover:bg-blue-700">
                  <Plus className="mr-2 h-4 w-4" /> New Request
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader><DialogTitle>New Asset Request</DialogTitle></DialogHeader>
                <Form {...form}>
                  <form onSubmit={form.handleSubmit((data) => createMutation.mutate(data))} className="space-y-4">
                    <FormField control={form.control} name="title" render={({ field }) => (
                      <FormItem><FormLabel>Title</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                    )} />
                    <FormField control={form.control} name="quantity" render={({ field }) => (
                      <FormItem><FormLabel>Quantity</FormLabel><FormControl><Input type="number" {...field} onChange={e => field.onChange(parseInt(e.target.value))} /></FormControl><FormMessage /></FormItem>
                    )} />
                    <Button type="submit" disabled={createMutation.isPending} className="w-full">
                      {createMutation.isPending ? "Submitting..." : "Submit Request"}
                    </Button>
                  </form>
                </Form>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        <div className="flex items-center gap-2 max-w-sm">
          <Search className="h-4 w-4 text-slate-400" />
          <Input placeholder="Search requests..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
        </div>

        <div className="rounded-md border bg-white shadow-sm">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Request Title</TableHead>
                <TableHead>Qty</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Priority</TableHead>
                <TableHead>Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow><TableCell colSpan={5} className="text-center py-8"><Loader2 className="h-8 w-8 animate-spin mx-auto text-blue-600" /></TableCell></TableRow>
              ) : filtered?.length === 0 ? (
                <TableRow><TableCell colSpan={5} className="text-center py-8 text-slate-500">No requests found.</TableCell></TableRow>
              ) : (
                filtered?.map(r => (
                  <TableRow key={r.id}>
                    <TableCell className="font-medium">{r.title}</TableCell>
                    <TableCell>{r.quantity}</TableCell>
                    <TableCell><span className="px-2 py-1 rounded-full text-xs bg-amber-50 text-amber-700 uppercase">{r.status}</span></TableCell>
                    <TableCell><span className="px-2 py-1 rounded-full text-xs bg-blue-50 text-blue-700 uppercase">{r.priority}</span></TableCell>
                    <TableCell className="text-slate-500">{new Date(r.requestedDate!).toLocaleDateString()}</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    </Layout>
  );
}
