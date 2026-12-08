'use client'

import Link from 'next/link'
import Image from 'next/image'
import LocalizedLink from '@/components/LocalizedLink'
import { useTheme } from 'next-themes'
import { useCallback, useEffect, useRef, useState } from 'react'
import { IoIosArrowForward } from 'react-icons/io'
import { motion } from 'framer-motion'

import { cn } from '@/lib/utils'
import { navItems } from '@/lib/content'
import { useMounted, useWindowSize } from '@/lib/hooks'
import { useTranslation } from "@/providers/translations";
import { ForexBrokersMenu } from './ForexBrokersMenu';
import { NewsletterMenuItem } from './NewsletterMenuItem';
export const CustomDesktopMenuBar = () => {
  const { t } = useTranslation("navbar");
  const { resolvedTheme } = useTheme();
  const { width } = useWindowSize();
  const mounted = useMounted();

  const [openedMenu, setOpenedMenu] = useState<string | number | null>(null);
  const [openedSubMenu, setOpenedSubMenu] = useState<string | number | null>(null);
  const [openedBrokerList, setOpenedBrokerList] = useState<string | null>(null);
  const [openedLinkSubMenu, setOpenedLinkSubMenu] = useState<string | null>(null);
  const [newsletterDialogOpen, setNewsletterDialogOpen] = useState(false);

  const submenuRefs = useRef<Record<number | string, HTMLDivElement | null>>({});
  const [submenuPositions, setSubMenuPositions] = useState<Record<number | string, string>>({});
  const [isSubMenuRepositioned, setIsSubMenuRepositioned] = useState<Record<string | number, boolean>>({});

  const handleOpenMenu = (menuId: string | number) => {
    if (openedMenu !== menuId) {
      setOpenedSubMenu(null);
      setOpenedBrokerList(null);
      setOpenedLinkSubMenu(null);
    }
    setOpenedMenu(menuId);
  }

  const handleCloseMenu = () => {
    setOpenedMenu(null);
    setOpenedSubMenu(null);
    setOpenedBrokerList(null);
    setOpenedLinkSubMenu(null);
  }

  const handleOpenSubMenu = (subMenuId: string | number) => {
    setOpenedSubMenu(subMenuId);
    setOpenedBrokerList(null);
    setOpenedLinkSubMenu(null);
  }

  const handleCloseSubMenu = () => {
    if (newsletterDialogOpen) return;
    setOpenedSubMenu(null);
    setOpenedBrokerList(null);
    setOpenedLinkSubMenu(null);
  }

  useEffect(() => {
    if (openedMenu === null) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (newsletterDialogOpen) return;
      const target = event.target;
      if (target instanceof Element && !target.closest('[data-menu-item], [data-menu-button]')) {
        setOpenedMenu(null);
        setOpenedSubMenu(null);
        setOpenedBrokerList(null);
        setOpenedLinkSubMenu(null);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpenedMenu(null);
        setOpenedSubMenu(null);
        setOpenedBrokerList(null);
        setOpenedLinkSubMenu(null);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [openedMenu, newsletterDialogOpen]);

  const adjustSubMenuPosition = useCallback((subMenuId: string | number) => {
    const submenu = submenuRefs.current[subMenuId];
    if (submenu) {
      const rect = submenu.getBoundingClientRect();

      if (isSubMenuRepositioned[subMenuId]) {
        if (width && width - rect.right > 400) {
          setSubMenuPositions((prev) => {
            if (!prev[subMenuId]) return prev;
            return { ...prev, [subMenuId]: '' };
          });
        }
      }

      if (width && rect.right + 20 > width) {
        const left = `-${rect.width}px`;
        setSubMenuPositions((prev) => {
          if (prev[subMenuId] === left) return prev;
          return { ...prev, [subMenuId]: left };
        });

        setIsSubMenuRepositioned((prev) => {
          if (prev[subMenuId]) return prev;
          return { ...prev, [subMenuId]: true };
        });
      }
    }
  }, [isSubMenuRepositioned, width]);

  useEffect(() => {
    if (openedSubMenu === null) return;

    let frameId: number | null = null;
    const schedulePositionAdjustment = () => {
      if (frameId !== null) {
        window.cancelAnimationFrame(frameId);
      }

      frameId = window.requestAnimationFrame(() => {
        frameId = null;
        adjustSubMenuPosition(openedSubMenu);
      });
    };

    schedulePositionAdjustment();
    window.addEventListener('resize', schedulePositionAdjustment);
    return () => {
      if (frameId !== null) {
        window.cancelAnimationFrame(frameId);
      }
      window.removeEventListener('resize', schedulePositionAdjustment);
    };
  }, [adjustSubMenuPosition, openedSubMenu]);

  if (!mounted) return null;

  return (
    <div className="hidden lg:flex items-center justify-start gap-3 bg-white-300 dark:bg-white/5 backdrop-blur-xs rounded-xl p-3.75 mt-5">
      {navItems.map((item) => (
        <div key={item.id}>
          {(item.lightIcon || item.darkIcon) ? (
            <Link href={item.href || '#'} onMouseEnter={() => handleCloseMenu()}>
              <Image
                src={resolvedTheme === "light" ? item.lightIcon! : item.darkIcon!}
                alt={t(item.name)}
                className='object-cover hover:scale-110 hover:-rotate-4 transition-all duration-300'
                width={25}
                height={25}
              />
            </Link>
          ) : item.localized && item.href ? (
            <LocalizedLink
              routeKey={item.href}
              onNavigate={handleCloseMenu}
              className="block rounded-sm px-2.5 py-1 transition-colors duration-200 hover:bg-green-700 hover:text-white"
            >
              {t(item.name)}
            </LocalizedLink>
          ) : item.href ? (
            <Link href={item.href || '#'} onMouseEnter={() => handleCloseMenu()}>
              <span className='block hover:text-white hover:bg-green-700 px-2.5 py-1 rounded-sm transition-colors duration-200'>{t(item.name)}</span>
            </Link>
          ) : (
            <div className='relative'>
              <button
                type="button"
                onMouseEnter={() => handleOpenMenu(item.id)}
                onClick={() => handleOpenMenu(item.id)}
                aria-expanded={openedMenu === item.id}
                className={cn(
                  'hover:text-white hover:bg-green-700 px-2.5 py-1 rounded-sm transition-colors duration-200',
                  openedMenu === item.id ? "bg-green-700 text-white" : ""
                )}
                data-menu-button
              >
                {t(item.name)}
              </button>
              {openedMenu === item.id && item.subItems && (
                <Image
                  src="/assets/icons/brokers-menu-pointer.svg"
                  alt=""
                  width={16}
                  height={13}
                  className="absolute left-1/2 top-[42.5px] z-[51] h-[13.4685px] w-[16.4615px] -translate-x-1/2"
                />
              )}
              {openedMenu === item.id && item.subItems && (
                <motion.div
                  initial={{ opacity: 0.5 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0.5 }}
                  transition={{ duration: 0.25, type: "tween", ease: "easeInOut" }}
                  className={cn(
                    'hidden lg:block absolute top-14 z-50 w-max min-w-[12rem] rounded-md bg-white-500 dark:bg-dark-gray-100 p-2.5',
                    item.name === 'rebates' && 'min-w-[214px] p-6 text-[#0c110f] shadow-[0_4px_28px_rgba(196,196,196,0.35)] dark:text-white dark:shadow-[0_4px_28px_rgba(0,0,0,0.44)]',
                  )}
                  onClick={(e) => e.stopPropagation()}
                  data-menu-item
                >
                  {item.subItems.map((subItem) => (
                    <div key={subItem.id}>
                      {subItem.sectionHeading ? (
                        <p className="px-2.5 pb-1 pt-3 text-xs font-semibold uppercase tracking-wide text-black/50 first:pt-0 dark:text-white/50">{t(subItem.name)}</p>
                      ) : subItem.brokerList ? (
                        <ForexBrokersMenu
                          brokerType={subItem.brokerList}
                          open={openedSubMenu === subItem.id}
                          onOpenChange={(open) => setOpenedSubMenu(open ? subItem.id : null)}
                        />
                      ) : subItem.linksList ? (
                        <div className='relative' onMouseLeave={handleCloseSubMenu}>
                          <button
                            className={cn(
                              "w-full flex items-center rounded-sm py-1.5 text-sm outline-none px-2.5 hover:bg-green-700",
                              openedSubMenu === subItem.id ? "bg-green-700 text-white" : ""
                            )}
                            onMouseEnter={() => handleOpenSubMenu(subItem.id)}
                            onClick={() => handleOpenSubMenu(subItem.id)}
                          >
                            {t(subItem.name)}
                            <IoIosArrowForward className='ml-auto h-4 w-4' />
                          </button>
                          {openedSubMenu === subItem.id && (
                            <motion.div
                              initial={{ opacity: 0, y: 5 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, y: 5 }}
                              transition={{ duration: 0.25, delay: 0.05, type: "tween", ease: "easeInOut" }}
                              style={{ left: submenuPositions[subItem.id] || '' }}
                              ref={el => { submenuRefs.current[subItem.id] = el }}
                              className='absolute top-0 left-full z-50 w-full min-w-[13rem] rounded-md bg-white-500 dark:bg-dark-gray-100 p-4'
                            >
                                <p className="font-bold text-base text-black dark:text-white pb-2 whitespace-nowrap">{t(subItem.name)}</p>
                              <div className="flex flex-col">
                                {subItem.linksList.map((link) => (
                                  link.linksList ? (
                                    <div key={link.id}>
                                      <button
                                        type="button"
                                        onMouseEnter={() => setOpenedLinkSubMenu(link.id)}
                                        onClick={() => setOpenedLinkSubMenu(openedLinkSubMenu === link.id ? null : link.id)}
                                        className="flex w-full items-center justify-between rounded-sm px-2.5 py-1.5 text-left text-sm font-medium hover:bg-green-700 hover:text-white"
                                      >
                                        {t(link.name)}<IoIosArrowForward className="size-4" />
                                      </button>
                                      {openedLinkSubMenu === link.id && (
                                        <div className="ml-3 flex flex-col border-l pl-2">
                                          {link.linksList.map((nestedLink) => (
                                            <Link key={nestedLink.id} href={nestedLink.href} target={nestedLink.external ? "_blank" : "_self"} rel={nestedLink.external ? "noopener noreferrer" : ""} className="rounded-sm px-2.5 py-1.5 text-sm hover:bg-green-700 hover:text-white">
                                              {t(nestedLink.name)}
                                            </Link>
                                          ))}
                                        </div>
                                      )}
                                    </div>
                                  ) : link.action === 'newsletter' ? (
                                    <NewsletterMenuItem
                                      key={link.id}
                                      label={t(link.name)}
                                      onDialogOpenChange={setNewsletterDialogOpen}
                                      className="w-full rounded-sm px-2.5 py-1.5 text-left text-sm font-medium hover:bg-green-700 hover:text-white"
                                    />
                                  ) : link.brokerList ? (
                                    <ForexBrokersMenu
                                      key={link.id}
                                      brokerType={link.brokerList}
                                      open={openedBrokerList === link.id}
                                      onOpenChange={(open) => setOpenedBrokerList(open ? link.id : null)}
                                    />
                                  ) : !link.external && link.href?.startsWith('/') && !link.href.startsWith('//') ? (
                                    <LocalizedLink
                                      key={link.id}
                                      routeKey={link.href}
                                      onNavigate={handleCloseMenu}
                                      className='text-sm font-medium dark:text-white/80 hover:text-white hover:bg-green-700 rounded-sm px-2.5 py-1.5'
                                    >
                                      {t(link.name)}
                                    </LocalizedLink>
                                  ) : (
                                    <Link
                                      key={link.id}
                                      href={link.href || '#'}
                                      target={link.external ? '_blank' : '_self'}
                                      rel={link.external ? 'noopener noreferrer' : ''}
                                      className='text-sm font-medium dark:text-white/80 hover:text-white hover:bg-green-700 rounded-sm px-2.5 py-1.5'
                                    >
                                      {t(link.name)}
                                    </Link>
                                  )
                                ))}
                              </div>
                            </motion.div>
                          )}
                        </div>
                      ) : subItem.itemsList ? (
                        <div className='relative' onMouseLeave={handleCloseSubMenu}>
                          <button
                            className={cn(
                              "w-full flex items-center rounded-sm py-1.5 text-sm outline-none px-2.5 hover:bg-green-700",
                              openedSubMenu === subItem.id ? "bg-green-700 text-white" : ""
                            )}
                            onMouseEnter={() => handleOpenSubMenu(subItem.id)}
                          >
                            {t(subItem.name)}
                            <IoIosArrowForward className='ml-auto h-4 w-4' />
                          </button>
                          {openedSubMenu === subItem.id && (
                            <motion.div
                              initial={{ opacity: 0, y: 5 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, y: 5 }}
                              transition={{ duration: 0.2, delay: 0.05, type: "tween", ease: "easeInOut" }}
                              className='absolute pl-4 pr-2.5 py-4 left-full top-0 mb-3 grid grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-1.5 xl:gap-4 w-max bg-white-500 dark:bg-dark-gray-100 max-h-[550px] overflow-y-auto'
                            >
                              {subItem.itemsList.map((item) => (
                                <ul key={item.id} className="">
                                  <li className="flex items-center justify-between gap-3 transition-all duration-300 hover:bg-black/5 dark:hover:bg-white/5 rounded-md p-2">
                                    <Link href={item.href || '#'} target='_blank' className="cursor-pointer flex items-center gap-2">
                                      <Image
                                        src={item.brokerLogo}
                                        alt={item.brokerName}
                                        className='object-cover w-8 h-8 rounded-full'
                                        width={32}
                                        height={32}
                                      />
                                      <span className='text-black dark:text-white text-sm font-medium capitalize'>{item.brokerName}</span>
                                    </Link>
                                  </li>
                                </ul>
                              ))}
                            </motion.div>
                          )}
                        </div>
                      ) : subItem.localized && subItem.href ? (
                        <LocalizedLink
                          routeKey={subItem.href}
                          onNavigate={handleCloseMenu}
                          className="w-full flex items-center rounded-sm py-1.5 px-2.5 text-sm outline-none hover:bg-green-700 hover:text-white"
                        >
                          {t(subItem.translationKey ?? subItem.name)}
                        </LocalizedLink>
                      ) : subItem.localized && subItem.href ? (
                        <LocalizedLink routeKey={subItem.href} className="block rounded-sm px-2.5 py-1.5 text-sm font-medium hover:bg-green-700 hover:text-white">{t(subItem.name)}</LocalizedLink>
                      ) : subItem.href ? (
                        <Link
                          href={subItem.href || '#'}
                          target={subItem.external ? '_blank' : '_self'}
                          rel={subItem.external ? 'noopener noreferrer' : ''}
                          className="w-full flex items-center rounded-sm py-1.5 px-2.5 text-sm outline-none hover:bg-green-700 hover:text-white"
                        >
                          {t(subItem.name)}
                        </Link>
                      ) : (
                        <span className="block cursor-default rounded-sm px-2.5 py-1.5 text-sm font-medium text-black/50 dark:text-white/50">{t(subItem.name)}</span>
                      )}
                    </div>
                  ))}
                </motion.div>
              )}
            </div>
          )}
        </div>
      ))}
    </div>
  )
}
