import type { Href } from 'expo-router';

/**
 * Central route hrefs.
 * Casts keep navigation typed while Expo Router regenerates `.expo/types`.
 */
export const routes = {
  root: '/' as Href,
  tabs: '/(tabs)' as Href,
  projectsTab: '/(tabs)/projects' as Href,
  designsTab: '/(tabs)/designs' as Href,
  studioTab: '/(tabs)/studio' as Href,
  exploreTab: '/(tabs)/explore' as Href,
  profileTab: '/(tabs)/profile' as Href,
  studioCategory: (id: string) => `/studio/category/${id}` as Href,
  studioCreate: '/studio/create' as Href,
  studioDevelopment: (id: string) => `/studio/development/${id}` as Href,
  studioAiConcepts: (developmentId?: string) =>
    (developmentId
      ? `/studio/ai-concepts?developmentId=${developmentId}`
      : '/studio/ai-concepts') as Href,
  houseWalkthrough: (id: string) => `/house/${id}` as Href,
  welcome: '/(auth)/welcome' as Href,
  onboarding: '/(auth)/onboarding' as Href,
  login: '/(auth)/login' as Href,
  register: '/(auth)/register' as Href,
  forgotPassword: '/(auth)/forgot-password' as Href,
  verifyOtp: '/(auth)/verify-otp' as Href,
  ceoWelcome: '/(auth)/ceo-welcome' as Href,
  authTerms: '/(auth)/terms' as Href,
  profileSetup: '/(auth)/profile-setup' as Href,
  planningIntent: '/(auth)/planning-intent' as Href,
  phoneLogin: '/(auth)/phone-login' as Href,
  projectCreate: '/projects/create' as Href,
  projectDetails: (id: string) => `/projects/${id}` as Href,
  projectEdit: (id: string) => `/projects/edit/${id}` as Href,
  roomCreate: (projectId: string) => `/room/create?projectId=${projectId}` as Href,
  roomDetails: (projectId: string, roomId: string) =>
    `/room/${roomId}?projectId=${projectId}` as Href,
  roomUpload: (projectId: string, roomId: string) =>
    `/room/upload?projectId=${projectId}&roomId=${roomId}` as Href,
  scanIntro: (projectId: string, roomId: string) =>
    `/room/scan-intro?projectId=${projectId}&roomId=${roomId}` as Href,
  scanCamera: (projectId: string, roomId: string) =>
    `/room/scan-camera?projectId=${projectId}&roomId=${roomId}` as Href,
  scanResult: (projectId: string, roomId: string) =>
    `/room/scan-result?projectId=${projectId}&roomId=${roomId}` as Href,
  measurements: (projectId: string, roomId: string) =>
    `/room/measurements?projectId=${projectId}&roomId=${roomId}` as Href,
  styleDetails: (id: string) => `/design/style/${id}` as Href,
  aiIntro: (projectId?: string, roomId?: string) =>
    `/design/ai-intro${projectId && roomId ? `?projectId=${projectId}&roomId=${roomId}` : ''}` as Href,
  aiGenerate: '/design/ai-generate' as Href,
  aiResult: '/design/ai-result' as Href,
  designComparison: (id: string) => `/design/comparison/${id}` as Href,
  editor: (projectId: string, roomId: string) =>
    `/editor?projectId=${projectId}&roomId=${roomId}` as Href,
  wallStudio: (projectId: string, roomId: string) =>
    `/editor/wall-studio?projectId=${projectId}&roomId=${roomId}` as Href,
  editorFixtures: (projectId: string, roomId: string) =>
    `/editor/fixtures?projectId=${projectId}&roomId=${roomId}` as Href,
  editorTool: (
    tool:
      | 'wall-editor'
      | 'floor-editor'
      | 'ceiling-editor'
      | 'furniture-placement'
      | 'lighting-editor'
      | 'material-selector'
      | 'wall-studio'
      | 'fixtures',
    projectId: string,
    roomId: string,
  ) => `/editor/${tool}?projectId=${projectId}&roomId=${roomId}` as Href,
  furnitureIndex: '/furniture' as Href,
  furnitureCategories: '/furniture/categories' as Href,
  furnitureSaved: '/furniture/saved' as Href,
  furnitureCompare: '/furniture/compare' as Href,
  furnitureDetails: (id: string) => `/furniture/${id}` as Href,
  materialsIndex: '/materials' as Href,
  materialDetails: (id: string) => `/materials/${id}` as Href,
  plannerIndex: '/planner' as Href,
  plannerProject: (projectId: string) => `/planner/${projectId}` as Href,
  moodBoardsIndex: '/mood-boards' as Href,
  moodBoardDetails: (id: string) => `/mood-boards/${id}` as Href,
  guidesIndex: '/guides' as Href,
  guideDetails: (id: string) => `/guides/${id}` as Href,
  settingsFaq: '/settings/faq' as Href,
  settingsFeedback: '/settings/feedback' as Href,
  settingsHelp: '/settings/help' as Href,
  estimatesIndex: '/estimates' as Href,
  estimateCreate: (projectId: string, roomId: string) =>
    `/estimates/create?projectId=${projectId}&roomId=${roomId}` as Href,
  estimateDetails: (id: string) => `/estimates/${id}` as Href,
  estimateMaterials: (id: string) => `/estimates/materials?id=${id}` as Href,
  estimateLabor: (id: string) => `/estimates/labor?id=${id}` as Href,
  budgetTracker: (projectId: string) => `/budget/${projectId}` as Href,
  subscriptionIndex: '/subscription' as Href,
  subscriptionPlans: '/subscription/plans' as Href,
  subscriptionPlanDetails: (id: string) => `/subscription/${id}` as Href,
  subscriptionUpgrade: (planId?: string) =>
    `/subscription/upgrade${planId ? `?planId=${planId}` : ''}` as Href,
  subscriptionCredits: '/subscription/credits' as Href,
  subscriptionHistory: '/subscription/history' as Href,
  subscriptionPacks: '/subscription/packs' as Href,
  subscriptionPay: (kind: 'plan' | 'pack', id: string) =>
    `/subscription/pay?kind=${kind}&id=${id}` as Href,
  subscriptionReferral: '/subscription/referral' as Href,
  contractorsIndex: '/contractors' as Href,
  contractorDetails: (id: string) => `/contractors/${id}` as Href,
  contractorQuote: (estimateId?: string) =>
    `/contractors/quote${estimateId ? `?estimateId=${estimateId}` : ''}` as Href,
  contractorCompare: (requestId: string) =>
    `/contractors/compare?requestId=${requestId}` as Href,
  settingsIndex: '/settings' as Href,
  settingsEditProfile: '/settings/edit-profile' as Href,
  settingsPrivacy: '/settings/privacy' as Href,
  settingsTerms: '/settings/terms' as Href,
  settingsAbout: '/settings/about' as Href,
} as const;
