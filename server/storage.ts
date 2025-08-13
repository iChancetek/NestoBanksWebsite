import {
  users,
  tracks,
  purchases,
  videos,
  aiKnowledge,
  playlists,
  playlistTracks,
  favorites,
  listeningHistory,
  type User,
  type UpsertUser,
  type Track,
  type InsertTrack,
  type Purchase,
  type InsertPurchase,
  type Video,
  type InsertVideo,
  type AiKnowledge,
  type InsertAiKnowledge,
  type Playlist,
  type InsertPlaylist,
  type PlaylistTrack,
  type InsertPlaylistTrack,
  type Favorite,
  type InsertFavorite,
  type ListeningHistory,
  type InsertListeningHistory,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  // User operations (required for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  createUserWithPassword(user: UpsertUser & { password: string }): Promise<User>;
  updateStripeCustomerId(userId: string, stripeCustomerId: string): Promise<User>;
  updateUserYouTubeChannel(userId: string, youtubeChannelId: string): Promise<User>;
  updateLastLogin(userId: string): Promise<void>;
  
  // Track operations
  getTracks(): Promise<Track[]>;
  getTrack(id: string): Promise<Track | undefined>;
  createTrack(track: InsertTrack): Promise<Track>;
  
  // Purchase operations
  createPurchase(purchase: InsertPurchase): Promise<Purchase>;
  getPurchasesByUser(userId: string): Promise<Purchase[]>;
  updatePurchaseStatus(id: string, status: string): Promise<void>;
  
  // Video operations
  getVideos(): Promise<Video[]>;
  createVideo(video: InsertVideo): Promise<Video>;
  deleteVideo(id: string): Promise<void>;
  
  // AI Knowledge operations
  getAiKnowledge(): Promise<AiKnowledge[]>;
  createAiKnowledge(knowledge: InsertAiKnowledge): Promise<AiKnowledge>;
  
  // Playlist operations
  createPlaylist(playlist: InsertPlaylist): Promise<Playlist>;
  getPlaylistsByUser(userId: string): Promise<Playlist[]>;
  getPlaylist(id: string): Promise<Playlist | undefined>;
  addTrackToPlaylist(playlistId: string, trackId: string): Promise<PlaylistTrack>;
  removeTrackFromPlaylist(playlistId: string, trackId: string): Promise<void>;
  getPlaylistTracks(playlistId: string): Promise<PlaylistTrack[]>;
  
  // Favorites operations
  addFavorite(userId: string, itemId: string, itemType: string): Promise<Favorite>;
  removeFavorite(userId: string, itemId: string, itemType: string): Promise<void>;
  getFavoritesByUser(userId: string): Promise<Favorite[]>;
  isFavorite(userId: string, itemId: string, itemType: string): Promise<boolean>;
  
  // Listening history operations
  addListeningHistory(history: InsertListeningHistory): Promise<ListeningHistory>;
  getListeningHistory(userId: string, limit?: number): Promise<ListeningHistory[]>;
  getListeningStats(userId: string): Promise<{totalPlays: number, totalTime: string, favoriteGenres: string[]}>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user;
  }

  async createUserWithPassword(userData: UpsertUser & { password: string }): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .returning();
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.email,
        set: {
          firstName: userData.firstName,
          lastName: userData.lastName,
          profileImageUrl: userData.profileImageUrl,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  async updateStripeCustomerId(userId: string, stripeCustomerId: string): Promise<User> {
    const [user] = await db
      .update(users)
      .set({ stripeCustomerId, updatedAt: new Date() })
      .where(eq(users.id, userId))
      .returning();
    return user;
  }

  async updateUserYouTubeChannel(userId: string, youtubeChannelId: string): Promise<User> {
    const [user] = await db
      .update(users)
      .set({ youtubeChannelId, updatedAt: new Date() })
      .where(eq(users.id, userId))
      .returning();
    return user;
  }

  async updateLastLogin(userId: string): Promise<void> {
    await db
      .update(users)
      .set({ lastLoginAt: new Date() })
      .where(eq(users.id, userId));
  }

  // Track operations
  async getTracks(): Promise<Track[]> {
    return await db.select().from(tracks).where(eq(tracks.isActive, true));
  }

  async getTrack(id: string): Promise<Track | undefined> {
    const [track] = await db.select().from(tracks).where(eq(tracks.id, id));
    return track;
  }

  async createTrack(track: InsertTrack): Promise<Track> {
    const [newTrack] = await db.insert(tracks).values(track).returning();
    return newTrack;
  }

  // Purchase operations
  async createPurchase(purchase: InsertPurchase): Promise<Purchase> {
    const [newPurchase] = await db.insert(purchases).values(purchase).returning();
    return newPurchase;
  }

  async getPurchasesByUser(userId: string): Promise<Purchase[]> {
    return await db
      .select()
      .from(purchases)
      .where(eq(purchases.userId, userId))
      .orderBy(desc(purchases.purchasedAt));
  }

  async updatePurchaseStatus(id: string, status: string): Promise<void> {
    await db.update(purchases).set({ status }).where(eq(purchases.id, id));
  }

  // Video operations
  async getVideos(): Promise<Video[]> {
    try {
      return await db
        .select()
        .from(videos)
        .where(eq(videos.isActive, true));
    } catch (error) {
      console.error('Error in getVideos:', error);
      throw error;
    }
  }

  async createVideo(video: InsertVideo): Promise<Video> {
    const [newVideo] = await db.insert(videos).values(video).returning();
    return newVideo;
  }

  async deleteVideo(id: string): Promise<void> {
    await db.delete(videos).where(eq(videos.id, id));
  }

  // AI Knowledge operations
  async getAiKnowledge(): Promise<AiKnowledge[]> {
    return await db.select().from(aiKnowledge).where(eq(aiKnowledge.isActive, true));
  }

  async createAiKnowledge(knowledge: InsertAiKnowledge): Promise<AiKnowledge> {
    const [newKnowledge] = await db.insert(aiKnowledge).values(knowledge).returning();
    return newKnowledge;
  }

  // Playlist operations
  async createPlaylist(playlist: InsertPlaylist): Promise<Playlist> {
    const [newPlaylist] = await db.insert(playlists).values(playlist).returning();
    return newPlaylist;
  }

  async getPlaylistsByUser(userId: string): Promise<Playlist[]> {
    return await db
      .select()
      .from(playlists)
      .where(eq(playlists.userId, userId))
      .orderBy(desc(playlists.createdAt));
  }

  async getPlaylist(id: string): Promise<Playlist | undefined> {
    const [playlist] = await db.select().from(playlists).where(eq(playlists.id, id));
    return playlist;
  }

  async addTrackToPlaylist(playlistId: string, trackId: string): Promise<PlaylistTrack> {
    const existingTracks = await db
      .select()
      .from(playlistTracks)
      .where(eq(playlistTracks.playlistId, playlistId));
    
    const position = (existingTracks.length + 1).toString();
    
    const [playlistTrack] = await db
      .insert(playlistTracks)
      .values({
        playlistId,
        trackId,
        position,
      })
      .returning();
    return playlistTrack;
  }

  async removeTrackFromPlaylist(playlistId: string, trackId: string): Promise<void> {
    await db
      .delete(playlistTracks)
      .where(eq(playlistTracks.playlistId, playlistId));
  }

  async getPlaylistTracks(playlistId: string): Promise<PlaylistTrack[]> {
    return await db
      .select()
      .from(playlistTracks)
      .where(eq(playlistTracks.playlistId, playlistId))
      .orderBy(playlistTracks.position);
  }

  // Favorites operations
  async addFavorite(userId: string, itemId: string, itemType: string): Promise<Favorite> {
    const [favorite] = await db
      .insert(favorites)
      .values({
        userId,
        itemId,
        itemType,
      })
      .returning();
    return favorite;
  }

  async removeFavorite(userId: string, itemId: string, itemType: string): Promise<void> {
    await db
      .delete(favorites)
      .where(
        eq(favorites.userId, userId)
      );
  }

  async getFavoritesByUser(userId: string): Promise<Favorite[]> {
    return await db
      .select()
      .from(favorites)
      .where(eq(favorites.userId, userId))
      .orderBy(desc(favorites.createdAt));
  }

  async isFavorite(userId: string, itemId: string, itemType: string): Promise<boolean> {
    const [favorite] = await db
      .select()
      .from(favorites)
      .where(eq(favorites.userId, userId));
    return !!favorite;
  }

  // Listening History operations
  async addListeningHistory(history: InsertListeningHistory): Promise<ListeningHistory> {
    const [newHistory] = await db.insert(listeningHistory).values(history).returning();
    return newHistory;
  }

  async getListeningHistoryByUser(userId: string): Promise<ListeningHistory[]> {
    return await db
      .select()
      .from(listeningHistory)
      .where(eq(listeningHistory.userId, userId))
      .orderBy(desc(listeningHistory.playedAt));
  }

  async getListeningStats(userId: string): Promise<any> {
    // Return basic stats for now
    const history = await this.getListeningHistoryByUser(userId);
    return {
      totalListens: history.length,
      totalPlayTime: history.reduce((acc, h) => acc + h.durationPlayed, 0),
      recentTracks: history.slice(0, 10),
    };
  }

  async createVideo(video: InsertVideo): Promise<Video> {
    const [newVideo] = await db.insert(videos).values(video).returning();
    return newVideo;
  }

  async deleteVideo(id: string): Promise<void> {
    await db.delete(videos).where(eq(videos.id, id));
  }

  // AI Knowledge operations
  async getAiKnowledge(): Promise<AiKnowledge[]> {
    return await db.select().from(aiKnowledge).where(eq(aiKnowledge.isActive, true));
  }

  async createAiKnowledge(knowledge: InsertAiKnowledge): Promise<AiKnowledge> {
    const [newKnowledge] = await db.insert(aiKnowledge).values(knowledge).returning();
    return newKnowledge;
  }

  // Playlist operations
  async createPlaylist(playlist: InsertPlaylist): Promise<Playlist> {
    const [newPlaylist] = await db.insert(playlists).values(playlist).returning();
    return newPlaylist;
  }

  async getPlaylistsByUser(userId: string): Promise<Playlist[]> {
    return await db
      .select()
      .from(playlists)
      .where(eq(playlists.userId, userId))
      .orderBy(desc(playlists.createdAt));
  }

  async getPlaylist(id: string): Promise<Playlist | undefined> {
    const [playlist] = await db.select().from(playlists).where(eq(playlists.id, id));
    return playlist;
  }

  async addTrackToPlaylist(playlistId: string, trackId: string): Promise<PlaylistTrack> {
    // Get current max position
    const tracks = await db
      .select()
      .from(playlistTracks)
      .where(eq(playlistTracks.playlistId, playlistId));
    
    const position = (tracks.length + 1).toString();
    
    const [playlistTrack] = await db
      .insert(playlistTracks)
      .values({ playlistId, trackId, position })
      .returning();
    return playlistTrack;
  }

  async removeTrackFromPlaylist(playlistId: string, trackId: string): Promise<void> {
    await db
      .delete(playlistTracks)
      .where(eq(playlistTracks.playlistId, playlistId));
  }

  async getPlaylistTracks(playlistId: string): Promise<PlaylistTrack[]> {
    return await db
      .select()
      .from(playlistTracks)
      .where(eq(playlistTracks.playlistId, playlistId))
      .orderBy(playlistTracks.position);
  }

  // Favorites operations
  async addFavorite(userId: string, itemId: string, itemType: string): Promise<Favorite> {
    const [favorite] = await db
      .insert(favorites)
      .values({ userId, itemId, itemType })
      .returning();
    return favorite;
  }

  async removeFavorite(userId: string, itemId: string, itemType: string): Promise<void> {
    await db
      .delete(favorites)
      .where(eq(favorites.userId, userId));
  }

  async getFavoritesByUser(userId: string): Promise<Favorite[]> {
    return await db
      .select()
      .from(favorites)
      .where(eq(favorites.userId, userId))
      .orderBy(desc(favorites.createdAt));
  }

  async isFavorite(userId: string, itemId: string, itemType: string): Promise<boolean> {
    const [favorite] = await db
      .select()
      .from(favorites)
      .where(eq(favorites.userId, userId))
      .limit(1);
    return !!favorite;
  }

  // Listening history operations
  async addListeningHistory(history: InsertListeningHistory): Promise<ListeningHistory> {
    const [newHistory] = await db.insert(listeningHistory).values(history).returning();
    return newHistory;
  }

  async getListeningHistory(userId: string, limit: number = 50): Promise<ListeningHistory[]> {
    return await db
      .select()
      .from(listeningHistory)
      .where(eq(listeningHistory.userId, userId))
      .orderBy(desc(listeningHistory.playedAt))
      .limit(limit);
  }

  async getListeningStats(userId: string): Promise<{totalPlays: number, totalTime: string, favoriteGenres: string[]}> {
    const history = await this.getListeningHistory(userId, 1000);
    const totalPlays = history.length;
    
    // Calculate total listening time (mock calculation for now)
    const totalTimeMinutes = history.length * 3; // Assume 3 minutes per play on average
    const hours = Math.floor(totalTimeMinutes / 60);
    const minutes = totalTimeMinutes % 60;
    const totalTime = `${hours}h ${minutes}m`;
    
    // For now, return mock favorite genres
    const favoriteGenres = ["Hip-Hop", "R&B", "Pop"];
    
    return { totalPlays, totalTime, favoriteGenres };
  }
}

export const storage = new DatabaseStorage();
