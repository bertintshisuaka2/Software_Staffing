import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Building2, Plus, Pencil, Trash2, ExternalLink, Phone, Mail, Upload, Search } from "lucide-react";
import { toast } from "sonner";

export default function Agencies() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isBulkImportOpen, setIsBulkImportOpen] = useState(false);
  const [jsonInput, setJsonInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [tierFilter, setTierFilter] = useState<string>("all");
  const [editingAgency, setEditingAgency] = useState<any>(null);
  const [formData, setFormData] = useState({
    name: "",
    website: "",
    careersUrl: "",
    phone: "",
    email: "",
    contactForm: "",
    services: "",
    specialties: "",
    tier: "tier2" as "tier1" | "tier2" | "tier3",
    notes: "",
  });

  const utils = trpc.useUtils();
  const { data: agencies, isLoading } = trpc.agencies.list.useQuery();

  const createMutation = trpc.agencies.create.useMutation({
    onSuccess: () => {
      utils.agencies.list.invalidate();
      toast.success("Agency created successfully");
      closeDialog();
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const updateMutation = trpc.agencies.update.useMutation({
    onSuccess: () => {
      utils.agencies.list.invalidate();
      toast.success("Agency updated successfully");
      closeDialog();
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const bulkImportMutation = trpc.bulkImport.agencies.useMutation({
    onSuccess: (result) => {
      utils.agencies.list.invalidate();
      toast.success(`Imported ${result.success} agencies${result.failed > 0 ? `, ${result.failed} failed` : ""}`);
      if (result.errors.length > 0) {
        console.error("Import errors:", result.errors);
      }
      setIsBulkImportOpen(false);
      setJsonInput("");
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const deleteMutation = trpc.agencies.delete.useMutation({
    onSuccess: () => {
      utils.agencies.list.invalidate();
      toast.success("Agency deleted successfully");
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const openDialog = (agency?: any) => {
    if (agency) {
      setEditingAgency(agency);
      setFormData({
        name: agency.name || "",
        website: agency.website || "",
        careersUrl: agency.careersUrl || "",
        phone: agency.phone || "",
        email: agency.email || "",
        contactForm: agency.contactForm || "",
        services: agency.services || "",
        specialties: agency.specialties || "",
        tier: (agency.tier as "tier1" | "tier2" | "tier3") || "tier2",
        notes: agency.notes || "",
      });
    } else {
      setEditingAgency(null);
      setFormData({
        name: "",
        website: "",
        careersUrl: "",
        phone: "",
        email: "",
        contactForm: "",
        services: "",
        specialties: "",
        tier: "tier2",
        notes: "",
      });
    }
    setIsDialogOpen(true);
  };

  const closeDialog = () => {
    setIsDialogOpen(false);
    setEditingAgency(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingAgency) {
      updateMutation.mutate({ id: editingAgency.id, ...formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const handleDelete = (id: number) => {
    if (confirm("Are you sure you want to delete this agency?")) {
      deleteMutation.mutate({ id });
    }
  };

  const getTierBadge = (tier: string) => {
    const colors = {
      tier1: "bg-yellow-100 text-yellow-700 border-yellow-300",
      tier2: "bg-blue-100 text-blue-700 border-blue-300",
      tier3: "bg-gray-100 text-gray-700 border-gray-300",
    };
    return colors[tier as keyof typeof colors] || colors.tier2;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Agencies</h1>
          <p className="text-gray-600 mt-2">Manage your staffing agencies</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setIsBulkImportOpen(true)}>
            <Upload className="h-4 w-4 mr-2" />
            Bulk Import
          </Button>
          <Button onClick={() => openDialog()}>
            <Plus className="h-4 w-4 mr-2" />
            Add Agency
          </Button>
        </div>
      </div>

      <div className="flex gap-4 items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input
            placeholder="Search agencies by name, services, or specialties..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={tierFilter} onValueChange={setTierFilter}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Filter by tier" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Tiers</SelectItem>
            <SelectItem value="tier1">Tier 1 Only</SelectItem>
            <SelectItem value="tier2">Tier 2 Only</SelectItem>
            <SelectItem value="tier3">Tier 3 Only</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <div className="text-center py-12">Loading...</div>
      ) : agencies && agencies.length === 0 ? (
        <Card>
          <CardContent className="text-center py-12">
            <Building2 className="h-16 w-16 mx-auto mb-4 text-gray-400" />
            <h3 className="text-lg font-semibold mb-2">No agencies yet</h3>
            <p className="text-gray-600 mb-4">Start by adding your first staffing agency</p>
            <Button onClick={() => openDialog()}>
              <Plus className="h-4 w-4 mr-2" />
              Add Your First Agency
            </Button>
          </CardContent>
        </Card>
      ) : (() => {
        const filteredAgencies = agencies?.filter((agency) => {
          const matchesSearch = searchQuery === "" || 
            agency.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            (agency.services && agency.services.toLowerCase().includes(searchQuery.toLowerCase())) ||
            (agency.specialties && agency.specialties.toLowerCase().includes(searchQuery.toLowerCase()));
          const matchesTier = tierFilter === "all" || agency.tier === tierFilter;
          return matchesSearch && matchesTier;
        });

        if (filteredAgencies && filteredAgencies.length === 0) {
          return (
            <Card>
              <CardContent className="text-center py-12">
                <Building2 className="h-16 w-16 mx-auto mb-4 text-gray-400" />
                <h3 className="text-lg font-semibold mb-2">No agencies found</h3>
                <p className="text-gray-600">Try adjusting your search or filters</p>
              </CardContent>
            </Card>
          );
        }

        return (
          <div>
            <div className="mb-4 text-sm text-gray-600">
              Showing {filteredAgencies?.length} of {agencies?.length} agencies
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredAgencies?.map((agency) => (
            <Card key={agency.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="text-lg">{agency.name}</CardTitle>
                    <span className={`inline-block mt-2 px-2 py-1 text-xs font-medium rounded border ${getTierBadge(agency.tier || "tier2")}`}>
                      {(agency.tier || "tier2").toUpperCase()}
                    </span>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="ghost" size="icon" onClick={() => openDialog(agency)}>
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => handleDelete(agency.id)}>
                      <Trash2 className="h-4 w-4 text-red-600" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                {agency.website && (
                  <a href={agency.website} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-sm text-blue-600 hover:underline">
                    <ExternalLink className="h-4 w-4" />
                    Website
                  </a>
                )}
                {agency.phone && (
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Phone className="h-4 w-4" />
                    {agency.phone}
                  </div>
                )}
                {agency.email && (
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Mail className="h-4 w-4" />
                    {agency.email}
                  </div>
                )}
                {agency.specialties && (
                  <div className="text-sm text-gray-600">
                    <span className="font-medium">Specialties:</span> {agency.specialties}
                  </div>
                )}
              </CardContent>
            </Card>
              ))}
            </div>
          </div>
        );
      })()}

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingAgency ? "Edit Agency" : "Add New Agency"}</DialogTitle>
            <DialogDescription>
              {editingAgency ? "Update agency information" : "Add a new staffing agency to your list"}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <Label htmlFor="name">Agency Name *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label htmlFor="website">Website</Label>
                <Input
                  id="website"
                  type="url"
                  value={formData.website}
                  onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="careersUrl">Careers URL</Label>
                <Input
                  id="careersUrl"
                  type="url"
                  value={formData.careersUrl}
                  onChange={(e) => setFormData({ ...formData, careersUrl: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="phone">Phone</Label>
                <Input
                  id="phone"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                />
              </div>
              <div className="col-span-2">
                <Label htmlFor="contactForm">Contact Form URL</Label>
                <Input
                  id="contactForm"
                  type="url"
                  value={formData.contactForm}
                  onChange={(e) => setFormData({ ...formData, contactForm: e.target.value })}
                />
              </div>
              <div>
                <Label htmlFor="tier">Tier</Label>
                <Select value={formData.tier} onValueChange={(value: any) => setFormData({ ...formData, tier: value })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="tier1">Tier 1 (High Priority)</SelectItem>
                    <SelectItem value="tier2">Tier 2 (Medium)</SelectItem>
                    <SelectItem value="tier3">Tier 3 (Low)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="col-span-2">
                <Label htmlFor="services">Services</Label>
                <Textarea
                  id="services"
                  value={formData.services}
                  onChange={(e) => setFormData({ ...formData, services: e.target.value })}
                  rows={2}
                />
              </div>
              <div className="col-span-2">
                <Label htmlFor="specialties">Specialties</Label>
                <Textarea
                  id="specialties"
                  value={formData.specialties}
                  onChange={(e) => setFormData({ ...formData, specialties: e.target.value })}
                  rows={2}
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
                {editingAgency ? "Update" : "Create"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={isBulkImportOpen} onOpenChange={setIsBulkImportOpen}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>Bulk Import Agencies</DialogTitle>
            <DialogDescription>
              Paste JSON array of agencies to import. You can also load the pre-populated 30 agencies.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="jsonInput">JSON Data</Label>
              <Textarea
                id="jsonInput"
                value={jsonInput}
                onChange={(e) => setJsonInput(e.target.value)}
                rows={12}
                placeholder='[{"name": "Agency Name", "website": "https://...", "tier": "tier1"}]'
                className="font-mono text-sm"
              />
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={async () => {
                  try {
                    const response = await fetch('/agencies_seed.json');
                    const data = await response.json();
                    setJsonInput(JSON.stringify(data, null, 2));
                    toast.success('Loaded 30 pre-populated agencies');
                  } catch (error) {
                    toast.error('Failed to load agencies');
                  }
                }}
              >
                Load 30 Agencies
              </Button>
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setIsBulkImportOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                try {
                  const agencies = JSON.parse(jsonInput);
                  if (!Array.isArray(agencies)) {
                    toast.error('JSON must be an array');
                    return;
                  }
                  bulkImportMutation.mutate({ agencies });
                } catch (error) {
                  toast.error('Invalid JSON format');
                }
              }}
              disabled={bulkImportMutation.isPending}
            >
              {bulkImportMutation.isPending ? 'Importing...' : 'Import'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
