"use client"

import * as React from "react"
import { useState } from "react"
import AddActionBtn from "@/components/XForm/AddActionBtn"
import { 
  Settings2, 
  Building,
  Users,
  Network,
  Globe,
  Globe2,
  Search,
  Map,
  List,
  Sliders,
  MapPin,
  Compass,
  Languages,
  FileText,
  MessageSquare,
  Flag,
  Shield,
  Crown,
  LogOut,
  MoreVertical,
  LayoutTemplate,
  Plus,
  Book,
  CheckCircle,
  type LucideIcon
} from "lucide-react"

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarRail,
} from "@/components/ui/sidebar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { logoutUser } from "@/lib/auth-actions"
import DialogAddBtn from "./XForm/DialogAddBtn"

interface SidebarLink {
  name: string;
  url: string;
  icon: string;
  prefetch?: boolean;
}

interface AppSidebarSuperProps extends React.ComponentProps<typeof Sidebar> {
  userLinks?: SidebarLink[];
  settingsLinks?: SidebarLink[];
  i18nLinks?: SidebarLink[];
  userName?: string;
  userEmail?: string;
  basePath?: string; // panel base path, e.g. /en/control-panel/super-manager
  roleLabel?: string; // label shown under user name in footer
  panelTitle?: string; // optional colored title badge below logo
  panelTitleClassName?: string; // classes for the title badge
}

const iconMap: Record<string, LucideIcon> = {
  Building,
  Users,
  UserGroups: Network,
  Network,
  Globe,
  Globe2,
  Languages,
  FileText,
  MessageSquare,
  Flag,
  Search,
  Map,
  MapPin,
  Compass,
  List,
  Sliders,
  Shield,
  Settings: Settings2,
  Options: Sliders,
  Cog: Settings2,
  Translate: Languages,
  LayoutTemplate,
  Book,
  CheckCircle,
}

type DialogType = 'brokerTypePermission' | 'countryTypePermission' | 'zoneTypePermission' | 'seoCountryPermission' | 'seoZonePermission' | 'translatorCountryPermission'| 'brokerGroupPermission' |'translatorZonePermission' | null;

export function AppSidebarSuper({ 
  userLinks = [], 
  settingsLinks = [], 
  i18nLinks = [],
  userName = "Admin",
  userEmail = "",
  basePath = "/en/control-panel/super-manager",
  roleLabel = "Super Admin",
  panelTitle,
  panelTitleClassName,
  ...props 
}: AppSidebarSuperProps) {
  const pathname = usePathname();
  const [activeDialog, setActiveDialog] = useState<DialogType | null>(null);
  
  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarContent>
        {/* Logo */}
        <div className="w-full mt-4 mb-4 flex items-center justify-center group-data-[collapsible=icon]:hidden">
          <img
            src="/assets/darkFxRebate-logo.svg"
            alt="FXREBATE Logo"
            className="h-10 w-auto block dark:hidden"
          />
          <img
            src="/assets/lightFxRebate-logo.svg"
            alt="FXREBATE Logo"
            className="h-10 w-auto hidden dark:block"
          />
        </div>

        {/* Optional Panel Title Badge */}
        {panelTitle && (
          <div className="px-3 group-data-[collapsible=icon]:hidden">
            <div className={`rounded-md px-3 py-2 text-sm font-semibold ${panelTitleClassName || 'bg-orange-100 text-orange-700'}`}>
              {panelTitle}
            </div>
          </div>
        )}

        {/* Main Navigation Links */}
        {userLinks.length > 0 && (
          <SidebarGroup className="group-data-[collapsible=icon]:hidden">
            <SidebarGroupLabel>
              <Users className="h-4 w-4 mr-2 inline" />
              Staff Management
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {userLinks.map((link) => {
                  const IconComponent = iconMap[link.icon] || Building;
                  // Check if current path matches or starts with the link URL (for sub-routes)
                  const isActive = pathname === link.url || pathname.startsWith(link.url + '/');
                  const isManageBrokers = link.name === 'Brokers';
                  const isPlatformUsers = link.name === 'Platform Users';
                  const isUserPermission = link.name === 'User Permissions';
                  const isBrokerGroup = link.name === 'Broker Groups';
                  
                  return (
                    <SidebarMenuItem key={link.name}>
                      <div className="flex items-center w-full">
                        <SidebarMenuButton asChild className="flex-1">
                          <Link
                            href={link.url}
                            {...(link.prefetch === false ? { prefetch: false } : {})}
                            className={`flex items-center w-full rounded-md transition-all duration-200 font-medium text-sm ${
                              isActive 
                                ? 'bg-[#308360] text-white hover:bg-[#276B52] dark:hover:bg-[#276B52] px-4 py-3' 
                                : 'text-gray-800 dark:text-slate-300 hover:bg-green-50 dark:hover:bg-slate-800/50 hover:text-green-600 dark:hover:text-green-400 px-3 py-2'
                            }`}
                          >
                            <IconComponent className="mr-3 h-4 w-4 flex-shrink-0" />
                            <span className="flex-1 min-w-0">{link.name}</span>
                          </Link>
                        </SidebarMenuButton>
                        
                        {isManageBrokers && (
                          <AddActionBtn
                          resourceName="Brokers"
                          addApiUrl="/brokers"
                        />
                        )}

                        {isPlatformUsers && (
                          <AddActionBtn
                          resourceName="Platform Users"
                          addApiUrl="/platform-users"
                        />
                        )}
                        {isBrokerGroup && (
                          <AddActionBtn
                          resourceName="Broker Groups"
                          addApiUrl="/broker-groups"
                        />
                        )}

                        {isUserPermission && (
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-8 w-8 p-0 hover:bg-gray-100 dark:hover:bg-slate-800"
                              >
                                <MoreVertical className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="start" className="w-56">
                              
                              <DropdownMenuItem onSelect={(e) => {
                                   e.preventDefault();
                                  setActiveDialog("brokerTypePermission");
                                 }}>
                               <Plus className="mr-2 h-4 w-4" /> Create Broker Type Permission
                              </DropdownMenuItem>
                              <DialogAddBtn
                                  resourceName="Broker Type Permission"
                                  addApiUrl="/user-permissions/broker"
                                  formConfigApiUrl="/user-permissions/form-config/broker"
                                  open={activeDialog === "brokerTypePermission"}
                                  onOpenClose={() => setActiveDialog( null)}
                                />
                                <DropdownMenuItem onSelect={(e) => {
                                     e.preventDefault();
                                  setActiveDialog("countryTypePermission");
                                 }}>
                               <Plus className="mr-2 h-4 w-4" /> Create Country Type Permission
                              </DropdownMenuItem>
                              <DialogAddBtn
                                  resourceName="Country Type Permission"
                                  addApiUrl="/user-permissions/country"
                                  formConfigApiUrl="/user-permissions/form-config/country"
                                  open={activeDialog === "countryTypePermission"}
                                  onOpenClose={() => setActiveDialog(null)}
                                />

                                

                            <DropdownMenuItem onSelect={(e) => {
                                     e.preventDefault();
                                  setActiveDialog("zoneTypePermission");
                                 }}>
                               <Plus className="mr-2 h-4 w-4" /> Create Zone Type Permission
                              </DropdownMenuItem>
                              <DialogAddBtn
                                  resourceName="Zone Type Permission"
                                  addApiUrl="/user-permissions/zone"
                                  formConfigApiUrl="/user-permissions/form-config/zone"
                                  open={activeDialog === "zoneTypePermission"}
                                  onOpenClose={() => setActiveDialog(null)}
                                />

                                 <DropdownMenuItem onSelect={(e) => {
                                     e.preventDefault();
                                  setActiveDialog("seoCountryPermission");
                                 }}>
                               <Plus className="mr-2 h-4 w-4" /> Create SEO Country Permission
                              </DropdownMenuItem>
                              <DialogAddBtn
                                  resourceName="SEO Country Permission"
                                  addApiUrl="/user-permissions/seo_country"
                                  formConfigApiUrl="/user-permissions/form-config/seo_country"
                                  open={activeDialog === "seoCountryPermission"}
                                  onOpenClose={() => setActiveDialog(null)}
                                />

                               <DropdownMenuItem onSelect={(e) => {
                                     e.preventDefault();
                                  setActiveDialog("seoZonePermission");
                                 }}>
                               <Plus className="mr-2 h-4 w-4" /> Create SEO Zone Permission
                              </DropdownMenuItem>
                              <DialogAddBtn
                                  resourceName="SEO Zone Permission"
                                  addApiUrl="/user-permissions/seo_zone"
                                  formConfigApiUrl="/user-permissions/form-config/seo_zone"
                                  open={activeDialog === "seoZonePermission"}
                                  onOpenClose={() => setActiveDialog(null)}
                                />

                                 <DropdownMenuItem onSelect={(e) => {
                                     e.preventDefault();
                                  setActiveDialog("translatorCountryPermission");
                                 }}>
                               <Plus className="mr-2 h-4 w-4" /> Create Translator Country Permission
                              </DropdownMenuItem>
                              <DialogAddBtn 
                                  resourceName="Translator Country Permission"
                                  addApiUrl="/user-permissions/translator_country"
                                  formConfigApiUrl="/user-permissions/form-config/translator_country"
                                  open={activeDialog === "translatorCountryPermission"}
                                  onOpenClose={() => setActiveDialog(null)}
                                />
                                <DropdownMenuItem onSelect={(e) => {
                                     e.preventDefault();
                                  setActiveDialog("translatorZonePermission");
                                 }}>
                               <Plus className="mr-2 h-4 w-4" /> Create Translator Zone Permission
                              </DropdownMenuItem>
                              <DialogAddBtn 
                                  resourceName="Translator Zone Permission"
                                  addApiUrl="/user-permissions/translator_zone"
                                  formConfigApiUrl="/user-permissions/form-config/translator_zone"
                                  open={activeDialog === "translatorZonePermission"}
                                  onOpenClose={() => setActiveDialog(null)}
                                />

                                <DropdownMenuItem onSelect={(e) => {
                                     e.preventDefault();
                                  setActiveDialog("brokerGroupPermission");
                                 }}>
                               <Plus className="mr-2 h-4 w-4" /> Create Broker Group Permission
                              </DropdownMenuItem>
                              <DialogAddBtn
                                  resourceName="Broker Group Permission"
                                  addApiUrl="/user-permissions/broker_group"
                                  formConfigApiUrl="/user-permissions/form-config/broker_group"
                                  open={activeDialog === "brokerGroupPermission"}
                                  onOpenClose={() => setActiveDialog(null)}
                                />
                              
                            </DropdownMenuContent>
                          </DropdownMenu>
                        )}
                      </div>
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        )}

        {/* Settings Section */}
        {settingsLinks.length > 0 && (
          <SidebarGroup className="group-data-[collapsible=icon]:hidden">
            <SidebarGroupLabel>
              <Settings2 className="h-4 w-4 mr-2 inline" />
              Settings
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {settingsLinks.map((link) => {
                  const IconComponent = iconMap[link.icon] || Settings2;
                  // Check if current path matches or starts with the link URL (for sub-routes)
                  const isActive = pathname === link.url || pathname.startsWith(link.url + '/');
                  const isZones = link.name === 'Zones';
                  const isCountries = link.name === 'Countries';
                  const isDropdownLists = link.name === 'Dropdown Lists';
                  const isDynamicOptions = link.name === 'Dynamic Options';
                  const isLearningCenter = link.name === 'Learning Center';
                  const isEvaluationRules = link.name === 'Evaluation Rules';
                  const isChallengeMatrixHeadears = link.name === 'Challenge Matrix Headears';
                  const isRegulators = link.name === 'Regulators';
                  const isSiteRebates = link.name === 'Site Rebates';
                  const isIcons = link.name === 'Icons';
                  const isNewsletters = link.name === 'Newsletters';
                  return (
                    <SidebarMenuItem key={link.name}>
                      <div className="flex items-center w-full">
                        <SidebarMenuButton asChild className="flex-1">
                          <Link
                            href={link.url}
                            {...(link.prefetch === false ? { prefetch: false } : {})}
                            className={`flex items-center w-full rounded-md transition-all duration-200 font-medium text-sm ${
                              isActive 
                                ? 'bg-[#308360] text-white hover:bg-[#276B52] dark:hover:bg-[#276B52] px-4 py-3' 
                                : 'text-gray-800 dark:text-slate-300 hover:bg-green-50 dark:hover:bg-slate-800/50 hover:text-green-600 dark:hover:text-green-400 px-3 py-2'
                            }`}
                          >
                            <IconComponent className="mr-3 h-4 w-4 flex-shrink-0" />
                            <span className="flex-1 min-w-0">{link.name}</span>
                          </Link>
                        </SidebarMenuButton>
                        
                        {isZones && (
                           <AddActionBtn
                           resourceName="Zones"
                           addApiUrl="/zones"
                         />
                        )}
                        
                        {isDropdownLists && (
                          <AddActionBtn
                          resourceName="Dropdown Lists"
                          addApiUrl="/dropdown-lists"
                        />
                        )}
                        
                        {isCountries && (
                          <AddActionBtn
                          resourceName="Countries"
                          addApiUrl="/countries"
                        />
                        )}
                        
                        {isDynamicOptions && (
                         <AddActionBtn
                          resourceName="Dynamic Options"
                          addApiUrl="/broker-options"
                        />
                        )}

                        {isLearningCenter && (
                          <AddActionBtn
                          resourceName="Learning Center"
                          addApiUrl="/info-sections"
                        />
                        )}
                        {isEvaluationRules && (
                          <AddActionBtn
                          resourceName="Evaluation Rules"
                          addApiUrl="/evaluation-rules2"
                        />
                        )}

                        {isChallengeMatrixHeadears && (
                          <AddActionBtn
                          resourceName="Challenge Matrix Headears"
                          addApiUrl="/challenge-matrix-headears"
                        />
                        )}

                        {isRegulators && (
                          <AddActionBtn
                            resourceName="Regulators"
                            addApiUrl="/regulators"
                          />
                        )}

                        {isSiteRebates && (
                          <AddActionBtn resourceName="Site Rebates" addApiUrl="/site-rebates" />
                        )}

                        {isIcons && (
                          <AddActionBtn resourceName="Icons" addApiUrl="/icons" />
                        )}

                        {isNewsletters && (
                          <AddActionBtn resourceName="Newsletters" addApiUrl="/newsletters" />
                        )}
                      </div>
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        )}

        {/* System Languages & Translations Section */}
        {i18nLinks.length > 0 && (
          <SidebarGroup className="group-data-[collapsible=icon]:hidden">
            <SidebarGroupLabel>
              <Globe2 className="h-4 w-4 mr-2 inline" />
              Translation Management
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {i18nLinks.map((link) => {
                  const IconComponent = iconMap[link.icon] || Languages;
                  const isActive = pathname === link.url || pathname.startsWith(link.url + '/');
                  return (
                    <SidebarMenuItem key={link.name}>
                      <SidebarMenuButton asChild className="flex-1">
                        <Link
                          href={link.url}
                          {...(link.prefetch === false ? { prefetch: false } : {})}
                          className={`flex items-center w-full rounded-md transition-all duration-200 font-medium text-sm ${
                            isActive 
                              ? 'bg-blue-100 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 hover:bg-blue-200 dark:hover:bg-blue-900/50 px-4 py-3' 
                              : 'text-gray-800 dark:text-slate-300 hover:bg-green-50 dark:hover:bg-slate-800/50 hover:text-green-600 dark:hover:text-green-400 px-3 py-2'
                          }`}
                        >
                          <IconComponent className="mr-3 h-4 w-4 flex-shrink-0" />
                          <span className="flex-1 min-w-0">{link.name}</span>
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        )}
      </SidebarContent>
      <SidebarFooter className="border-t group-data-[collapsible=icon]:hidden">
        <div className="p-4 space-y-3">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-gray-800 flex items-center justify-center">
              <Crown className="h-4 w-4 text-yellow-400" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">
                {userName}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                {roleLabel}
              </p>
            </div>
          </div>
          <div className="text-center py-2 bg-gray-100 dark:bg-gray-800 rounded-lg">
            <p className="text-xs text-gray-600 dark:text-gray-300">
              Full System Access
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            className="w-full"
            onClick={async () => {
              await logoutUser();
              window.location.href = '/en';
            }}
          >
            <LogOut className="h-4 w-4 mr-2" />
            Logout
          </Button>
        </div>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
