import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ClipboardList, LayoutDashboard, Sparkles, Users } from "lucide-react";
import { Link } from "wouter";

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-2xl text-center space-y-8">
        {/* Logo / Brand */}
        <div className="space-y-3">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-white/10 backdrop-blur mb-2">
            <Sparkles className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-4xl font-bold text-white tracking-tight">MedSpa Lead Hub</h1>
          <p className="text-slate-300 text-lg">
            Capture leads at events. Nurture them automatically. Convert them to clients.
          </p>
        </div>

        {/* Action Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-8">
          <Link href="/capture">
            <Card className="cursor-pointer hover:scale-105 transition-transform bg-white/10 border-white/20 text-white hover:bg-white/15">
              <CardContent className="p-6 flex flex-col items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-blue-500/30 flex items-center justify-center">
                  <ClipboardList className="w-6 h-6 text-blue-300" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold">Event Sign-Up</h2>
                  <p className="text-sm text-slate-300 mt-1">Tablet-ready kiosk form for capturing leads at events</p>
                </div>
              </CardContent>
            </Card>
          </Link>

          <Link href="/admin">
            <Card className="cursor-pointer hover:scale-105 transition-transform bg-white/10 border-white/20 text-white hover:bg-white/15">
              <CardContent className="p-6 flex flex-col items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-emerald-500/30 flex items-center justify-center">
                  <LayoutDashboard className="w-6 h-6 text-emerald-300" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold">Admin Dashboard</h2>
                  <p className="text-sm text-slate-300 mt-1">Manage leads, view stats, and configure nurture sequences</p>
                </div>
              </CardContent>
            </Card>
          </Link>
        </div>

        {/* Feature badges */}
        <div className="flex flex-wrap justify-center gap-2 pt-4">
          {[
            "Lead Capture",
            "Email Nurture",
            "SMS Sequences",
            "Status Tracking",
            "CSV Export",
            "Event Tracking",
          ].map((f) => (
            <span key={f} className="px-3 py-1 rounded-full bg-white/10 text-slate-300 text-sm border border-white/10">
              {f}
            </span>
          ))}
        </div>

        <p className="text-slate-500 text-sm">
          <Users className="inline w-4 h-4 mr-1" />
          Mobile Med Spa — Lead Management System
        </p>
      </div>
    </div>
  );
}
