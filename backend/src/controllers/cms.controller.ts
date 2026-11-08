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
  navbar: [
    { id: 'nav-1', label: 'Dashboard', href: '/dashboard', iconName: 'LayoutDashboard', order: 1, enabled: true, allowedRoles: ['*'] },
    { id: 'nav-2', label: 'My Land & Farm Map', href: '/land-records', iconName: 'Compass', order: 2, enabled: true, allowedRoles: ['*'], badge: 'GIS' },
    { id: 'nav-3', label: 'Livestock Management', href: '/livestock', iconName: 'HeartPulse', order: 3, enabled: true, allowedRoles: ['*'], badge: 'Livestock' },
    { id: 'nav-4', label: 'Crop Profit Optimizer', href: '/profit-optimizer', iconName: 'SlidersHorizontal', order: 4, enabled: true, allowedRoles: ['*'], badge: 'AI ROI' },
    { id: 'nav-5', label: 'Mandi AGMARKNET Rates', href: '/market', iconName: 'TrendingUp', order: 5, enabled: true, allowedRoles: ['*'], badge: 'Live' },
    { id: 'nav-6', label: 'Government Schemes', href: '/schemes', iconName: 'Landmark', order: 6, enabled: true, allowedRoles: ['*'] },
    { id: 'nav-7', label: 'Farmer Community', href: '/community', iconName: 'Users', order: 7, enabled: true, allowedRoles: ['*'] },
  ],
  sidebar: [
    {
      id: 'grp-overview',
      title: 'OVERVIEW',
      order: 1,
      enabled: true,
      allowedRoles: ['*'],
      items: [
        { id: 'sb-dash', label: 'Dashboard', href: '/dashboard', iconName: 'LayoutDashboard', order: 1, enabled: true, allowedRoles: ['*'] },
      ],
    },
    {
      id: 'grp-farm',
      title: 'FARM MANAGEMENT',
      order: 2,
      enabled: true,
      allowedRoles: ['*'],
      items: [
        { id: 'sb-land', label: 'My Land & Farm Map', href: '/land-records', iconName: 'Compass', order: 1, enabled: true, allowedRoles: ['*'], badge: 'GIS' },
        { id: 'sb-livestock', label: 'Livestock Management', href: '/livestock', iconName: 'HeartPulse', order: 2, enabled: true, allowedRoles: ['*'], badge: 'Livestock' },
        { id: 'sb-farms', label: 'My Farms', href: '/farms', iconName: 'MapPin', order: 3, enabled: true, allowedRoles: ['*'] },
        { id: 'sb-plots', label: 'Plots', href: '/plots', iconName: 'MapPin', order: 4, enabled: true, allowedRoles: ['*'] },
        { id: 'sb-crops', label: 'Crop Management', href: '/crops', iconName: 'Sprout', order: 5, enabled: true, allowedRoles: ['*'] },
        { id: 'sb-diary', label: 'Farm Diary', href: '/diary', iconName: 'BookOpen', order: 6, enabled: true, allowedRoles: ['*'] },
        { id: 'sb-calendar', label: 'Crop Calendar', href: '/crop-calendar', iconName: 'CalendarDays', order: 7, enabled: true, allowedRoles: ['*'] },
        { id: 'sb-harvest', label: 'Harvest Planning', href: '/harvest', iconName: 'LineChart', order: 8, enabled: true, allowedRoles: ['*'], badge: 'New' },
      ],
    },
    {
      id: 'grp-ai',
      title: 'AI AGRICULTURE',
      order: 3,
      enabled: true,
      allowedRoles: ['*'],
      items: [
        { id: 'sb-profit-opt', label: 'Crop Profit Optimizer', href: '/profit-optimizer', iconName: 'SlidersHorizontal', order: 1, enabled: true, allowedRoles: ['*'], badge: 'AI ROI' },
        { id: 'sb-crop-rec', label: 'Crop Recommendation', href: '/crop-recommendation', iconName: 'Sprout', order: 2, enabled: true, allowedRoles: ['*'], badge: 'Ensemble' },
        { id: 'sb-soil', label: 'Soil Analysis', href: '/soil-analysis', iconName: 'FlaskConical', order: 3, enabled: true, allowedRoles: ['*'] },
        { id: 'sb-disease', label: 'Disease Detection', href: '/disease-detection', iconName: 'Activity', order: 4, enabled: true, allowedRoles: ['*'], badge: 'CV2' },
        { id: 'sb-yield', label: 'Yield Prediction', href: '/yield-prediction', iconName: 'LineChart', order: 5, enabled: true, allowedRoles: ['*'] },
        { id: 'sb-water', label: 'Water Management', href: '/water-management', iconName: 'Droplets', order: 6, enabled: true, allowedRoles: ['*'] },
        { id: 'sb-fert', label: 'Fertilizer Guidance', href: '/fertilizer-guidance', iconName: 'Sprout', order: 7, enabled: true, allowedRoles: ['*'] },
        { id: 'sb-decision', label: 'Decision Center', href: '/decision-center', iconName: 'BrainCircuit', order: 8, enabled: true, allowedRoles: ['*'], badge: 'AI Core' },
        { id: 'sb-sim', label: 'AI Farm Simulator', href: '/simulator', iconName: 'Layers', order: 9, enabled: true, allowedRoles: ['*'] },
      ],
    },
    {
      id: 'grp-market',
      title: 'MARKET & SERVICES',
      order: 4,
      enabled: true,
      allowedRoles: ['*'],
      items: [
        { id: 'sb-mkt', label: 'Market Intelligence', href: '/market', iconName: 'TrendingUp', order: 1, enabled: true, allowedRoles: ['*'], badge: 'AGMARK' },
        { id: 'sb-sch', label: 'Government Schemes', href: '/schemes', iconName: 'Landmark', order: 2, enabled: true, allowedRoles: ['*'] },
        { id: 'sb-lsch', label: 'Livestock Govt Schemes', href: '/livestock/schemes', iconName: 'Building2', order: 3, enabled: true, allowedRoles: ['*'], badge: 'Subsidies' },
        { id: 'sb-vault', label: 'Document Vault', href: '/documents', iconName: 'FolderLock', order: 4, enabled: true, allowedRoles: ['*'], badge: 'Vault' },
        { id: 'sb-exp', label: 'Experts', href: '/experts', iconName: 'Stethoscope', order: 5, enabled: true, allowedRoles: ['*'] },
        { id: 'sb-comm', label: 'Farmer Community', href: '/community', iconName: 'Users', order: 6, enabled: true, allowedRoles: ['*'] },
      ],
    },
    {
      id: 'grp-tools',
      title: 'TOOLS',
      order: 5,
      enabled: true,
      allowedRoles: ['*'],
      items: [
        { id: 'sb-expns', label: 'Expenses', href: '/expenses', iconName: 'IndianRupee', order: 1, enabled: true, allowedRoles: ['*'] },
        { id: 'sb-inv', label: 'Inventory', href: '/inventory', iconName: 'Boxes', order: 2, enabled: true, allowedRoles: ['*'] },
        { id: 'sb-rep', label: 'Reports', href: '/reports', iconName: 'FileText', order: 3, enabled: true, allowedRoles: ['*'] },
        { id: 'sb-copilot', label: 'AI Agriculture Assistant', href: '/assistant', iconName: 'BotMessageSquare', order: 4, enabled: true, allowedRoles: ['*'], badge: 'Voice' },
      ],
    },
    {
      id: 'grp-sys',
      title: 'SYSTEM & ACCESS',
      order: 6,
      enabled: true,
      allowedRoles: ['*'],
      items: [
        { id: 'sb-notif', label: 'Notifications', href: '/notifications', iconName: 'Bell', order: 1, enabled: true, allowedRoles: ['*'] },
        { id: 'sb-set', label: 'Settings Center', href: '/settings', iconName: 'SettingsIcon', order: 2, enabled: true, allowedRoles: ['*'] },
      ],
    },
    {
      id: 'grp-gov',
      title: 'ROLES & PLATFORM GOVERNANCE',
      order: 7,
      enabled: true,
      allowedRoles: ['super_admin', 'admin', 'content_manager'],
      items: [
        { id: 'sb-adm-roles', label: 'RBAC Roles & Permissions', href: '/admin/roles', iconName: 'ShieldCheck', order: 1, enabled: true, allowedRoles: ['super_admin', 'admin'], badge: 'RBAC' },
        { id: 'sb-adm-users', label: 'User Management & Roles', href: '/admin/users', iconName: 'Users', order: 2, enabled: true, allowedRoles: ['super_admin', 'admin'], badge: 'Users' },
        { id: 'sb-adm-cms', label: 'Website CMS Customizer', href: '/admin/cms', iconName: 'Sparkles', order: 3, enabled: true, allowedRoles: ['super_admin', 'admin', 'content_manager'], badge: 'CMS' },
        { id: 'sb-adm-datasets', label: 'Dataset Ingestion (Auto/Manual)', href: '/admin/datasets', iconName: 'Boxes', order: 4, enabled: true, allowedRoles: ['super_admin', 'admin'], badge: 'Data' },
        { id: 'sb-adm-asst', label: 'AI Assistant & LLM Provider', href: '/admin/assistant', iconName: 'BotMessageSquare', order: 5, enabled: true, allowedRoles: ['super_admin', 'admin'], badge: 'LLM' },
        { id: 'sb-adm-models', label: 'AI Models & ML Ops', href: '/admin/predictions', iconName: 'BrainCircuit', order: 6, enabled: true, allowedRoles: ['super_admin', 'admin'], badge: 'ML' },
        { id: 'sb-adm-schemes', label: 'Government Schemes CMS', href: '/admin/schemes', iconName: 'Landmark', order: 7, enabled: true, allowedRoles: ['super_admin', 'admin'] },
        { id: 'sb-adm-livestock', label: 'Livestock Schemes CMS', href: '/admin/livestock', iconName: 'Building2', order: 8, enabled: true, allowedRoles: ['super_admin', 'admin'] },
        { id: 'sb-adm-audit', label: 'System Audit Trail Logs', href: '/admin/audit-logs', iconName: 'Activity', order: 9, enabled: true, allowedRoles: ['super_admin', 'admin'] },
        { id: 'sb-adm-dash', label: 'Admin Dashboard', href: '/admin/dashboard', iconName: 'ShieldAlert', order: 10, enabled: true, allowedRoles: ['super_admin', 'admin'] },
      ],
    },
  ],
  footer: {
    description: 'AgroAI precision smart agriculture platform with FAO-56 AWD irrigation, computer vision pathology, and real-time Mandi AGMARKNET intelligence.',
    helplineText: 'Kisan Call Center (Toll-Free Agri Advisory)',
    helplinePhone: '1800-180-1551',
    copyrightText: `© ${new Date().getFullYear()} AgroAI Platform. Built for Indian & Tamil Nadu Farmers. All rights reserved.`,
    socialLinks: { twitter: 'https://twitter.com/agroai', facebook: 'https://facebook.com/agroai' },
    columns: [
      {
        id: 'col-farm',
        title: 'Farm Management',
        allowedRoles: ['*'],
        links: [
          { label: 'Farmer Dashboard', href: '/dashboard' },
          { label: 'My Land & Farm Map', href: '/land-records' },
          { label: 'Livestock Management', href: '/livestock' },
          { label: 'My Farms & Plots', href: '/farms' },
          { label: 'Crop Management', href: '/crops' },
          { label: 'Farm Diary & Journal', href: '/diary' },
        ],
      },
      {
        id: 'col-ai',
        title: 'AI Agri Intelligence',
        allowedRoles: ['*'],
        links: [
          { label: 'Crop Profit Optimizer', href: '/profit-optimizer' },
          { label: 'Ensemble Crop Recommendation', href: '/crop-recommendation' },
          { label: 'Leaf Pathology Scanner', href: '/disease-detection' },
          { label: 'Soil Health & NPK Analysis', href: '/soil-analysis' },
          { label: 'AWD Smart Water Scheduling', href: '/water-management' },
        ],
      },
      {
        id: 'col-schemes',
        title: 'Schemes & Markets',
        allowedRoles: ['*'],
        links: [
          { label: 'Official Government Schemes', href: '/schemes' },
          { label: 'Livestock Subsidies & Benefits', href: '/livestock/schemes' },
          { label: 'AGMARKNET Mandi Rates', href: '/market' },
          { label: 'Secure Land & Patta Vault', href: '/documents' },
          { label: 'Veterinary & Agri Experts', href: '/experts' },
        ],
      },
      {
        id: 'col-support',
        title: 'Support & Legal',
        allowedRoles: ['*'],
        links: [
          { label: 'Kisan Emergency Advisory', href: '/assistant' },
          { label: 'Farmer Community Forum', href: '/community' },
          { label: 'Terms of Service & Disclaimer', href: '/about' },
          { label: 'Privacy & Land Data Security', href: '/contact' },
        ],
      },
    ],
  },
  pageContent: {
    heroTitle: 'Smart Agriculture & Crop Profit Intelligence',
    heroSubtitle: 'Maximise farm net margins with automated AGMARKNET tracking, FAO-56 AWD irrigation, computer vision disease detection, and verified government subsidies.',
    heroCtaText: 'Launch Crop Profit Optimizer',
    heroCtaLink: '/profit-optimizer',
    heroAllowedRoles: ['*'],
    announcementBanner: {
      enabled: true,
      badge: 'Agro Alert',
      text: 'Verified real-time agronomic models and Kuruvai 2026 advisories active.',
      link: '/market',
      allowedRoles: ['*'],
    },
    sections: [
      { id: 'sec-hero', title: 'Cyber-Agri Hero Stage', description: 'Hero banner with dynamic season badges and CTA', enabled: true, allowedRoles: ['*'] },
      { id: 'sec-ticker', title: 'Live AGMARKNET Mandi Ticker', description: 'Real-time price feed from wholesale APMC mandis', enabled: true, allowedRoles: ['*'] },
      { id: 'sec-features', title: 'AI Agriculture Engine Suite', description: 'Interactive cards for Crop Recommendation, Soil Analysis, Disease Detection, and Water Scheduling', enabled: true, allowedRoles: ['*'] },
      { id: 'sec-schemes', title: 'Government Subsidies & Schemes Spotlight', description: 'Curated agricultural and livestock schemes for Tamil Nadu farmers', enabled: true, allowedRoles: ['*'] },
      { id: 'sec-livestock', title: 'Livestock & Infrastructure Intelligence', description: 'Milch cow, goat, and country poultry farming ROI calculations and shed assistance', enabled: true, allowedRoles: ['*'] },
    ],
    seo: {
      metaTitle: 'AgroAI — Smart Agriculture & Crop Profit Intelligence Platform',
      metaDescription: 'AI-powered personalized farm planning, Mandi price tracking, soil health analysis, and government scheme finder.',
      keywords: ['AgroAI', 'Smart Agriculture', 'Tamil Nadu Farming', 'TNAU', 'Mandi Prices', 'Crop Recommendation'],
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
      if (val.published && Array.isArray(val.published.sidebar) && val.published.sidebar.length > 0) {
        return {
          published: val.published,
          draft: val.draft || val.published,
          revisions: val.revisions || [],
        };
      }
    }

    const initialState: CMSStoreState = {
      published: minimalCMSConfig,
      draft: { ...minimalCMSConfig, status: 'DRAFT' },
      revisions: [],
    };
    await saveCMSToDB(initialState).catch(() => {});
    return initialState;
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

  /**
   * POST /api/v1/cms/reset-default
   */
  static async resetToDefault(req: AuthRequest, res: Response) {
    try {
      const resetState: CMSStoreState = {
        published: { ...minimalCMSConfig, publishedAt: new Date().toISOString() },
        draft: { ...minimalCMSConfig, status: 'DRAFT' },
        revisions: [],
      };
      await saveCMSToDB(resetState);
      res.json({
        success: true,
        message: 'Website CMS and navigation layout successfully reset to canonical AgroAI defaults.',
        config: resetState.published,
        draft: resetState.draft,
      });
    } catch (err: any) {
      res.status(500).json({ error: err.message || 'Failed to reset CMS configuration' });
    }
  }
}

