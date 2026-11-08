import { Request, Response } from 'express';
import { prisma } from '../config/db';
import { AuthRequest } from '../middleware/auth';

export const PROTECTED_ROUTES = new Set([
  '/login',
  '/register',
  '/settings',
  '/dashboard',
  '/admin/dashboard',
  '/admin/roles',
  '/admin/users',
  '/admin/cms',
]);

export interface CMSBranding {
  brandName: string;
  tagline: string;
  logoUrl: string;
  faviconUrl: string;
  primaryColor: string;
  accentColor: string;
  backgroundColor: string;
  fontFamily: string;
}

export interface NavItemConfig {
  id: string;
  label: string;
  href: string;
  iconName: string;
  order: number;
  enabled: boolean;
  allowedRoles: string[];
  badge?: string;
  isProtected?: boolean;
}

export interface NavGroupConfig {
  id: string;
  title: string;
  order: number;
  enabled: boolean;
  allowedRoles: string[];
  items: NavItemConfig[];
}

export interface FooterLinkItem {
  label: string;
  href: string;
  external?: boolean;
  allowedRoles?: string[];
}

export interface FooterColumn {
  id: string;
  title: string;
  allowedRoles?: string[];
  links: FooterLinkItem[];
}

export interface CMSFooterConfig {
  description: string;
  helplineText: string;
  helplinePhone: string;
  copyrightText: string;
  socialLinks: { twitter?: string; facebook?: string; youtube?: string; github?: string };
  columns: FooterColumn[];
}

export interface HomeSectionConfig {
  id: string;
  title: string;
  description: string;
  enabled: boolean;
  allowedRoles: string[];
}

export interface CMSPageContent {
  heroTitle: string;
  heroSubtitle: string;
  heroCtaText: string;
  heroCtaLink: string;
  heroAllowedRoles?: string[];
  announcementBanner: { enabled: boolean; text: string; link: string; badge: string; allowedRoles?: string[] };
  sections?: HomeSectionConfig[];
  seo: { metaTitle: string; metaDescription: string; keywords: string[] };
}

export interface CMSConfig {
  branding: CMSBranding;
  navbar: NavItemConfig[];
  sidebar: NavGroupConfig[];
  footer: CMSFooterConfig;
  pageContent: CMSPageContent;
  status: 'PUBLISHED' | 'DRAFT';
  publishedAt: string;
  version: number;
}

export interface CMSRevision {
  revisionId: string;
  version: number;
  publishedAt: string;
  publishedBy: string;
  changesSummary: string;
  snapshot: CMSConfig;
}

export const minimalCMSConfig: CMSConfig = {
  version: 1,
  status: 'PUBLISHED',
  publishedAt: new Date().toISOString(),
  branding: {
    brandName: 'AgroAI',
    tagline: 'Predict • Recommend • Guide • Grow',
    logoUrl: '/icons/icon-192.png',
    faviconUrl: '/favicon.ico',
    primaryColor: '#168653',
    accentColor: '#00F5A0',
    backgroundColor: '#0D1912',
    fontFamily: 'Inter',
  },
  navbar: [],
  sidebar: [],
  footer: {
    description: 'AgroAI precision smart agriculture platform.',
    helplineText: 'Kisan Toll-Free Agro Advisory',
    helplinePhone: '1800-180-1551',
    copyrightText: `© ${new Date().getFullYear()} AgroAI Platform. All rights reserved.`,
    socialLinks: { twitter: 'https://twitter.com/agroai', facebook: 'https://facebook.com/agroai' },
    columns: [],
  },
  pageContent: {
    heroTitle: 'Smart Agriculture & Crop Profit Intelligence',
    heroSubtitle: 'Maximise farm net margins with automated AGMARKNET tracking and AI guidance.',
    heroCtaText: 'Optimize Crop Profit',
    heroCtaLink: '/profit-optimizer',
    heroAllowedRoles: ['*'],
    announcementBanner: {
      enabled: true,
      badge: 'Agro Alert',
      text: 'Verified real-time agronomic models active.',
      link: '/market',
      allowedRoles: ['*'],
    },
    sections: [],
    seo: {
      metaTitle: 'AgroAI — Smart Agriculture & Crop Profit Intelligence Platform',
      metaDescription: 'AI-powered personalized farm planning and market price tracking.',
      keywords: ['AgroAI', 'Smart Agriculture'],
    },
  },
};

export interface CMSStoreState {
  published: CMSConfig;
  draft: CMSConfig;
  revisions: CMSRevision[];
}

export async function getCMSFromDB(): Promise<CMSStoreState> {
  try {
    const setting = await prisma.systemSetting.findUnique({
      where: { key: 'cms_config' },
    });

    if (setting && setting.value) {
      const val = setting.value as any;
      if (val.published) {
        return {
          published: val.published,
          draft: val.draft || val.published,
          revisions: val.revisions || [],
        };
      }
    }

    return {
      published: minimalCMSConfig,
      draft: { ...minimalCMSConfig, status: 'DRAFT' },
      revisions: [],
    };
  } catch (err) {
    return {
      published: minimalCMSConfig,
      draft: { ...minimalCMSConfig, status: 'DRAFT' },
      revisions: [],
    };
  }
}

export async function saveCMSToDB(state: CMSStoreState) {
  await prisma.systemSetting.upsert({
    where: { key: 'cms_config' },
    update: { value: state as any },
    create: { key: 'cms_config', value: state as any },
  });
}

export class CMSController {
  /**
   * GET /api/v1/cms/public-config
   */
  static async getPublicConfig(req: Request, res: Response) {
    const role = (req.query.role as string) || '*';
    try {
      const { published } = await getCMSFromDB();

      if (role && role !== 'all' && role !== 'super_admin') {
        const isAllowed = (allowed: string[] | undefined) => {
          if (!allowed || allowed.length === 0 || allowed.includes('*')) return true;
          return allowed.includes(role);
        };

        const filteredNavbar = published.navbar.filter(item => item.enabled && isAllowed(item.allowedRoles));
        const filteredSidebar = published.sidebar
          .filter(group => group.enabled && isAllowed(group.allowedRoles))
          .map(group => ({
            ...group,
            items: group.items.filter(item => item.enabled && isAllowed(item.allowedRoles)),
          }))
          .filter(group => group.items.length > 0);

        const filteredFooterColumns = published.footer.columns
          .filter(col => isAllowed(col.allowedRoles))
          .map(col => ({
            ...col,
            links: col.links.filter(l => isAllowed(l.allowedRoles)),
          }))
          .filter(col => col.links.length > 0);

        const filteredSections = (published.pageContent.sections || [])
          .filter(sec => sec.enabled && isAllowed(sec.allowedRoles));

        return res.json({
          ...published,
          navbar: filteredNavbar,
          sidebar: filteredSidebar,
          footer: {
            ...published.footer,
            columns: filteredFooterColumns,
          },
          pageContent: {
            ...published.pageContent,
            sections: filteredSections,
            announcementBanner: isAllowed(published.pageContent.announcementBanner.allowedRoles)
              ? published.pageContent.announcementBanner
              : { ...published.pageContent.announcementBanner, enabled: false },
          },
          roleApplied: role,
        });
      }

      return res.json(published);
    } catch (err: any) {
      res.status(500).json({ error: err.message || 'Failed to fetch CMS config from database' });
    }
  }

  /**
   * GET /api/v1/cms/admin-config
   */
  static async getAdminConfig(req: AuthRequest, res: Response) {
    try {
      const { published, draft, revisions } = await getCMSFromDB();
      res.json({
        published,
        draft,
        revisionsCount: revisions.length,
        hasUnpublishedChanges: JSON.stringify(published) !== JSON.stringify(draft),
      });
    } catch (err: any) {
      res.status(500).json({ error: err.message || 'Failed to fetch admin CMS config from database' });
    }
  }

  /**
   * PUT /api/v1/cms/draft
   */
  static async updateDraft(req: AuthRequest, res: Response) {
    try {
      const cmsState = await getCMSFromDB();
      const { branding, navbar, sidebar, footer, pageContent } = req.body;

      if (branding) cmsState.draft.branding = { ...cmsState.draft.branding, ...branding };
      if (navbar) cmsState.draft.navbar = navbar;
      if (sidebar) cmsState.draft.sidebar = sidebar;
      if (footer) cmsState.draft.footer = { ...cmsState.draft.footer, ...footer };
      if (pageContent) cmsState.draft.pageContent = { ...cmsState.draft.pageContent, ...pageContent };

      cmsState.draft.status = 'DRAFT';

      await saveCMSToDB(cmsState);

      res.json({
        message: 'Draft configuration updated successfully in database.',
        draft: cmsState.draft,
      });
    } catch (err: any) {
      res.status(500).json({ error: err.message || 'Failed to save CMS draft to database' });
    }
  }

  /**
   * POST /api/v1/cms/publish
   */
  static async publishDraft(req: AuthRequest, res: Response) {
    try {
      const cmsState = await getCMSFromDB();

      const newVersion = cmsState.published.version + 1;
      cmsState.published = JSON.parse(JSON.stringify(cmsState.draft));
      cmsState.published.version = newVersion;
      cmsState.published.status = 'PUBLISHED';
      cmsState.published.publishedAt = new Date().toISOString();

      const newRev: CMSRevision = {
        revisionId: `rev-v${newVersion}`,
        version: newVersion,
        publishedAt: cmsState.published.publishedAt,
        publishedBy: req.user?.email || 'admin@agroai.org',
        changesSummary: req.body.changesSummary || `Published CMS Revision v${newVersion}`,
        snapshot: JSON.parse(JSON.stringify(cmsState.published)),
      };
      cmsState.revisions.unshift(newRev);

      cmsState.draft = JSON.parse(JSON.stringify(cmsState.published));

      await saveCMSToDB(cmsState);

      res.json({
        message: `CMS configuration published to live production in database (v${newVersion}).`,
        config: cmsState.published,
      });
    } catch (err: any) {
      res.status(500).json({ error: err.message || 'Failed to publish CMS configuration to database' });
    }
  }

  /**
   * GET /api/v1/cms/revisions
   */
  static async getRevisions(req: AuthRequest, res: Response) {
    try {
      const { published, revisions } = await getCMSFromDB();
      res.json({
        currentVersion: published.version,
        revisions: revisions.map(r => ({
          revisionId: r.revisionId,
          version: r.version,
          publishedAt: r.publishedAt,
          publishedBy: r.publishedBy,
          changesSummary: r.changesSummary,
        })),
      });
    } catch (err: any) {
      res.status(500).json({ error: err.message || 'Failed to retrieve CMS revisions from database' });
    }
  }

  /**
   * POST /api/v1/cms/rollback/:revisionId
   */
  static async rollback(req: AuthRequest, res: Response) {
    try {
      const cmsState = await getCMSFromDB();
      const rev = cmsState.revisions.find(r => r.revisionId === req.params.revisionId);
      if (!rev) {
        return res.status(404).json({ error: 'Target revision not found in database' });
      }

      cmsState.published = JSON.parse(JSON.stringify(rev.snapshot));
      cmsState.published.version += 1;
      cmsState.published.publishedAt = new Date().toISOString();

      cmsState.draft = JSON.parse(JSON.stringify(cmsState.published));

      await saveCMSToDB(cmsState);

      res.json({
        message: `Rolled back successfully to snapshot from version ${rev.version}. New live version is v${cmsState.published.version}.`,
        config: cmsState.published,
      });
    } catch (err: any) {
      res.status(500).json({ error: err.message || 'Failed to rollback CMS revision in database' });
    }
  }
}

