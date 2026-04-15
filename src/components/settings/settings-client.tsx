"use client";

import { useState, useRef } from "react";
import { motion } from "framer-motion";
import { User, Shield, Trash2, Upload, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { profileSchema, type ProfileFormData } from "@/lib/validators";
import { updateProfile, uploadAvatar, deleteAccount } from "@/actions/profile";
import { HEALTH_GOALS, GENDER_OPTIONS } from "@/lib/constants";
import { getInitials } from "@/lib/utils";
import type { Profile } from "@/types";

interface SettingsClientProps {
  profile: Profile;
}

export function SettingsClient({ profile }: SettingsClientProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState(profile.avatar_url);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema) as any,
    defaultValues: {
      full_name: profile.full_name || "",
      age: profile.age ?? undefined,
      gender: profile.gender ?? undefined,
      height_cm: profile.height_cm ?? undefined,
      weight_kg: profile.weight_kg ?? undefined,
      health_goal: profile.health_goal ?? undefined,
    },
  });

  const onSubmit = async (data: ProfileFormData) => {
    setIsSubmitting(true);
    const result = await updateProfile(data);
    if (result.error) {
      toast.error(result.error);
    } else {
      toast.success("Profile updated!");
      router.refresh();
    }
    setIsSubmitting(false);
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    const fd = new FormData();
    fd.append("avatar", file);

    const result = await uploadAvatar(fd);
    if (result.error) {
      toast.error(result.error);
    } else {
      setAvatarUrl(result.url || null);
      toast.success("Avatar updated!");
      router.refresh();
    }
    setIsUploading(false);
  };

  const handleDeleteAccount = async () => {
    const result = await deleteAccount();
    if (result.error) {
      toast.error(result.error);
    } else {
      toast.success("Account deleted");
      router.push("/login");
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6 max-w-3xl"
    >
      <div>
        <h1 className="text-2xl font-bold">Settings</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Manage your account and preferences
        </p>
      </div>

      <Tabs defaultValue="profile" className="space-y-6">
        <TabsList className="glass-card rounded-xl p-1 border-border/30">
          <TabsTrigger
            value="profile"
            className="rounded-lg data-[state=active]:bg-emerald-glow/20 data-[state=active]:text-emerald-glow"
          >
            <User className="mr-2 h-4 w-4" />
            Profile
          </TabsTrigger>
          <TabsTrigger
            value="security"
            className="rounded-lg data-[state=active]:bg-emerald-glow/20 data-[state=active]:text-emerald-glow"
          >
            <Shield className="mr-2 h-4 w-4" />
            Account
          </TabsTrigger>
        </TabsList>

        {/* Profile Tab */}
        <TabsContent value="profile">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="glass-card rounded-2xl p-6 space-y-6"
          >
            {/* Avatar Section */}
            <div className="flex items-center gap-6">
              <div className="relative">
                <Avatar className="h-20 w-20 rounded-2xl">
                  <AvatarImage src={avatarUrl || undefined} />
                  <AvatarFallback className="rounded-2xl bg-gradient-to-br from-emerald-glow to-cyan-glow text-white text-xl font-bold">
                    {getInitials(profile.full_name || "U")}
                  </AvatarFallback>
                </Avatar>
                {isUploading && (
                  <div className="absolute inset-0 bg-black/50 rounded-2xl flex items-center justify-center">
                    <Loader2 className="h-6 w-6 animate-spin text-white" />
                  </div>
                )}
              </div>
              <div>
                <h3 className="font-semibold">{profile.full_name || "User"}</h3>
                <p className="text-xs text-muted-foreground">
                  {profile.health_goal || "No health goal set"}
                </p>
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-2 rounded-lg text-xs"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isUploading}
                >
                  <Upload className="mr-1 h-3 w-3" />
                  Change Avatar
                </Button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleAvatarUpload}
                />
              </div>
            </div>

            <Separator className="opacity-30" />

            {/* Profile Form */}
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Full Name</Label>
                  <Input className="rounded-xl bg-background/50" {...register("full_name")} />
                  {errors.full_name && <p className="text-xs text-destructive">{errors.full_name.message}</p>}
                </div>
                <div className="space-y-2">
                  <Label>Age</Label>
                  <Input type="number" className="rounded-xl bg-background/50" {...register("age")} />
                </div>
                <div className="space-y-2">
                  <Label>Gender</Label>
                  <Select
                    defaultValue={profile.gender || undefined}
                    onValueChange={(val) => setValue("gender", val)}
                  >
                    <SelectTrigger className="rounded-xl bg-background/50">
                      <SelectValue placeholder="Select gender" />
                    </SelectTrigger>
                    <SelectContent className="rounded-xl">
                      {GENDER_OPTIONS.map((g) => (
                        <SelectItem key={g} value={g}>{g}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Health Goal</Label>
                  <Select
                    defaultValue={profile.health_goal || undefined}
                    onValueChange={(val) => setValue("health_goal", val)}
                  >
                    <SelectTrigger className="rounded-xl bg-background/50">
                      <SelectValue placeholder="Select goal" />
                    </SelectTrigger>
                    <SelectContent className="rounded-xl">
                      {HEALTH_GOALS.map((g) => (
                        <SelectItem key={g} value={g}>{g}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Height (cm)</Label>
                  <Input type="number" className="rounded-xl bg-background/50" {...register("height_cm")} />
                </div>
                <div className="space-y-2">
                  <Label>Weight (kg)</Label>
                  <Input type="number" step="0.1" className="rounded-xl bg-background/50" {...register("weight_kg")} />
                </div>
              </div>

              <Button
                type="submit"
                disabled={isSubmitting}
                className="rounded-xl bg-gradient-to-r from-emerald-glow to-cyan-glow text-white"
              >
                {isSubmitting ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : null}
                {isSubmitting ? "Saving..." : "Save Changes"}
              </Button>
            </form>
          </motion.div>
        </TabsContent>

        {/* Account Tab */}
        <TabsContent value="security">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-6"
          >
            {/* Danger Zone */}
            <div className="glass-card rounded-2xl p-6 border border-destructive/20">
              <h3 className="font-semibold text-destructive flex items-center gap-2 mb-2">
                <Trash2 className="h-5 w-5" />
                Danger Zone
              </h3>
              <p className="text-sm text-muted-foreground mb-4">
                Permanently delete your account and all associated data. This action cannot be undone.
              </p>
              <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
                <DialogTrigger render={<Button variant="destructive" className="rounded-xl" />}>
                  Delete Account
                </DialogTrigger>
                <DialogContent className="glass-card rounded-2xl border-border/30 max-w-sm">
                  <DialogHeader>
                    <DialogTitle>Are you sure?</DialogTitle>
                  </DialogHeader>
                  <p className="text-sm text-muted-foreground">
                    This will permanently delete your account, profile, meals, habits, symptoms, and all data. This cannot be undone.
                  </p>
                  <div className="flex gap-3 mt-4">
                    <Button
                      variant="outline"
                      className="rounded-xl flex-1"
                      onClick={() => setDeleteDialogOpen(false)}
                    >
                      Cancel
                    </Button>
                    <Button
                      variant="destructive"
                      className="rounded-xl flex-1"
                      onClick={handleDeleteAccount}
                    >
                      Delete Forever
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          </motion.div>
        </TabsContent>
      </Tabs>
    </motion.div>
  );
}
