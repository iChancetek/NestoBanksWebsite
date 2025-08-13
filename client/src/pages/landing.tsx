import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Play, ShoppingCart } from "lucide-react";
import { Link } from "wouter";

export default function Landing() {
  return (
    <div className="min-h-screen bg-black text-white">
      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat" 
          style={{
            backgroundImage: `linear-gradient(rgba(0,0,0,0.7), rgba(0,0,0,0.8)), url('https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?ixlib=rb-4.0.3&w=1920&h=1080')`
          }}
        />
        
        <div className="absolute inset-0">
          <div className="absolute top-1/4 left-1/4 w-2 h-2 bg-gold rounded-full animate-pulse opacity-60"></div>
          <div className="absolute top-3/4 left-1/3 w-1 h-1 bg-gold-dark rounded-full animate-ping opacity-40"></div>
          <div className="absolute top-1/2 right-1/4 w-3 h-3 bg-gold rounded-full animate-pulse opacity-30"></div>
        </div>
        
        <div className="relative z-10 text-center px-4 max-w-5xl mx-auto animate-slide-up">
          <div className="w-48 h-48 md:w-64 md:h-64 mx-auto mb-8 rounded-full overflow-hidden border-4 border-gold shadow-2xl shadow-gold/25 animate-float">
            <img 
              src="https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?ixlib=rb-4.0.3&w=512&h=512" 
              alt="Nesto Banks Artist Photo"
              className="w-full h-full object-cover"
            />
          </div>
          
          <h1 className="font-poppins font-bold text-5xl md:text-7xl lg:text-8xl mb-6 bg-gradient-to-r from-white via-gold to-white bg-clip-text text-transparent">
            NESTO BANKS
          </h1>
          
          <p className="text-xl md:text-2xl text-gray-300 mb-8 max-w-3xl mx-auto leading-relaxed">
            Premium Music Artist • Rising Star • Creating Unforgettable Experiences
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Link href="/music">
              <Button className="group bg-gradient-to-r from-gold to-gold-dark text-black px-8 py-4 rounded-full font-semibold text-lg hover:shadow-2xl hover:shadow-gold/50 transform hover:-translate-y-1 transition-all duration-300">
                <Play className="w-4 h-4 mr-2 group-hover:mr-3 transition-all" />
                Listen Now
              </Button>
            </Link>
            <Link href="/login">
              <Button variant="outline" className="bg-transparent border-2 border-gold text-gold px-8 py-4 rounded-full font-semibold text-lg hover:bg-gold hover:text-black transition-all duration-300">
                <ShoppingCart className="w-4 h-4 mr-2" />
                Sign Up to Buy Music
              </Button>
            </Link>
          </div>
        </div>
        
        <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 animate-bounce">
          <div className="w-6 h-10 border-2 border-gold rounded-full flex justify-center">
            <div className="w-1 h-3 bg-gold rounded-full mt-2 animate-pulse"></div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-gradient-to-b from-black to-dark-gray">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="font-poppins font-bold text-4xl md:text-5xl mb-4">
              Experience Premium Music
              <span className="text-gold">.</span>
            </h2>
            <p className="text-gray-400 text-lg max-w-2xl mx-auto">
              Sign up to access exclusive tracks, preview music, and join the Nesto Banks community
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            <Card className="bg-dark-gray border-gold/20 hover:border-gold/40 transition-all">
              <CardContent className="p-6 text-center">
                <div className="w-16 h-16 bg-gradient-to-r from-gold to-gold-dark rounded-full flex items-center justify-center mx-auto mb-4">
                  <Play className="w-8 h-8 text-black" />
                </div>
                <h3 className="font-poppins font-semibold text-xl mb-2">Preview Tracks</h3>
                <p className="text-gray-400">Listen to 45-second previews before purchasing</p>
              </CardContent>
            </Card>
            
            <Card className="bg-dark-gray border-gold/20 hover:border-gold/40 transition-all">
              <CardContent className="p-6 text-center">
                <div className="w-16 h-16 bg-gradient-to-r from-gold to-gold-dark rounded-full flex items-center justify-center mx-auto mb-4">
                  <ShoppingCart className="w-8 h-8 text-black" />
                </div>
                <h3 className="font-poppins font-semibold text-xl mb-2">Secure Purchases</h3>
                <p className="text-gray-400">Buy and download high-quality tracks instantly</p>
              </CardContent>
            </Card>
            
            <Card className="bg-dark-gray border-gold/20 hover:border-gold/40 transition-all">
              <CardContent className="p-6 text-center">
                <div className="w-16 h-16 bg-gradient-to-r from-gold to-gold-dark rounded-full flex items-center justify-center mx-auto mb-4">
                  <div className="w-8 h-8 bg-black rounded-full flex items-center justify-center">
                    <div className="w-4 h-4 bg-gold rounded-full"></div>
                  </div>
                </div>
                <h3 className="font-poppins font-semibold text-xl mb-2">Exclusive Content</h3>
                <p className="text-gray-400">Access behind-the-scenes videos and more</p>
              </CardContent>
            </Card>
          </div>
          
          <div className="text-center mt-12">
            <Link href="/music">
              <Button className="bg-gradient-to-r from-gold to-gold-dark text-black px-8 py-3 rounded-full font-semibold text-lg hover:shadow-lg hover:shadow-gold/25 transition-all">
                Browse Music
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
