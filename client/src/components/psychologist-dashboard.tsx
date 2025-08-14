import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CheckCircle, Clock, CloudUpload, Star, Calendar } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertPsychologistSchema, insertApplicationSchema } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { z } from "zod";

interface PsychologistDashboardProps {
  userProfile: any;
}

const psychologistFormSchema = insertPsychologistSchema.extend({
  yearsExperience: z.number().min(1, "Years of experience is required"),
});

const applicationFormSchema = insertApplicationSchema.extend({
  statementOfFaith: z.string().min(100, "Statement of faith must be at least 100 characters"),
  biblicalCounselingScenario: z.string().min(200, "Biblical counseling scenario must be at least 200 characters"),
});

type PsychologistFormData = z.infer<typeof psychologistFormSchema>;
type ApplicationFormData = z.infer<typeof applicationFormSchema>;

export default function PsychologistDashboard({ userProfile }: PsychologistDashboardProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedDay, setSelectedDay] = useState<number | null>(null);

  const { data: psychologistProfile } = useQuery({
    queryKey: ["/api/psychologists/profile"],
  });

  const { data: sessions = [] } = useQuery({
    queryKey: ["/api/sessions/psychologist"],
  });

  const psychologistForm = useForm<PsychologistFormData>({
    resolver: zodResolver(psychologistFormSchema),
    defaultValues: {
      specialization: psychologistProfile?.specialization || "",
      yearsExperience: psychologistProfile?.yearsExperience || 1,
      hourlyRate: psychologistProfile?.hourlyRate || "120",
      bio: psychologistProfile?.bio || "",
    },
  });

  const applicationForm = useForm<ApplicationFormData>({
    resolver: zodResolver(applicationFormSchema),
    defaultValues: {
      statementOfFaith: "",
      biblicalCounselingScenario: "",
    },
  });

  const updatePsychologistMutation = useMutation({
    mutationFn: (data: PsychologistFormData) => apiRequest("POST", "/api/psychologists", data),
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Psychologist profile saved successfully",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/psychologists/profile"] });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to save psychologist profile",
        variant: "destructive",
      });
    },
  });

  const createApplicationMutation = useMutation({
    mutationFn: (data: ApplicationFormData) => apiRequest("POST", "/api/applications", data),
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Application submitted successfully",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/applications"] });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to submit application",
        variant: "destructive",
      });
    },
  });

  const onSubmitPsychologist = (data: PsychologistFormData) => {
    updatePsychologistMutation.mutate(data);
  };

  const onSubmitApplication = (data: ApplicationFormData) => {
    createApplicationMutation.mutate(data);
  };

  const firstName = userProfile?.firstName || "Doctor";
  const isVerified = psychologistProfile?.isVerified;

  // Mock calendar data
  const calendarDays = Array.from({ length: 10 }, (_, i) => ({
    day: i + 1,
    isAvailable: i % 3 === 0,
    isBooked: i % 3 === 1,
  }));

  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-secondary-50 to-primary-50 rounded-xl p-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-accent mb-2" data-testid="text-welcome">
              Welcome, Dr. {firstName}
            </h1>
            <p className="text-gray-600" data-testid="text-subtitle">Serving others through faith-centered healing</p>
            <p className="text-sm text-gray-500 mt-1 italic" data-testid="text-scripture">
              "Carry each other's burdens, and in this way you will fulfill the law of Christ." - Galatians 6:2
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Application Status */}
          {!isVerified && (
            <Card className="bg-amber-50 border border-amber-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-accent" data-testid="text-application-status">Application Status</h2>
                <span className="text-sm text-amber-700 bg-amber-100 px-3 py-1 rounded-full" data-testid="status-under-review">
                  Under Review
                </span>
              </div>
              <div className="space-y-4">
                <div className="flex items-center">
                  <CheckCircle className="text-success mr-3" />
                  <span className="text-sm" data-testid="text-license-submitted">License verification submitted</span>
                </div>
                <div className="flex items-center">
                  <CheckCircle className="text-success mr-3" />
                  <span className="text-sm" data-testid="text-faith-submitted">Statement of faith submitted</span>
                </div>
                <div className="flex items-center">
                  <Clock className="text-amber-500 mr-3" />
                  <span className="text-sm" data-testid="text-scenario-review">Biblical counseling scenario under review</span>
                </div>
                <div className="flex items-center">
                  <Clock className="text-gray-400 mr-3" />
                  <span className="text-sm text-gray-500" data-testid="text-interview-pending">Admin interview pending</span>
                </div>
              </div>
              <div className="mt-4 p-3 bg-blue-50 rounded-lg">
                <p className="text-sm text-blue-700" data-testid="text-next-step">
                  <strong>Next Step:</strong> Please complete the Biblical counseling scenario form. We'll notify you once your application is approved.
                </p>
              </div>
            </Card>
          )}

          {/* Verification Forms */}
          <Card className="faith-card p-6">
            <h2 className="text-lg font-semibold text-accent mb-4" data-testid="text-verification-title">Complete Your Verification</h2>
            
            <div className="space-y-6">
              {/* Basic Profile Form */}
              <form onSubmit={psychologistForm.handleSubmit(onSubmitPsychologist)} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <Label htmlFor="specialization" className="block text-sm font-medium text-gray-700 mb-2">
                      Primary Specialization
                    </Label>
                    <Select
                      value={psychologistForm.watch("specialization") || ""}
                      onValueChange={(value) => psychologistForm.setValue("specialization", value)}
                    >
                      <SelectTrigger data-testid="select-specialization">
                        <SelectValue placeholder="Select specialization" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Anxiety & Depression">Anxiety & Depression</SelectItem>
                        <SelectItem value="Marriage & Family">Marriage & Family</SelectItem>
                        <SelectItem value="Trauma & PTSD">Trauma & PTSD</SelectItem>
                        <SelectItem value="Addiction Recovery">Addiction Recovery</SelectItem>
                        <SelectItem value="Pastoral Counseling">Pastoral Counseling</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="yearsExperience" className="block text-sm font-medium text-gray-700 mb-2">
                      Years of Experience
                    </Label>
                    <Input
                      type="number"
                      {...psychologistForm.register("yearsExperience", { valueAsNumber: true })}
                      placeholder="Years of experience"
                      data-testid="input-years-experience"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <Label htmlFor="hourlyRate" className="block text-sm font-medium text-gray-700 mb-2">
                      Hourly Rate ($)
                    </Label>
                    <Input
                      {...psychologistForm.register("hourlyRate")}
                      placeholder="120"
                      data-testid="input-hourly-rate"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="bio" className="block text-sm font-medium text-gray-700 mb-2">
                    Professional Bio
                  </Label>
                  <Textarea 
                    {...psychologistForm.register("bio")}
                    placeholder="Describe your approach to therapy and how you integrate faith..."
                    className="h-24"
                    data-testid="textarea-bio"
                  />
                </div>

                <Button 
                  type="submit" 
                  disabled={updatePsychologistMutation.isPending}
                  className="faith-button-primary px-6 py-2 rounded-lg font-medium"
                  data-testid="button-save-profile"
                >
                  {updatePsychologistMutation.isPending ? "Saving..." : "Save Profile"}
                </Button>
              </form>

              {/* Application Form */}
              <form onSubmit={applicationForm.handleSubmit(onSubmitApplication)} className="space-y-6 border-t pt-6">
                {/* License Upload */}
                <div>
                  <h3 className="font-medium text-accent mb-3" data-testid="text-license-title">Professional License & Certifications</h3>
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                    <CloudUpload className="text-gray-400 text-3xl mb-3 mx-auto" />
                    <p className="text-sm text-gray-600 mb-2" data-testid="text-upload-desc">Upload your professional license and certifications</p>
                    <Button 
                      type="button"
                      variant="outline"
                      className="text-sm font-medium"
                      data-testid="button-choose-files"
                    >
                      Choose Files
                    </Button>
                  </div>
                </div>

                {/* Statement of Faith */}
                <div>
                  <Label htmlFor="statementOfFaith" className="font-medium text-accent mb-3 block">
                    Statement of Faith
                  </Label>
                  <Textarea 
                    {...applicationForm.register("statementOfFaith")}
                    placeholder="Please describe your Christian faith and how it informs your counseling approach..."
                    className="h-32"
                    data-testid="textarea-statement-faith"
                  />
                  {applicationForm.formState.errors.statementOfFaith && (
                    <p className="text-sm text-red-600 mt-1" data-testid="error-statement-faith">
                      {applicationForm.formState.errors.statementOfFaith.message}
                    </p>
                  )}
                </div>

                {/* Biblical Counseling Scenario */}
                <div>
                  <Label htmlFor="biblicalCounselingScenario" className="font-medium text-accent mb-3 block">
                    Biblical Counseling Scenario
                  </Label>
                  <p className="text-sm text-gray-600 mb-3" data-testid="text-scenario-prompt">
                    Please provide an example of how you would integrate biblical principles in counseling a patient dealing with anxiety:
                  </p>
                  <Textarea 
                    {...applicationForm.register("biblicalCounselingScenario")}
                    placeholder="Describe your approach, including specific biblical verses or principles you might reference..."
                    className="h-40"
                    data-testid="textarea-counseling-scenario"
                  />
                  {applicationForm.formState.errors.biblicalCounselingScenario && (
                    <p className="text-sm text-red-600 mt-1" data-testid="error-counseling-scenario">
                      {applicationForm.formState.errors.biblicalCounselingScenario.message}
                    </p>
                  )}
                </div>

                <Button 
                  type="submit" 
                  disabled={createApplicationMutation.isPending}
                  className="faith-button-primary px-6 py-2 rounded-lg font-medium"
                  data-testid="button-submit-application"
                >
                  {createApplicationMutation.isPending ? "Submitting..." : "Submit for Review"}
                </Button>
              </form>
            </div>
          </Card>

          {/* Calendar Management */}
          {isVerified && (
            <Card className="faith-card p-6">
              <h2 className="text-lg font-semibold text-accent mb-4" data-testid="text-availability-title">Manage Your Availability</h2>
              
              <div className="grid grid-cols-7 gap-1 mb-4">
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
                  <div key={day} className="text-center text-sm font-medium text-gray-500 py-2" data-testid={`day-header-${day}`}>
                    {day}
                  </div>
                ))}
              </div>
              
              <div className="grid grid-cols-7 gap-1">
                {calendarDays.map((day) => (
                  <div
                    key={day.day}
                    className={`aspect-square flex items-center justify-center text-sm cursor-pointer rounded ${
                      day.isAvailable
                        ? 'bg-primary-50 text-primary border border-primary-200'
                        : day.isBooked
                        ? 'bg-success-50 text-success border border-success-200'
                        : 'hover:bg-gray-50'
                    }`}
                    onClick={() => setSelectedDay(day.day)}
                    data-testid={`calendar-day-${day.day}`}
                  >
                    {day.day}
                  </div>
                ))}
              </div>
              
              <div className="mt-4 flex items-center justify-between text-sm">
                <div className="flex items-center space-x-4">
                  <div className="flex items-center">
                    <div className="w-3 h-3 bg-primary-200 rounded mr-2"></div>
                    <span className="text-gray-600" data-testid="text-available-legend">Available</span>
                  </div>
                  <div className="flex items-center">
                    <div className="w-3 h-3 bg-success-200 rounded mr-2"></div>
                    <span className="text-gray-600" data-testid="text-booked-legend">Booked</span>
                  </div>
                </div>
                <Button 
                  variant="link" 
                  className="text-primary hover:text-primary-700 font-medium"
                  data-testid="button-set-hours"
                >
                  Set Recurring Hours
                </Button>
              </div>
            </Card>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Quick Stats */}
          <Card className="faith-card p-6">
            <h2 className="text-lg font-semibold text-accent mb-4" data-testid="text-practice-stats">Your Practice</h2>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600" data-testid="text-total-sessions-label">Total Sessions</span>
                <span className="font-semibold text-accent" data-testid="text-total-sessions-count">247</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600" data-testid="text-month-sessions-label">This Month</span>
                <span className="font-semibold text-accent" data-testid="text-month-sessions-count">18</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600" data-testid="text-rating-label">Average Rating</span>
                <div className="flex items-center">
                  <Star className="text-yellow-400 text-sm mr-1" />
                  <span className="font-semibold text-accent" data-testid="text-rating-value">4.9</span>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600" data-testid="text-patients-label">Active Patients</span>
                <span className="font-semibold text-accent" data-testid="text-patients-count">23</span>
              </div>
            </div>
          </Card>

          {/* Today's Sessions */}
          <Card className="faith-card p-6">
            <h2 className="text-lg font-semibold text-accent mb-4" data-testid="text-today-sessions">Today's Sessions</h2>
            <div className="space-y-3">
              {sessions.length === 0 ? (
                <div className="text-center py-4 text-gray-500 text-sm" data-testid="text-no-sessions">
                  No sessions scheduled for today
                </div>
              ) : (
                sessions.slice(0, 2).map((session: any) => (
                  <div key={session.id} className="bg-primary-50 border border-primary-200 rounded-lg p-3" data-testid={`session-${session.id}`}>
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium text-accent" data-testid={`session-patient-${session.id}`}>
                        Patient {session.id.slice(-4)}
                      </span>
                      <span className="text-sm text-primary" data-testid={`session-type-${session.id}`}>
                        {session.type || 'Video'}
                      </span>
                    </div>
                    <div className="text-sm text-gray-600" data-testid={`session-time-${session.id}`}>
                      {new Date(session.scheduledAt).toLocaleTimeString()} - {new Date(new Date(session.scheduledAt).getTime() + 60*60*1000).toLocaleTimeString()}
                    </div>
                    <div className="mt-2">
                      <Button 
                        variant="link" 
                        className="text-sm text-primary hover:text-primary-700 font-medium p-0"
                        data-testid={`button-view-notes-${session.id}`}
                      >
                        View Notes
                      </Button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </Card>

          {/* Clinical Resources */}
          <Card className="faith-card p-6">
            <h2 className="text-lg font-semibold text-accent mb-4" data-testid="text-clinical-resources">Clinical Resources</h2>
            <div className="space-y-3">
              <div className="border-l-4 border-primary pl-3">
                <h3 className="font-medium text-accent text-sm" data-testid="text-resource-assessment">Assessment Tools</h3>
                <p className="text-xs text-gray-600" data-testid="text-resource-assessment-desc">Beck Depression Inventory</p>
              </div>
              <div className="border-l-4 border-secondary pl-3">
                <h3 className="font-medium text-accent text-sm" data-testid="text-resource-treatment">Treatment Plans</h3>
                <p className="text-xs text-gray-600" data-testid="text-resource-treatment-desc">CBT with Faith Integration</p>
              </div>
              <div className="border-l-4 border-success pl-3">
                <h3 className="font-medium text-accent text-sm" data-testid="text-resource-biblical">Biblical Resources</h3>
                <p className="text-xs text-gray-600" data-testid="text-resource-biblical-desc">Scripture-based interventions</p>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
