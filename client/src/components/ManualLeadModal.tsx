import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { trpc } from "@/lib/trpc";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { useState } from "react";

const schema = z.object({
  firstName: z.string().min(1, "Required"),
  lastName: z.string().optional(),
  phone: z.string().min(7, "Enter a valid phone number"),
  email: z.string().email("Enter a valid email"),
  eventId: z.string().optional(),
  serviceInterest: z.string().optional(),
  notes: z.string().optional(),
  skipNurture: z.boolean().optional(),
});

type FormData = z.infer<typeof schema>;

interface Props {
  open: boolean;
  onClose: () => void;
}

export default function ManualLeadModal({ open, onClose }: Props) {
  const utils = trpc.useUtils();
  const { data: events } = trpc.events.list.useQuery();

  const createManual = trpc.leads.createManual.useMutation({
    onSuccess: () => {
      toast.success("Lead added successfully!");
      utils.leads.list.invalidate();
      utils.dashboard.stats.invalidate();
      onClose();
      reset();
    },
    onError: (err) => {
      toast.error(err.message ?? "Failed to add lead");
    },
  });

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<FormData>({ resolver: zodResolver(schema), defaultValues: { skipNurture: false } });

  const skipNurture = watch("skipNurture");

  const onSubmit = (data: FormData) => {
    createManual.mutate({
      firstName: data.firstName,
      lastName: data.lastName,
      phone: data.phone,
      email: data.email,
      eventId: data.eventId ? parseInt(data.eventId) : undefined,
      serviceInterest: data.serviceInterest,
      notes: data.notes,
      skipNurture: data.skipNurture,
    });
  };

  return (
    <Dialog open={open} onOpenChange={(v) => { if (!v) { onClose(); reset(); } }}>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Add Lead Manually</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>First Name *</Label>
              <Input {...register("firstName")} placeholder="Jane" />
              {errors.firstName && <p className="text-destructive text-xs">{errors.firstName.message}</p>}
            </div>
            <div className="space-y-1.5">
              <Label>Last Name</Label>
              <Input {...register("lastName")} placeholder="Smith" />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label>Phone *</Label>
            <Input {...register("phone")} type="tel" placeholder="(555) 000-0000" />
            {errors.phone && <p className="text-destructive text-xs">{errors.phone.message}</p>}
          </div>

          <div className="space-y-1.5">
            <Label>Email *</Label>
            <Input {...register("email")} type="email" placeholder="jane@example.com" />
            {errors.email && <p className="text-destructive text-xs">{errors.email.message}</p>}
          </div>

          <div className="space-y-1.5">
            <Label>Event / Lead Source</Label>
            <Select onValueChange={(v) => setValue("eventId", v)}>
              <SelectTrigger>
                <SelectValue placeholder="Select event (optional)" />
              </SelectTrigger>
              <SelectContent>
                {events?.map((e) => (
                  <SelectItem key={e.id} value={String(e.id)}>
                    {e.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label>Service Interest</Label>
            <Select onValueChange={(v) => setValue("serviceInterest", v)}>
              <SelectTrigger>
                <SelectValue placeholder="Select service (optional)" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Botox / Dysport">Botox / Dysport</SelectItem>
                <SelectItem value="Dermal Fillers">Dermal Fillers</SelectItem>
                <SelectItem value="Microneedling">Microneedling</SelectItem>
                <SelectItem value="Chemical Peels">Chemical Peels</SelectItem>
                <SelectItem value="IV Hydration">IV Hydration</SelectItem>
                <SelectItem value="Skin Rejuvenation">Skin Rejuvenation</SelectItem>
                <SelectItem value="General Consultation">General Consultation</SelectItem>
                <SelectItem value="Other">Other</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label>Notes</Label>
            <Textarea {...register("notes")} placeholder="Any notes about this lead..." rows={3} />
          </div>

          <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
            <Switch
              checked={skipNurture}
              onCheckedChange={(v) => setValue("skipNurture", v)}
              id="skipNurture"
            />
            <div>
              <Label htmlFor="skipNurture" className="cursor-pointer font-medium">Skip nurture sequence</Label>
              <p className="text-xs text-muted-foreground">Don't automatically schedule emails/SMS for this lead</p>
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => { onClose(); reset(); }}>
              Cancel
            </Button>
            <Button type="submit" disabled={createManual.isPending}>
              {createManual.isPending ? "Adding..." : "Add Lead"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
