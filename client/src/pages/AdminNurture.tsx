import AdminLayout from "@/components/AdminLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { trpc } from "@/lib/trpc";
import { Mail, MessageSquare, Save, Info } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

type EmailSeq = {
  id: number;
  step: number;
  delayDays: number;
  subject: string;
  body: string;
  isActive: boolean;
};

type SmsSeq = {
  id: number;
  step: number;
  delayDays: number;
  message: string;
  isActive: boolean;
};

export default function AdminNurture() {
  const { data: emailSeqs, isLoading: emailLoading } = trpc.nurture.getEmailSequences.useQuery();
  const { data: smsSeqs, isLoading: smsLoading } = trpc.nurture.getSmsSequences.useQuery();

  const [emails, setEmails] = useState<EmailSeq[]>([]);
  const [sms, setSms] = useState<SmsSeq[]>([]);

  useEffect(() => { if (emailSeqs) setEmails(emailSeqs as EmailSeq[]); }, [emailSeqs]);
  useEffect(() => { if (smsSeqs) setSms(smsSeqs as SmsSeq[]); }, [smsSeqs]);

  const upsertEmail = trpc.nurture.upsertEmailSequence.useMutation({
    onSuccess: () => toast.success("Email step saved!"),
    onError: (err) => toast.error(err.message),
  });

  const upsertSms = trpc.nurture.upsertSmsSequence.useMutation({
    onSuccess: () => toast.success("SMS step saved!"),
    onError: (err) => toast.error(err.message),
  });

  const updateEmail = (step: number, field: keyof EmailSeq, value: string | number | boolean) => {
    setEmails((prev) => prev.map((e) => (e.step === step ? { ...e, [field]: value } : e)));
  };

  const updateSms = (step: number, field: keyof SmsSeq, value: string | number | boolean) => {
    setSms((prev) => prev.map((s) => (s.step === step ? { ...s, [field]: value } : s)));
  };

  const saveEmail = (e: EmailSeq) => {
    upsertEmail.mutate({ step: e.step, delayDays: e.delayDays, subject: e.subject, body: e.body, isActive: e.isActive });
  };

  const saveSms = (s: SmsSeq) => {
    upsertSms.mutate({ step: s.step, delayDays: s.delayDays, message: s.message, isActive: s.isActive });
  };

  return (
    <AdminLayout>
      <div className="p-6 space-y-5">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold text-foreground">Nurture Sequences</h1>
          <p className="text-muted-foreground text-sm mt-0.5">
            Customize the automated email and SMS messages sent to new leads
          </p>
        </div>

        {/* Info banner */}
        <div className="flex items-start gap-3 p-4 rounded-xl bg-blue-50 border border-blue-100">
          <Info className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
          <div className="text-sm text-blue-800">
            <p className="font-medium">Personalization tokens</p>
            <p className="mt-0.5">
              Use <code className="bg-blue-100 px-1 rounded">{"{firstName}"}</code> or{" "}
              <code className="bg-blue-100 px-1 rounded">{"{name}"}</code> in your messages — they'll be replaced with the lead's actual name.
              Connect your email provider (SendGrid, Mailgun) and SMS provider (Twilio) to activate sending.
            </p>
          </div>
        </div>

        <Tabs defaultValue="email">
          <TabsList className="mb-4">
            <TabsTrigger value="email" className="gap-2">
              <Mail className="w-4 h-4" />
              Email Sequence (5 emails)
            </TabsTrigger>
            <TabsTrigger value="sms" className="gap-2">
              <MessageSquare className="w-4 h-4" />
              SMS Sequence (12 messages)
            </TabsTrigger>
          </TabsList>

          {/* Email tab */}
          <TabsContent value="email" className="space-y-4">
            {emailLoading ? (
              Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="h-48 bg-muted rounded-xl animate-pulse" />
              ))
            ) : emails.length === 0 ? (
              <p className="text-muted-foreground text-sm">No email sequences found. Run the seed script to populate defaults.</p>
            ) : (
              emails.map((e) => (
                <Card key={e.step} className={!e.isActive ? "opacity-60" : ""}>
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-base flex items-center gap-2">
                        <span className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center text-xs font-bold text-primary">
                          {e.step}
                        </span>
                        Email {e.step}
                        <span className="text-sm font-normal text-muted-foreground">
                          — Day {e.delayDays}
                        </span>
                      </CardTitle>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-muted-foreground">{e.isActive ? "Active" : "Inactive"}</span>
                        <Switch
                          checked={e.isActive}
                          onCheckedChange={(v) => updateEmail(e.step, "isActive", v)}
                        />
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1.5">
                        <Label className="text-xs">Send on Day</Label>
                        <Input
                          type="number"
                          min={0}
                          value={e.delayDays}
                          onChange={(ev) => updateEmail(e.step, "delayDays", parseInt(ev.target.value) || 0)}
                          className="h-8 text-sm"
                        />
                      </div>
                      <div className="space-y-1.5 col-span-1">
                        <Label className="text-xs">Subject Line</Label>
                        <Input
                          value={e.subject}
                          onChange={(ev) => updateEmail(e.step, "subject", ev.target.value)}
                          className="h-8 text-sm"
                        />
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs">Email Body</Label>
                      <Textarea
                        value={e.body}
                        onChange={(ev) => updateEmail(e.step, "body", ev.target.value)}
                        rows={6}
                        className="text-sm font-mono"
                      />
                    </div>
                    <Button size="sm" onClick={() => saveEmail(e)} disabled={upsertEmail.isPending} className="gap-2">
                      <Save className="w-4 h-4" />
                      Save Step {e.step}
                    </Button>
                  </CardContent>
                </Card>
              ))
            )}
          </TabsContent>

          {/* SMS tab */}
          <TabsContent value="sms" className="space-y-4">
            {smsLoading ? (
              Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="h-32 bg-muted rounded-xl animate-pulse" />
              ))
            ) : sms.length === 0 ? (
              <p className="text-muted-foreground text-sm">No SMS sequences found. Run the seed script to populate defaults.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {sms.map((s) => (
                  <Card key={s.step} className={!s.isActive ? "opacity-60" : ""}>
                    <CardHeader className="pb-2">
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-sm flex items-center gap-2">
                          <span className="w-6 h-6 rounded-full bg-green-100 flex items-center justify-center text-xs font-bold text-green-700">
                            {s.step}
                          </span>
                          SMS {s.step}
                          <span className="text-xs font-normal text-muted-foreground">Day {s.delayDays}</span>
                        </CardTitle>
                        <Switch
                          checked={s.isActive}
                          onCheckedChange={(v) => updateSms(s.step, "isActive", v)}
                        />
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="space-y-1.5">
                        <Label className="text-xs">Send on Day</Label>
                        <Input
                          type="number"
                          min={0}
                          value={s.delayDays}
                          onChange={(ev) => updateSms(s.step, "delayDays", parseInt(ev.target.value) || 0)}
                          className="h-8 text-sm"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label className="text-xs">Message</Label>
                        <Textarea
                          value={s.message}
                          onChange={(ev) => updateSms(s.step, "message", ev.target.value)}
                          rows={4}
                          className="text-sm"
                        />
                        <p className="text-xs text-muted-foreground text-right">{s.message.length} chars</p>
                      </div>
                      <Button size="sm" onClick={() => saveSms(s)} disabled={upsertSms.isPending} className="gap-2 w-full">
                        <Save className="w-4 h-4" />
                        Save
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </AdminLayout>
  );
}
