import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Heart, Video, Shield, Users } from "lucide-react";

export default function Landing() {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <div className="flex-shrink-0 flex items-center">
                <Heart className="text-primary text-2xl mr-3" />
                <span className="text-xl font-semibold text-accent">FaithMind Connect</span>
              </div>
            </div>
            <div className="hidden md:block">
              <div className="ml-10 flex items-baseline space-x-4">
                <a href="#features" className="text-gray-700 hover:text-primary px-3 py-2 rounded-md text-sm font-medium" data-testid="link-features">
                  Features
                </a>
                <a href="#about" className="text-gray-700 hover:text-primary px-3 py-2 rounded-md text-sm font-medium" data-testid="link-about">
                  About
                </a>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <a 
                href="/api/login" 
                className="faith-button-primary px-4 py-2 rounded-lg text-sm font-medium inline-flex items-center text-white no-underline hover:opacity-90 transition-colors"
                data-testid="button-signin"
              >
                Sign In
              </a>
            </div>
          </div>
        </nav>
      </header>

      {/* Hero Section */}
      <section className="relative bg-gradient-to-r from-primary-50 to-secondary-50 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-4xl md:text-6xl font-bold text-accent mb-6" data-testid="text-hero-title">
              Faith-Centered Mental Health Care
            </h1>
            <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto" data-testid="text-hero-subtitle">
              Connect with licensed Christian psychologists for compassionate, faith-integrated therapy sessions
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <a 
                href="/register/patient"
                className="faith-button-primary text-lg px-8 py-4 rounded-lg inline-flex items-center justify-center text-white no-underline hover:opacity-90 transition-colors"
                data-testid="button-find-therapist"
              >
                Find a Therapist
              </a>
              <a 
                href="/register/psychologist"
                className="text-lg px-8 py-4 rounded-lg inline-flex items-center justify-center border-2 border-primary text-primary hover:bg-primary hover:text-white no-underline transition-colors"
                data-testid="button-join-therapist"
              >
                Join as a Therapist
              </a>
            </div>
            <p className="text-sm text-gray-500 mt-4 italic" data-testid="text-scripture">
              "Cast all your anxiety on him because he cares for you." - 1 Peter 5:7
            </p>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-accent mb-4" data-testid="text-features-title">
              Healing Through Faith
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto" data-testid="text-features-subtitle">
              Our platform combines evidence-based therapy with biblical principles for holistic healing
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <Card className="faith-card p-6 text-center">
              <CardContent className="pt-6">
                <Users className="w-12 h-12 text-primary mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-accent mb-2" data-testid="text-feature-verified">
                  Verified Christian Therapists
                </h3>
                <p className="text-gray-600 text-sm" data-testid="text-feature-verified-desc">
                  Licensed professionals with verified faith credentials and biblical counseling training
                </p>
              </CardContent>
            </Card>

            <Card className="faith-card p-6 text-center">
              <CardContent className="pt-6">
                <Video className="w-12 h-12 text-secondary mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-accent mb-2" data-testid="text-feature-secure">
                  Secure Video Sessions
                </h3>
                <p className="text-gray-600 text-sm" data-testid="text-feature-secure-desc">
                  HIPAA-compliant video, audio, and text sessions with end-to-end encryption
                </p>
              </CardContent>
            </Card>

            <Card className="faith-card p-6 text-center">
              <CardContent className="pt-6">
                <Shield className="w-12 h-12 text-success mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-accent mb-2" data-testid="text-feature-privacy">
                  Complete Privacy
                </h3>
                <p className="text-gray-600 text-sm" data-testid="text-feature-privacy-desc">
                  Your information is protected with military-grade encryption and strict confidentiality
                </p>
              </CardContent>
            </Card>

            <Card className="faith-card p-6 text-center">
              <CardContent className="pt-6">
                <Heart className="w-12 h-12 text-primary mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-accent mb-2" data-testid="text-feature-holistic">
                  Holistic Healing
                </h3>
                <p className="text-gray-600 text-sm" data-testid="text-feature-holistic-desc">
                  Treatment that addresses mind, body, and spirit through faith-integrated approaches
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Call to Action */}
      <section className="py-20 bg-gradient-to-r from-primary-600 to-secondary-600">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold text-white mb-4" data-testid="text-cta-title">
            Start Your Journey to Healing Today
          </h2>
          <p className="text-xl text-primary-100 mb-8 max-w-2xl mx-auto" data-testid="text-cta-subtitle">
            Take the first step towards mental wellness with faith-centered care
          </p>
          <Button 
            onClick={() => window.location.href = '/api/login'} 
            size="lg"
            className="bg-white text-primary hover:bg-gray-100 text-lg px-8 py-4"
            data-testid="button-get-started"
          >
            Get Started
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-accent text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <Heart className="text-primary text-2xl mr-3" />
              <span className="text-xl font-semibold">FaithMind Connect</span>
            </div>
            <div className="text-sm text-gray-300" data-testid="text-footer-copyright">
              © 2025 FaithMind Connect. All rights reserved.
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
