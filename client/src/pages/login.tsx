import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Music, Shield, Zap } from "lucide-react";
import { Link } from "wouter";

export default function Login() {
  return (
    <div className="min-h-screen bg-black text-white pt-20">
      <div className="container mx-auto px-4 py-20">
        <div className="max-w-md mx-auto">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="w-20 h-20 bg-gradient-to-r from-gold to-gold-dark rounded-full flex items-center justify-center mx-auto mb-4">
              <Music className="w-10 h-10 text-black" />
            </div>
            <h1 className="font-poppins font-bold text-3xl mb-2">
              Welcome to Nesto Banks
              <span className="text-gold">.</span>
            </h1>
            <p className="text-gray-400">
              One click to access your music library and exclusive content
            </p>
          </div>

          {/* Sign In Card */}
          <Card className="bg-gradient-to-br from-dark-gray to-darker-gray border-gold/20 shadow-2xl">
            <CardHeader>
              <CardTitle className="text-center text-xl text-gold">Access Your Music</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Benefits */}
              <div className="space-y-3">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-gold/20 rounded-full flex items-center justify-center">
                    <Music className="w-4 h-4 text-gold" />
                  </div>
                  <span className="text-sm text-gray-300">Access your music library</span>
                </div>
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-gold/20 rounded-full flex items-center justify-center">
                    <Shield className="w-4 h-4 text-gold" />
                  </div>
                  <span className="text-sm text-gray-300">Secure purchase history</span>
                </div>
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-gold/20 rounded-full flex items-center justify-center">
                    <Zap className="w-4 h-4 text-gold" />
                  </div>
                  <span className="text-sm text-gray-300">Create custom playlists</span>
                </div>
              </div>

              {/* Sign In Button */}
              <div className="space-y-4">
                <Button 
                  onClick={() => window.location.href = '/api/login'}
                  className="w-full bg-gradient-to-r from-gold to-gold-dark text-black font-semibold py-3 hover:shadow-lg hover:shadow-gold/25 transition-all"
                >
                  Enter Nesto Banks Music World
                </Button>
                
                <div className="text-xs text-center space-y-1">
                  <p className="text-gray-500">
                    Secure authentication • No passwords to remember
                  </p>
                  <p className="text-gray-400">
                    New users automatically get an account
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Footer */}
          <div className="text-center mt-8">
            <p className="text-gray-400 text-sm mb-4">
              ✓ Instant access • ✓ Secure • ✓ No forms to fill
            </p>
            <Link href="/">
              <Button variant="outline" className="border-gold/30 text-gold hover:bg-gold/10">
                ← Back to Home
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}