import { Layout } from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertNeedAssessmentSchema } from "@shared/schema";
import { api } from "@shared/routes";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, Loader2, Search, ClipboardList } from "lucide-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { useDepartments } from "@/hooks/use-master-data";

export default function NeedAssessment() {
  const [searchTerm, setSearchTerm] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { useList: useDepts } = useDepartments;
  const { data: departments } = useDepts();

  const { data: assessments, isLoading } = useQuery({
    queryKey: [api.planning.assessments.list.path],
    queryFn: async () => {
      const res = await fetch(api.planning.assessments.list.path);
      return api.planning.assessments.list.responses[200].parse(await res.json());
    }
  });

  const createMutation = useMutation({
    mutationFn: async (data: any) => {
      const res = await fetch(api.planning.assessments.create.path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
      });
      return api.planning.assessments.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.planning.assessments.list.path] });
      setIsDialogOpen(false);
      form.reset();
      toast({ title: "Success", description: "Assessment created successfully" });
    }
  });

  const form = useForm({
    resolver: zodResolver(insertNeedAssessmentSchema),
    defaultValues: { title: "", description: "", priority: "medium", status: "draft" }
  });

  const filtered = assessments?.filter(a => a.title.toLowerCase().includes(searchTerm.toLowerCase()));

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 flex items-center gap-2">
              <ClipboardList className="h-8 w-8 text-blue-600" />
              Need Assessment
            </h1>
            <p className="text-slate-500">Evaluate and plan asset requirements</p>
          </div>

          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-blue-600 hover:bg-blue-700">
                <Plus className="mr-2 h-4 w-4" /> New Assessment
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle>Create Need Assessment</DialogTitle></DialogHeader>
              <Form {...form}>
                <form onSubmit={form.handleSubmit((data) => createMutation.mutate(data))} className="space-y-4">
                  <FormField control={form.control} name="title" render={({ field }) => (
                    <FormItem><FormLabel>Title</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <FormField control={form.control} name="description" render={({ field }) => (
                    <FormItem><FormLabel>Description</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                  <Button type="submit" disabled={createMutation.isPending} className="w-full">
                    {createMutation.isPending ? "Saving..." : "Create"}
                  </Button>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        </div>

        <div className="flex items-center gap-2 max-w-sm">
          <Search className="h-4 w-4 text-slate-400" />
          <Input placeholder="Search assessments..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
        </div>

        <div className="rounded-md border bg-white shadow-sm">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Title</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Priority</TableHead>
                <TableHead>Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow><TableCell colSpan={4} className="text-center py-8"><Loader2 className="h-8 w-8 animate-spin mx-auto text-blue-600" /></TableCell></TableRow>
              ) : filtered?.length === 0 ? (
                <TableRow><TableCell colSpan={4} className="text-center py-8 text-slate-500">No assessments found.</TableCell></TableRow>
              ) : (
                filtered?.map(a => (
                  <TableRow key={a.id}>
                    <TableCell className="font-medium">{a.title}</TableCell>
                    <TableCell><span className="px-2 py-1 rounded-full text-xs bg-slate-100 uppercase">{a.status}</span></TableCell>
                    <TableCell><span className="px-2 py-1 rounded-full text-xs bg-blue-50 text-blue-700 uppercase">{a.priority}</span></TableCell>
                    <TableCell className="text-slate-500">{new Date(a.requestedDate!).toLocaleDateString()}</TableCell>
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
