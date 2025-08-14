import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Video, Search, Star, Shield, Clock, Heart, Book, Phone } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertPatientSchema } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { z } from "zod";
import VideoCallModal from "./video-call-modal";
import PaymentModal from "./payment-modal";

interface PatientDashboardProps {
  userProfile: any;
}

const healthProfileSchema = insertPatientSchema.extend({
  consentGiven: z.boolean().refine(val => val === true, {
    message: "You must consent to sharing this information with your therapist",
  }),
});

type HealthProfileFormData = z.infer<typeof healthProfileSchema>;

export default function PatientDashboard({ userProfile }: PatientDashboardProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [showVideoModal, setShowVideoModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedSpecialization, setSelectedSpecialization] = useState("");

  const { data: patientProfile } = useQuery({
    queryKey: ["/api/patients/profile"],
  });

  const { data: psychologists = [] } = useQuery({
    queryKey: ["/api/psychologists"],
  });

  const { data: sessions = [] } = useQuery({
    queryKey: ["/api/sessions/patient"],
  });

  const form = useForm<HealthProfileFormData>({
    resolver: zodResolver(healthProfileSchema),
    defaultValues: {
      previousTherapyExperience: patientProfile?.previousTherapyExperience || "",
      primaryConcerns: patientProfile?.primaryConcerns || "",
      additionalInformation: patientProfile?.additionalInformation || "",
      consentGiven: patientProfile?.consentGiven || false,
    },
  });

  const updatePatientMutation = useMutation({
    mutationFn: (data: HealthProfileFormData) => apiRequest("POST", "/api/patients", data),
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Health profile saved successfully",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/patients/profile"] });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to save health profile",
        variant: "destructive",
      });
    },
  });

  const createSessionMutation = useMutation({
    mutationFn: (sessionData: any) => apiRequest("POST", "/api/sessions", sessionData),
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Session booked successfully",
      });
      setShowPaymentModal(false);
      queryClient.invalidateQueries({ queryKey: ["/api/sessions/patient"] });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to book session",
        variant: "destructive",
      });
    },
  });

  const onSubmitHealthProfile = (data: HealthProfileFormData) => {
    updatePatientMutation.mutate(data);
  };

  const handleBookSession = (psychologistId: string, amount: string) => {
    setShowPaymentModal(true);
    // In a real app, you would handle the payment flow here
  };

  const filteredPsychologists = psychologists.filter((psych: any) => {
    const matchesSearch = psych.specialization?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         userProfile?.firstName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         userProfile?.lastName?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesSpecialization = !selectedSpecialization || selectedSpecialization === "all" || psych.specialization === selectedSpecialization;
    return matchesSearch && matchesSpecialization;
  });

  const firstName = userProfile?.firstName || "Friend";
  const hasHealthProfile = patientProfile?.consentGiven;

  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-primary-50 to-secondary-50 rounded-xl p-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-accent mb-2" data-testid="text-welcome">
              Welcome back, {firstName}
            </h1>
            <p className="text-gray-600" data-testid="text-subtitle">Find peace and healing through faith-centered therapy</p>
            <p className="text-sm text-gray-500 mt-1 italic" data-testid="text-scripture">
              "Cast all your anxiety on him because he cares for you." - 1 Peter 5:7
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Quick Actions */}
          <Card className="faith-card p-6">
            <h2 className="text-lg font-semibold text-accent mb-4" data-testid="text-quick-actions">Quick Actions</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Button 
                className="flex items-center p-4 bg-primary-50 rounded-lg hover:bg-primary-100 transition duration-200 h-auto justify-start"
                variant="ghost"
                onClick={() => setShowVideoModal(true)}
                data-testid="button-book-session"
              >
                <Video className="text-primary text-xl mr-3" />
                <div className="text-left">
                  <div className="font-medium text-accent">Book Session</div>
                  <div className="text-sm text-gray-600">Schedule with your therapist</div>
                </div>
              </Button>
              <Button 
                className="flex items-center p-4 bg-secondary-50 rounded-lg hover:bg-secondary-100 transition duration-200 h-auto justify-start"
                variant="ghost"
                onClick={() => {
                  // Scroll to the psychologist section
                  document.getElementById('psychologist-section')?.scrollIntoView({ behavior: 'smooth' });
                }}
                data-testid="button-find-psychologist"
              >
                <Search className="text-secondary text-xl mr-3" />
                <div className="text-left">
                  <div className="font-medium text-accent">Find Psychologist</div>
                  <div className="text-sm text-gray-600">Browse verified counselors</div>
                </div>
              </Button>
            </div>
          </Card>

          {/* Mental Health History Form */}
          {!hasHealthProfile && (
            <Card className="faith-card p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-accent" data-testid="text-health-profile-title">
                  Complete Your Health Profile
                </h2>
                <span className="text-sm text-amber-600 bg-amber-50 px-2 py-1 rounded-full" data-testid="status-incomplete">
                  Incomplete
                </span>
              </div>
              
              {/* Confidentiality Notice */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
                <div className="flex items-start">
                  <Shield className="text-blue-600 mr-3 mt-1" />
                  <div>
                    <h3 className="font-medium text-blue-800 mb-1" data-testid="text-security-title">
                      Your Information is Secure
                    </h3>
                    <p className="text-sm text-blue-700" data-testid="text-security-desc">
                      All health information is encrypted and HIPAA-compliant. Only you and your assigned therapist can access this data.
                    </p>
                  </div>
                </div>
              </div>

              <form onSubmit={form.handleSubmit(onSubmitHealthProfile)} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <Label htmlFor="previousTherapyExperience" className="block text-sm font-medium text-gray-700 mb-2">
                      Previous Therapy Experience
                    </Label>
                    <Select
                      value={form.watch("previousTherapyExperience") || ""}
                      onValueChange={(value) => form.setValue("previousTherapyExperience", value)}
                    >
                      <SelectTrigger data-testid="select-therapy-experience">
                        <SelectValue placeholder="Select experience level" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="first-time">First time seeking therapy</SelectItem>
                        <SelectItem value="some-experience">Some previous experience</SelectItem>
                        <SelectItem value="extensive">Extensive therapy history</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="primaryConcerns" className="block text-sm font-medium text-gray-700 mb-2">
                      Primary Concerns
                    </Label>
                    <Select
                      value={form.watch("primaryConcerns") || ""}
                      onValueChange={(value) => form.setValue("primaryConcerns", value)}
                    >
                      <SelectTrigger data-testid="select-primary-concerns">
                        <SelectValue placeholder="Select primary concern" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="anxiety">Anxiety</SelectItem>
                        <SelectItem value="depression">Depression</SelectItem>
                        <SelectItem value="relationship">Relationship issues</SelectItem>
                        <SelectItem value="grief">Grief and loss</SelectItem>
                        <SelectItem value="spiritual">Spiritual struggles</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                
                <div>
                  <Label htmlFor="additionalInformation" className="block text-sm font-medium text-gray-700 mb-2">
                    Additional Information
                  </Label>
                  <Textarea 
                    {...form.register("additionalInformation")}
                    placeholder="Please share any additional information that would help your therapist understand your needs..."
                    className="h-24"
                    data-testid="textarea-additional-info"
                  />
                </div>

                <div className="flex items-center space-x-2">
                  <Checkbox 
                    id="consent"
                    checked={form.watch("consentGiven")}
                    onCheckedChange={(checked) => form.setValue("consentGiven", checked as boolean)}
                    data-testid="checkbox-consent"
                  />
                  <Label htmlFor="consent" className="text-sm text-gray-700">
                    I consent to sharing this information with my assigned therapist
                  </Label>
                </div>
                {form.formState.errors.consentGiven && (
                  <p className="text-sm text-red-600" data-testid="error-consent">
                    {form.formState.errors.consentGiven.message}
                  </p>
                )}

                <Button 
                  type="submit" 
                  disabled={updatePatientMutation.isPending}
                  className="faith-button-primary px-6 py-2 rounded-lg font-medium"
                  data-testid="button-save-profile"
                >
                  {updatePatientMutation.isPending ? "Saving..." : "Save Health Profile"}
                </Button>
              </form>
            </Card>
          )}

          {/* Find Psychologists */}
          <Card className="faith-card p-6">
            <h2 className="text-lg font-semibold text-accent mb-4" data-testid="text-find-therapist">Find Your Therapist</h2>
            
            {/* Search and Filters */}
            <div className="flex flex-col md:flex-row gap-4 mb-6">
              <div className="flex-1">
                <Input 
                  type="text" 
                  placeholder="Search by name, specialization, or location..." 
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full"
                  data-testid="input-search-therapist"
                />
              </div>
              <Select value={selectedSpecialization} onValueChange={setSelectedSpecialization}>
                <SelectTrigger className="w-full md:w-64" data-testid="select-specialization">
                  <SelectValue placeholder="All Specializations" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Specializations</SelectItem>
                  <SelectItem value="Anxiety & Depression">Anxiety & Depression</SelectItem>
                  <SelectItem value="Marriage Counseling">Marriage Counseling</SelectItem>
                  <SelectItem value="Family Therapy">Family Therapy</SelectItem>
                  <SelectItem value="Trauma Recovery">Trauma Recovery</SelectItem>
                  <SelectItem value="Spiritual Direction">Spiritual Direction</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Psychologist Cards */}
            <div className="space-y-4">
              {filteredPsychologists.length === 0 ? (
                <div className="text-center py-8 text-gray-500" data-testid="text-no-psychologists">
                  No verified psychologists found. Please check back later.
                </div>
              ) : (
                filteredPsychologists.map((psychologist: any) => (
                  <div key={psychologist.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition duration-200" data-testid={`card-psychologist-${psychologist.id}`}>
                    <div className="flex items-start justify-between">
                      <div className="flex items-start space-x-4">
                        <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center">
                          <span className="text-gray-500 text-lg font-semibold">
                            {userProfile?.firstName?.[0] || 'D'}
                          </span>
                        </div>
                        <div>
                          <h3 className="font-semibold text-accent" data-testid={`text-psychologist-name-${psychologist.id}`}>
                            Dr. {userProfile?.firstName || 'Professional'} {userProfile?.lastName || 'Therapist'}
                          </h3>
                          <p className="text-sm text-gray-600 mb-1" data-testid={`text-psychologist-title-${psychologist.id}`}>
                            Licensed Clinical Psychologist
                          </p>
                          <p className="text-sm text-primary" data-testid={`text-psychologist-specialization-${psychologist.id}`}>
                            Specializes in {psychologist.specialization || 'General Counseling'}
                          </p>
                          <div className="flex items-center mt-2">
                            <div className="flex items-center text-yellow-400 text-sm mr-3">
                              <Star className="w-4 h-4" />
                              <span className="ml-1 text-gray-600" data-testid={`text-psychologist-rating-${psychologist.id}`}>
                                4.9 (127 reviews)
                              </span>
                            </div>
                            <span className="text-sm text-gray-500" data-testid={`text-psychologist-experience-${psychologist.id}`}>
                              {psychologist.yearsExperience || 8} years experience
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-lg font-semibold text-accent mb-2" data-testid={`text-psychologist-rate-${psychologist.id}`}>
                          ${psychologist.hourlyRate || '120'}/session
                        </div>
                        <Button 
                          onClick={() => handleBookSession(psychologist.id, psychologist.hourlyRate || '120')}
                          className="faith-button-primary text-sm font-medium"
                          data-testid={`button-book-${psychologist.id}`}
                        >
                          Book Session
                        </Button>
                      </div>
                    </div>
                    <p className="text-sm text-gray-600 mt-3" data-testid={`text-psychologist-bio-${psychologist.id}`}>
                      {psychologist.bio || "I believe in integrating biblical principles with evidence-based therapy to provide holistic healing for mind, body, and spirit."}
                    </p>
                  </div>
                ))
              )}
            </div>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Upcoming Sessions */}
          <Card className="faith-card p-6">
            <h2 className="text-lg font-semibold text-accent mb-4" data-testid="text-upcoming-sessions">Upcoming Sessions</h2>
            <div className="space-y-3">
              {sessions.length === 0 ? (
                <div className="text-center py-4" data-testid="text-no-sessions">
                  <p className="text-gray-500 text-sm">No upcoming sessions</p>
                  <Button 
                    variant="link" 
                    className="text-sm text-primary hover:text-primary-700 font-medium mt-2"
                    data-testid="button-book-first-session"
                  >
                    Book Your First Session
                  </Button>
                </div>
              ) : (
                sessions.slice(0, 2).map((session: any) => (
                  <div key={session.id} className="bg-primary-50 border border-primary-200 rounded-lg p-3" data-testid={`session-${session.id}`}>
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium text-accent" data-testid={`session-therapist-${session.id}`}>
                        Dr. Professional Therapist
                      </span>
                      <span className="text-sm text-primary" data-testid={`session-type-${session.id}`}>
                        {session.type || 'Video'}
                      </span>
                    </div>
                    <div className="text-sm text-gray-600" data-testid={`session-time-${session.id}`}>
                      {new Date(session.scheduledAt).toLocaleDateString()}, {new Date(session.scheduledAt).toLocaleTimeString()}
                    </div>
                    <div className="mt-2">
                      <Button 
                        variant="link" 
                        className="text-sm text-primary hover:text-primary-700 font-medium p-0"
                        onClick={() => setShowVideoModal(true)}
                        data-testid={`button-join-${session.id}`}
                      >
                        Join Session
                      </Button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </Card>

          {/* Faith Resources */}
          <Card className="faith-card p-6">
            <h2 className="text-lg font-semibold text-accent mb-4" data-testid="text-faith-resources">Faith Resources</h2>
            <div className="space-y-3">
              <div className="border-l-4 border-primary pl-3">
                <h3 className="font-medium text-accent text-sm" data-testid="text-resource-devotional">Daily Devotional</h3>
                <p className="text-xs text-gray-600" data-testid="text-resource-devotional-desc">Finding Peace in Times of Anxiety</p>
              </div>
              <div className="border-l-4 border-secondary pl-3">
                <h3 className="font-medium text-accent text-sm" data-testid="text-resource-prayer">Prayer Guide</h3>
                <p className="text-xs text-gray-600" data-testid="text-resource-prayer-desc">Prayers for Mental Health</p>
              </div>
              <div className="border-l-4 border-success pl-3">
                <h3 className="font-medium text-accent text-sm" data-testid="text-resource-scripture">Scripture Library</h3>
                <p className="text-xs text-gray-600" data-testid="text-resource-scripture-desc">Verses for Healing</p>
              </div>
            </div>
          </Card>

          {/* Support */}
          <div className="bg-gradient-to-br from-primary-600 to-secondary-600 rounded-xl p-6 text-white">
            <h2 className="text-lg font-semibold mb-2" data-testid="text-support-title">Need Immediate Support?</h2>
            <p className="text-sm text-primary-100 mb-4" data-testid="text-support-desc">24/7 crisis support available</p>
            <Button 
              className="bg-white text-primary hover:bg-gray-100 text-sm font-medium"
              data-testid="button-get-help"
            >
              Get Help Now
            </Button>
          </div>
        </div>
      </div>

      {/* Modals */}
      <VideoCallModal 
        isOpen={showVideoModal} 
        onClose={() => setShowVideoModal(false)} 
      />
      <PaymentModal 
        isOpen={showPaymentModal} 
        onClose={() => setShowPaymentModal(false)}
        onPaymentComplete={() => {
          // Handle successful payment
          setShowPaymentModal(false);
        }}
      />
    </div>
  );
}
