import { useAuth } from "@/hooks/useAuth";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Heart } from "lucide-react";
import PatientDashboard from "@/components/patient-dashboard";
import PsychologistDashboard from "@/components/psychologist-dashboard";
import AdminDashboard from "@/components/admin-dashboard";
import { Skeleton } from "@/components/ui/skeleton";

export default function Dashboard() {
  const { user, isLoading: authLoading } = useAuth();
  const [activeView, setActiveView] = useState<'patient' | 'psychologist' | 'admin'>('patient');

  const { data: userProfile, isLoading: profileLoading } = useQuery({
    queryKey: ["/api/auth/user"],
    enabled: !!user,
  });

  if (authLoading || profileLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <header className="bg-white shadow-sm border-b border-gray-200">
          <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              <div className="flex items-center">
                <Heart className="text-primary text-2xl mr-3" />
                <span className="text-xl font-semibold text-accent">FaithMind Connect</span>
              </div>
              <Skeleton className="h-8 w-24" />
            </div>
          </nav>
        </header>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
          <Skeleton className="h-64 w-full" />
        </div>
      </div>
    );
  }

  const profileType = (userProfile as any)?.profile?.type;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <Heart className="text-primary text-2xl mr-3" />
              <span className="text-xl font-semibold text-accent" data-testid="text-logo">FaithMind Connect</span>
            </div>
            <div className="hidden md:block">
              <div className="ml-10 flex items-baseline space-x-4">
                <a href="#" className="text-gray-700 hover:text-primary px-3 py-2 rounded-md text-sm font-medium" data-testid="link-psychologists">
                  Find Psychologists
                </a>
                <a href="#" className="text-gray-700 hover:text-primary px-3 py-2 rounded-md text-sm font-medium" data-testid="link-resources">
                  Resources
                </a>
                <a href="#" className="text-gray-700 hover:text-primary px-3 py-2 rounded-md text-sm font-medium" data-testid="link-about">
                  About
                </a>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <Button 
                onClick={() => window.location.href = '/api/logout'} 
                variant="outline" 
                className="text-sm font-medium"
                data-testid="button-logout"
              >
                Sign Out
              </Button>
              {(userProfile as any)?.profileImageUrl && (
                <img 
                  src={(userProfile as any).profileImageUrl} 
                  alt="Profile" 
                  className="w-8 h-8 rounded-full object-cover cursor-pointer"
                  data-testid="img-profile"
                />
              )}
            </div>
          </div>
        </nav>
      </header>

      {/* Tab Navigation */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-6">
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8">
            <button
              onClick={() => setActiveView('patient')}
              className={`border-b-2 py-2 px-1 text-sm font-medium ${
                activeView === 'patient'
                  ? 'border-primary text-primary'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
              data-testid="tab-patient"
            >
              Patient Dashboard
            </button>
            <button
              onClick={() => setActiveView('psychologist')}
              className={`border-b-2 py-2 px-1 text-sm font-medium ${
                activeView === 'psychologist'
                  ? 'border-primary text-primary'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
              data-testid="tab-psychologist"
            >
              Psychologist Dashboard
            </button>
            <button
              onClick={() => setActiveView('admin')}
              className={`border-b-2 py-2 px-1 text-sm font-medium ${
                activeView === 'admin'
                  ? 'border-primary text-primary'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
              data-testid="tab-admin"
            >
              Admin Dashboard
            </button>
          </nav>
        </div>
      </div>

      {/* Dashboard Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        {activeView === 'patient' && <PatientDashboard userProfile={userProfile} />}
        {activeView === 'psychologist' && <PsychologistDashboard userProfile={userProfile} />}
        {activeView === 'admin' && <AdminDashboard userProfile={userProfile} />}
      </div>
    </div>
  );
}
