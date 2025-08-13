import type { Express } from "express";
import express from "express";
import { createServer, type Server } from "http";
import Stripe from "stripe";
import { storage } from "./storage";
import { setupCustomAuth, isCustomAuthenticated } from "./customAuthSystem";
import { insertPurchaseSchema } from "@shared/schema";

if (!process.env.STRIPE_SECRET_KEY) {
  console.warn('STRIPE_SECRET_KEY not found. Stripe functionality will be disabled.');
}

const stripe = process.env.STRIPE_SECRET_KEY ? new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: "2025-07-30.basil",
}) : null;

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupCustomAuth(app);

  // Serve audio files from attached_assets with proper CORS and caching
  // Enhanced mobile audio serving with better CORS and range support
  app.use('/attached_assets', (req, res, next) => {
    // Comprehensive CORS headers for mobile audio
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, HEAD, OPTIONS, POST');
    res.setHeader('Access-Control-Allow-Headers', 'Range, Content-Range, Content-Length, Content-Type, Accept-Encoding');
    res.setHeader('Access-Control-Expose-Headers', 'Content-Length, Content-Range, Accept-Ranges');
    res.setHeader('Accept-Ranges', 'bytes');
    
    // Handle preflight OPTIONS request
    if (req.method === 'OPTIONS') {
      res.status(204).end();
      return;
    }
    
    // Enhanced audio file headers
    if (req.path.endsWith('.mp3')) {
      res.setHeader('Content-Type', 'audio/mpeg');
      res.setHeader('Content-Disposition', 'inline');
      // Mobile-friendly cache control
      res.setHeader('Cache-Control', 'public, max-age=3600, must-revalidate');
    }
    
    next();
  }, express.static('attached_assets', {
    maxAge: '1h',
    etag: true,
    lastModified: true,
    setHeaders: (res, path) => {
      if (path.endsWith('.mp3')) {
        res.setHeader('Content-Type', 'audio/mpeg');
        // Mobile Safari specific headers
        res.setHeader('X-Content-Type-Options', 'nosniff');
      }
    }
  }));

  // Initialize sample data
  await initializeSampleData();

  // Note: Auth routes are now handled in customAuthSystem.ts

  // Track routes
  app.get('/api/tracks', async (req, res) => {
    try {
      const tracks = await storage.getTracks();
      res.json(tracks);
    } catch (error) {
      console.error("Error fetching tracks:", error);
      res.status(500).json({ message: "Failed to fetch tracks" });
    }
  });

  app.get('/api/tracks/:id', async (req, res) => {
    try {
      const track = await storage.getTrack(req.params.id);
      if (!track) {
        return res.status(404).json({ message: "Track not found" });
      }
      res.json(track);
    } catch (error) {
      console.error("Error fetching track:", error);
      res.status(500).json({ message: "Failed to fetch track" });
    }
  });

  // Video routes
  app.get('/api/videos', async (req, res) => {
    try {
      const videos = await storage.getVideos();
      res.json(videos);
    } catch (error) {
      console.error("Error fetching videos:", error);
      res.status(500).json({ message: "Failed to fetch videos" });
    }
  });

  app.post('/api/videos', isCustomAuthenticated, async (req, res) => {
    try {
      const { title, youtubeId, thumbnailUrl, description, viewCount, publishedAt } = req.body;
      
      const video = await storage.createVideo({
        title,
        youtubeId,
        thumbnailUrl,
        description,
        viewCount,
        publishedAt: publishedAt ? new Date(publishedAt) : new Date(),
      });
      
      res.json(video);
    } catch (error) {
      console.error("Error creating video:", error);
      res.status(500).json({ message: "Failed to create video" });
    }
  });

  // Purchase routes
  app.get('/api/purchases', isCustomAuthenticated, async (req: any, res) => {
    try {
      const userId = (req.session as any).userId;
      const purchases = await storage.getPurchasesByUser(userId);
      res.json(purchases);
    } catch (error) {
      console.error("Error fetching purchases:", error);
      res.status(500).json({ message: "Failed to fetch purchases" });
    }
  });

  // Stripe payment routes
  app.post("/api/create-payment-intent", isCustomAuthenticated, async (req: any, res) => {
    if (!stripe) {
      return res.status(500).json({ message: "Stripe not configured" });
    }

    try {
      const { trackId } = req.body;
      const track = await storage.getTrack(trackId);
      
      if (!track) {
        return res.status(404).json({ message: "Track not found" });
      }

      const amount = Math.round(parseFloat(track.price) * 100); // Convert to cents
      
      const paymentIntent = await stripe.paymentIntents.create({
        amount,
        currency: "usd",
        metadata: {
          trackId,
          userId: (req.session as any).userId,
        },
      });

      // Create purchase record
      await storage.createPurchase({
        userId: (req.session as any).userId,
        trackId,
        stripePaymentIntentId: paymentIntent.id,
        amount: track.price,
        status: 'pending',
      });

      res.json({ clientSecret: paymentIntent.client_secret });
    } catch (error: any) {
      console.error("Error creating payment intent:", error);
      res.status(500).json({ message: "Error creating payment intent: " + error.message });
    }
  });

  // Webhook for Stripe payment confirmation
  app.post("/api/stripe-webhook", async (req, res) => {
    if (!stripe) {
      return res.status(500).json({ message: "Stripe not configured" });
    }

    try {
      const event = req.body;

      if (event.type === 'payment_intent.succeeded') {
        const paymentIntent = event.data.object;
        
        // Update purchase status
        const purchases = await storage.getPurchasesByUser(paymentIntent.metadata.userId);
        const purchase = purchases.find(p => p.stripePaymentIntentId === paymentIntent.id);
        
        if (purchase) {
          await storage.updatePurchaseStatus(purchase.id, 'completed');
        }
      }

      res.json({ received: true });
    } catch (error) {
      console.error("Webhook error:", error);
      res.status(400).json({ message: "Webhook error" });
    }
  });

  // Playlist routes
  app.get('/api/playlists', isCustomAuthenticated, async (req: any, res) => {
    try {
      const userId = (req.session as any).userId;
      const playlists = await storage.getPlaylistsByUser(userId);
      res.json(playlists);
    } catch (error) {
      console.error("Error fetching playlists:", error);
      res.status(500).json({ message: "Failed to fetch playlists" });
    }
  });

  app.post('/api/playlists', isCustomAuthenticated, async (req: any, res) => {
    try {
      const userId = (req.session as any).userId;
      const { name, description, isPublic } = req.body;
      
      const playlist = await storage.createPlaylist({
        userId,
        name,
        description,
        isPublic: isPublic || false,
      });
      
      res.json(playlist);
    } catch (error) {
      console.error("Error creating playlist:", error);
      res.status(500).json({ message: "Failed to create playlist" });
    }
  });

  // Favorites routes
  app.get('/api/favorites', isCustomAuthenticated, async (req: any, res) => {
    try {
      const userId = (req.session as any).userId;
      const favorites = await storage.getFavoritesByUser(userId);
      res.json(favorites);
    } catch (error) {
      console.error("Error fetching favorites:", error);
      res.status(500).json({ message: "Failed to fetch favorites" });
    }
  });

  app.post('/api/favorites', isCustomAuthenticated, async (req: any, res) => {
    try {
      const userId = (req.session as any).userId;
      const { itemId, itemType } = req.body;
      
      const favorite = await storage.addFavorite(userId, itemId, itemType);
      res.json(favorite);
    } catch (error) {
      console.error("Error adding favorite:", error);
      res.status(500).json({ message: "Failed to add favorite" });
    }
  });

  // Listening history routes
  app.get('/api/listening-history', isCustomAuthenticated, async (req: any, res) => {
    try {
      const userId = (req.session as any).userId;
      const history = await storage.getListeningHistory(userId);
      res.json(history);
    } catch (error) {
      console.error("Error fetching listening history:", error);
      res.status(500).json({ message: "Failed to fetch listening history" });
    }
  });

  app.post('/api/listening-history', isCustomAuthenticated, async (req: any, res) => {
    try {
      const userId = (req.session as any).userId;
      const { trackId, durationPlayed, completedPlay } = req.body;
      
      const history = await storage.addListeningHistory({
        userId,
        trackId,
        durationPlayed,
        completedPlay: completedPlay || false,
      });
      
      res.json(history);
    } catch (error) {
      console.error("Error adding listening history:", error);
      res.status(500).json({ message: "Failed to add listening history" });
    }
  });

  app.get('/api/listening-stats', isCustomAuthenticated, async (req: any, res) => {
    try {
      const userId = (req.session as any).userId;
      const stats = await storage.getListeningStats(userId);
      res.json(stats);
    } catch (error) {
      console.error("Error fetching listening stats:", error);
      res.status(500).json({ message: "Failed to fetch listening stats" });
    }
  });

  // YouTube integration route
  app.post('/api/user/youtube', isCustomAuthenticated, async (req: any, res) => {
    try {
      const userId = (req.session as any).userId;
      const { youtubeChannelId } = req.body;
      
      const user = await storage.updateUserYouTubeChannel(userId, youtubeChannelId);
      res.json(user);
    } catch (error) {
      console.error("Error updating YouTube channel:", error);
      res.status(500).json({ message: "Failed to update YouTube channel" });
    }
  });

  // AI Assistant routes (mock responses for MVP)
  app.post('/api/ai/chat', async (req, res) => {
    try {
      const { message } = req.body;
      const userMessage = message.toLowerCase();
      
      // Get relevant knowledge from database
      const allKnowledge = await storage.getAiKnowledge();
      
      // Find most relevant knowledge based on keywords
      let relevantKnowledge: any[] = [];
      let response = "";
      
      // About page keywords - prioritize biography questions
      if (userMessage.includes('about') || userMessage.includes('biography') || userMessage.includes('story') || 
          userMessage.includes('background') || userMessage.includes('bronx') || userMessage.includes('southern') ||
          userMessage.includes('from') || userMessage.includes('born') || userMessage.includes('raised') ||
          userMessage.includes('who is') || userMessage.includes('origin') || userMessage.includes('early') ||
          userMessage.includes('childhood') || userMessage.includes('journey')) {
        relevantKnowledge = allKnowledge.filter(k => 
          k.category === 'about' || k.category === 'biography'
        );
      }
      // Music page keywords
      else if (userMessage.includes('music') || userMessage.includes('track') || userMessage.includes('song') || 
               userMessage.includes('steppin') || userMessage.includes('everybody') || userMessage.includes('album') ||
               userMessage.includes('buy') || userMessage.includes('purchase') || userMessage.includes('price')) {
        relevantKnowledge = allKnowledge.filter(k => 
          k.category === 'music'
        );
      }
      // Videos page keywords
      else if (userMessage.includes('video') || userMessage.includes('youtube') || userMessage.includes('watch') ||
               userMessage.includes('live') || userMessage.includes('performance') || userMessage.includes('interview')) {
        relevantKnowledge = allKnowledge.filter(k => 
          k.category === 'videos'
        );
      }
      // Account/technical keywords
      else if (userMessage.includes('account') || userMessage.includes('login') || userMessage.includes('dashboard') ||
               userMessage.includes('playlist') || userMessage.includes('favorite') || userMessage.includes('purchase history')) {
        relevantKnowledge = allKnowledge.filter(k => 
          k.category === 'account' || k.category === 'features'
        );
      }
      // Social media keywords
      else if (userMessage.includes('social') || userMessage.includes('tiktok') || userMessage.includes('facebook') ||
               userMessage.includes('instagram') || userMessage.includes('follow')) {
        relevantKnowledge = allKnowledge.filter(k => 
          k.category === 'social'
        );
      }
      // Navigation/general website questions - exclude biographical "where" questions
      else if ((userMessage.includes('page') || userMessage.includes('navigate') || userMessage.includes('website') ||
               userMessage.includes('site') || userMessage.includes('how')) && 
               !userMessage.includes('where') && !userMessage.includes('from')) {
        relevantKnowledge = allKnowledge.filter(k => 
          k.category === 'navigation' || k.category === 'technical'
        );
      }
      // General greeting or help
      else if (userMessage.includes('hello') || userMessage.includes('hi') || userMessage.includes('help') ||
               userMessage.includes('what') || userMessage.includes('who')) {
        relevantKnowledge = allKnowledge.filter(k => 
          k.category === 'biography'
        ).slice(0, 1); // Just one biographical entry for general questions
      }
      
      // Generate comprehensive response based on relevant knowledge
      if (relevantKnowledge.length > 0) {
        // For biography/about questions, provide comprehensive background
        if (relevantKnowledge.some(k => k.category === 'biography' || k.category === 'about')) {
          const bioKnowledge = relevantKnowledge.filter(k => k.category === 'biography' || k.category === 'about');
          
          // Handle specific "where from" questions first
          if (userMessage.includes('from') || userMessage.includes('born') || userMessage.includes('raised')) {
            const originKnowledge = bioKnowledge.find(k => k.topic.includes('Origin') || k.topic.includes('Origins'));
            if (originKnowledge) {
              response = originKnowledge.content;
            } else {
              response = `Nesto Banks is from the Bronx, New York. He was born and raised in the vibrant heart of the Bronx, but his roots and spirit have always been tied to the South, carrying within him a unique blend of cultures, stories, and rhythms from both regions.`;
            }
          }
          // General biography questions
          else {
            if (bioKnowledge.length >= 2) {
              response = `**About Nesto Banks:**\n\n${bioKnowledge[0].content}\n\n${bioKnowledge[1].content}`;
            } else {
              response = `**About Nesto Banks:**\n\n${bioKnowledge[0].content}`;
            }
          }
        }
        // For music questions, provide track details and pricing
        else if (relevantKnowledge.some(k => k.category === 'music')) {
          const musicKnowledge = relevantKnowledge.filter(k => k.category === 'music');
          let musicResponse = "🎵 **Nesto Banks Music Library:**\n\n";
          
          // Find specific track information
          const steppinOut = musicKnowledge.find(k => k.topic.includes('Steppin Out'));
          const everybody = musicKnowledge.find(k => k.topic.includes('Southern Soul'));
          const general = musicKnowledge.find(k => k.topic.includes('Music Page') || k.topic.includes('Library'));
          
          if (steppinOut) {
            musicResponse += `**"Steppin Out"** - ${steppinOut.content}\n\n`;
          }
          if (everybody) {
            musicResponse += `**"The Southern Soul Version of Everybody"** - ${everybody.content}\n\n`;
          }
          if (general) {
            musicResponse += `**How it works:** ${general.content}`;
          } else if (!steppinOut && !everybody) {
            musicResponse += musicKnowledge[0].content;
          }
          
          response = musicResponse;
        }
        // For video questions, provide video gallery details
        else if (relevantKnowledge.some(k => k.category === 'videos')) {
          const videoKnowledge = relevantKnowledge.filter(k => k.category === 'videos');
          response = `🎬 **Nesto Banks Video Gallery:**\n\n${videoKnowledge[0].content}`;
        }
        // For account/technical questions
        else if (relevantKnowledge.some(k => k.category === 'account' || k.category === 'features')) {
          response = `⚙️ **Account & Features:**\n\n${relevantKnowledge[0].content}`;
        }
        // For social media questions
        else if (relevantKnowledge.some(k => k.category === 'social')) {
          response = `📱 **Social Media & Connect:**\n\n${relevantKnowledge[0].content}`;
        }
        // Default knowledge response
        else {
          response = relevantKnowledge[0].content;
        }
        
        response += "\n\nFeel free to ask me more specific questions!";
      } else {
        // Enhanced fallback responses that are more helpful
        const fallbackResponses = [
          "I'm Nesto Banks' AI assistant! I can tell you about his inspiring journey from the Bronx with Southern roots, his available music tracks ('Steppin Out' for $1.99 and 'The Southern Soul Version of Everybody' for $2.99), his video gallery with 5 authentic YouTube videos, account features, or social media presence. What would you like to know?",
          "Ask me anything about Nesto! I know all about his biography (born in Bronx with Southern influences), his music (two premium tracks available for purchase with previews), his video content (official music videos and interviews), or website features. What interests you most?",
          "I have detailed information about Nesto Banks' complete story, from his early life and artistic development to his current music releases and video content. I can also help with account features and purchasing. What would you like to explore?",
          "I'm here to share everything about Nesto Banks! Whether you want to know his background story, details about his available tracks and pricing, his video gallery, or how to use the website features - just ask!"
        ];
        response = fallbackResponses[Math.floor(Math.random() * fallbackResponses.length)];
      }
      
      res.json({ response });
    } catch (error) {
      console.error("AI chat error:", error);
      res.status(500).json({ message: "AI assistant is temporarily unavailable. Please try again." });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}

async function initializeSampleData() {
  try {
    // Check if tracks already exist
    const existingTracks = await storage.getTracks();
    if (existingTracks.length === 0) {
      // Create sample track "Steppin Out"
      await storage.createTrack({
        title: "Steppin Out",
        artist: "Nesto Banks",
        price: "1.99",
        duration: "3:45",
        previewUrl: "/attached_assets/Steppin Out - Nesto Banks_1755067120680.mp3",
        coverArtUrl: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?ixlib=rb-4.0.3&w=400&h=400",
        description: "An electrifying anthem that captures the essence of ambition and determination. This track showcases Nesto's unique style and powerful vocals.",
      });
    }

    // Initialize authentic Nesto Banks videos - ensure we have the latest authentic content
    const existingVideos = await storage.getVideos();
    
    // Define the authentic Nesto Banks video IDs we should have
    const authenticVideoIds = ["T0IY9K65g8A", "Yn2m7-zUHOw", "U3HMUIEca1A", "xqcC7BSOpFQ", "T3RDoOqLOHA"];
    const existingVideoIds = existingVideos.map(v => v.youtubeId);
    const missingVideos = authenticVideoIds.filter(id => !existingVideoIds.includes(id));
    
    // Clean up any non-authentic videos first
    const nonAuthenticVideos = existingVideos.filter(v => !authenticVideoIds.includes(v.youtubeId));
    for (const video of nonAuthenticVideos) {
      await storage.deleteVideo(video.id);
      console.log('Removed non-authentic video:', video.title);
    }
    
    // If we're missing authentic videos or have no videos at all, initialize them
    if (existingVideos.length === 0 || missingVideos.length > 0) {
      console.log('Initializing authentic Nesto Banks video content...');
      await storage.createVideo({
        title: "Nesto Banks - R U Ready",
        youtubeId: "T0IY9K65g8A",
        thumbnailUrl: "https://img.youtube.com/vi/T0IY9K65g8A/hqdefault.jpg",
        description: "Official music video from Nesto Banks",
        viewCount: "2.8K",
        publishedAt: new Date("2023-08-15"),
      });

      await storage.createVideo({
        title: "Nesto Banks - Steppin Out",
        youtubeId: "Yn2m7-zUHOw",
        thumbnailUrl: "https://img.youtube.com/vi/Yn2m7-zUHOw/hqdefault.jpg",
        description: "Latest single from Nesto Banks featuring his signature style",
        viewCount: "1.2K",
        publishedAt: new Date("2023-09-20"),
      });

      await storage.createVideo({
        title: "Nesto Banks - Live Performance",
        youtubeId: "U3HMUIEca1A",
        thumbnailUrl: "https://img.youtube.com/vi/U3HMUIEca1A/hqdefault.jpg",
        description: "High-energy live performance showcasing Nesto's stage presence",
        viewCount: "856",
        publishedAt: new Date("2023-07-10"),
      });

      await storage.createVideo({
        title: "Nesto Banks - Behind the Music",
        youtubeId: "xqcC7BSOpFQ",
        thumbnailUrl: "https://img.youtube.com/vi/xqcC7BSOpFQ/hqdefault.jpg",
        description: "Exclusive behind-the-scenes content and studio sessions",
        viewCount: "1.5K",
        publishedAt: new Date("2023-06-25"),
      });

      await storage.createVideo({
        title: "Nesto Banks - Official Interview",
        youtubeId: "T3RDoOqLOHA",
        thumbnailUrl: "https://img.youtube.com/vi/T3RDoOqLOHA/hqdefault.jpg",
        description: "In-depth interview discussing his musical journey and inspirations",
        viewCount: "3.1K",
        publishedAt: new Date("2023-05-18"),
      });
      
      console.log('Authentic Nesto Banks videos initialized successfully');
    } else {
      console.log('Authentic Nesto Banks videos already present in database');
    }
  } catch (error) {
    console.error("Error initializing sample data:", error);
  }
}
