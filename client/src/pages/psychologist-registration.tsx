import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Heart, Award, BookOpen, Users, ArrowRight, Check } from "lucide-react";
import { useEffect } from "react";

export default function PsychologistRegistration() {
  const { isAuthenticated, isLoading } = useAuth();

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      // Redirect to dashboard if already authenticated
      window.location.href = "/";
    }
  }, [isAuthenticated, isLoading]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
      </div>
    );
  }

  if (isAuthenticated) {
    return null; // Will redirect
  }

  return (
    <div className="min-h-screen bg-gradient-to-r from-secondary-50 to-primary-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <Heart className="text-primary text-2xl mr-3" />
              <span className="text-xl font-semibold text-accent" data-testid="text-logo">FaithMind Connect</span>
            </div>
            <a 
              href="/" 
              className="text-gray-600 hover:text-gray-900 px-3 py-2 rounded-md text-sm font-medium no-underline"
              data-testid="button-back"
            >
              Back to Home
            </a>
          </div>
        </nav>
      </header>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-accent mb-4" data-testid="text-title">
            Join Our Network of Faith-Based Therapists
          </h1>
          <p className="text-xl text-gray-600 mb-6" data-testid="text-subtitle">
            Help others find healing through Christ-centered mental health care
          </p>
          <p className="text-sm text-gray-500 italic" data-testid="text-scripture">
            "Carry each other's burdens, and in this way you will fulfill the law of Christ." - Galatians 6:2
          </p>
        </div>

        {/* Requirements */}
        <Card className="faith-card mb-8">
          <CardHeader>
            <CardTitle className="text-center text-2xl text-accent" data-testid="text-requirements">
              Requirements to Join
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div className="flex items-start">
                  <Check className="text-green-600 mr-3 mt-1 h-5 w-5" />
                  <div>
                    <h4 className="font-semibold text-accent" data-testid="text-req-license">Licensed Mental Health Professional</h4>
                    <p className="text-sm text-gray-600" data-testid="text-req-license-desc">Current state licensing in psychology, counseling, or therapy</p>
                  </div>
                </div>
                <div className="flex items-start">
                  <Check className="text-green-600 mr-3 mt-1 h-5 w-5" />
                  <div>
                    <h4 className="font-semibold text-accent" data-testid="text-req-christian">Christian Faith Commitment</h4>
                    <p className="text-sm text-gray-600" data-testid="text-req-christian-desc">Personal relationship with Jesus Christ and biblical worldview</p>
                  </div>
                </div>
              </div>
              <div className="space-y-4">
                <div className="flex items-start">
                  <Check className="text-green-600 mr-3 mt-1 h-5 w-5" />
                  <div>
                    <h4 className="font-semibold text-accent" data-testid="text-req-training">Biblical Counseling Training</h4>
                    <p className="text-sm text-gray-600" data-testid="text-req-training-desc">Experience integrating biblical principles with therapy</p>
                  </div>
                </div>
                <div className="flex items-start">
                  <Check className="text-green-600 mr-3 mt-1 h-5 w-5" />
                  <div>
                    <h4 className="font-semibold text-accent" data-testid="text-req-ethics">Professional Ethics</h4>
                    <p className="text-sm text-gray-600" data-testid="text-req-ethics-desc">Commitment to HIPAA compliance and ethical practice</p>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <Card className="faith-card text-center p-6">
            <CardContent className="pt-6">
              <Award className="w-12 h-12 text-primary mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-accent mb-2" data-testid="text-verified-network">
                Verified Network
              </h3>
              <p className="text-gray-600 text-sm" data-testid="text-verified-network-desc">
                Join a trusted community of verified Christian mental health professionals
              </p>
            </CardContent>
          </Card>

          <Card className="faith-card text-center p-6">
            <CardContent className="pt-6">
              <BookOpen className="w-12 h-12 text-secondary mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-accent mb-2" data-testid="text-resources">
                Biblical Resources
              </h3>
              <p className="text-gray-600 text-sm" data-testid="text-resources-desc">
                Access to curated biblical counseling materials and continuing education
              </p>
            </CardContent>
          </Card>

          <Card className="faith-card text-center p-6">
            <CardContent className="pt-6">
              <Users className="w-12 h-12 text-accent mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-accent mb-2" data-testid="text-community">
                Supportive Community
              </h3>
              <p className="text-gray-600 text-sm" data-testid="text-community-desc">
                Connect with like-minded professionals for support and collaboration
              </p>
            </CardContent>
          </Card>
        </div>

        {/* CTA Section */}
        <Card className="faith-card max-w-2xl mx-auto">
          <CardHeader>
            <CardTitle className="text-center text-2xl text-accent" data-testid="text-apply">
              Ready to Apply?
            </CardTitle>
          </CardHeader>
          <CardContent className="text-center">
            <p className="text-gray-600 mb-6" data-testid="text-apply-desc">
              Sign in with your Replit account to begin the verification process and join our network of Christian therapists.
            </p>
            <a 
              href="/api/login" 
              className="faith-button-primary text-lg px-8 py-4 mb-4 rounded-lg inline-flex items-center justify-center text-white no-underline hover:opacity-90 transition-colors"
              data-testid="button-signin"
            >
              Sign In to Apply
              <ArrowRight className="ml-2 h-5 w-5" />
            </a>
            <p className="text-xs text-gray-500 mt-4" data-testid="text-review">
              Application review typically takes 3-5 business days
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
