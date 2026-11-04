"use client";

import React, { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { api } from "@/lib/api";
import { useAuthStore } from "@/store/authStore";
import { useStateDraft } from "@/hooks/useFormDraft";
import { Button } from "@/components/ui/Button";
import {
  PageHeader,
  Panel,
  QueryState,
  Empty,
  SearchField,
  Pagination,
  Status,
  InlineError,
  Field,
  date,
  money,
  message,
  useWorkspaceQuery,
  useWorkspaceRefresh,
  useViewState,
} from "./shared";
import type { Loan } from "./types";
import "@/styles/supporting-workspace.css";

export function ProfileWorkspace() {
  const { user, updateProfile } = useAuthStore();
  const [info, setInfo] = useState({
    name: user?.name || "",
    phone: user?.phone || "",
    institution: user?.institution || "",
    department: user?.department || "",
    studentId: user?.studentId || "",
    interests: (user?.interests || []).join(", "),
  });
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState(user?.avatar || "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [preferences, setPreferences] = useState({
    email: user?.notificationPreferences?.email ?? true,
    dueReminders: user?.notificationPreferences?.dueReminders ?? true,
    holdNotifications: user?.notificationPreferences?.holdNotifications ?? true,
    fineNotifications: user?.notificationPreferences?.fineNotifications ?? true,
  });
  const draft = useStateDraft({
    formId: "profile-info",
    enabled: true,
    label: "Personal information",
    fields: [
      "name",
      "phone",
      "institution",
      "department",
      "studentId",
      "interests",
    ] as const,
    values: info,
    onRestore: (d) => setInfo((current) => ({ ...current, ...d })),
  });

  useEffect(() => {
    if (!user) return;
    setInfo({
      name: user.name || "",
      phone: user.phone || "",
      institution: user.institution || "",
      department: user.department || "",
      studentId: user.studentId || "",
      interests: (user.interests || []).join(", "),
    });
    setPreview(user.avatar || "");
    setPreferences(
      user.notificationPreferences || {
        email: true,
        dueReminders: true,
        holdNotifications: true,
        fineNotifications: true,
      },
    );
  }, [user]);

  async function saveInfo(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const payload = {
        ...info,
        interests: info.interests
          .split(",")
          .map((value) => value.trim())
          .filter(Boolean),
      };
      const response = await api.patch("/auth/me", payload);
      await updateProfile(response.data?.data || payload);
      draft.clearDraft();
    } catch (e) {
      setError(message(e));
    } finally {
      setBusy(false);
    }
  }

  async function savePassword(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    if (newPassword.length < 8 || newPassword !== confirm) {
      setError(
        "Use at least 8 characters and make both new password fields match.",
      );
      return;
    }
    setBusy(true);
    try {
      await api.patch("/auth/change-password", { oldPassword, newPassword });
      setOldPassword("");
      setNewPassword("");
      setConfirm("");
    } catch (e) {
      setError(message(e));
    } finally {
      setBusy(false);
    }
  }

  async function upload() {
    if (!file) return;
    setBusy(true);
    setError(null);
    try {
      const data = new FormData();
      data.append("avatar", file);
      const response = await api.patch("/auth/me", data, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      const updated = response.data?.data || {};
      await updateProfile(updated);
      setPreview(updated.avatar || preview);
      setFile(null);
    } catch (e) {
      setError(message(e));
    } finally {
      setBusy(false);
    }
  }

  async function savePreferences() {
    setBusy(true);
    setError(null);
    try {
      const response = await api.patch("/auth/me", {
        notificationPreferences: preferences,
      });
      await updateProfile(
        response.data?.data || {
          ...user,
          notificationPreferences: preferences,
        },
      );
    } catch (e) {
      setError(message(e));
    } finally {
      setBusy(false);
    }
  }

  if (!user) {
    return (
      <Empty title="Sign in to view your profile">
        Your account information will appear after authentication.
      </Empty>
    );
  }

  return (
    <div className="ws-stack">
      <PageHeader
        title="Profile"
        description="Keep your contact, membership context and account security current."
      />
      <InlineError error={error} />
      <div className="ws-grid-two">
        <Panel
          title="Personal information"
          description="These fields are saved to your authenticated account."
        >
          <form className="support-form" onSubmit={saveInfo}>
            <div className="ws-form-grid">
              <Field
                label="Full name"
                required
                value={info.name}
                onChange={(e) => setInfo({ ...info, name: e.target.value })}
              />
              <Field
                label="Phone"
                value={info.phone}
                onChange={(e) => setInfo({ ...info, phone: e.target.value })}
              />
              <Field
                label="Institution"
                value={info.institution}
                onChange={(e) =>
                  setInfo({ ...info, institution: e.target.value })
                }
              />
              <Field
                label="Department"
                value={info.department}
                onChange={(e) =>
                  setInfo({ ...info, department: e.target.value })
                }
              />
              <Field
                label="Student ID"
                value={info.studentId}
                onChange={(e) =>
                  setInfo({ ...info, studentId: e.target.value })
                }
              />
            </div>
            <label htmlFor="interests">Interests (comma separated)</label>
            <textarea
              id="interests"
              className="support-textarea"
              value={info.interests}
              onChange={(e) => setInfo({ ...info, interests: e.target.value })}
            />
            <div className="ws-actions">
              <Button type="submit" disabled={busy}>
                Save personal information
              </Button>
            </div>
          </form>
        </Panel>
        <Panel
          title="Membership card"
          description="Account data from the authenticated profile."
        >
          <dl className="support-facts">
            <dt>Member ID</dt>
            <dd className="support-mono">{user.memberId || "Not assigned"}</dd>
            <dt>Membership</dt>
            <dd>{user.membershipType || "Not assigned"}</dd>
            <dt>Email</dt>
            <dd>{user.email}</dd>
            <dt>Email verification</dt>
            <dd>
              <Status
                value={user.isEmailVerified ? "approved" : "pending"}
                label={user.isEmailVerified ? "Verified" : "Not verified"}
              />
            </dd>
            <dt>Account source</dt>
            <dd>{user.source || user.SOURCE || "LOCAL"}</dd>
          </dl>
        </Panel>
      </div>
      <Panel
        title="Profile photo"
        description="The image is uploaded through the authenticated profile endpoint."
      >
        <div className="ws-actions">
          {preview ? (
            <Image
              src={preview}
              alt="Profile"
              width={80}
              height={80}
              unoptimized
              className="support-avatar"
            />
          ) : (
            <div className="support-avatar" aria-label="No profile photo" />
          )}
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={(e) => {
              const selected = e.target.files?.[0];
              if (selected) {
                setFile(selected);
                setPreview(URL.createObjectURL(selected));
              }
            }}
          />
          <Button disabled={!file || busy} onClick={upload}>
            Upload photo
          </Button>
        </div>
      </Panel>
      <div className="ws-grid-two">
        <Panel
          title="Change password"
          description="Changing your password revokes existing refresh sessions on the server."
        >
          <form className="support-form" onSubmit={savePassword}>
            <Field
              label="Current password"
              type="password"
              required
              value={oldPassword}
              onChange={(e) => setOldPassword(e.target.value)}
            />
            <Field
              label="New password"
              type="password"
              required
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
            <Field
              label="Confirm new password"
              type="password"
              required
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
            />
            <Button type="submit" disabled={busy}>
              Change password
            </Button>
          </form>
        </Panel>
        <Panel
          title="Notifications"
          description="Choose which library events should be delivered to your account."
        >
          <div className="support-form">
            <label>
              <input
                type="checkbox"
                checked={preferences.email}
                onChange={(e) =>
                  setPreferences({ ...preferences, email: e.target.checked })
                }
              />{" "}
              Email notifications
            </label>
            <label>
              <input
                type="checkbox"
                checked={preferences.dueReminders}
                onChange={(e) =>
                  setPreferences({
                    ...preferences,
                    dueReminders: e.target.checked,
                  })
                }
              />{" "}
              Due-date reminders
            </label>
            <label>
              <input
                type="checkbox"
                checked={preferences.holdNotifications}
                onChange={(e) =>
                  setPreferences({
                    ...preferences,
                    holdNotifications: e.target.checked,
                  })
                }
              />{" "}
              Hold availability notices
            </label>
            <label>
              <input
                type="checkbox"
                checked={preferences.fineNotifications}
                onChange={(e) =>
                  setPreferences({
                    ...preferences,
                    fineNotifications: e.target.checked,
                  })
                }
              />{" "}
              Fine notices
            </label>
            <div className="ws-actions">
              <Button type="button" disabled={busy} onClick={savePreferences}>
                Save notification preferences
              </Button>
            </div>
          </div>
        </Panel>
      </div>
    </div>
  );
}

interface PersonalLoan extends Loan {
  renewalCount?: number;
  maxRenewals?: number;
  renewalEligible?: boolean;
  eligibilityReason?: string;
}

function normalizeLoan(value: any): PersonalLoan {
  return {
    ...value,
    book: value.book || {
      _id: value.bookId,
      title: value.bookTitle || value.title || "Untitled",
      isbn: "",
      authors: value.author || "",
    },
    status: value.returnDate
      ? "returned"
      : new Date(value.dueDate).getTime() < Date.now()
        ? "overdue"
        : "active",
    renewalCount: value.renewalCount || 0,
    maxRenewals: value.maxRenewals ?? 2,
    renewalEligible: value.renewalEligible,
    eligibilityReason: value.eligibilityReason,
  };
}

export function MyLoansWorkspace({ history = false }: { history?: boolean }) {
  const user = useAuthStore((s) => s.user);
  const view = useViewState();
  const query = useWorkspaceQuery<Loan[]>(
    "member-loans",
    user?._id ? `/circulation/member/${user._id}` : "/circulation/member/none",
    {},
  );
  const all = (query.data || []).map(normalizeLoan);
  const [search, setSearch] = useState(view.params.get("search") || "");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const refresh = useWorkspaceRefresh();
  const shown = useMemo(
    () =>
      all
        .filter((loan) =>
          history ? loan.status === "returned" : loan.status !== "returned",
        )
        .filter(
          (loan) =>
            !search ||
            `${loan.book.title} ${loan.book.authors}`
              .toLowerCase()
              .includes(search.toLowerCase()),
        )
        .sort((a, b) =>
          history
            ? new Date(b.returnDate || 0).getTime() -
              new Date(a.returnDate || 0).getTime()
            : new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime(),
        ),
    [all, history, search],
  );
  const page = Math.max(1, Number(view.params.get("page")) || 1);
  const pageRows = shown.slice((page - 1) * 20, page * 20);

  async function renew(loan: PersonalLoan) {
    setBusy(loan._id);
    setError(null);
    try {
      await api.post("/circulation/renew", { transactionId: loan._id });
      await refresh();
    } catch (e) {
      setError(message(e));
    } finally {
      setBusy(null);
    }
  }

  if (!user) return <Empty title="Sign in to view your loans" />;

  return (
    <div className="ws-stack">
      <PageHeader
        title={history ? "Loan history" : "My books"}
        description={
          history
            ? "Completed loans from your full member history."
            : "Due-first view of your current loans, with server eligibility used for renewals."
        }
        action={
          <Link className="ws-action" href="/dashboard/books">
            Browse catalog
          </Link>
        }
      />
      <InlineError error={error} />
      <Panel title={history ? "Completed loans" : "Current loans"}>
        <div className="ws-toolbar">
          <SearchField
            key={search}
            value={search}
            onSearch={(value) => {
              setSearch(value);
              view.set({ search: value, page: 1 });
            }}
            placeholder="Search title or author"
          />
          <Button variant="ghost" onClick={() => query.refetch()}>
            Refresh
          </Button>
        </div>
        <QueryState
          query={query}
          hasData={pageRows.length > 0}
          empty={
            <Empty title={history ? "No completed loans" : "No current loans"}>
              {history
                ? "Returned titles will be listed here."
                : "You have no active loans."}
            </Empty>
          }
        >
          <div className="ws-table-wrap">
            <table className="ws-table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>{history ? "Borrowed" : "Issued"}</th>
                  <th>{history ? "Returned" : "Due"}</th>
                  <th>Fine</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {pageRows.map((loan) => (
                  <tr key={loan._id}>
                    <td>
                      <Link
                        className="ws-text-link"
                        href={`/dashboard/books?book=${loan.book._id}`}
                      >
                        {loan.book.title}
                      </Link>
                      <small className="support-subline">
                        {Array.isArray(loan.book.authors)
                          ? loan.book.authors.join(", ")
                          : loan.book.authors || "Author not recorded"}
                        {loan.copy?.shelfLocation &&
                          ` · ${loan.copy.shelfLocation}`}
                      </small>
                    </td>
                    <td>{date(loan.issueDate)}</td>
                    <td>
                      {history ? (
                        date(loan.returnDate)
                      ) : (
                        <>
                          <Status
                            value={loan.status}
                            label={date(loan.dueDate)}
                          />
                          {loan.status === "overdue" && (
                            <small className="support-subline">Overdue</small>
                          )}
                        </>
                      )}
                    </td>
                    <td>{money(loan.fineAmount)}</td>
                    <td>
                      {history ? (
                        <span className="ws-note">Completed</span>
                      ) : (
                        <Button
                          size="sm"
                          variant="secondary"
                          disabled={
                            busy === loan._id || loan.renewalEligible === false
                          }
                          onClick={() => renew(loan)}
                        >
                          {busy === loan._id
                            ? "Renewing…"
                            : loan.renewalEligible === false
                              ? loan.eligibilityReason || "Not eligible"
                              : `Renew (${loan.renewalCount || 0}/${loan.maxRenewals ?? 2})`}
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </QueryState>
        <Pagination
          page={page}
          pages={Math.max(1, Math.ceil(shown.length / 20))}
          total={shown.length}
          onChange={(value) => view.set({ page: value })}
        />
      </Panel>
    </div>
  );
}
