import AdminLayout from "@/components/AdminLayout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { trpc } from "@/lib/trpc";
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Mail,
  MessageSquare,
  Plus,
  Save,
  Trash2,
  X,
  XCircle,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useParams, useLocation } from "wouter";
import { toast } from "sonner";

const STATUS_OPTIONS = ["new", "nurturing", "booked", "client", "lost"] as const;
const STATUS_BADGE: Record<string, string> = {
  new: "bg-blue-100 text-blue-800",
  nurturing: "bg-amber-100 text-amber-800",
  booked: "bg-purple-100 text-purple-800",
  client: "bg-green-100 text-green-800",
  lost: "bg-gray-100 text-gray-600",
};

export default function AdminLeadDetail() {
  const { id } = useParams<{ id: string }>();
  const leadId = parseInt(id ?? "0");
  const [, navigate] = useLocation();
  const utils = trpc.useUtils();

  const { data: lead, isLoading } = trpc.leads.get.useQuery({ id: leadId });
  const { data: nurtureStatus } = trpc.nurture.getLeadNurtureStatus.useQuery({ leadId });

  const [notes, setNotes] = useState("");
  const [tagInput, setTagInput] = useState("");
  const [tags, setTags] = useState<string[]>([]);

  useEffect(() => {
    if (lead) {
      setNotes(lead.notes ?? "");
      setTags((lead.tags as string[]) ?? []);
    }
  }, [lead]);

  const updateStatus = trpc.leads.updateStatus.useMutation({
    onSuccess: () => { toast.success("Status updated"); utils.leads.get.invalidate({ id: leadId }); },
  });

  const updateNotes = trpc.leads.updateNotes.useMutation({
    onSuccess: () => { toast.success("Notes saved"); utils.leads.get.invalidate({ id: leadId }); },
  });

  const updateTags = trpc.leads.updateTags.useMutation({
    onSuccess: () => { toast.success("Tags updated"); utils.leads.get.invalidate({ id: leadId }); },
  });

  const deleteLead = trpc.leads.delete.useMutation({
    onSuccess: () => { toast.success("Lead deleted"); navigate("/admin/leads"); },
  });

  const triggerNurture = trpc.nurture.triggerSequence.useMutation({
    onSuccess: () => {
      toast.success("Nurture sequence triggered!");
      utils.nurture.getLeadNurtureStatus.invalidate({ leadId });
      utils.leads.get.invalidate({ id: leadId });
    },
  });

  const addTag = () => {
    const t = tagInput.trim();
    if (t && !tags.includes(t)) {
      const newTags = [...tags, t];
      setTags(newTags);
      updateTags.mutate({ id: leadId, tags: newTags });
    }
    setTagInput("");
  };

  const removeTag = (tag: string) => {
    const newTags = tags.filter((t) => t !== tag);
    setTags(newTags);
    updateTags.mutate({ id: leadId, tags: newTags });
  };

  if (isLoading) {
    return (
      <AdminLayout>
        <div className="p-6 space-y-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-24 bg-muted rounded-xl animate-pulse" />
          ))}
        </div>
      </AdminLayout>
    );
  }

  if (!lead) {
    return (
      <AdminLayout>
        <div className="p-6 text-center">
          <p className="text-muted-foreground">Lead not found.</p>
          <Button asChild variant="link" className="mt-2">
            <Link href="/admin/leads">Back to Leads</Link>
          </Button>
        </div>
      </AdminLayout>
    );
  }

  const emailStats = nurtureStatus?.emails ?? [];
  const smsStats = nurtureStatus?.sms ?? [];
  const sentEmails = emailStats.filter((e) => e.status === "sent").length;
  const sentSms = smsStats.filter((s) => s.status === "sent").length;

  return (
    <AdminLayout>
      <div className="p-6 space-y-6 max-w-4xl">
        {/* Back + header */}
        <div className="flex items-center gap-3">
          <Button asChild variant="ghost" size="sm" className="gap-1">
            <Link href="/admin/leads">
              <ArrowLeft className="w-4 h-4" />
              Leads
            </Link>
          </Button>
        </div>

        <div className="flex items-start justify-between flex-wrap gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center text-xl font-bold text-primary">
              {lead.firstName[0]?.toUpperCase()}
            </div>
            <div>
              <h1 className="text-2xl font-bold text-foreground">
                {lead.firstName} {lead.lastName ?? ""}
              </h1>
              <p className="text-muted-foreground">{lead.email} · {lead.phone}</p>
              <p className="text-xs text-muted-foreground mt-0.5">
                Added {new Date(lead.createdAt).toLocaleDateString("en-US", { dateStyle: "long" })}
              </p>
            </div>
          </div>
          <Button
            variant="destructive"
            size="sm"
            className="gap-2"
            onClick={() => {
              if (confirm("Delete this lead? This cannot be undone.")) {
                deleteLead.mutate({ id: leadId });
              }
            }}
          >
            <Trash2 className="w-4 h-4" />
            Delete Lead
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left column */}
          <div className="lg:col-span-2 space-y-5">
            {/* Status */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
                  Lead Status
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {STATUS_OPTIONS.map((s) => (
                    <button
                      key={s}
                      onClick={() => updateStatus.mutate({ id: leadId, status: s })}
                      className={`px-4 py-2 rounded-full text-sm font-medium capitalize transition-all border-2 ${
                        lead.status === s
                          ? `${STATUS_BADGE[s]} border-current`
                          : "border-border text-muted-foreground hover:border-primary hover:text-primary"
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Notes */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
                  Notes
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Add notes about this lead..."
                  rows={4}
                />
                <Button
                  size="sm"
                  onClick={() => updateNotes.mutate({ id: leadId, notes })}
                  disabled={updateNotes.isPending}
                  className="gap-2"
                >
                  <Save className="w-4 h-4" />
                  Save Notes
                </Button>
              </CardContent>
            </Card>

            {/* Nurture Timeline */}
            <Card>
              <CardHeader className="pb-3 flex flex-row items-center justify-between">
                <CardTitle className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
                  Nurture Timeline
                </CardTitle>
                {emailStats.length === 0 && smsStats.length === 0 && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => triggerNurture.mutate({ leadId })}
                    disabled={triggerNurture.isPending}
                  >
                    Start Nurture
                  </Button>
                )}
              </CardHeader>
              <CardContent>
                {emailStats.length === 0 && smsStats.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No nurture sequence scheduled yet.</p>
                ) : (
                  <div className="space-y-4">
                    {/* Email summary */}
                    <div className="flex items-center gap-3 p-3 rounded-lg bg-blue-50">
                      <Mail className="w-5 h-5 text-blue-600" />
                      <div>
                        <p className="text-sm font-medium text-blue-900">Email Sequence</p>
                        <p className="text-xs text-blue-700">{sentEmails} of {emailStats.length} emails sent</p>
                      </div>
                      <div className="ml-auto w-24 bg-blue-200 rounded-full h-2">
                        <div
                          className="bg-blue-600 h-2 rounded-full"
                          style={{ width: `${emailStats.length ? (sentEmails / emailStats.length) * 100 : 0}%` }}
                        />
                      </div>
                    </div>

                    {/* SMS summary */}
                    <div className="flex items-center gap-3 p-3 rounded-lg bg-green-50">
                      <MessageSquare className="w-5 h-5 text-green-600" />
                      <div>
                        <p className="text-sm font-medium text-green-900">SMS Sequence</p>
                        <p className="text-xs text-green-700">{sentSms} of {smsStats.length} messages sent</p>
                      </div>
                      <div className="ml-auto w-24 bg-green-200 rounded-full h-2">
                        <div
                          className="bg-green-600 h-2 rounded-full"
                          style={{ width: `${smsStats.length ? (sentSms / smsStats.length) * 100 : 0}%` }}
                        />
                      </div>
                    </div>

                    {/* Email list */}
                    {emailStats.length > 0 && (
                      <div className="space-y-2">
                        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Emails</p>
                        {emailStats.map((e) => (
                          <div key={e.id} className="flex items-center gap-3 text-sm">
                            {e.status === "sent" ? (
                              <CheckCircle2 className="w-4 h-4 text-green-500 shrink-0" />
                            ) : e.status === "failed" ? (
                              <XCircle className="w-4 h-4 text-red-500 shrink-0" />
                            ) : (
                              <Clock className="w-4 h-4 text-muted-foreground shrink-0" />
                            )}
                            <span className="flex-1 truncate text-foreground">Step {e.step}: {e.subject}</span>
                            <span className="text-xs text-muted-foreground shrink-0">
                              {e.status === "sent" && e.sentAt
                                ? new Date(e.sentAt).toLocaleDateString()
                                : new Date(e.scheduledAt).toLocaleDateString()}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* SMS list */}
                    {smsStats.length > 0 && (
                      <div className="space-y-2">
                        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">SMS Messages</p>
                        {smsStats.map((s) => (
                          <div key={s.id} className="flex items-center gap-3 text-sm">
                            {s.status === "sent" ? (
                              <CheckCircle2 className="w-4 h-4 text-green-500 shrink-0" />
                            ) : s.status === "failed" ? (
                              <XCircle className="w-4 h-4 text-red-500 shrink-0" />
                            ) : (
                              <Clock className="w-4 h-4 text-muted-foreground shrink-0" />
                            )}
                            <span className="flex-1 truncate text-foreground">Step {s.step}</span>
                            <span className="text-xs text-muted-foreground shrink-0">
                              {s.status === "sent" && s.sentAt
                                ? new Date(s.sentAt).toLocaleDateString()
                                : new Date(s.scheduledAt).toLocaleDateString()}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Right column */}
          <div className="space-y-5">
            {/* Details */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
                  Details
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <div>
                  <p className="text-muted-foreground text-xs">Service Interest</p>
                  <p className="text-foreground font-medium">{lead.serviceInterest ?? "Not specified"}</p>
                </div>
                <div>
                  <p className="text-muted-foreground text-xs">Lead Source</p>
                  <p className="text-foreground font-medium">{lead.eventId ? `Event #${lead.eventId}` : "Manual Entry"}</p>
                </div>
                <div>
                  <p className="text-muted-foreground text-xs">Nurture Started</p>
                  <p className="text-foreground font-medium">
                    {lead.nurtureStartedAt
                      ? new Date(lead.nurtureStartedAt).toLocaleDateString()
                      : "Not started"}
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Tags */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
                  Tags
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex flex-wrap gap-2">
                  {tags.map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-secondary text-secondary-foreground text-xs font-medium"
                    >
                      {tag}
                      <button onClick={() => removeTag(tag)} className="hover:text-destructive transition-colors">
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                  {tags.length === 0 && (
                    <p className="text-xs text-muted-foreground">No tags yet</p>
                  )}
                </div>
                <div className="flex gap-2">
                  <Input
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addTag())}
                    placeholder="Add a tag..."
                    className="text-sm h-8"
                  />
                  <Button size="sm" variant="outline" onClick={addTag} className="h-8 px-2">
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
