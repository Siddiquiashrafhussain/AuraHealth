"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, HeartPulse, Trash2, FileText, Download } from "lucide-react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import jsPDF from "jspdf";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Slider } from "@/components/ui/slider";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { symptomSchema, type SymptomFormData } from "@/lib/validators";
import { createSymptom, deleteSymptom } from "@/actions/symptoms";
import { formatDate, generateSOAPNote } from "@/lib/utils";
import type { Symptom } from "@/types";

interface SymptomsClientProps {
  initialSymptoms: Symptom[];
}

export function SymptomsClient({ initialSymptoms }: SymptomsClientProps) {
  const [symptoms, setSymptoms] = useState(initialSymptoms);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [soapDialogOpen, setSoapDialogOpen] = useState(false);
  const [selectedSymptom, setSelectedSymptom] = useState<Symptom | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const router = useRouter();

  const {
    register,
    handleSubmit,
    control,
    reset,
    watch,
    formState: { errors },
  } = useForm<SymptomFormData>({
    resolver: zodResolver(symptomSchema) as any,
    defaultValues: { symptom_name: "", severity: 5, duration: "", notes: "" },
  });

  const severity = watch("severity");

  const onSubmit = async (data: SymptomFormData) => {
    setIsSubmitting(true);
    const result = await createSymptom(data);
    if (result.error) {
      toast.error(result.error);
    } else {
      toast.success("Symptom logged!");
      setDialogOpen(false);
      reset({ symptom_name: "", severity: 5, duration: "", notes: "" });
      router.refresh();
    }
    setIsSubmitting(false);
  };

  const handleDelete = async (id: string) => {
    setSymptoms((prev) => prev.filter((s) => s.id !== id));
    const result = await deleteSymptom(id);
    if (result.error) {
      toast.error(result.error);
      router.refresh();
    } else {
      toast.success("Symptom removed");
    }
  };

  const viewSOAP = (symptom: Symptom) => {
    setSelectedSymptom(symptom);
    setSoapDialogOpen(true);
  };

  const exportPDF = (symptom: Symptom) => {
    const soap = generateSOAPNote(symptom);
    const doc = new jsPDF();

    doc.setFontSize(18);
    doc.setTextColor(16, 185, 129);
    doc.text("AuraHealth SOAP Note", 20, 20);

    doc.setFontSize(10);
    doc.setTextColor(150, 150, 150);
    doc.text(`Date: ${formatDate(symptom.created_at)}`, 20, 30);

    doc.setFontSize(12);
    doc.setTextColor(40, 40, 40);

    let y = 45;
    const sections = [
      { title: "SUBJECTIVE", content: soap.subjective },
      { title: "OBJECTIVE", content: soap.objective },
      { title: "ASSESSMENT", content: soap.assessment },
      { title: "PLAN", content: soap.plan },
    ];

    sections.forEach((section) => {
      doc.setFontSize(13);
      doc.setTextColor(16, 185, 129);
      doc.text(section.title, 20, y);
      y += 8;

      doc.setFontSize(10);
      doc.setTextColor(60, 60, 60);
      const lines = doc.splitTextToSize(section.content, 170);
      doc.text(lines, 20, y);
      y += lines.length * 5 + 10;
    });

    doc.save(`soap-note-${symptom.symptom_name.replace(/\s+/g, "-")}.pdf`);
    toast.success("PDF exported!");
  };

  const getSeverityColor = (sev: number) => {
    if (sev >= 7) return "text-red-400";
    if (sev >= 4) return "text-yellow-400";
    return "text-emerald-glow";
  };

  const getSeverityBg = (sev: number) => {
    if (sev >= 7) return "bg-red-500/20";
    if (sev >= 4) return "bg-yellow-500/20";
    return "bg-emerald-glow/20";
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Symptom Logger</h1>
          <p className="text-muted-foreground text-sm mt-1">
            Track symptoms and generate SOAP notes
          </p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger render={<Button className="rounded-xl bg-gradient-to-r from-red-400 to-orange-400 text-white" />}>
              <Plus className="mr-2 h-4 w-4" /> Log Symptom
          </DialogTrigger>
          <DialogContent className="glass-card rounded-2xl border-border/30 max-w-md">
            <DialogHeader>
              <DialogTitle>Log Symptom</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="space-y-2">
                <Label>Symptom Name</Label>
                <Input className="rounded-xl bg-background/50" {...register("symptom_name")} placeholder="e.g., Headache" />
                {errors.symptom_name && <p className="text-xs text-destructive">{errors.symptom_name.message}</p>}
              </div>
              <div className="space-y-3">
                <Label>Severity: <span className={`font-bold ${getSeverityColor(severity)}`}>{severity}/10</span></Label>
                <Controller
                  name="severity"
                  control={control}
                  render={({ field }) => (
                    <Slider
                      min={1}
                      max={10}
                      step={1}
                      value={[field.value]}
                      onValueChange={(val: number | readonly number[]) => field.onChange(Array.isArray(val) ? val[0] : val)}
                      className="mt-2"
                    />
                  )}
                />
              </div>
              <div className="space-y-2">
                <Label>Duration</Label>
                <Input className="rounded-xl bg-background/50" {...register("duration")} placeholder="e.g., 2 hours, 3 days" />
              </div>
              <div className="space-y-2">
                <Label>Notes</Label>
                <Textarea className="rounded-xl bg-background/50 min-h-[80px]" {...register("notes")} placeholder="Additional details..." />
              </div>
              <Button
                type="submit"
                disabled={isSubmitting}
                className="w-full rounded-xl bg-gradient-to-r from-red-400 to-orange-400 text-white"
              >
                {isSubmitting ? "Logging..." : "Log Symptom"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* SOAP Preview Dialog */}
      <Dialog open={soapDialogOpen} onOpenChange={setSoapDialogOpen}>
        <DialogContent className="glass-card rounded-2xl border-border/30 max-w-lg max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5 text-emerald-glow" />
              SOAP Note
            </DialogTitle>
          </DialogHeader>
          {selectedSymptom && (
            <div className="space-y-4">
              {(() => {
                const soap = generateSOAPNote(selectedSymptom);
                const sections = [
                  { key: "S", title: "Subjective", content: soap.subjective, color: "text-blue-400" },
                  { key: "O", title: "Objective", content: soap.objective, color: "text-emerald-glow" },
                  { key: "A", title: "Assessment", content: soap.assessment, color: "text-yellow-400" },
                  { key: "P", title: "Plan", content: soap.plan, color: "text-purple-glow" },
                ];
                return sections.map((section) => (
                  <div key={section.key} className="rounded-xl bg-background/30 p-4 border border-border/20">
                    <h4 className={`font-semibold text-sm mb-2 ${section.color}`}>
                      {section.title}
                    </h4>
                    <p className="text-sm text-muted-foreground whitespace-pre-line">{section.content}</p>
                  </div>
                ));
              })()}
              <Button
                onClick={() => exportPDF(selectedSymptom)}
                className="w-full rounded-xl bg-gradient-to-r from-emerald-glow to-cyan-glow text-white"
              >
                <Download className="mr-2 h-4 w-4" />
                Export to PDF
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Symptom List */}
      <div className="space-y-3">
        <AnimatePresence>
          {symptoms.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="glass-card rounded-2xl p-12 text-center"
            >
              <HeartPulse className="h-12 w-12 text-muted-foreground/30 mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-1">No symptoms logged</h3>
              <p className="text-sm text-muted-foreground">
                You&apos;re feeling great! Log symptoms when they occur.
              </p>
            </motion.div>
          ) : (
            symptoms.map((symptom, i) => (
              <motion.div
                key={symptom.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -100 }}
                transition={{ delay: i * 0.05 }}
                className="glass-card rounded-2xl p-4 flex items-center justify-between group"
              >
                <div className="flex items-center gap-4">
                  <div
                    className={`w-12 h-12 rounded-xl ${getSeverityBg(
                      symptom.severity
                    )} flex items-center justify-center`}
                  >
                    <span
                      className={`text-lg font-bold ${getSeverityColor(
                        symptom.severity
                      )}`}
                    >
                      {symptom.severity}
                    </span>
                  </div>
                  <div>
                    <p className="font-semibold">{symptom.symptom_name}</p>
                    <p className="text-xs text-muted-foreground">
                      {formatDate(symptom.created_at)}
                      {symptom.duration && ` · ${symptom.duration}`}
                    </p>
                  </div>
                </div>
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 rounded-lg"
                    onClick={() => viewSOAP(symptom)}
                  >
                    <FileText className="h-3.5 w-3.5" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 rounded-lg"
                    onClick={() => exportPDF(symptom)}
                  >
                    <Download className="h-3.5 w-3.5" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 rounded-lg text-destructive"
                    onClick={() => handleDelete(symptom.id)}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
