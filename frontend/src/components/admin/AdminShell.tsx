"use client";

import LogoutOutlined from "@mui/icons-material/LogoutOutlined";
import MenuOutlined from "@mui/icons-material/MenuOutlined";
import OpenInNewOutlined from "@mui/icons-material/OpenInNewOutlined";
import Alert from "@mui/material/Alert";
import AppBar from "@mui/material/AppBar";
import Avatar from "@mui/material/Avatar";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import CircularProgress from "@mui/material/CircularProgress";
import Divider from "@mui/material/Divider";
import Drawer from "@mui/material/Drawer";
import IconButton from "@mui/material/IconButton";
import List from "@mui/material/List";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import ListSubheader from "@mui/material/ListSubheader";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import Toolbar from "@mui/material/Toolbar";
import Typography from "@mui/material/Typography";
import { useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { initials } from "@/lib/display";
import { AdminApiError } from "@/lib/admin/client";
import { useMe } from "@/lib/admin/hooks";
import type { Staff } from "@/lib/admin/types";
import { t } from "@/lib/i18n/kaa";
import { paths } from "@/lib/paths";
import { useAdmin } from "./AdminProviders";
import { adminNav } from "./nav";
import { NAV_ICONS } from "./NavIcons";
import { PANEL } from "./theme";

const DRAWER = 264;

/** Panel qobig'i: kirish tekshiruvi, to'q chap menyu (mobil'da ochiladigan), yuqori panel va foydalanuvchi menyusi. */
export function AdminShell({ children }: { children: React.ReactNode }) {
  const { client } = useAdmin();
  const me = useMe();
  const router = useRouter();
  const pathname = usePathname();
  const queryClient = useQueryClient();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null);

  const unauthenticated = me.error instanceof AdminApiError && (me.error.status === 401 || me.error.status === 403);
  const mustChange = me.data?.must_change_password && pathname !== "/dashboard/password";

  useEffect(() => {
    // 403 — hisob bloklangan (EnsureStaffIsActive): login sahifasi sababini ko'rsatadi.
    if (unauthenticated) router.replace((me.error as AdminApiError).status === 403 ? `${paths.login()}?error=banned` : `${paths.login()}?next=${encodeURIComponent(pathname)}`);
    else if (mustChange) router.replace("/dashboard/password");
  }, [unauthenticated, mustChange, router, me.error, pathname]);

  if (me.isPending || unauthenticated || mustChange) {
    return <Box sx={{ display: "grid", placeItems: "center", minHeight: "60vh" }}><CircularProgress aria-label={t.admin.loading} /></Box>;
  }
  if (me.isError || !me.data) {
    return <Box sx={{ p: 5 }}><Alert severity="error">{me.error?.message ?? t.auth.generic}</Alert></Box>;
  }

  const user = me.data;
  const logout = async () => {
    setMenuAnchor(null);
    await client.post("/logout").catch(() => null);
    queryClient.clear();
    router.replace(paths.login());
  };

  const nav = <SideNav user={user} pathname={pathname} onNavigate={() => setMobileOpen(false)} />;

  return (
    <Box sx={{ display: "flex", minHeight: "100vh", bgcolor: "background.default" }}>
      <AppBar position="fixed" color="inherit" elevation={0}
        sx={{ width: { md: `calc(100% - ${DRAWER}px)` }, ml: { md: `${DRAWER}px` }, bgcolor: "#fff", borderBottom: 1, borderColor: "divider" }}>
        <Toolbar sx={{ gap: 1 }}>
          <IconButton edge="start" onClick={() => setMobileOpen(true)} sx={{ display: { md: "none" } }} aria-label={t.admin.openMenu}>
            <MenuOutlined />
          </IconButton>
          <Box sx={{ flex: 1 }} />
          <Button component={Link} href="/" color="inherit" size="small" endIcon={<OpenInNewOutlined fontSize="small" />} sx={{ color: "text.secondary" }}>
            {t.admin.backToSite}
          </Button>
          <Button onClick={(e) => setMenuAnchor(e.currentTarget)} color="inherit" sx={{ gap: 1.25, pl: 1, borderRadius: 99 }} aria-haspopup="menu">
            <Avatar sx={{ width: 32, height: 32, fontSize: 13, bgcolor: PANEL.accentSoft, color: PANEL.accentDark }}>
              {initials(user.name)}
            </Avatar>
            <Box sx={{ textAlign: "left", display: { xs: "none", sm: "block" }, lineHeight: 1.2 }}>
              <Typography variant="body2" component="span" sx={{ display: "block", fontWeight: 600 }}>{user.name}</Typography>
              <Typography variant="caption" component="span" sx={{ display: "block", color: "text.secondary" }}>{t.admin.roles[user.role]}</Typography>
            </Box>
          </Button>
          <Menu anchorEl={menuAnchor} open={Boolean(menuAnchor)} onClose={() => setMenuAnchor(null)}
            anchorOrigin={{ vertical: "bottom", horizontal: "right" }} transformOrigin={{ vertical: "top", horizontal: "right" }}>
            <MenuItem component={Link} href="/dashboard/profile" onClick={() => setMenuAnchor(null)}>{t.admin.nav.profile}</MenuItem>
            <Divider />
            <MenuItem onClick={logout}><LogoutOutlined fontSize="small" sx={{ mr: 1.5 }} />{t.admin.logout}</MenuItem>
          </Menu>
        </Toolbar>
      </AppBar>

      <Box component="nav" aria-label={t.admin.title} sx={{ width: { md: DRAWER }, flexShrink: { md: 0 } }}>
        <Drawer variant="temporary" open={mobileOpen} onClose={() => setMobileOpen(false)} ModalProps={{ keepMounted: true }}
          sx={{ display: { xs: "block", md: "none" }, "& .MuiDrawer-paper": { width: DRAWER, bgcolor: PANEL.sidebar, border: 0 } }}>
          {nav}
        </Drawer>
        <Drawer variant="permanent" open
          sx={{ display: { xs: "none", md: "block" }, "& .MuiDrawer-paper": { width: DRAWER, bgcolor: PANEL.sidebar, border: 0 } }}>
          {nav}
        </Drawer>
      </Box>

      <Box component="main" sx={{ flexGrow: 1, minWidth: 0, width: { md: `calc(100% - ${DRAWER}px)` } }}>
        <Toolbar />
        <Box sx={{ px: { xs: 2, sm: 3, lg: 4 }, py: { xs: 2.5, sm: 3.5 }, maxWidth: 1400 }}>{children}</Box>
      </Box>
    </Box>
  );
}

function SideNav({ user, pathname, onNavigate }: { user: Staff; pathname: string; onNavigate: () => void }) {
  return (
    <Box sx={{ color: PANEL.sidebarText, pb: 3 }}>
      <Toolbar sx={{ gap: 1.25 }}>
        <Box component={Link} href="/dashboard" sx={{ display: "flex", alignItems: "center", gap: 1.25, color: "#fff", textDecoration: "none" }}>
          <Box aria-hidden sx={{ display: "grid", placeItems: "center", width: 32, height: 32, borderRadius: 2, bgcolor: PANEL.accent, fontFamily: "var(--font-mono)", fontSize: 14, fontWeight: 700 }}>{"{ }"}</Box>
          <Typography variant="h6" component="span" sx={{ fontWeight: 800, letterSpacing: "-0.01em" }}>{t.site.name}</Typography>
        </Box>
      </Toolbar>
      {adminNav(user.role).map((group) => (
        <List key={group.label} dense disablePadding
          subheader={<ListSubheader disableSticky sx={{ bgcolor: "transparent", color: PANEL.sidebarMuted, lineHeight: "32px", mt: 1.5, fontWeight: 600 }}>{group.label}</ListSubheader>}>
          {group.items.map((item) => {
            const active = item.href === "/dashboard" ? pathname === "/dashboard" : pathname.startsWith(item.href);
            const Icon = NAV_ICONS[item.icon];
            return (
              <ListItemButton key={item.href} component={Link} href={item.href} selected={active} aria-current={active ? "page" : undefined} onClick={onNavigate}
                sx={{
                  mx: 1.25, my: 0.25, borderRadius: 2, color: "inherit",
                  "&:hover": { bgcolor: "rgba(255,255,255,0.06)" },
                  "&.Mui-selected, &.Mui-selected:hover": { bgcolor: PANEL.accent, color: "#fff" },
                }}>
                <ListItemIcon sx={{ minWidth: 36, color: "inherit", opacity: active ? 1 : 0.8 }}><Icon fontSize="small" /></ListItemIcon>
                <ListItemText primary={item.label} slotProps={{ primary: { sx: { fontSize: 14, fontWeight: active ? 600 : 500 } } }} />
              </ListItemButton>
            );
          })}
        </List>
      ))}
    </Box>
  );
}
