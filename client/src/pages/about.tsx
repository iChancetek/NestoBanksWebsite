import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { Music, Heart, Star, MapPin } from "lucide-react";

export default function About() {
  return (
    <div className="min-h-screen bg-black text-white">
      {/* Hero Section */}
      <section className="relative py-20 bg-gradient-to-b from-black to-dark-gray">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="max-w-4xl mx-auto text-center">
            <div className="w-48 h-48 mx-auto mb-8 rounded-full overflow-hidden border-4 border-gold shadow-2xl shadow-gold/25">
              <img 
                src="https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?ixlib=rb-4.0.3&w=512&h=512" 
                alt="Nesto Banks"
                className="w-full h-full object-cover"
              />
            </div>
            
            <h1 className="font-poppins font-bold text-5xl md:text-6xl mb-6 bg-gradient-to-r from-white via-gold to-white bg-clip-text text-transparent">
              About Nesto Banks
            </h1>
            
            <p className="text-xl text-gray-300 mb-8 max-w-3xl mx-auto leading-relaxed">
              From the Bronx to the World: A Journey of Music, Culture, and Authentic Storytelling
            </p>
          </div>
        </div>
      </section>

      {/* Biography Section */}
      <section className="py-20">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="max-w-4xl mx-auto">
            <Card className="bg-gradient-to-br from-dark-gray to-darker-gray border-gold/20 mb-12">
              <CardContent className="p-8">
                <div className="flex items-center mb-6">
                  <MapPin className="w-6 h-6 text-gold mr-3" />
                  <h2 className="font-poppins font-bold text-3xl text-gold">Origins & Foundation</h2>
                </div>
                
                <p className="text-gray-300 leading-relaxed mb-6">
                  Nesto Banks was born and raised in the vibrant heart of the Bronx, New York — a place where energy hums in every street corner and dreams are chased with fearless ambition. Though his upbringing was steeped in the raw grit and pulse of the city, his roots and spirit have always been tied to the South, carrying within him a unique blend of cultures, stories, and rhythms. This dual identity became the foundation of his creative journey, giving him both the hustle of the North and the soulful depth of the South.
                </p>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-dark-gray to-darker-gray border-gold/20 mb-12">
              <CardContent className="p-8">
                <div className="flex items-center mb-6">
                  <Star className="w-6 h-6 text-gold mr-3" />
                  <h2 className="font-poppins font-bold text-3xl text-gold">The Curious Mind</h2>
                </div>
                
                <p className="text-gray-300 leading-relaxed mb-6">
                  From an early age, Nesto's curiosity was insatiable. He was the kid who asked "why" and "how" until answers revealed themselves, the young mind fascinated by everything from history and science to art and philosophy. That hunger for knowledge expanded into an unshakable commitment to exploration — not just of ideas, but of perspectives, cultures, and human experiences. Each encounter became a brushstroke in the ever-evolving canvas of his worldview.
                </p>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-dark-gray to-darker-gray border-gold/20 mb-12">
              <CardContent className="p-8">
                <div className="flex items-center mb-6">
                  <Music className="w-6 h-6 text-gold mr-3" />
                  <h2 className="font-poppins font-bold text-3xl text-gold">Artistic Evolution</h2>
                </div>
                
                <p className="text-gray-300 leading-relaxed mb-6">
                  His artistic passions emerged naturally, almost inevitably. Music was his first language, theatre his stage of self-discovery, and writing his intimate dialogue with the world. These early loves sharpened his voice and vision, allowing him to translate emotion into art with striking clarity. The rhythm of hip-hop, the storytelling of Southern blues, and the dramatic pulse of live performance all wove into his DNA, creating a creative force that is both genre-defying and deeply authentic.
                </p>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-dark-gray to-darker-gray border-gold/20 mb-12">
              <CardContent className="p-8">
                <div className="flex items-center mb-6">
                  <Heart className="w-6 h-6 text-gold mr-3" />
                  <h2 className="font-poppins font-bold text-3xl text-gold">Today's Vision</h2>
                </div>
                
                <p className="text-gray-300 leading-relaxed mb-6">
                  Today, Nesto Banks channels those lifelong influences into a style that feels both timeless and ahead of its time. His work embodies the complexity of his life's journey — blending the streetwise determination of the Bronx with the storytelling warmth of the South. Whether on stage, in the studio, or behind the pen, he delivers an experience that is magnetic, moving, and unforgettably his own.
                </p>
              </CardContent>
            </Card>

            {/* Call to Action */}
            <div className="text-center">
              <h3 className="font-poppins font-bold text-2xl mb-6">Experience the Journey</h3>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link href="/music">
                  <Button className="bg-gradient-to-r from-gold to-gold-dark text-black px-8 py-3 rounded-full font-semibold hover:shadow-lg hover:shadow-gold/25 transition-all">
                    Listen to Music
                  </Button>
                </Link>
                <Link href="/videos">
                  <Button variant="outline" className="border-gold text-gold px-8 py-3 rounded-full font-semibold hover:bg-gold hover:text-black transition-all">
                    Watch Videos
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}