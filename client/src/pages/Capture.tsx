import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { CheckCircle2, Sparkles, ChevronLeft } from "lucide-react";
import { Link } from "wouter";
import { toast } from "sonner";

const schema = z.object({
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().optional(),
  phone: z.string().min(10, "Please enter a valid phone number"),
  email: z.string().email("Please enter a valid email address"),
  eventId: z.string().optional(),
  serviceInterest: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

export default function Capture() {
  const [submitted, setSubmitted] = useState(false);
  const [submittedName, setSubmittedName] = useState("");

  const { data: events } = trpc.events.list.useQuery();

  const createLead = trpc.leads.create.useMutation({
    onSuccess: (_, vars) => {
      setSubmittedName(vars.firstName);
      setSubmitted(true);
    },
    onError: (err) => {
      toast.error("Something went wrong. Please try again.");
      console.error(err);
    },
  });

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({ resolver: zodResolver(schema) });

  const onSubmit = (data: FormData) => {
    createLead.mutate({
      firstName: data.firstName,
      lastName: data.lastName,
      phone: data.phone,
      email: data.email,
      eventId: data.eventId ? parseInt(data.eventId) : undefined,
      serviceInterest: data.serviceInterest,
    });
  };

  const handleReset = () => {
    setSubmitted(false);
    setSubmittedName("");
  };

  if (submitted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center p-6">
        <div className="text-center space-y-6 max-w-md">
          <div className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-green-500/20 border-2 border-green-400">
            <CheckCircle2 className="w-12 h-12 text-green-400" />
          </div>
          <div className="space-y-2">
            <h1 className="text-4xl font-bold text-white">Thank You, {submittedName}!</h1>
            <p className="text-slate-300 text-xl">
              You're officially on the list. Check your phone and email — we'll be in touch soon with exclusive offers and information!
            </p>
          </div>
          <div className="pt-4 space-y-3">
            <Button
              onClick={handleReset}
              size="lg"
              className="w-full text-lg py-6 bg-blue-600 hover:bg-blue-700 text-white"
            >
              Sign Up Another Person
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-white/10">
        <Link href="/">
          <button className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors text-sm">
            <ChevronLeft className="w-4 h-4" />
            Home
          </button>
        </Link>
        <div className="flex flex-col items-center">
          <span style={{fontFamily: "'Great Vibes', cursive", fontSize: '28px', color: '#C6A647', lineHeight: 1}}>House of Hathor</span>
          <span style={{fontFamily: "'Quicksand', sans-serif", fontSize: '10px', letterSpacing: '0.18em', textTransform: 'uppercase', color: '#66E1DC'}}>Wellness &amp; Beauty</span>
        </div>
        <div className="w-16" />
      </div>

      {/* Form */}
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-lg">
          <div className="text-center mb-8 space-y-2">
            <h1 className="text-3xl sm:text-4xl font-bold text-white" style={{fontFamily: "'Quicksand', sans-serif"}}>Join Our VIP Wellness List</h1>
            <p className="text-slate-300 text-lg">
              Sign up for exclusive offers, sacred selfcare tips, and priority booking.
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            {/* Name row */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-white text-base font-medium">First Name *</Label>
                <Input
                  {...register("firstName")}
                  placeholder="Jane"
                  className="h-14 text-lg bg-white/10 border-white/20 text-white placeholder:text-slate-500 focus:border-blue-400 focus:bg-white/15"
                />
                {errors.firstName && (
                  <p className="text-red-400 text-sm">{errors.firstName.message}</p>
                )}
              </div>
              <div className="space-y-2">
                <Label className="text-white text-base font-medium">Last Name</Label>
                <Input
                  {...register("lastName")}
                  placeholder="Smith"
                  className="h-14 text-lg bg-white/10 border-white/20 text-white placeholder:text-slate-500 focus:border-blue-400 focus:bg-white/15"
                />
              </div>
            </div>

            {/* Phone */}
            <div className="space-y-2">
              <Label className="text-white text-base font-medium">Phone Number *</Label>
              <Input
                {...register("phone")}
                type="tel"
                placeholder="(555) 000-0000"
                className="h-14 text-lg bg-white/10 border-white/20 text-white placeholder:text-slate-500 focus:border-blue-400 focus:bg-white/15"
              />
              {errors.phone && <p className="text-red-400 text-sm">{errors.phone.message}</p>}
            </div>

            {/* Email */}
            <div className="space-y-2">
              <Label className="text-white text-base font-medium">Email Address *</Label>
              <Input
                {...register("email")}
                type="email"
                placeholder="jane@example.com"
                className="h-14 text-lg bg-white/10 border-white/20 text-white placeholder:text-slate-500 focus:border-blue-400 focus:bg-white/15"
              />
              {errors.email && <p className="text-red-400 text-sm">{errors.email.message}</p>}
            </div>

            {/* Event */}
            {events && events.length > 0 && (
              <div className="space-y-2">
                <Label className="text-white text-base font-medium">Event</Label>
                <Select onValueChange={(v) => setValue("eventId", v)}>
                  <SelectTrigger className="h-14 text-lg bg-white/10 border-white/20 text-white focus:border-blue-400">
                    <SelectValue placeholder="Select today's event" />
                  </SelectTrigger>
                  <SelectContent>
                    {events.map((e) => (
                      <SelectItem key={e.id} value={String(e.id)}>
                        {e.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            {/* Service Interest */}
            <div className="space-y-2">
              <Label className="text-white text-base font-medium">What are you most interested in?</Label>
              <Select onValueChange={(v) => setValue("serviceInterest", v)}>
                <SelectTrigger className="h-14 text-lg bg-white/10 border-white/20 text-white focus:border-blue-400">
                  <SelectValue placeholder="Select a service (optional)" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Nurse Consultation">Nurse Consultation</SelectItem>
                  <SelectItem value="Medical Weight Management">Medical Weight Management</SelectItem>
                  <SelectItem value="B12 Energy Shot">B12 Energy Shot</SelectItem>
                  <SelectItem value="IV Hydration for Cellular Cleanse & Detox">IV Hydration — Cellular Cleanse &amp; Detox</SelectItem>
                  <SelectItem value="Teeth Whitening">Teeth Whitening</SelectItem>
                  <SelectItem value="NAD+ Shots for Cellular Energy + Focus Support">NAD+ Shots — Cellular Energy + Focus Support</SelectItem>
                  <SelectItem value="Glutathione Shots for Detox + Antioxidant Protection">Glutathione Shots — Detox + Antioxidant Protection</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Button
              type="submit"
              disabled={isSubmitting || createLead.isPending}
              size="lg"
              className="w-full h-16 text-xl font-semibold mt-2"
              style={{background: '#C6A647', color: '#0a0a0a', fontFamily: "'Quicksand', sans-serif", letterSpacing: '0.06em'}}
            >
              {createLead.isPending ? "Signing you up..." : "Get My VIP Access ✦"}
            </Button>

            <p className="text-center text-slate-500 text-sm">
              By signing up, you agree to receive marketing communications. You can unsubscribe at any time.
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
