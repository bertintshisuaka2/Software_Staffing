import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Briefcase, Plus, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";

export default function Applications() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingApp, setEditingApp] = useState<any>(null);
  const [formData, setFormData] = useState({
    agencyId: 0,
    position: "",
    status: "not_applied" as any,
    appliedDate: "",
    lastContactDate: "",
    nextFollowUpDate: "",
    notes: "",
  });

  const utils = trpc.useUtils();
  const { data: applications, isLoading } = trpc.applications.list.useQuery();
  const { data: agencies } = trpc.agencies.list.useQuery();

  const createMutation = trpc.applications.create.useMutation({
    onSuccess: () => {
      utils.applications.list.invalidate();
      toast.success("Application created successfully");
      closeDialog();
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const updateMutation = trpc.applications.update.useMutation({
    onSuccess: () => {
      utils.applications.list.invalidate();
      toast.success("Application updated successfully");
      closeDialog();
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const deleteMutation = trpc.applications.delete.useMutation({
    onSuccess: () => {
      utils.applications.list.invalidate();
      toast.success("Application deleted successfully");
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const openDialog = (app?: any) => {
    if (app) {
      setEditingApp(app);
      setFormData({
        agencyId: app.agencyId,
        position: app.position || "",
        status: app.status,
        appliedDate: app.appliedDate ? new Date(app.appliedDate).toISOString().split('T')[0] : "",
        lastContactDate: app.lastContactDate ? new Date(app.lastContactDate).toISOString().split('T')[0] : "",
        nextFollowUpDate: app.nextFollowUpDate ? new Date(app.nextFollowUpDate).toISOString().split('T')[0] : "",
        notes: app.notes || "",
      });
    } else {
      setEditingApp(null);
      setFormData({
        agencyId: agencies?.[0]?.id || 0,
        position: "",
        status: "not_applied",
        appliedDate: "",
        lastContactDate: "",
        nextFollowUpDate: "",
        notes: "",
      });
    }
    setIsDialogOpen(true);
  };

  const closeDialog = () => {
    setIsDialogOpen(false);
    setEditingApp(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const data = {
      ...formData,
      appliedDate: formData.appliedDate ? new Date(formData.appliedDate) : undefined,
      lastContactDate: formData.lastContactDate ? new Date(formData.lastContactDate) : undefined,
      nextFollowUpDate: formData.nextFollowUpDate ? new Date(formData.nextFollowUpDate) : undefined,
    };
    if (editingApp) {
      updateMutation.mutate({ id: editingApp.id, ...data });
    } else {
      createMutation.mutate(data);
    }
  };

  const handleDelete = (id: number) => {
    if (confirm("Are you sure you want to delete this application?")) {
      deleteMutation.mutate({ id });
    }
  };

  const agencyMap = new Map(agencies?.map(a => [a.id, a.name]) || []);

  const getStatusBadge = (status: string) => {
    const colors: Record<string, string> = {
      not_applied: "bg-gray-100 text-gray-700",
      applied: "bg-blue-100 text-blue-700",
      in_progress: "bg-yellow-100 text-yellow-700",
      interview: "bg-purple-100 text-purple-700",
      offer: "bg-green-100 text-green-700",
      rejected: "bg-red-100 text-red-700",
      accepted: "bg-green-100 text-green-700",
    };
    return colors[status] || colors.not_applied;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Applications</h1>
          <p className="text-gray-600 mt-2">Track your job applications</p>
        </div>
        <Button onClick={() => openDialog()}>
          <Plus className="h-4 w-4 mr-2" />
          Add Application
        </Button>
      </div>

      {isLoading ? (
        <div className="text-center py-12">Loading...</div>
      ) : applications && applications.length === 0 ? (
        <Card>
          <CardContent className="text-center py-12">
            <Briefcase className="h-16 w-16 mx-auto mb-4 text-gray-400" />
            <h3 className="text-lg font-semibold mb-2">No applications yet</h3>
            <p className="text-gray-600 mb-4">Start tracking your job applications</p>
            <Button onClick={() => openDialog()}>
              <Plus className="h-4 w-4 mr-2" />
              Add Your First Application
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {applications?.map((app) => (
            <Card key={app.id}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="text-lg">{agencyMap.get(app.agencyId) || "Unknown Agency"}</CardTitle>
                    {app.position && <p className="text-sm text-gray-600 mt-1">{app.position}</p>}
                    <div className="flex gap-2 mt-3">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusBadge(app.status)}`}>
                        {app.status.replace("_", " ")}
                      </span>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="ghost" size="icon" onClick={() => openDialog(app)}>
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => handleDelete(app.id)}>
                      <Trash2 className="h-4 w-4 text-red-600" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-3 gap-4 text-sm">
                  {app.appliedDate && (
                    <div>
                      <span className="font-medium">Applied:</span> {new Date(app.appliedDate).toLocaleDateString()}
                    </div>
                  )}
                  {app.lastContactDate && (
                    <div>
                      <span className="font-medium">Last Contact:</span> {new Date(app.lastContactDate).toLocaleDateString()}
                    </div>
                  )}
                  {app.nextFollowUpDate && (
                    <div>
                      <span className="font-medium">Follow Up:</span> {new Date(app.nextFollowUpDate).toLocaleDateString()}
                    </div>
                  )}
                </div>
                {app.notes && (
                  <div className="mt-3 text-sm text-gray-600">
                    <span className="font-medium">Notes:</span> {app.notes}
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editingApp ? "Edit Application" : "Add New Application"}</DialogTitle>
            <DialogDescription>
              {editingApp ? "Update application details" : "Track a new job application"}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <Label htmlFor="agencyId">Agency *</Label>
                <Select value={formData.agencyId.toString()} onValueChange={(value) => setFormData({ ...formData, agencyId: parseInt(value) })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {agencies?.map((agency) => (
                      <SelectItem key={agency.id} value={agency.id.toString()}>
                        {agency.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="col-span-2">
                <Label htmlFor="position">Position</Label>
                <Input
                  id="position"
                  value={formData.position}
                  onChange={(e) => setFormData({ ...formData, position: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="status">Status</Label>
                <Select value={formData.status} onValueChange={(value) => setFormData({ ...formData, status: value })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="not_applied">Not Applied</SelectItem>
                    <SelectItem value="applied">Applied</SelectItem>
                    <SelectItem value="in_progress">In Progress</SelectItem>
                    <SelectItem value="interview">Interview</SelectItem>
                    <SelectItem value="offer">Offer</SelectItem>
                    <SelectItem value="rejected">Rejected</SelectItem>
                    <SelectItem value="accepted">Accepted</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="appliedDate">Applied Date</Label>
                <Input
                  id="appliedDate"
                  type="date"
                  value={formData.appliedDate}
                  onChange={(e) => setFormData({ ...formData, appliedDate: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="lastContactDate">Last Contact</Label>
                <Input
                  id="lastContactDate"
                  type="date"
                  value={formData.lastContactDate}
                  onChange={(e) => setFormData({ ...formData, lastContactDate: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="nextFollowUpDate">Next Follow Up</Label>
                <Input
                  id="nextFollowUpDate"
                  type="date"
                  value={formData.nextFollowUpDate}
                  onChange={(e) => setFormData({ ...formData, nextFollowUpDate: e.target.value })}
                />
              </div>
              <div className="col-span-2">
                <Label htmlFor="notes">Notes</Label>
                <Textarea
                  id="notes"
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  rows={3}
                />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={closeDialog}>
                Cancel
              </Button>
              <Button type="submit" disabled={createMutation.isPending || updateMutation.isPending}>
                {editingApp ? "Update" : "Create"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
