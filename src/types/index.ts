import { RoleName } from "@/lib/permissions";

export type LocaleEnum = "EN" | "RU";
export type ArticleStatus =
  | "DRAFT"
  | "SUBMITTED"
  | "IN_REVIEW"
  | "REVISION_REQUESTED"
  | "APPROVED"
  | "SCHEDULED"
  | "PUBLISHED"
  | "REJECTED"
  | "ARCHIVED";

export interface NotificationPreferences {
  emailReplies?: boolean;
  emailEditorial?: boolean;
  inAppReactions?: boolean;
  inAppBookmarks?: boolean;
}

export interface UserProfile {
  userId: string;
  portraitUrl?: string | null;
  bioEn?: string | null;
  bioRu?: string | null;
  roleTitle?: string | null;
  department?: string | null;
  languages?: string | null;
  areasOfInterest?: string | null;
  socialLinks?: Record<string, string> | null;
  notificationPreferences?: NotificationPreferences | null;
}

export interface AuthUser {
  id: string;
  email: string;
  displayName: string;
  status: "ACTIVE" | "SUSPENDED" | "DELETED";
  emailVerified: boolean;
  mfaEnabled: boolean;
  isVerifiedContributor: boolean;
  preferredLocale: LocaleEnum;
  roles: RoleName[];
  permissions: string[];
  profile?: UserProfile | null;
  createdAt?: string;
}

export interface Category {
  id: string;
  slug: string;
  nameEn: string;
  nameRu: string;
  descriptionEn?: string | null;
  descriptionRu?: string | null;
  parentId?: string | null;
  displayOrder: number;
  isActive: boolean;
  children?: Category[];
}

export interface Tag {
  id: string;
  slug: string;
  nameEn: string;
  nameRu: string;
  isActive?: boolean;
}

export interface MediaItem {
  id: string;
  publicId: string;
  url: string;
  mimeType: string;
  bytes: number;
  width?: number | null;
  height?: number | null;
  altTextEn?: string | null;
  altTextRu?: string | null;
  captionEn?: string | null;
  captionRu?: string | null;
  creatorName?: string | null;
  sourceLicence?: string | null;
  createdAt: string;
}

export interface ArticleTranslation {
  id?: string;
  locale: LocaleEnum;
  headline: string;
  standfirst: string;
  bodyHtml?: string;
  sourcesNotes?: string | null;
  intervieweeNotes?: string | null;
  seoTitle?: string | null;
  seoDescription?: string | null;
  readingTimeMinutes: number;
}

export interface Article {
  id: string;
  slug: string;
  categoryId: string;
  subcategoryId?: string | null;
  primaryAuthorId: string;
  assignedEditorId?: string | null;
  assignedEditor?: { id: string; displayName: string } | null;
  status: ArticleStatus;
  isSensitive: boolean;
  isPhotoStory: boolean;
  originalityConfirmed: boolean;
  commentsEnabled: boolean;
  preModerateComments: boolean;
  embedUrl?: string | null;
  suggestedPublishAt?: string | null;
  scheduledAt?: string | null;
  scheduledUnpublishAt?: string | null;
  publishedAt?: string | null;
  updatedAt?: string;
  viewCount: number;
  category?: Category;
  subcategory?: Category | null;
  primaryAuthor?: {
    id: string;
    displayName: string;
    isVerifiedContributor?: boolean;
    profile?: UserProfile | null;
  };
  coAuthors?: { user: { id: string; displayName: string; isVerifiedContributor?: boolean } }[];
  heroMedia?: MediaItem | null;
  translations: ArticleTranslation[];
  tags?: { tag: Tag }[];
  versions?: { locale: LocaleEnum; publicCorrectionNote?: string | null; createdAt: string }[];
}

export interface CommentItem {
  id: string;
  articleId: string;
  userId?: string | null;
  guestName?: string | null;
  parentCommentId?: string | null;
  body: string;
  status: "VISIBLE" | "PENDING" | "HIDDEN" | "REMOVED";
  isEdited: boolean;
  createdAt: string;
  likeCount?: number;
  user?: {
    id: string;
    displayName: string;
    isVerifiedContributor?: boolean;
  } | null;
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  meta?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}
