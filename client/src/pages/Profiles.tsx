import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Sparkles, Copy, Loader2, Mail } from "lucide-react";
import { toast } from "sonner";

export default function Profiles() {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isEmailDialogOpen, setIsEmailDialogOpen] = useState(false);
  const [selectedAgencyId, setSelectedAgencyId] = useState<number>(0);
  const [viewingProfile, setViewingProfile] = useState<any>(null);
  const [selectedProfile, setSelectedProfile] = useState<any>(null);
  const [emailForm, setEmailForm] = useState({ recipientEmail: "", subject: "", body: "" });

  const utils = trpc.useUtils();
  const { data: profiles, isLoading } = trpc.profiles.list.useQuery();
  const { data: agencies } = trpc.agencies.list.useQuery();

  const generateMutation = trpc.profiles.generate.useMutation({
    onSuccess: (profile) => {
      utils.profiles.list.invalidate();
      toast.success("Profile generated successfully");
      setIsDialogOpen(false);
      setViewingProfile(profile);
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const sendEmailMutation = trpc.email.send.useMutation({
    onSuccess: () => {
      toast.success("Email sent successfully");
      setIsEmailDialogOpen(false);
      setSelectedProfile(null);
      setEmailForm({ recipientEmail: "", subject: "", body: "" });
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const handleGenerate = () => {
    if (!selectedAgencyId) {
      toast.error("Please select an agency");
      return;
    }
    generateMutation.mutate({ agencyId: selectedAgencyId });
  };

  const handleSendEmail = () => {
    if (!selectedProfile || !emailForm.recipientEmail || !emailForm.recipientEmail.trim()) {
      toast.error("Please fill in all required fields");
      return;
    }
    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(emailForm.recipientEmail)) {
      toast.error("Please enter a valid email address");
      return;
    }
    sendEmailMutation.mutate({
      agencyId: selectedProfile.agencyId,
      profileId: selectedProfile.id,
      recipientEmail: emailForm.recipientEmail.trim(),
      subject: emailForm.subject || `Professional Profile - ${selectedProfile.agencyId}`,
      body: emailForm.body || "Please see my professional profile.",
    });
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success("Copied to clipboard");
  };

  const agencyMap = new Map(agencies?.map(a => [a.id, a.name]) || []);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Generated Profiles</h1>
          <p className="text-gray-600 mt-2">AI-generated profiles tailored for each agency</p>
        </div>
        <Button onClick={() => setIsDialogOpen(true)}>
          <Sparkles className="h-4 w-4 mr-2" />
          Generate Profile
        </Button>
      </div>

      {isLoading ? (
        <div className="text-center py-12">Loading...</div>
      ) : profiles && profiles.length === 0 ? (
        <Card>
          <CardContent className="text-center py-12">
            <Sparkles className="h-16 w-16 mx-auto mb-4 text-gray-400" />
            <h3 className="text-lg font-semibold mb-2">No profiles generated yet</h3>
            <p className="text-gray-600 mb-4">Generate tailored profiles for your target agencies</p>
            <Button onClick={() => setIsDialogOpen(true)}>
              <Sparkles className="h-4 w-4 mr-2" />
              Generate Your First Profile
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {profiles?.map((profile) => (
            <Card key={profile.id}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="text-lg">{agencyMap.get(profile.agencyId) || "Unknown Agency"}</CardTitle>
                    <p className="text-sm text-gray-500 mt-1">
                      Generated on {new Date(profile.generatedAt).toLocaleString()}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" onClick={() => copyToClipboard(profile.profileContent)}>
                      <Copy className="h-4 w-4 mr-2" />
                      Copy
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => {
                      setSelectedProfile(profile);
                      const agency = agencies?.find(a => a.id === profile.agencyId);
                      const agencyEmail = agency?.email?.trim() || "";
                      setEmailForm({
                        recipientEmail: agencyEmail,
                        subject: `Professional Profile - ${agency?.name || "Agency"}`,
                        body: `Dear Hiring Team,\n\nI am interested in opportunities with ${agency?.name || "your agency"}. Please find my professional profile below:\n\n${profile.profileContent}\n\nBest regards`
                      });
                      setIsEmailDialogOpen(true);
                    }}>
                      <Mail className="h-4 w-4 mr-2" />
                      Send
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="prose prose-sm max-w-none">
                  <p className="whitespace-pre-wrap text-gray-700">{profile.profileContent}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Generate Profile</DialogTitle>
            <DialogDescription>
              Select an agency to generate a tailored professional profile
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="agency">Select Agency</Label>
              <Select value={selectedAgencyId.toString()} onValueChange={(value) => setSelectedAgencyId(parseInt(value))}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose an agency" />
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
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleGenerate} disabled={generateMutation.isPending}>
              {generateMutation.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4 mr-2" />
                  Generate
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isEmailDialogOpen} onOpenChange={setIsEmailDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Send Profile via Email</DialogTitle>
            <DialogDescription>
              {selectedProfile && (agencyMap.get(selectedProfile.agencyId) || "Unknown Agency")}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="recipientEmail">Recipient Email *</Label>
              <Input
                id="recipientEmail"
                type="email"
                value={emailForm.recipientEmail}
                onChange={(e) => setEmailForm({ ...emailForm, recipientEmail: e.target.value })}
                required
              />
            </div>
            <div>
              <Label htmlFor="subject">Subject *</Label>
              <Input
                id="subject"
                value={emailForm.subject}
                onChange={(e) => setEmailForm({ ...emailForm, subject: e.target.value })}
                required
              />
            </div>
            <div>
              <Label htmlFor="body">Message *</Label>
              <Textarea
                id="body"
                value={emailForm.body}
                onChange={(e) => setEmailForm({ ...emailForm, body: e.target.value })}
                rows={12}
                required
              />
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setIsEmailDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSendEmail} disabled={sendEmailMutation.isPending}>
              {sendEmailMutation.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Sending...
                </>
              ) : (
                <>
                  <Mail className="h-4 w-4 mr-2" />
                  Send Email
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {viewingProfile && (
        <Dialog open={!!viewingProfile} onOpenChange={() => setViewingProfile(null)}>
          <DialogContent className="max-w-3xl">
            <DialogHeader>
              <DialogTitle>Generated Profile</DialogTitle>
              <DialogDescription>
                {agencyMap.get(viewingProfile.agencyId) || "Unknown Agency"}
              </DialogDescription>
            </DialogHeader>
            <div className="prose prose-sm max-w-none">
              <p className="whitespace-pre-wrap">{viewingProfile.profileContent}</p>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => copyToClipboard(viewingProfile.profileContent)}>
                <Copy className="h-4 w-4 mr-2" />
                Copy to Clipboard
              </Button>
              <Button onClick={() => setViewingProfile(null)}>Close</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
