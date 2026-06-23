import { useState, useMemo, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Button, InputGroup, Checkbox, toast } from "@heroui/react";
import { useQueryClient } from "@tanstack/react-query";
import { cn } from "@/utils/cn";
import AdminSidebar from "./components/AdminSidebar";
import UserPanel, { RoleBadge, StatusBadge } from "./components/UserPanel";
import InviteModal from "./components/InviteModal";
import ConfirmModal from "./components/ConfirmModal";
import { ROLE_STYLE, getInitials } from "./mock";
import type { AdminUserItem, ActionType } from "./mock";
import { formatRelativeDate, formatShortDate } from "@/helpers/date";
import {
  useAdminUsersQuery,
  useSuspendUserMutation,
  useActivateUserMutation,
  useDeleteUserMutation,
  useSendResetLinkMutation,
} from "@/services/admin-users.service";

const SELECT_BG_IMG =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='6'%3E%3Cpath d='M1 1l4 4 4-4' stroke='%238A8D96' stroke-width='1.5' fill='none' stroke-linecap='round'/%3E%3C/svg%3E\")";

interface ConfirmState {
  title: string;
  description: string;
  confirmLabel: string;
  danger: boolean;
  type: ActionType;
  targets: AdminUserItem[];
}

export default function AdminUsers() {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const { data: fetchedUsers = [], isLoading, isError } = useAdminUsersQuery();
  const [users, setUsers] = useState<AdminUserItem[]>([]);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("All Roles");
  const [statusFilter, setStatusFilter] = useState("All Statuses");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [panelUser, setPanelUser] = useState<AdminUserItem | null>(null);
  const [showInvite, setShowInvite] = useState(false);
  const [confirm, setConfirm] = useState<ConfirmState | null>(null);
  const [resetSuccess, setResetSuccess] = useState(false);

  useEffect(() => {
    setUsers(fetchedUsers);
  }, [fetchedUsers]);

  const suspendMutation = useSuspendUserMutation({
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin", "users"] }),
  });
  const activateMutation = useActivateUserMutation({
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin", "users"] }),
  });
  const deleteMutation = useDeleteUserMutation({
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["admin", "users"] }),
  });
  const sendResetLinkMutation = useSendResetLinkMutation({
    onSuccess: (_data, userId) => {
      setResetSuccess(true);
      const email = users.find((u) => u.id === userId)?.email;
      toast.success(
        t("adminUsers.toast.resetLinkSent", {
          email: email ?? t("adminUsers.toast.resetLinkFallback"),
        }),
      );
    },
  });

  /* ── Derived state ── */
  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return users.filter((u) => {
      if (
        q &&
        !u.name.toLowerCase().includes(q) &&
        !u.email.toLowerCase().includes(q)
      )
        return false;
      if (roleFilter !== "All Roles" && u.role !== roleFilter) return false;
      if (statusFilter !== "All Statuses" && u.status !== statusFilter)
        return false;
      return true;
    });
  }, [users, search, roleFilter, statusFilter]);

  const total = users.length;
  const active = users.filter((u) => u.status === "Active").length;
  const suspended = users.filter((u) => u.status === "Suspended").length;
  const students = users.filter((u) => u.role === "Student").length;
  const teachers = users.filter((u) => u.role === "Teacher").length;

  /* ── Selection ── */
  const visibleSelected = filtered.filter((u) => selected.has(u.id));
  const allOn =
    filtered.length > 0 && visibleSelected.length === filtered.length;
  const someOn = visibleSelected.length > 0 && !allOn;

  function toggleAll() {
    setSelected((s) => {
      const n = new Set(s);
      if (allOn) filtered.forEach((u) => n.delete(u.id));
      else filtered.forEach((u) => n.add(u.id));
      return n;
    });
  }

  function toggleOne(id: string) {
    setSelected((s) => {
      const n = new Set(s);
      n.has(id) ? n.delete(id) : n.add(id);
      return n;
    });
  }

  /* ── Actions ── */
  function openConfirm(type: ActionType, targets: AdminUserItem[]) {
    const isPlural = targets.length > 1;
    const label = isPlural
      ? t("adminUsers.confirm.targetUsers", { count: targets.length })
      : (targets[0]?.name ?? "");
    const configs: Record<
      ActionType,
      Omit<ConfirmState, "type" | "targets">
    > = {
      "reset-password": {
        title: t("adminUsers.confirm.resetPassword.title"),
        description: t("adminUsers.confirm.resetPassword.description", {
          email: targets[0]?.email,
        }),
        confirmLabel: t("adminUsers.confirm.resetPassword.confirmLabel"),
        danger: false,
      },
      suspend: {
        title: t("adminUsers.confirm.suspend.title", { label }),
        description: isPlural
          ? t("adminUsers.confirm.suspend.descriptionMany")
          : t("adminUsers.confirm.suspend.descriptionOne"),
        confirmLabel: t("adminUsers.confirm.suspend.confirmLabel"),
        danger: true,
      },
      activate: {
        title: t("adminUsers.confirm.activate.title", { label }),
        description: isPlural
          ? t("adminUsers.confirm.activate.descriptionMany")
          : t("adminUsers.confirm.activate.descriptionOne"),
        confirmLabel: t("adminUsers.confirm.activate.confirmLabel"),
        danger: false,
      },
      delete: {
        title: t("adminUsers.confirm.delete.title", { label }),
        description: isPlural
          ? t("adminUsers.confirm.delete.descriptionMany")
          : t("adminUsers.confirm.delete.descriptionOne"),
        confirmLabel: isPlural
          ? t("adminUsers.confirm.delete.confirmLabelMany")
          : t("adminUsers.confirm.delete.confirmLabelOne"),
        danger: true,
      },
    };
    setConfirm({ ...configs[type], type, targets });
  }

  function executeConfirm() {
    if (!confirm) return;
    const ids = new Set(confirm.targets.map((u) => u.id));

    if (confirm.type === "reset-password") {
      const target = confirm.targets[0];
      if (target) sendResetLinkMutation.mutate(target.id);
      return;
    }

    if (confirm.type === "delete") {
      confirm.targets.forEach((u) => deleteMutation.mutate(u.id));
      setUsers((prev) => prev.filter((x) => !ids.has(x.id)));
      if (panelUser && ids.has(panelUser.id)) setPanelUser(null);
    } else if (confirm.type === "suspend") {
      confirm.targets.forEach((u) => suspendMutation.mutate(u.id));
      setUsers((prev) =>
        prev.map((x) => (ids.has(x.id) ? { ...x, status: "Suspended" } : x)),
      );
    } else if (confirm.type === "activate") {
      confirm.targets.forEach((u) => activateMutation.mutate(u.id));
      setUsers((prev) =>
        prev.map((x) => (ids.has(x.id) ? { ...x, status: "Active" } : x)),
      );
    }

    setSelected((s) => {
      const n = new Set(s);
      ids.forEach((id) => n.delete(id));
      return n;
    });
    setConfirm(null);
  }

  const livePanel = panelUser
    ? (users.find((u) => u.id === panelUser.id) ?? null)
    : null;

  return (
    <div
      className={cn(
        "flex fixed inset-0 overflow-hidden",
        isLoading && "opacity-60 pointer-events-none",
      )}
      style={{ fontFamily: "'Inter', -apple-system, sans-serif" }}
    >
      <AdminSidebar />

      <main className="flex-1 h-screen overflow-hidden bg-[#F2F3F5]">
        <div className="h-full overflow-hidden p-9 flex flex-col gap-6">
          {isError && (
            <div className="px-4 py-3 rounded-xl text-[13px] text-[#EF4444] bg-[rgba(239,68,68,0.07)] border border-[rgba(239,68,68,0.2)]">
              {t("adminUsers.loadError")}
            </div>
          )}
          {/* Page header */}
          <div className="flex items-start justify-between">
            <div>
              <h1
                className="font-bold text-[24px] tracking-[-0.5px] text-[#111218] mb-[3px]"
                style={{ fontFamily: "'Work Sans', sans-serif" }}
              >
                {t("adminUsers.title")}
              </h1>
              <p className="text-[13px] text-[#8A8D96]">
                {t("adminUsers.subtitle")}
              </p>
            </div>
            <Button
              onPress={() => setShowInvite(true)}
              className="h-[38px] px-[18px] text-white rounded-[10px] text-[13.5px] font-semibold flex items-center gap-[7px] bg-[#0485F7] shadow-[0_2px_8px_rgba(4,133,247,0.28)]"
            >
              <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
                <path
                  d="M6.5 1.5v10M1.5 6.5h10"
                  stroke="white"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
              </svg>
              {t("adminUsers.actions.invite")}
            </Button>
          </div>

          {/* Metrics */}
          <div className="grid grid-cols-4 gap-4">
            <MetricCard
              label={t("adminUsers.stats.totalUsers")}
              value={total}
              footer={t("adminUsers.stats.suspendedCount", { count: suspended })}
              iconBg="rgba(4,133,247,0.08)"
              icon={
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <circle
                    cx="5.8"
                    cy="5"
                    r="2.4"
                    stroke="#0485F7"
                    strokeWidth="1.3"
                  />
                  <path
                    d="M1 14c0-2.6 2.2-4.6 4.8-4.6S10.6 11.4 10.6 14"
                    stroke="#0485F7"
                    strokeWidth="1.3"
                    strokeLinecap="round"
                  />
                  <circle
                    cx="11.5"
                    cy="5"
                    r="1.9"
                    stroke="#0485F7"
                    strokeWidth="1.3"
                  />
                  <path
                    d="M11 10.5a4.1 4.1 0 0 1 3 3.7"
                    stroke="#0485F7"
                    strokeWidth="1.3"
                    strokeLinecap="round"
                  />
                </svg>
              }
            />
            <MetricCard
              label={t("adminUsers.stats.active")}
              value={active}
              footer={t("adminUsers.stats.percentOfTotal", {
                percent: Math.round((active / total) * 100),
              })}
              iconBg="rgba(0,188,125,0.08)"
              icon={
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <circle
                    cx="8"
                    cy="8"
                    r="6"
                    stroke="#00BC7D"
                    strokeWidth="1.3"
                  />
                  <path
                    d="M5 8l2 2 4-4"
                    stroke="#00BC7D"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              }
            />
            <MetricCard
              label={t("adminUsers.stats.students")}
              value={students}
              footer={t("adminUsers.stats.teachersCount", { count: teachers })}
              iconBg="rgba(139,92,246,0.08)"
              icon={
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <path
                    d="M8 2L1.5 5.5 8 9l6.5-3.5L8 2z"
                    stroke="#8B5CF6"
                    strokeWidth="1.3"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M1.5 9l6.5 3.5L14.5 9"
                    stroke="#8B5CF6"
                    strokeWidth="1.3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              }
            />
            <MetricCard
              label={t("adminUsers.stats.suspended")}
              value={suspended}
              footer={
                suspended === 0
                  ? t("adminUsers.stats.allClear")
                  : t("adminUsers.stats.requireAttention")
              }
              iconBg="rgba(239,68,68,0.07)"
              icon={
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <circle
                    cx="8"
                    cy="8"
                    r="6"
                    stroke="#EF4444"
                    strokeWidth="1.3"
                  />
                  <path
                    d="M5.5 5.5l5 5M10.5 5.5l-5 5"
                    stroke="#EF4444"
                    strokeWidth="1.4"
                    strokeLinecap="round"
                  />
                </svg>
              }
            />
          </div>

          {/* Table card */}
          <div className="bg-white rounded-2xl shadow-[0_1px_3px_rgba(0,0,0,0.04),0_4px_18px_rgba(0,0,0,0.06)] flex flex-col overflow-hidden flex-1 min-h-0">
            {/* Toolbar */}
            <div className="flex items-center gap-[10px] flex-wrap py-[18px] px-[22px] border-b border-[#E4E5E9]">
              <div className="relative flex-1 min-w-[180px] max-w-[300px]">
                <span className="absolute left-[10px] top-1/2 -translate-y-1/2 text-[#8A8D96] pointer-events-none">
                  <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
                    <circle
                      cx="5.5"
                      cy="5.5"
                      r="4"
                      stroke="currentColor"
                      strokeWidth="1.3"
                    />
                    <path
                      d="M9 9l2.5 2.5"
                      stroke="currentColor"
                      strokeWidth="1.4"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>
                <InputGroup className="w-full">
                  <InputGroup.Input
                    placeholder={t("adminUsers.toolbar.searchPlaceholder")}
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="h-[34px] pl-[32px] pr-3 border-[1.5px] border-[#E4E5E9] rounded-[9px] text-[13px] text-[#111218] placeholder:text-[#8A8D96] bg-[#F2F3F5] outline-none focus:border-[#0485F7] focus:bg-white transition-colors"
                  />
                </InputGroup>
              </div>

              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                className="h-[34px] pr-[28px] pl-[11px] rounded-[9px] border-[1.5px] border-[#E4E5E9] bg-[#F2F3F5] text-[12.5px] font-medium text-[#5C5E64] cursor-pointer appearance-none outline-none bg-no-repeat bg-[right_9px_center] transition-[border-color] duration-150 focus:border-[#0485F7]"
                style={{ backgroundImage: SELECT_BG_IMG }}
              >
                <option value="All Roles">{t("adminUsers.filters.allRoles")}</option>
                <option value="Student">{t("adminUsers.role.student")}</option>
                <option value="Teacher">{t("adminUsers.role.teacher")}</option>
                <option value="Admin">{t("adminUsers.role.admin")}</option>
              </select>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="h-[34px] pr-[28px] pl-[11px] rounded-[9px] border-[1.5px] border-[#E4E5E9] bg-[#F2F3F5] text-[12.5px] font-medium text-[#5C5E64] cursor-pointer appearance-none outline-none bg-no-repeat bg-[right_9px_center] transition-[border-color] duration-150 focus:border-[#0485F7]"
                style={{ backgroundImage: SELECT_BG_IMG }}
              >
                <option value="All Statuses">{t("adminUsers.filters.allStatuses")}</option>
                <option value="Active">{t("adminUsers.status.active")}</option>
                <option value="Suspended">{t("adminUsers.status.suspended")}</option>
              </select>
            </div>

            {/* Bulk bar */}
            {visibleSelected.length > 0 && (
              <div className="flex items-center gap-[10px] py-[11px] px-[22px] border-b border-[rgba(4,133,247,0.14)] bg-[rgba(4,133,247,0.045)]">
                <span className="text-[13px] font-semibold text-[#0485F7]">
                  {t("adminUsers.selection.selectedCount", {
                    count: visibleSelected.length,
                  })}
                </span>
                <button
                  onClick={() =>
                    openConfirm(
                      "suspend",
                      users.filter((u) => selected.has(u.id)),
                    )
                  }
                  className="h-7 px-[13px] rounded-[7px] text-[12px] font-medium cursor-pointer text-[#D97706] border-[1.5px] border-[rgba(245,158,11,0.28)] bg-[rgba(245,158,11,0.06)] transition-all duration-[140ms] hover:bg-[rgba(245,158,11,0.12)] hover:border-[rgba(245,158,11,0.5)]"
                >
                  {t("adminUsers.actions.suspend")}
                </button>
                <button
                  onClick={() =>
                    openConfirm(
                      "delete",
                      users.filter((u) => selected.has(u.id)),
                    )
                  }
                  className="h-7 px-[13px] rounded-[7px] text-[12px] font-medium cursor-pointer text-[#EF4444] border-[1.5px] border-[rgba(239,68,68,0.26)] bg-[rgba(239,68,68,0.05)] transition-all duration-[140ms] hover:bg-[rgba(239,68,68,0.10)] hover:border-[rgba(239,68,68,0.45)]"
                >
                  {t("adminUsers.actions.delete")}
                </button>
                <button
                  onClick={() => setSelected(new Set())}
                  className="ml-auto text-[12px] text-[#8A8D96] cursor-pointer border-none bg-transparent transition-[color] duration-[140ms] hover:text-[#5C5E64]"
                >
                  {t("adminUsers.actions.clearSelection")}
                </button>
              </div>
            )}

            {/* Table */}
            <div className="overflow-auto scrollbar-none flex-1 min-h-0">
              {filtered.length === 0 ? (
                <div className="py-[60px] px-6 text-center text-[13px] text-[#8A8D96]">
                  {t("adminUsers.table.empty")}
                </div>
              ) : (
                <table className="w-full border-collapse min-w-[680px]">
                  <thead>
                    <tr>
                      <th className="w-[44px] text-left text-[11px] font-semibold text-[#8A8D96] tracking-[0.5px] uppercase py-[11px] px-4 border-b-[1.5px] border-[#E4E5E9]">
                        <div className="flex items-center justify-center">
                          <Checkbox.Root
                            isSelected={allOn}
                            isIndeterminate={someOn}
                            onChange={toggleAll}
                            aria-label={t("adminUsers.selection.selectAll")}
                          >
                            <Checkbox.Control className="w-4 h-4 rounded-[5px] border-[1.5px] border-[#E4E5E9] bg-white grid place-items-center cursor-pointer shrink-0 transition-[border-color,background] duration-[140ms] data-[selected=true]:bg-[#0485F7] data-[selected=true]:border-[#0485F7]">
                              <Checkbox.Indicator>
                                {({ isIndeterminate, isSelected }) =>
                                  isSelected || isIndeterminate ? (
                                    <svg
                                      width="9"
                                      height="9"
                                      viewBox="0 0 9 9"
                                      fill="none"
                                    >
                                      {isIndeterminate && !isSelected ? (
                                        <path
                                          d="M2 4.5h5"
                                          stroke="white"
                                          strokeWidth="1.7"
                                          strokeLinecap="round"
                                        />
                                      ) : (
                                        <path
                                          d="M1.5 4.5l2.2 2.2L7.5 2"
                                          stroke="white"
                                          strokeWidth="1.7"
                                          strokeLinecap="round"
                                          strokeLinejoin="round"
                                        />
                                      )}
                                    </svg>
                                  ) : null
                                }
                              </Checkbox.Indicator>
                            </Checkbox.Control>
                          </Checkbox.Root>
                        </div>
                      </th>
                      {[
                        { key: "user", label: t("adminUsers.table.colUser") },
                        { key: "role", label: t("adminUsers.table.colRole") },
                        { key: "status", label: t("adminUsers.table.colStatus") },
                        { key: "joined", label: t("adminUsers.table.colJoined") },
                        {
                          key: "lastActive",
                          label: t("adminUsers.table.colLastActive"),
                        },
                        { key: "actions", label: "" },
                      ].map((col) => (
                        <th
                          key={col.key}
                          className="text-left text-[11px] font-semibold text-[#8A8D96] tracking-[0.5px] uppercase py-[11px] px-4 border-b-[1.5px] border-[#E4E5E9] whitespace-nowrap"
                        >
                          {col.label}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((u) => (
                      <tr
                        key={u.id}
                        onClick={() => setPanelUser(u)}
                        className={cn(
                          "group cursor-pointer transition-[background] duration-100 hover:bg-[#FAFBFC]",
                          selected.has(u.id) && "bg-[rgba(4,133,247,0.04)]",
                        )}
                      >
                        {/* Checkbox */}
                        <td
                          className="w-[44px] py-3 px-4 border-b border-[#E4E5E9] align-middle"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className="flex items-center justify-center">
                            <Checkbox.Root
                              isSelected={selected.has(u.id)}
                              onChange={() => toggleOne(u.id)}
                              aria-label={t("adminUsers.selection.selectUser", {
                                name: u.name,
                              })}
                            >
                              <Checkbox.Control className="w-4 h-4 rounded-[5px] border-[1.5px] border-[#E4E5E9] bg-white grid place-items-center cursor-pointer shrink-0 transition-[border-color,background] duration-[140ms] data-[selected=true]:bg-[#0485F7] data-[selected=true]:border-[#0485F7]">
                                <Checkbox.Indicator>
                                  {({ isSelected }) =>
                                    isSelected ? (
                                      <svg
                                        width="9"
                                        height="9"
                                        viewBox="0 0 9 9"
                                        fill="none"
                                      >
                                        <path
                                          d="M1.5 4.5l2.2 2.2L7.5 2"
                                          stroke="white"
                                          strokeWidth="1.7"
                                          strokeLinecap="round"
                                          strokeLinejoin="round"
                                        />
                                      </svg>
                                    ) : null
                                  }
                                </Checkbox.Indicator>
                              </Checkbox.Control>
                            </Checkbox.Root>
                          </div>
                        </td>

                        {/* User */}
                        <td className="py-3 px-4 border-b border-[#E4E5E9] align-middle">
                          <div className="flex items-center gap-[10px]">
                            <div
                              className="w-[34px] h-[34px] rounded-full grid place-items-center text-[11.5px] font-bold text-white shrink-0"
                              style={{
                                background: ROLE_STYLE[u.role].gradient,
                              }}
                            >
                              {getInitials(u.name)}
                            </div>
                            <div>
                              <div className="font-semibold text-[13px] text-[#111218]">
                                {u.name}
                              </div>
                              <div className="text-[11.5px] text-[#8A8D96] mt-px">
                                {u.email}
                              </div>
                            </div>
                          </div>
                        </td>

                        {/* Role */}
                        <td className="py-3 px-4 border-b border-[#E4E5E9] align-middle">
                          <RoleBadge role={u.role} />
                        </td>

                        {/* Status */}
                        <td className="py-3 px-4 border-b border-[#E4E5E9] align-middle">
                          <StatusBadge status={u.status} />
                        </td>

                        {/* Joined */}
                        <td className="py-3 px-4 border-b border-[#E4E5E9] align-middle text-[12.5px] text-[#5C5E64] whitespace-nowrap">
                          {formatShortDate(u.joined)}
                        </td>

                        {/* Last Active */}
                        <td className="py-3 px-4 border-b border-[#E4E5E9] align-middle text-[12.5px] text-[#5C5E64] whitespace-nowrap">
                          {formatRelativeDate(u.lastActive)}
                        </td>

                        {/* Row actions */}
                        <td
                          className="py-3 px-4 border-b border-[#E4E5E9] align-middle"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className="flex items-center gap-[6px] opacity-0 group-hover:opacity-100 transition-opacity duration-[120ms] whitespace-nowrap">
                            <button
                              onClick={() => setPanelUser(u)}
                              className="h-[26px] px-[11px] rounded-md text-[11.5px] font-medium border border-[#E4E5E9] bg-white text-[#5C5E64] cursor-pointer transition-all duration-[130ms] hover:bg-[#F2F3F5] hover:border-[#C4C5C9] hover:text-[#111218]"
                            >
                              {t("adminUsers.actions.view")}
                            </button>
                            <button
                              onClick={() => openConfirm("delete", [u])}
                              className="h-[26px] px-[11px] rounded-md text-[11.5px] font-medium border border-[rgba(239,68,68,0.28)] bg-white text-[#EF4444] cursor-pointer transition-all duration-[130ms] hover:bg-[rgba(239,68,68,0.05)] hover:border-[rgba(239,68,68,0.5)]"
                            >
                              {t("adminUsers.actions.delete")}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      </main>

      <UserPanel
        open={!!livePanel}
        user={livePanel}
        onClose={() => setPanelUser(null)}
        onAction={(type, user) => openConfirm(type, [user])}
      />

      <InviteModal open={showInvite} onClose={() => setShowInvite(false)} />

      {confirm && (
        <ConfirmModal
          open={!!confirm}
          title={confirm.title}
          description={confirm.description}
          confirmLabel={confirm.confirmLabel}
          danger={confirm.danger}
          onConfirm={executeConfirm}
          onClose={() => { setConfirm(null); setResetSuccess(false); }}
          isLoading={confirm.type === "reset-password" && sendResetLinkMutation.isPending}
          isSuccess={confirm.type === "reset-password" && resetSuccess}
        />
      )}

    </div>
  );
}

function MetricCard({
  label,
  value,
  footer,
  iconBg,
  icon,
}: {
  label: string;
  value: number;
  footer: string;
  iconBg: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="bg-white rounded-2xl shadow-[0_1px_3px_rgba(0,0,0,0.04),0_4px_18px_rgba(0,0,0,0.06)] p-5 flex flex-col gap-[10px]">
      <div className="flex items-center justify-between">
        <span className="text-[12px] font-medium text-[#8A8D96]">{label}</span>
        <div
          className="w-8 h-8 rounded-[9px] grid place-items-center shrink-0"
          style={{ background: iconBg }}
        >
          {icon}
        </div>
      </div>
      <div
        className="font-bold text-[30px] tracking-[-1px] text-[#111218] leading-none"
        style={{ fontFamily: "'Work Sans', sans-serif" }}
      >
        {value}
      </div>
      <div className="text-[12px] text-[#8A8D96]">{footer}</div>
    </div>
  );
}
