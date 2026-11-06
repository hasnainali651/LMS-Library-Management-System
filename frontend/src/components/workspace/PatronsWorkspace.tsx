"use client";

import React, { useState } from "react";
import { api } from "@/lib/api";
import { useAuthStore } from "@/store/authStore";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { Icon } from "@/components/ui/Icon";
import {
  ActionLink,
  Empty,
  Field,
  InlineError,
  PageHeader,
  Panel,
  Pagination,
  QueryState,
  RecordIdentity,
  SearchField,
  Status,
  TextLink,
  date,
  list,
  message,
  money,
  number,
  useViewState,
  useWorkspaceQuery,
  useWorkspaceRefresh,
} from "./shared";
import type { Loan, Patron } from "./types";

export function PatronsWorkspace() {
  const role = useAuthStore((state) => state.user?.role);
  const staff = role === "admin" || role === "librarian";
  const isAdmin = role === "admin";
  const { params, set, page } = useViewState();
  const search = (params.get("q") || "").slice(0, 100);
  const status = params.get("status") || "all";
  const selectedId = params.get("selected");
  const query = useWorkspaceQuery<{
    docs: Patron[];
    totalDocs: number;
    totalPages: number;
    page: number;
  }>(
    "patrons",
    "/members",
    {
      page,
      limit: 12,
      search: search || undefined,
      isActive: status === "all" ? undefined : status === "active",
    },
    staff,
  );
  const detail = useWorkspaceQuery<Patron & { recentTransactions?: Loan[] }>(
    "patron",
    selectedId ? `/members/${selectedId}` : "",
    {},
    staff && !!selectedId,
  );
  const refresh = useWorkspaceRefresh();
  const [createOpen, setCreateOpen] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    membershipType: "student",
    department: "",
    studentId: "",
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [suspendOpen, setSuspendOpen] = useState(false);
  const [suspendReason, setSuspendReason] = useState("");
  const [statusBusy, setStatusBusy] = useState(false);
  const [statusError, setStatusError] = useState<string | null>(null);
  const patrons = list(query.data);
  const selected = detail.data;
  if (!staff) {
    return (
      <Empty title="Staff access required">
        Patron records are available to librarians and administrators.
      </Empty>
    );
  }
  const activate = async () => {
    if (!selected) return;
    setStatusBusy(true);
    setStatusError(null);
    try {
      await api.patch(`/members/${selected._id}/activate`);
      refresh();
    } catch (err) {
      setStatusError(message(err));
    } finally {
      setStatusBusy(false);
    }
  };
  const suspend = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!selected || !suspendReason.trim()) return;
    setStatusBusy(true);
    setStatusError(null);
    try {
      await api.patch(`/members/${selected._id}/suspend`, {
        reason: suspendReason.trim(),
      });
      setSuspendOpen(false);
      setSuspendReason("");
      refresh();
    } catch (err) {
      setStatusError(message(err));
    } finally {
      setStatusBusy(false);
    }
  };
  const create = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await api.post("/members", form);
      setCreateOpen(false);
      setForm({
        name: "",
        email: "",
        phone: "",
        membershipType: "student",
        department: "",
        studentId: "",
      });
      refresh();
    } catch (err) {
      setError(message(err));
    } finally {
      setSaving(false);
    }
  };
  return (
    <>
      <PageHeader
        title="Patrons"
        description="Find a reader, understand their account, and carry them into the next service task."
        action={
          <Button
            variant="primary"
            onClick={() => setCreateOpen(true)}
            leftIcon={<Icon name="user-plus" />}
          >
            Enroll patron
          </Button>
        }
      />
      <Panel>
        <div className="ws-toolbar">
          <SearchField
            value={search}
            onSearch={(value) => set({ q: value || null, page: 1 })}
            placeholder="Name, email or membership ID…"
            label="Search patrons"
            maxLength={100}
          />
          <div className="ws-tabs">
            <button
              type="button"
              aria-pressed={status === "all"}
              onClick={() => set({ status: null, page: 1 })}
            >
              All
            </button>
            <button
              type="button"
              aria-pressed={status === "active"}
              onClick={() => set({ status: "active", page: 1 })}
            >
              Active
            </button>
            <button
              type="button"
              aria-pressed={status === "suspended"}
              onClick={() => set({ status: "suspended", page: 1 })}
            >
              Suspended
            </button>
          </div>
        </div>
        <QueryState
          query={query}
          hasData={patrons.length > 0}
          empty={
            <Empty title="No patrons match this view">
              Try a different name, email, or membership ID.
            </Empty>
          }
        >
          <div className="ws-split">
            <div className="ws-register">
              <div className="ws-table-wrap">
                <table className="ws-table">
                  <thead>
                    <tr>
                      <th>Patron</th>
                      <th>Membership</th>
                      <th className="ws-num">Active loans</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {patrons.map((patron) => (
                      <tr
                        key={patron._id}
                        data-selected={selectedId === patron._id}
                      >
                        <td>
                          <button
                            type="button"
                            className="ws-row-link"
                            onClick={() => set({ selected: patron._id })}
                          >
                            <RecordIdentity
                              title={patron.name}
                              subtitle={patron.memberId || patron.email}
                            />
                          </button>
                        </td>
                        <td>
                          {patron.membershipType || "—"}
                          <small>
                            {patron.department || "No department recorded"}
                          </small>
                        </td>
                        <td className="ws-num">
                          {number(patron.booksCurrentlyBorrowed)}
                        </td>
                        <td>
                          <Status
                            value={patron.isActive ? "active" : "suspended"}
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <Pagination
                page={page}
                pages={query.data?.totalPages || 1}
                total={query.data?.totalDocs || patrons.length}
                onChange={(next) => set({ page: next })}
                size={12}
              />
            </div>
            {selected && (
              <Panel
                className="ws-detail"
                title={selected.name}
                description={selected.email}
                action={
                  <button
                    className="ws-icon-button"
                    aria-label="Close patron details"
                    onClick={() => set({ selected: null })}
                  >
                    <Icon name="close" />
                  </button>
                }
              >
                <div className="ws-stack">
                  <div className="ws-actions">
                    <Status
                      value={
                        selected.canBorrow === false
                          ? "overdue"
                          : selected.isActive
                            ? "active"
                            : "suspended"
                      }
                      label={
                        selected.canBorrow === false
                          ? "Borrowing blocked"
                          : selected.isActive
                            ? "Active account"
                            : "Suspended"
                      }
                    />
                    <ActionLink
                      href={`/dashboard/circulation?member=${selected._id}`}
                      primary
                    >
                      Start checkout
                    </ActionLink>
                    {isAdmin && selected.isActive && (
                      <Button
                        variant="ghost"
                        size="sm"
                        disabled={statusBusy}
                        onClick={() => {
                          setSuspendReason("");
                          setStatusError(null);
                          setSuspendOpen(true);
                        }}
                      >
                        Suspend account
                      </Button>
                    )}
                    {isAdmin && !selected.isActive && (
                      <Button
                        variant="secondary"
                        size="sm"
                        isLoading={statusBusy}
                        onClick={activate}
                      >
                        Reactivate account
                      </Button>
                    )}
                  </div>
                  <InlineError error={statusError} />
                  {selected.canBorrow === false && (
                    <p className="ws-note">{selected.eligibilityReason}</p>
                  )}
                  <dl className="ws-facts">
                    <div>
                      <dt>Membership</dt>
                      <dd>{selected.membershipType || "—"}</dd>
                    </div>
                    <div>
                      <dt>Member ID</dt>
                      <dd className="font-mono">{selected.memberId || "—"}</dd>
                    </div>
                    <div>
                      <dt>Active loans</dt>
                      <dd>
                        {number(selected.booksCurrentlyBorrowed)} /{" "}
                        {number(selected.maxBooksAllowed)}
                      </dd>
                    </div>
                    <div>
                      <dt>Balance</dt>
                      <dd>{money(selected.fineBalance || 0)}</dd>
                    </div>
                  </dl>
                  <div>
                    <h3 className="ws-section-title">Recent borrowing</h3>
                    {selected.recentTransactions?.length ? (
                      selected.recentTransactions.map((loan) => (
                        <div className="ws-queue-row" key={loan._id}>
                          <div>
                            <strong>
                              {loan.book?.title || "Untitled book"}
                            </strong>
                            <small>
                              {loan.status} · Due {date(loan.dueDate)}
                            </small>
                          </div>
                          <Status value={loan.status} />
                        </div>
                      ))
                    ) : (
                      <p className="ws-note">No recent borrowing records.</p>
                    )}
                  </div>
                  <div className="ws-actions">
                    <TextLink
                      href={`/dashboard/history?member=${selected._id}`}
                    >
                      Open history
                    </TextLink>
                    <TextLink href={`/dashboard/fines?member=${selected._id}`}>
                      View charges
                    </TextLink>
                  </div>
                </div>
              </Panel>
            )}
          </div>
        </QueryState>
      </Panel>
      <Modal
        open={createOpen}
        onOpenChange={setCreateOpen}
        title="Enroll a patron"
        description="The new patron receives a password setup email."
      >
        <form onSubmit={create}>
          <div className="ws-form-grid">
            <Field
              className="ws-full"
              label="Full name"
              required
              value={form.name}
              onChange={(event) =>
                setForm({ ...form, name: event.target.value })
              }
            />
            <Field
              label="Email address"
              type="email"
              required
              value={form.email}
              onChange={(event) =>
                setForm({ ...form, email: event.target.value })
              }
            />
            <Field
              label="Phone"
              type="tel"
              value={form.phone}
              onChange={(event) =>
                setForm({ ...form, phone: event.target.value })
              }
            />
            <Field
              label="Membership type"
              value={form.membershipType}
              onChange={(event) =>
                setForm({ ...form, membershipType: event.target.value })
              }
            />
            <Field
              label="Student or staff ID"
              value={form.studentId}
              onChange={(event) =>
                setForm({ ...form, studentId: event.target.value })
              }
            />
            <Field
              className="ws-full"
              label="Department"
              value={form.department}
              onChange={(event) =>
                setForm({ ...form, department: event.target.value })
              }
            />
          </div>
          <InlineError error={error} />
          <div className="ws-form-footer">
            <button
              className="ws-action"
              type="button"
              onClick={() => setCreateOpen(false)}
            >
              Cancel
            </button>
            <Button variant="primary" isLoading={saving}>
              Create patron
            </Button>
          </div>
        </form>
      </Modal>
      <Modal
        open={suspendOpen}
        onOpenChange={setSuspendOpen}
        title="Suspend patron account"
        description={
          selected
            ? `${selected.name} will be unable to borrow, renew, or place holds until reactivated.`
            : undefined
        }
      >
        <form onSubmit={suspend}>
          <Field
            className="ws-full"
            label="Suspension reason"
            required
            value={suspendReason}
            onChange={(event) => setSuspendReason(event.target.value)}
            placeholder="e.g. Repeated unreturned items"
          />
          <InlineError error={statusError} />
          <div className="ws-form-footer">
            <button
              className="ws-action"
              type="button"
              onClick={() => setSuspendOpen(false)}
            >
              Cancel
            </button>
            <Button
              variant="danger"
              isLoading={statusBusy}
              disabled={!suspendReason.trim()}
            >
              Suspend account
            </Button>
          </div>
        </form>
      </Modal>
    </>
  );
}
