"use client";

import KeyOutlined from "@mui/icons-material/KeyOutlined";
import Alert from "@mui/material/Alert";
import Avatar from "@mui/material/Avatar";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Chip from "@mui/material/Chip";
import Divider from "@mui/material/Divider";
import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import ListItemAvatar from "@mui/material/ListItemAvatar";
import ListItemText from "@mui/material/ListItemText";
import Typography from "@mui/material/Typography";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { AdminApiError } from "@/lib/admin/client";
import { useMe } from "@/lib/admin/hooks";
import type { AuthConfig } from "@/lib/admin/types";
import { t } from "@/lib/i18n/kaa";
import { useAdmin } from "../AdminProviders";

const p = t.admin.profile;
const PROVIDERS = ["google", "yandex", "github"] as const;

/**
 * Profil → "Kiriw usılları": email+parol va Google/Yandex/GitHub. Ulash API'dagi `/auth/{p}/redirect?link=1` orqali,
 * qaytgach `?linked=` yoki `?link_error=` (params) natijani ko'rsatadi.
 */
export function SignInMethods({ icons = {}, params = {} }: { icons?: Partial<Record<string, string>>; params?: Record<string, string | undefined> }) {
  const { client, apiUrl } = useAdmin();
  const me = useMe();
  const queryClient = useQueryClient();
  const config = useQuery({ queryKey: ["auth-config"], queryFn: () => client.get<{ data: AuthConfig }>("/auth/config").then((r) => r.data) });
  const unlink = useMutation({
    mutationFn: (provider: string) => client.del(`/me/accounts/${provider}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["me"] }),
  });

  const user = me.data;
  if (!user) return null;
  const enabled = PROVIDERS.filter((x) => config.data?.providers.includes(x));
  const name = (x: string) => p.providerNames[x] ?? x;
  const api = apiUrl.replace(/\/+$/, "");
  const unlinkError = unlink.error instanceof AdminApiError ? unlink.error.field("provider") ?? unlink.error.message : null;

  return (
    <Card>
      <CardContent sx={{ pb: 1 }}>
        <Typography variant="h6" component="h2">{p.methods}</Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>{p.methodsLead}</Typography>
        {params.linked && <Alert severity="success" sx={{ mt: 2 }}>{p.linkedOk(name(params.linked))}</Alert>}
        {params.link_error && <Alert severity="error" sx={{ mt: 2 }}>{params.link_error === "taken" ? p.linkTaken : p.linkFailed}</Alert>}
        {unlinkError && <Alert severity="error" sx={{ mt: 2 }}>{unlinkError}</Alert>}
      </CardContent>
      <List disablePadding>
        <ListItem sx={{ pl: 2.5, py: 1.5, pr: "170px !important" }}
          secondaryAction={
            <Button component={Link} href="/dashboard/password" variant={user.has_password ? "text" : "contained"} size="small">
              {user.has_password ? p.changePassword : p.setPassword}
            </Button>
          }>
          <ListItemAvatar><Avatar sx={{ bgcolor: "primary.light", width: 36, height: 36 }}><KeyOutlined fontSize="small" /></Avatar></ListItemAvatar>
          <ListItemText primary={p.emailPassword}
            secondary={<Box component="span" sx={{ display: "flex", flexWrap: "wrap", gap: 1, alignItems: "center", mt: 0.5 }}>
              <span>{user.email}</span>
              <Chip size="small" label={user.has_password ? p.passwordSet : p.passwordMissing} color={user.has_password ? "success" : "default"} variant="outlined" />
            </Box>}
            slotProps={{ secondary: { component: "div" } }} />
        </ListItem>
        {enabled.map((x) => {
          const linked = user.providers.includes(x);
          return (
            <Box component="li" key={x} sx={{ listStyle: "none" }}>
              <Divider component="div" />
              <ListItem component="div" sx={{ pl: 2.5, py: 1.5, pr: "130px !important" }}
                secondaryAction={linked ? (
                  <Button size="small" color="inherit" disabled={unlink.isPending}
                    onClick={() => window.confirm(p.confirmUnlink(name(x))) && unlink.mutate(x)}>{p.unlink}</Button>
                ) : (
                  <Button size="small" variant="outlined" href={`${api}/auth/${x}/redirect?link=1`}>{p.link}</Button>
                )}>
                <ListItemAvatar>
                  <Avatar variant="rounded" src={icons[x]} alt="" sx={{ width: 36, height: 36, bgcolor: "#fff", border: 1, borderColor: "divider", p: 0.75, "& img": { objectFit: "contain" } }}>
                    {name(x).charAt(0)}
                  </Avatar>
                </ListItemAvatar>
                <ListItemText primary={name(x)}
                  secondary={<Chip size="small" label={linked ? p.linked : p.notLinked} color={linked ? "primary" : "default"} variant={linked ? "filled" : "outlined"} sx={{ mt: 0.5 }} />}
                  slotProps={{ secondary: { component: "div" } }} />
              </ListItem>
            </Box>
          );
        })}
      </List>
    </Card>
  );
}
