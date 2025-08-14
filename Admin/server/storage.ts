import { 
  users, categories, articles, comments, media, settings, analytics,
  type User, type InsertUser, type Category, type InsertCategory,
  type Article, type InsertArticle, type Comment, type InsertComment,
  type Media, type InsertMedia, type Setting, type InsertSetting,
  type Analytics, type InsertAnalytics
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, asc, like, and, or, count, sql } from "drizzle-orm";

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, user: Partial<InsertUser>): Promise<User>;
  deleteUser(id: string): Promise<void>;
  getUsers(filters?: { role?: string; isActive?: boolean }): Promise<User[]>;

  // Categories
  getCategory(id: string): Promise<Category | undefined>;
  getCategoryBySlug(slug: string): Promise<Category | undefined>;
  createCategory(category: InsertCategory): Promise<Category>;
  updateCategory(id: string, category: Partial<InsertCategory>): Promise<Category>;
  deleteCategory(id: string): Promise<void>;
  getCategories(filters?: { isActive?: boolean; parentId?: string }): Promise<Category[]>;

  // Articles
  getArticle(id: string): Promise<Article | undefined>;
  getArticleBySlug(slug: string): Promise<Article | undefined>;
  createArticle(article: InsertArticle): Promise<Article>;
  updateArticle(id: string, article: Partial<InsertArticle>): Promise<Article>;
  deleteArticle(id: string): Promise<void>;
  getArticles(filters?: {
    status?: string;
    categoryId?: string;
    authorId?: string;
    search?: string;
    limit?: number;
    offset?: number;
  }): Promise<{ articles: Article[]; total: number }>;
  incrementViewCount(id: string): Promise<void>;

  // Comments
  getComment(id: string): Promise<Comment | undefined>;
  createComment(comment: InsertComment): Promise<Comment>;
  updateComment(id: string, comment: Partial<InsertComment>): Promise<Comment>;
  deleteComment(id: string): Promise<void>;
  getComments(filters?: {
    articleId?: string;
    status?: string;
    limit?: number;
    offset?: number;
  }): Promise<{ comments: Comment[]; total: number }>;

  // Media
  getMedia(id: string): Promise<Media | undefined>;
  createMedia(media: InsertMedia): Promise<Media>;
  deleteMedia(id: string): Promise<void>;
  getMediaList(filters?: {
    uploadedBy?: string;
    mimeType?: string;
    limit?: number;
    offset?: number;
  }): Promise<{ media: Media[]; total: number }>;

  // Settings
  getSetting(key: string): Promise<Setting | undefined>;
  setSetting(key: string, value: any, type?: string): Promise<Setting>;
  getSettings(isPublic?: boolean): Promise<Setting[]>;

  // Analytics
  createAnalytics(analytics: InsertAnalytics): Promise<Analytics>;
  getAnalytics(filters?: {
    dateFrom?: Date;
    dateTo?: Date;
    articleId?: string;
  }): Promise<Analytics[]>;
  getDashboardStats(): Promise<{
    totalArticles: number;
    totalUsers: number;
    totalComments: number;
    todayVisitors: number;
    pendingComments: number;
    scheduledArticles: number;
  }>;
}

export class DatabaseStorage implements IStorage {
  // Users
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async updateUser(id: string, updateData: Partial<InsertUser>): Promise<User> {
    const [user] = await db
      .update(users)
      .set({ ...updateData, updatedAt: sql`now()` })
      .where(eq(users.id, id))
      .returning();
    return user;
  }

  async deleteUser(id: string): Promise<void> {
    await db.delete(users).where(eq(users.id, id));
  }

  async getUsers(filters?: { role?: string; isActive?: boolean }): Promise<User[]> {
    let query = db.select().from(users);
    
    if (filters?.role) {
      query = query.where(eq(users.role, filters.role as any));
    }
    if (filters?.isActive !== undefined) {
      query = query.where(eq(users.isActive, filters.isActive));
    }
    
    return await query.orderBy(desc(users.createdAt));
  }

  // Categories
  async getCategory(id: string): Promise<Category | undefined> {
    const [category] = await db.select().from(categories).where(eq(categories.id, id));
    return category || undefined;
  }

  async getCategoryBySlug(slug: string): Promise<Category | undefined> {
    const [category] = await db.select().from(categories).where(eq(categories.slug, slug));
    return category || undefined;
  }

  async createCategory(insertCategory: InsertCategory): Promise<Category> {
    const [category] = await db.insert(categories).values(insertCategory).returning();
    return category;
  }

  async updateCategory(id: string, updateData: Partial<InsertCategory>): Promise<Category> {
    const [category] = await db
      .update(categories)
      .set({ ...updateData, updatedAt: sql`now()` })
      .where(eq(categories.id, id))
      .returning();
    return category;
  }

  async deleteCategory(id: string): Promise<void> {
    await db.delete(categories).where(eq(categories.id, id));
  }

  async getCategories(filters?: { isActive?: boolean; parentId?: string }): Promise<Category[]> {
    let query = db.select().from(categories);
    
    const conditions = [];
    if (filters?.isActive !== undefined) {
      conditions.push(eq(categories.isActive, filters.isActive));
    }
    if (filters?.parentId) {
      conditions.push(eq(categories.parentId, filters.parentId));
    }
    
    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }
    
    return await query.orderBy(asc(categories.sortOrder), asc(categories.name));
  }

  // Articles
  async getArticle(id: string): Promise<Article | undefined> {
    const [article] = await db.select().from(articles).where(eq(articles.id, id));
    return article || undefined;
  }

  async getArticleBySlug(slug: string): Promise<Article | undefined> {
    const [article] = await db.select().from(articles).where(eq(articles.slug, slug));
    return article || undefined;
  }

  async createArticle(insertArticle: InsertArticle): Promise<Article> {
    const [article] = await db.insert(articles).values(insertArticle).returning();
    return article;
  }

  async updateArticle(id: string, updateData: Partial<InsertArticle>): Promise<Article> {
    const [article] = await db
      .update(articles)
      .set({ ...updateData, updatedAt: sql`now()` })
      .where(eq(articles.id, id))
      .returning();
    return article;
  }

  async deleteArticle(id: string): Promise<void> {
    await db.delete(articles).where(eq(articles.id, id));
  }

  async getArticles(filters?: {
    status?: string;
    categoryId?: string;
    authorId?: string;
    search?: string;
    limit?: number;
    offset?: number;
  }): Promise<{ articles: Article[]; total: number }> {
    const conditions = [];
    
    if (filters?.status) {
      conditions.push(eq(articles.status, filters.status as any));
    }
    if (filters?.categoryId) {
      conditions.push(eq(articles.categoryId, filters.categoryId));
    }
    if (filters?.authorId) {
      conditions.push(eq(articles.authorId, filters.authorId));
    }
    if (filters?.search) {
      conditions.push(
        or(
          like(articles.title, `%${filters.search}%`),
          like(articles.content, `%${filters.search}%`)
        )
      );
    }

    let query = db.select().from(articles);
    let countQuery = db.select({ count: count() }).from(articles);

    if (conditions.length > 0) {
      const whereClause = and(...conditions);
      query = query.where(whereClause);
      countQuery = countQuery.where(whereClause);
    }

    query = query.orderBy(desc(articles.updatedAt));

    if (filters?.limit) {
      query = query.limit(filters.limit);
    }
    if (filters?.offset) {
      query = query.offset(filters.offset);
    }

    const [articlesResult, totalResult] = await Promise.all([
      query,
      countQuery
    ]);

    return {
      articles: articlesResult,
      total: totalResult[0].count
    };
  }

  async incrementViewCount(id: string): Promise<void> {
    await db
      .update(articles)
      .set({ viewCount: sql`${articles.viewCount} + 1` })
      .where(eq(articles.id, id));
  }

  // Comments
  async getComment(id: string): Promise<Comment | undefined> {
    const [comment] = await db.select().from(comments).where(eq(comments.id, id));
    return comment || undefined;
  }

  async createComment(insertComment: InsertComment): Promise<Comment> {
    const [comment] = await db.insert(comments).values(insertComment).returning();
    return comment;
  }

  async updateComment(id: string, updateData: Partial<InsertComment>): Promise<Comment> {
    const [comment] = await db
      .update(comments)
      .set({ ...updateData, updatedAt: sql`now()` })
      .where(eq(comments.id, id))
      .returning();
    return comment;
  }

  async deleteComment(id: string): Promise<void> {
    await db.delete(comments).where(eq(comments.id, id));
  }

  async getComments(filters?: {
    articleId?: string;
    status?: string;
    limit?: number;
    offset?: number;
  }): Promise<{ comments: Comment[]; total: number }> {
    const conditions = [];
    
    if (filters?.articleId) {
      conditions.push(eq(comments.articleId, filters.articleId));
    }
    if (filters?.status) {
      conditions.push(eq(comments.status, filters.status as any));
    }

    let query = db.select().from(comments);
    let countQuery = db.select({ count: count() }).from(comments);

    if (conditions.length > 0) {
      const whereClause = and(...conditions);
      query = query.where(whereClause);
      countQuery = countQuery.where(whereClause);
    }

    query = query.orderBy(desc(comments.createdAt));

    if (filters?.limit) {
      query = query.limit(filters.limit);
    }
    if (filters?.offset) {
      query = query.offset(filters.offset);
    }

    const [commentsResult, totalResult] = await Promise.all([
      query,
      countQuery
    ]);

    return {
      comments: commentsResult,
      total: totalResult[0].count
    };
  }

  // Media
  async getMedia(id: string): Promise<Media | undefined> {
    const [mediaItem] = await db.select().from(media).where(eq(media.id, id));
    return mediaItem || undefined;
  }

  async createMedia(insertMedia: InsertMedia): Promise<Media> {
    const [mediaItem] = await db.insert(media).values(insertMedia).returning();
    return mediaItem;
  }

  async deleteMedia(id: string): Promise<void> {
    await db.delete(media).where(eq(media.id, id));
  }

  async getMediaList(filters?: {
    uploadedBy?: string;
    mimeType?: string;
    limit?: number;
    offset?: number;
  }): Promise<{ media: Media[]; total: number }> {
    const conditions = [];
    
    if (filters?.uploadedBy) {
      conditions.push(eq(media.uploadedBy, filters.uploadedBy));
    }
    if (filters?.mimeType) {
      conditions.push(like(media.mimeType, `${filters.mimeType}%`));
    }

    let query = db.select().from(media);
    let countQuery = db.select({ count: count() }).from(media);

    if (conditions.length > 0) {
      const whereClause = and(...conditions);
      query = query.where(whereClause);
      countQuery = countQuery.where(whereClause);
    }

    query = query.orderBy(desc(media.createdAt));

    if (filters?.limit) {
      query = query.limit(filters.limit);
    }
    if (filters?.offset) {
      query = query.offset(filters.offset);
    }

    const [mediaResult, totalResult] = await Promise.all([
      query,
      countQuery
    ]);

    return {
      media: mediaResult,
      total: totalResult[0].count
    };
  }

  // Settings
  async getSetting(key: string): Promise<Setting | undefined> {
    const [setting] = await db.select().from(settings).where(eq(settings.key, key));
    return setting || undefined;
  }

  async setSetting(key: string, value: any, type: string = "string"): Promise<Setting> {
    const existing = await this.getSetting(key);
    
    if (existing) {
      const [setting] = await db
        .update(settings)
        .set({ value, type, updatedAt: sql`now()` })
        .where(eq(settings.key, key))
        .returning();
      return setting;
    } else {
      const [setting] = await db
        .insert(settings)
        .values({ key, value, type })
        .returning();
      return setting;
    }
  }

  async getSettings(isPublic?: boolean): Promise<Setting[]> {
    let query = db.select().from(settings);
    
    if (isPublic !== undefined) {
      query = query.where(eq(settings.isPublic, isPublic));
    }
    
    return await query.orderBy(asc(settings.key));
  }

  // Analytics
  async createAnalytics(insertAnalytics: InsertAnalytics): Promise<Analytics> {
    const [analyticsItem] = await db.insert(analytics).values(insertAnalytics).returning();
    return analyticsItem;
  }

  async getAnalytics(filters?: {
    dateFrom?: Date;
    dateTo?: Date;
    articleId?: string;
  }): Promise<Analytics[]> {
    const conditions = [];
    
    if (filters?.dateFrom) {
      conditions.push(sql`${analytics.date} >= ${filters.dateFrom}`);
    }
    if (filters?.dateTo) {
      conditions.push(sql`${analytics.date} <= ${filters.dateTo}`);
    }
    if (filters?.articleId) {
      conditions.push(eq(analytics.articleId, filters.articleId));
    }

    let query = db.select().from(analytics);
    
    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }
    
    return await query.orderBy(desc(analytics.date));
  }

  async getDashboardStats(): Promise<{
    totalArticles: number;
    totalUsers: number;
    totalComments: number;
    todayVisitors: number;
    pendingComments: number;
    scheduledArticles: number;
  }> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [
      totalArticles,
      totalUsers,
      totalComments,
      todayVisitors,
      pendingComments,
      scheduledArticles
    ] = await Promise.all([
      db.select({ count: count() }).from(articles),
      db.select({ count: count() }).from(users),
      db.select({ count: count() }).from(comments),
      db.select({ visitors: sql<number>`sum(${analytics.visitors})` })
        .from(analytics)
        .where(sql`${analytics.date} >= ${today}`),
      db.select({ count: count() })
        .from(comments)
        .where(eq(comments.status, "pending")),
      db.select({ count: count() })
        .from(articles)
        .where(eq(articles.status, "scheduled"))
    ]);

    return {
      totalArticles: totalArticles[0].count,
      totalUsers: totalUsers[0].count,
      totalComments: totalComments[0].count,
      todayVisitors: todayVisitors[0]?.visitors || 0,
      pendingComments: pendingComments[0].count,
      scheduledArticles: scheduledArticles[0].count
    };
  }
}

export const storage = new DatabaseStorage();
