import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { UserCheck, AlertTriangle, BarChart, CheckCircle, XCircle, Flag, Activity, Users, Video, Clock } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";

interface AdminDashboardProps {
  userProfile: any;
}

export default function AdminDashboard({ userProfile }: AdminDashboardProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedApplication, setSelectedApplication] = useState<string | null>(null);
  const [biblicalKnowledge, setBiblicalKnowledge] = useState("good");
  const [integrationApproach, setIntegrationApproach] = useState("excellent");
  const [adminNotes, setAdminNotes] = useState("");

  const { data: pendingApplications = [], isLoading: applicationsLoading } = useQuery({
    queryKey: ["/api/applications/pending"],
  });

  const { data: psychologists = [] } = useQuery({
    queryKey: ["/api/psychologists"],
  });

  const updateApplicationMutation = useMutation({
    mutationFn: ({ id, status, adminNotes }: { id: string; status: string; adminNotes: string }) =>
      apiRequest("PATCH", `/api/applications/${id}/status`, { status, adminNotes }),
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Application status updated successfully",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/applications/pending"] });
      setSelectedApplication(null);
      setAdminNotes("");
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to update application status",
        variant: "destructive",
      });
    },
  });

  const handleApproveApplication = () => {
    if (!selectedApplication) return;
    updateApplicationMutation.mutate({
      id: selectedApplication,
      status: "approved",
      adminNotes: `Biblical Knowledge: ${biblicalKnowledge}, Integration: ${integrationApproach}. ${adminNotes}`,
    });
  };

  const handleRejectApplication = () => {
    if (!selectedApplication) return;
    updateApplicationMutation.mutate({
      id: selectedApplication,
      status: "rejected",
      adminNotes: `Biblical Knowledge: ${biblicalKnowledge}, Integration: ${integrationApproach}. ${adminNotes}`,
    });
  };

  const mockStats = {
    pendingReviews: pendingApplications.length,
    activePsychologists: psychologists.filter((p: any) => p.isVerified).length,
    totalPatients: 1247, // This would come from a real API
    sessionsToday: 89, // This would come from a real API
  };

  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-gray-50 to-primary-50 rounded-xl p-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-accent mb-2" data-testid="text-admin-welcome">
              Admin Dashboard
            </h1>
            <p className="text-gray-600" data-testid="text-admin-subtitle">
              Managing platform integrity and approvals
            </p>
            <p className="text-sm text-gray-500 mt-1 italic" data-testid="text-admin-scripture">
              "Above all else, guard your heart, for everything you do flows from it." - Proverbs 4:23
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-3 space-y-6">
          {/* Key Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <Card className="faith-card p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600" data-testid="text-pending-reviews-label">Pending Reviews</p>
                  <p className="text-2xl font-semibold text-accent" data-testid="text-pending-reviews-count">
                    {mockStats.pendingReviews}
                  </p>
                </div>
                <Clock className="text-amber-500 text-xl" />
              </div>
            </Card>
            <Card className="faith-card p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600" data-testid="text-active-psychologists-label">Active Psychologists</p>
                  <p className="text-2xl font-semibold text-accent" data-testid="text-active-psychologists-count">
                    {mockStats.activePsychologists}
                  </p>
                </div>
                <UserCheck className="text-primary text-xl" />
              </div>
            </Card>
            <Card className="faith-card p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600" data-testid="text-total-patients-label">Total Patients</p>
                  <p className="text-2xl font-semibold text-accent" data-testid="text-total-patients-count">
                    {mockStats.totalPatients.toLocaleString()}
                  </p>
                </div>
                <Users className="text-secondary text-xl" />
              </div>
            </Card>
            <Card className="faith-card p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600" data-testid="text-sessions-today-label">Sessions Today</p>
                  <p className="text-2xl font-semibold text-accent" data-testid="text-sessions-today-count">
                    {mockStats.sessionsToday}
                  </p>
                </div>
                <Video className="text-success text-xl" />
              </div>
            </Card>
          </div>

          {/* Pending Applications */}
          <Card className="faith-card p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold text-accent" data-testid="text-pending-applications-title">
                Pending Psychologist Applications
              </h2>
              <span className="bg-amber-100 text-amber-800 text-sm px-3 py-1 rounded-full" data-testid="status-requiring-review">
                {pendingApplications.length} requiring review
              </span>
            </div>
            
            {applicationsLoading ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
                <p className="text-gray-500" data-testid="text-loading-applications">Loading applications...</p>
              </div>
            ) : pendingApplications.length === 0 ? (
              <div className="text-center py-8 text-gray-500" data-testid="text-no-pending-applications">
                No pending applications at this time.
              </div>
            ) : (
              <div className="space-y-4">
                {pendingApplications.map((application: any) => (
                  <div key={application.id} className="border border-gray-200 rounded-lg p-4" data-testid={`application-${application.id}`}>
                    <div className="flex items-start justify-between">
                      <div className="flex items-start space-x-4">
                        <div className="w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center">
                          <span className="text-gray-500 text-lg font-semibold" data-testid={`application-avatar-${application.id}`}>
                            Dr
                          </span>
                        </div>
                        <div>
                          <h3 className="font-semibold text-accent" data-testid={`application-name-${application.id}`}>
                            Dr. Professional Applicant, PhD
                          </h3>
                          <p className="text-sm text-gray-600 mb-1" data-testid={`application-title-${application.id}`}>
                            Licensed Clinical Psychologist
                          </p>
                          <p className="text-sm text-primary" data-testid={`application-date-${application.id}`}>
                            Applied {new Date(application.createdAt).toLocaleDateString()}
                          </p>
                          <div className="flex items-center mt-2 space-x-4">
                            {application.statementOfFaith && (
                              <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded" data-testid={`application-faith-status-${application.id}`}>
                                Faith Statement ✓
                              </span>
                            )}
                            {application.biblicalCounselingScenario ? (
                              <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded" data-testid={`application-scenario-status-${application.id}`}>
                                Scenario Complete
                              </span>
                            ) : (
                              <span className="text-xs bg-amber-100 text-amber-800 px-2 py-1 rounded" data-testid={`application-scenario-pending-${application.id}`}>
                                Scenario Pending
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="flex space-x-2">
                        <Button 
                          onClick={() => setSelectedApplication(application.id)}
                          className="faith-button-primary text-sm font-medium"
                          data-testid={`button-review-${application.id}`}
                        >
                          Review
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>

          {/* Faith Alignment Review */}
          {selectedApplication && (
            <Card className="faith-card p-6">
              <h2 className="text-lg font-semibold text-accent mb-4" data-testid="text-faith-assessment-title">
                Faith Alignment Assessment
              </h2>
              
              {(() => {
                const application = pendingApplications.find((app: any) => app.id === selectedApplication);
                if (!application) return null;
                
                return (
                  <>
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
                      <h3 className="font-medium text-blue-800 mb-2" data-testid="text-scenario-title">
                        Biblical Counseling Scenario Review
                      </h3>
                      <div className="text-sm text-blue-700 space-y-2">
                        <p data-testid="text-scenario-prompt">
                          <strong>Scenario:</strong> "How would you counsel a patient struggling with severe anxiety and panic attacks while integrating biblical principles?"
                        </p>
                        <p data-testid="text-scenario-response">
                          <strong>Response:</strong> {application.biblicalCounselingScenario || "Response pending..."}
                        </p>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <div>
                        <Label className="block text-sm font-medium text-gray-700 mb-2" data-testid="label-biblical-knowledge">
                          Biblical Knowledge Assessment
                        </Label>
                        <RadioGroup value={biblicalKnowledge} onValueChange={setBiblicalKnowledge}>
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="excellent" id="biblical-excellent" data-testid="radio-biblical-excellent" />
                            <Label htmlFor="biblical-excellent">Excellent</Label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="good" id="biblical-good" data-testid="radio-biblical-good" />
                            <Label htmlFor="biblical-good">Good</Label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="adequate" id="biblical-adequate" data-testid="radio-biblical-adequate" />
                            <Label htmlFor="biblical-adequate">Adequate</Label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="insufficient" id="biblical-insufficient" data-testid="radio-biblical-insufficient" />
                            <Label htmlFor="biblical-insufficient">Insufficient</Label>
                          </div>
                        </RadioGroup>
                      </div>

                      <div>
                        <Label className="block text-sm font-medium text-gray-700 mb-2" data-testid="label-integration-approach">
                          Integration Approach
                        </Label>
                        <RadioGroup value={integrationApproach} onValueChange={setIntegrationApproach}>
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="excellent" id="integration-excellent" data-testid="radio-integration-excellent" />
                            <Label htmlFor="integration-excellent">Excellent</Label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="good" id="integration-good" data-testid="radio-integration-good" />
                            <Label htmlFor="integration-good">Good</Label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="adequate" id="integration-adequate" data-testid="radio-integration-adequate" />
                            <Label htmlFor="integration-adequate">Adequate</Label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="insufficient" id="integration-insufficient" data-testid="radio-integration-insufficient" />
                            <Label htmlFor="integration-insufficient">Insufficient</Label>
                          </div>
                        </RadioGroup>
                      </div>

                      <div>
                        <Label htmlFor="adminNotes" className="block text-sm font-medium text-gray-700 mb-2">
                          Admin Notes
                        </Label>
                        <Textarea 
                          id="adminNotes"
                          value={adminNotes}
                          onChange={(e) => setAdminNotes(e.target.value)}
                          placeholder="Notes on faith alignment, concerns, or recommendations..."
                          className="h-24"
                          data-testid="textarea-admin-notes"
                        />
                      </div>

                      <div className="flex items-center justify-between pt-4">
                        <div className="flex space-x-3">
                          <Button 
                            onClick={handleApproveApplication}
                            disabled={updateApplicationMutation.isPending}
                            className="bg-success text-success-foreground hover:bg-green-700 px-6 py-2 rounded-lg font-medium"
                            data-testid="button-approve-application"
                          >
                            {updateApplicationMutation.isPending ? "Processing..." : "Approve Application"}
                          </Button>
                          <Button 
                            onClick={handleRejectApplication}
                            disabled={updateApplicationMutation.isPending}
                            className="bg-red-500 text-white hover:bg-red-700 px-6 py-2 rounded-lg font-medium"
                            data-testid="button-reject-application"
                          >
                            {updateApplicationMutation.isPending ? "Processing..." : "Reject Application"}
                          </Button>
                        </div>
                        <Button 
                          variant="outline"
                          className="px-4 py-2 rounded-lg font-medium"
                          data-testid="button-request-interview"
                        >
                          Request Interview
                        </Button>
                      </div>
                    </div>
                  </>
                );
              })()}
            </Card>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Quick Actions */}
          <Card className="faith-card p-6">
            <h2 className="text-lg font-semibold text-accent mb-4" data-testid="text-quick-actions-title">Quick Actions</h2>
            <div className="space-y-3">
              <Button 
                className="w-full flex items-center p-3 bg-primary-50 rounded-lg hover:bg-primary-100 transition duration-200 justify-start"
                variant="ghost"
                data-testid="button-review-applications"
              >
                <UserCheck className="text-primary mr-3" />
                <span className="text-sm font-medium text-accent">Review Applications</span>
              </Button>
              <Button 
                className="w-full flex items-center p-3 bg-amber-50 rounded-lg hover:bg-amber-100 transition duration-200 justify-start"
                variant="ghost"
                data-testid="button-handle-disputes"
              >
                <AlertTriangle className="text-amber-600 mr-3" />
                <span className="text-sm font-medium text-accent">Handle Disputes</span>
              </Button>
              <Button 
                className="w-full flex items-center p-3 bg-secondary-50 rounded-lg hover:bg-secondary-100 transition duration-200 justify-start"
                variant="ghost"
                data-testid="button-view-analytics"
              >
                <BarChart className="text-secondary mr-3" />
                <span className="text-sm font-medium text-accent">View Analytics</span>
              </Button>
            </div>
          </Card>

          {/* Recent Activity */}
          <Card className="faith-card p-6">
            <h2 className="text-lg font-semibold text-accent mb-4" data-testid="text-recent-activity-title">Recent Activity</h2>
            <div className="space-y-3 text-sm">
              <div className="flex items-center" data-testid="activity-approved">
                <CheckCircle className="text-success mr-3" />
                <div>
                  <p className="text-accent">Dr. Smith approved</p>
                  <p className="text-gray-500 text-xs">2 hours ago</p>
                </div>
              </div>
              <div className="flex items-center" data-testid="activity-rejected">
                <XCircle className="text-red-500 mr-3" />
                <div>
                  <p className="text-accent">Application rejected</p>
                  <p className="text-gray-500 text-xs">4 hours ago</p>
                </div>
              </div>
              <div className="flex items-center" data-testid="activity-dispute">
                <Flag className="text-amber-500 mr-3" />
                <div>
                  <p className="text-accent">Dispute resolved</p>
                  <p className="text-gray-500 text-xs">1 day ago</p>
                </div>
              </div>
            </div>
          </Card>

          {/* System Status */}
          <Card className="faith-card p-6">
            <h2 className="text-lg font-semibold text-accent mb-4" data-testid="text-system-status-title">System Status</h2>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600" data-testid="text-platform-health-label">Platform Health</span>
                <span className="text-sm text-success font-medium" data-testid="text-platform-health-status">Excellent</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600" data-testid="text-uptime-label">Uptime</span>
                <span className="text-sm text-accent font-medium" data-testid="text-uptime-percentage">99.9%</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600" data-testid="text-active-sessions-label">Active Sessions</span>
                <span className="text-sm text-accent font-medium" data-testid="text-active-sessions-count">47</span>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
