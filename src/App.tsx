import { lazy, Suspense } from "react";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import Layout from "./components/layout/Layout";
import { Analytics } from "./components/Analytics";
import "./i18n";

const Index = lazy(() => import("./pages/Index"));
const BlogIndex = lazy(() => import("./pages/BlogIndex"));
const BlogPost = lazy(() => import("./pages/BlogPost"));
const TkRadar = lazy(() => import("./pages/TkRadar"));
const TwitterIndex = lazy(() => import("./pages/TwitterIndex"));
const TwitterPost = lazy(() => import("./pages/TwitterPost"));
const ExternalLinks = lazy(() => import("./pages/ExternalLinks"));
const About = lazy(() => import("./pages/About"));
const Privacy = lazy(() => import("./pages/Privacy"));
const AIDailyIndex = lazy(() => import("./pages/AIDailyIndex"));
const AIDailyPost = lazy(() => import("./pages/AIDailyPost"));
const AIProductsIndex = lazy(() => import("./pages/AIProductsIndex"));
const AIProductsPost = lazy(() => import("./pages/AIProductsPost"));
const MoneyLabIndex = lazy(() => import("./pages/MoneyLabIndex"));
const MoneyLabPost = lazy(() => import("./pages/MoneyLabPost"));
const WorkflowIndex = lazy(() => import("./pages/workflows/WorkflowIndex"));
const WorkflowPost = lazy(() => import("./pages/workflows/WorkflowPost"));
const WorkflowInstall = lazy(() => import("./pages/workflows/WorkflowInstall"));
const FinanceDailyIndex = lazy(() => import("./pages/FinanceDailyIndex"));
const FinanceDailyPost = lazy(() => import("./pages/FinanceDailyPost"));
const AuraWorkbench = lazy(() => import("./pages/AuraWorkbench"));
const CreatorHub = lazy(() => import("./pages/CreatorHub"));
const CreatorJoin = lazy(() => import("./pages/CreatorJoin"));
const CreatorSubmit = lazy(() => import("./pages/CreatorSubmit"));
const CreatorDetail = lazy(() => import("./pages/CreatorDetail"));
const CreatorDashboard = lazy(() => import("./pages/CreatorDashboard"));
const AdminLogin = lazy(() => import("./pages/AdminLogin"));
const AdvertiserLanding = lazy(() => import("./pages/AdvertiserLanding"));
const AdvertiserDashboard = lazy(() => import("./pages/AdvertiserDashboard"));
const NotFound = lazy(() => import("./pages/NotFound"));

const DodoCheckout = lazy(() => import("./pages/DodoCheckout"));
const Login = lazy(() => import("./pages/Login"));
const Register = lazy(() => import("./pages/Register"));
const Account = lazy(() => import("./pages/Account"));
const ForgotPassword = lazy(() => import("./pages/ForgotPassword"));
const ResetPassword = lazy(() => import("./pages/ResetPassword"));

const App = () => (
  <HelmetProvider>
    <Analytics />
    <TooltipProvider>
      <Sonner />
      {/* Keep the current route and its Helmet tags mounted until a lazy navigation commits. */}
      <BrowserRouter future={{ v7_startTransition: true }}>
        <Layout>
          <Suspense fallback={<div className="container mx-auto px-4 py-16 text-center text-muted-foreground">Loading…</div>}>
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/blog" element={<BlogIndex />} />
              <Route path="/blog/:slug" element={<BlogPost />} />
              <Route path="/workflows" element={<WorkflowIndex />} />
              <Route path="/workflows/:slug" element={<WorkflowPost />} />
              <Route path="/workflows/:slug/install" element={<WorkflowInstall />} />
              <Route path="/ai-daily" element={<AIDailyIndex />} />
              <Route path="/ai-daily/:slug" element={<AIDailyPost />} />
          <Route path="/ai-products" element={<AIProductsIndex />} />
          <Route path="/ai-products/:slug" element={<AIProductsPost />} />
              <Route path="/money-lab" element={<MoneyLabIndex />} />
              <Route path="/money-lab/:slug" element={<MoneyLabPost />} />
              <Route path="/finance-daily" element={<FinanceDailyIndex />} />
              <Route path="/finance-daily/:slug" element={<FinanceDailyPost />} />
              <Route path="/twitter" element={<TwitterIndex />} />
              <Route path="/twitter/:slug" element={<TwitterPost />} />
              <Route path="/tk-radar" element={<TkRadar />} />
              <Route path="/external-links" element={<ExternalLinks />} />
              <Route path="/aura-workbench" element={<AuraWorkbench />} />
              <Route path="/creators" element={<CreatorHub />} />
              <Route path="/creators/join" element={<CreatorJoin />} />
              <Route path="/creators/submit" element={<CreatorSubmit />} />
              <Route path="/creators/:id" element={<CreatorDetail />} />
              <Route path="/creators/dashboard" element={<CreatorDashboard />} />
              <Route path="/creators/admin" element={<AdminLogin />} />
              <Route path="/advertisers" element={<AdvertiserLanding />} />
              <Route path="/advertisers/dashboard" element={<AdvertiserDashboard />} />
              <Route path="/checkout" element={<DodoCheckout />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/account" element={<Account />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route path="/reset-password" element={<ResetPassword />} />
              <Route path="/about" element={<About />} />
              <Route path="/privacy" element={<Privacy />} />
              {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </Layout>
      </BrowserRouter>
    </TooltipProvider>
  </HelmetProvider>
);

export default App;
