import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTrigger, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Camera, X } from "lucide-react";
import formalSuitPhoto from "@assets/Screenshot_20230731-220931~3_1755072584683.png";
import casualSmilePhoto from "@assets/Screenshot_20231001-215628~2_1755072584685.png";
import studioPhoto from "@assets/Screenshot_20241211-081944~2_1755072584686.png";
import steppinOutCover from "@assets/InShot_20250725_122649467_1755072584687.jpg";
import puppyPhoto from "@assets/Screenshot_20220115-190437~2_1755072584687.png";
import jokerLifePoster from "@assets/Screenshot_20240620-131732~2_1755072584689.png";
import jokerLifeCover from "@assets/joker life soundtrack cover art EDIT_1755072584690.png";
import jokerLifeScene from "@assets/poster joker life option 2 [16 to 9 ratio]_1755072584692.png";
import elegantPhoto from "@assets/IMG_20240921_185931242~2_1755072584693.jpg";
import tracksuit from "@assets/IMG_20250208_175145891_1755072584694.jpg";
import carPhoto from "@assets/Screenshot_20250524-012900~3_1755072584694.png";
import everybodyCover from "@assets/cover art Everybody (Soulful) NESTO 3 edit 2.2 (girls taller)_1755072584695.png";
import casualPhoto from "@assets/Screenshot_20250721-002343~2_1755072584696.png";

const photos = [
  {
    id: 1,
    src: formalSuitPhoto,
    title: "Formal Portrait",
    description: "Nesto Banks in an elegant beige suit, showcasing his sophisticated style",
    category: "portraits"
  },
  {
    id: 2,
    src: casualSmilePhoto,
    title: "Studio Session",
    description: "Candid moment during a studio recording session",
    category: "studio"
  },
  {
    id: 3,
    src: studioPhoto,
    title: "NY Style",
    description: "Representing the Bronx with classic NY Yankees gear",
    category: "casual"
  },
  {
    id: 4,
    src: steppinOutCover,
    title: "Steppin Out",
    description: "Official cover art for the hit single 'Steppin Out'",
    category: "music"
  },
  {
    id: 5,
    src: puppyPhoto,
    title: "Personal Moment",
    description: "Nesto with his beloved companion, showing his softer side",
    category: "personal"
  },
  {
    id: 6,
    src: jokerLifePoster,
    title: "Joker Life Poster",
    description: "Promotional artwork for the Joker Life project",
    category: "music"
  },
  {
    id: 7,
    src: jokerLifeCover,
    title: "Joker Life Soundtrack",
    description: "Official soundtrack cover art for the film",
    category: "music"
  },
  {
    id: 8,
    src: jokerLifeScene,
    title: "Joker Life Film",
    description: "A film by Nesto Banks & Antonio 'Bink' Younger",
    category: "film"
  },
  {
    id: 9,
    src: elegantPhoto,
    title: "Elegant Event",
    description: "Nesto at an upscale venue, embodying sophistication",
    category: "events"
  },
  {
    id: 10,
    src: tracksuit,
    title: "Joker Life Original",
    description: "Behind the scenes in custom Joker Life tracksuit",
    category: "casual"
  },
  {
    id: 11,
    src: carPhoto,
    title: "Urban Portrait",
    description: "Street-style photography capturing the authentic essence",
    category: "portraits"
  },
  {
    id: 12,
    src: everybodyCover,
    title: "Everybody (Soulful)",
    description: "Album artwork showcasing artistic vision and style",
    category: "music"
  },
  {
    id: 13,
    src: casualPhoto,
    title: "Relaxed Moment",
    description: "Casual portrait highlighting natural charisma",
    category: "casual"
  }
];

const categories = [
  { key: "all", label: "All Photos" },
  { key: "portraits", label: "Portraits" },
  { key: "music", label: "Music" },
  { key: "studio", label: "Studio" },
  { key: "casual", label: "Casual" },
  { key: "events", label: "Events" },
  { key: "personal", label: "Personal" },
  { key: "film", label: "Film" }
];

export default function Photos() {
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedPhoto, setSelectedPhoto] = useState<typeof photos[0] | null>(null);

  const filteredPhotos = selectedCategory === "all" 
    ? photos 
    : photos.filter(photo => photo.category === selectedCategory);

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Hero Section */}
      <section className="relative py-20 bg-gradient-to-b from-black to-dark-gray">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="text-center mb-12">
            <div className="flex items-center justify-center mb-6">
              <Camera className="w-12 h-12 text-gold mr-4" />
              <h1 className="font-poppins font-bold text-5xl md:text-6xl bg-gradient-to-r from-white via-gold to-white bg-clip-text text-transparent">
                Photo Gallery
              </h1>
            </div>
            
            <p className="text-xl text-gray-300 mb-8 max-w-3xl mx-auto leading-relaxed">
              Capturing moments, style, and the artistic journey of Nesto Banks
            </p>
          </div>
        </div>
      </section>

      {/* Filter Categories */}
      <section className="py-8 bg-darker-gray border-b border-gold/20">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="flex flex-wrap justify-center gap-3">
            {categories.map((category) => (
              <Button
                key={category.key}
                onClick={() => setSelectedCategory(category.key)}
                variant={selectedCategory === category.key ? "default" : "outline"}
                className={`${
                  selectedCategory === category.key
                    ? "bg-gradient-to-r from-gold to-gold-dark text-black"
                    : "border-gold/50 text-gold hover:bg-gold/10"
                } px-6 py-2 rounded-full transition-all`}
              >
                {category.label}
              </Button>
            ))}
          </div>
        </div>
      </section>

      {/* Photo Grid */}
      <section className="py-20">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredPhotos.map((photo) => (
              <Dialog key={photo.id}>
                <DialogTrigger asChild>
                  <Card className="group cursor-pointer bg-dark-gray border-gold/20 hover:border-gold/60 transition-all duration-300 overflow-hidden">
                    <CardContent className="p-0">
                      <div className="relative aspect-square overflow-hidden">
                        <img
                          src={photo.src}
                          alt={photo.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-all duration-300 flex items-end">
                          <div className="p-4 text-white opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                            <h3 className="font-semibold text-gold">{photo.title}</h3>
                            <p className="text-sm text-gray-300 mt-1">{photo.description}</p>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </DialogTrigger>
                
                <DialogContent className="max-w-4xl bg-black border-gold/20">
                  <DialogTitle className="text-2xl font-bold text-gold mb-2">{photo.title}</DialogTitle>
                  <DialogDescription className="text-gray-300 mb-4">{photo.description}</DialogDescription>
                  <div className="relative">
                    <img
                      src={photo.src}
                      alt={photo.title}
                      className="w-full h-auto max-h-[70vh] object-contain rounded-lg"
                    />
                  </div>
                </DialogContent>
              </Dialog>
            ))}
          </div>
          
          {filteredPhotos.length === 0 && (
            <div className="text-center py-20">
              <Camera className="w-16 h-16 text-gray-600 mx-auto mb-4" />
              <p className="text-gray-400 text-lg">No photos found in this category.</p>
            </div>
          )}
        </div>
      </section>

      {/* Call to Action */}
      <section className="py-16 bg-gradient-to-b from-black to-dark-gray">
        <div className="container mx-auto px-4 lg:px-8 text-center">
          <h3 className="font-poppins font-bold text-3xl mb-6">Explore More</h3>
          <p className="text-gray-400 mb-8 max-w-2xl mx-auto">
            Discover the music, videos, and story behind these moments
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button className="bg-gradient-to-r from-gold to-gold-dark text-black px-8 py-3 rounded-full font-semibold hover:shadow-lg hover:shadow-gold/25 transition-all">
              Listen to Music
            </Button>
            <Button variant="outline" className="border-gold text-gold px-8 py-3 rounded-full font-semibold hover:bg-gold hover:text-black transition-all">
              Watch Videos
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}