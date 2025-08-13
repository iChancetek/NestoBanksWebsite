import { Music } from "lucide-react";
import { SiInstagram, SiYoutube, SiSpotify, SiX, SiFacebook, SiTiktok, SiVisa, SiMastercard } from "react-icons/si";

export function Footer() {
  return (
    <footer className="bg-darker-gray border-t border-gold/20 py-12">
      <div className="container mx-auto px-4 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="text-center md:text-left">
            <div className="flex items-center justify-center md:justify-start space-x-2 mb-4">
              <div className="w-8 h-8 bg-gradient-to-r from-gold to-gold-dark rounded-full flex items-center justify-center">
                <Music className="text-black text-sm" />
              </div>
              <span className="font-poppins font-bold text-xl">Nesto Banks</span>
            </div>
            <p className="text-gray-400 text-sm">
              © 2024 Nesto Banks Music. All rights reserved.
            </p>
          </div>
          
          <div className="text-center">
            <h4 className="font-semibold mb-4">Quick Links</h4>
            <div className="space-y-2">
              <a href="#" className="block text-gray-400 hover:text-gold transition-colors">Privacy Policy</a>
              <a href="#" className="block text-gray-400 hover:text-gold transition-colors">Terms of Service</a>
              <a href="#" className="block text-gray-400 hover:text-gold transition-colors">Contact</a>
            </div>
            
            <div className="flex justify-center space-x-6 mt-6">
              <a href="https://www.facebook.com/nesto.banks.7" target="_blank" rel="noopener noreferrer" className="w-10 h-10 bg-dark-gray border border-gold/30 rounded-full flex items-center justify-center hover:bg-gold hover:text-black transition-all duration-300 group">
                <SiFacebook className="w-4 h-4 group-hover:scale-110 transition-transform" />
              </a>
              <a href="#" className="w-10 h-10 bg-dark-gray border border-gold/30 rounded-full flex items-center justify-center hover:bg-gold hover:text-black transition-all duration-300 group">
                <SiInstagram className="w-4 h-4 group-hover:scale-110 transition-transform" />
              </a>
              <a href="#" className="w-10 h-10 bg-dark-gray border border-gold/30 rounded-full flex items-center justify-center hover:bg-gold hover:text-black transition-all duration-300 group">
                <SiYoutube className="w-4 h-4 group-hover:scale-110 transition-transform" />
              </a>
              <a href="#" className="w-10 h-10 bg-dark-gray border border-gold/30 rounded-full flex items-center justify-center hover:bg-gold hover:text-black transition-all duration-300 group">
                <SiSpotify className="w-4 h-4 group-hover:scale-110 transition-transform" />
              </a>
              <a href="#" className="w-10 h-10 bg-dark-gray border border-gold/30 rounded-full flex items-center justify-center hover:bg-gold hover:text-black transition-all duration-300 group">
                <SiX className="w-4 h-4 group-hover:scale-110 transition-transform" />
              </a>
              <a href="https://www.tiktok.com/@nestobanks_?_t=ZT-8yqUBbHm3os&_r=1" target="_blank" rel="noopener noreferrer" className="w-10 h-10 bg-dark-gray border border-gold/30 rounded-full flex items-center justify-center hover:bg-gold hover:text-black transition-all duration-300 group">
                <SiTiktok className="w-4 h-4 group-hover:scale-110 transition-transform" />
              </a>
            </div>
          </div>
          
          <div className="text-center md:text-right">
            <h4 className="font-semibold mb-4">Secure Payments</h4>
            <div className="flex items-center justify-center md:justify-end space-x-4">
              <div className="bg-white px-3 py-1 rounded">
                <span className="text-black font-bold text-sm">stripe</span>
              </div>
              <SiVisa className="text-2xl text-gray-400" />
              <SiMastercard className="text-2xl text-gray-400" />
            </div>
          </div>
        </div>
        
        <div className="border-t border-gold/20 mt-8 pt-8 text-center text-gray-500 text-sm">
          <p>Contact: management@nestobanks.com | Powered by Premium Music Platform</p>
        </div>
      </div>
    </footer>
  );
}
