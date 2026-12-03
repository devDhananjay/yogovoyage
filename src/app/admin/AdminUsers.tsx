"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  Bookmark, ChevronLeft, ChevronRight, CircleCheck, CircleOff, Eye, EyeOff, Heart, Mail,
  Pencil, Phone, Plane, Search, Shield, Trash2, UserRound, UserRoundPlus, Users, X,
} from "lucide-react";
import Button from "@/components/Button";
import type { AdminUser, UserRole } from "@/lib/admin-users";
import AdminSelect from "./AdminSelect";
import AdminSectionHeader from "./AdminSectionHeader";
import { adminRequest } from "./admin-request";
import styles from "./AdminUsers.module.css";

const roleOptions = [
  { value: "USER", label: "Traveller", icon: UserRound },
  { value: "SUPERADMIN", label: "Superadmin", icon: Shield },
];

const filterOptions = [
  { value: "all", label: "All users", icon: Users },
  { value: "USER", label: "Travellers", icon: UserRound },
  { value: "SUPERADMIN", label: "Superadmins", icon: Shield },
  { value: "suspended", label: "Suspended", icon: CircleOff },
  { value: "subscribed", label: "Package subscribers", icon: Mail },
];

const blankForm = { name: "", email: "", phone: "", password: "", role: "USER" as UserRole, active: true, packageEmailOptIn: false };
const pageSize = 10;
const joinedDate = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" });

type Editor = { kind: "edit"; user?: AdminUser } | { kind: "delete"; user: AdminUser };

export default function AdminUsers({ users, currentUserId, onChange }: {
  users: AdminUser[];
  currentUserId: string;
  onChange: (message: string) => void;
}) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [editor, setEditor] = useState<Editor>();
  const [form, setForm] = useState(blankForm);
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const open = Boolean(editor);

  useEffect(() => {
    const panel = dialog.current;
    if (open) panel?.showModal();
    return () => panel?.close();
  }, [open]);

  const term = query.trim().toLowerCase();
  const matching = users.filter((user) => {
    const inFilter = filter === "all" || user.role === filter ||
      (filter === "suspended" && !user.active) ||
      (filter === "subscribed" && user.active && user.packageEmailOptIn);
    return inFilter && [user.name, user.email, user.phone ?? ""].some((value) => value.toLowerCase().includes(term));
  });
  const pages = Math.max(1, Math.ceil(matching.length / pageSize));
  const currentPage = Math.min(page, pages);
  const start = (currentPage - 1) * pageSize;
  const visible = matching.slice(start, start + pageSize);
  const ownAccount = editor?.user?.id === currentUserId;
  const deleting = editor?.kind === "delete";
  const title = deleting ? "Delete user" : editor?.user ? "Edit user" : "Add user";

  function editUser(user?: AdminUser) {
    setForm(user ? {
      name: user.name, email: user.email, phone: user.phone ?? "", password: "",
      role: user.role === "SUPERADMIN" ? "SUPERADMIN" : "USER",
      active: user.active, packageEmailOptIn: user.packageEmailOptIn,
    } : blankForm);
    setError("");
    setShowPassword(false);
    setEditor({ kind: "edit", user });
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!editor || busy) return;
    setBusy(true);
    setError("");
    const user = editor.user;
    const body = editor.kind === "delete"
      ? { id: editor.user.id, updatedAt: editor.user.updatedAt }
      : { ...form, password: form.password || undefined, id: user?.id, updatedAt: user?.updatedAt };
    try {
      await adminRequest("/api/admin/users", {
        method: editor.kind === "delete" ? "DELETE" : user ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      }, "Could not save the user change.");
      onChange(editor.kind === "delete" ? "User deleted." : user ? "User updated." : "User added.");
      setEditor(undefined);
      setForm(blankForm);
      router.refresh();
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Could not save the user change.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className={styles.workspace} aria-label="User management">
      <AdminSectionHeader title="Users" icon={Users} description="Manage accounts, roles and package email preferences.">
        <Button variant="accent" onClick={() => editUser()}>
          <UserRoundPlus size={17} aria-hidden="true" /> Add user
        </Button>
      </AdminSectionHeader>

      <dl className={styles.summary}>
        {[
          { label: "Accounts", count: users.length, Icon: Users },
          { label: "Active", count: users.filter(({ active }) => active).length, Icon: CircleCheck },
          { label: "Email subscribers", count: users.filter(({ active, packageEmailOptIn }) => active && packageEmailOptIn).length, Icon: Mail },
        ].map(({ label, count, Icon }) => (
          <div key={label}>
            <dt>
              <span className={styles.summaryIcon}><Icon size={17} aria-hidden="true" /></span>
              {label}
            </dt>
            <dd>{count.toLocaleString("en-IN")}</dd>
          </div>
        ))}
      </dl>

      <div className={styles.directory}>
        <div className={styles.filters}>
          <label className={styles.search}>
            <span>Search users</span>
            <span className={styles.searchInput}>
              <Search size={17} aria-hidden="true" />
              <input className="admin-field" type="search" placeholder="Name, email or phone" value={query} onChange={(event) => { setQuery(event.target.value); setPage(1); }} />
            </span>
          </label>
          <AdminSelect label="Filter accounts" options={filterOptions} value={filter} onChange={(value) => { setFilter(value); setPage(1); }} />
        </div>

        <div className={styles.columns} aria-hidden="true">
          <span>Account</span><span>Access</span><span>Travel activity</span><span>Joined</span><span>Actions</span>
        </div>
        {visible.length ? (
          <ul aria-label="User list" className={styles.list}>
            {visible.map((user) => (
              <li className={styles.row} key={user.id}>
                <div className={styles.identity}>
                  <span className={styles.avatar} data-admin={user.role === "SUPERADMIN"} aria-hidden="true">
                    {user.name.trim().split(/\s+/).slice(0, 2).map((part) => part.slice(0, 1)).join("").toUpperCase() || "U"}
                  </span>
                  <div className="min-w-0">
                    <p className={styles.name}>{user.name} {user.id === currentUserId && <span>You</span>}</p>
                    <p className={styles.contact}>{user.email}</p>
                    {user.phone && <p className={styles.contact}><Phone size={12} aria-hidden="true" />{user.phone}</p>}
                  </div>
                </div>
                <div className={styles.access}>
                  <span className={styles.role} data-admin={user.role === "SUPERADMIN"}>
                    {user.role === "SUPERADMIN" ? <Shield size={13} aria-hidden="true" /> : <UserRound size={13} aria-hidden="true" />}
                    {user.role === "SUPERADMIN" ? "Superadmin" : "Traveller"}
                  </span>
                  <span className={styles.status} data-active={user.active}>{user.active ? "Active" : "Suspended"}</span>
                </div>
                <div className={styles.activity}>
                  <span title={`${user.favorites} favourites`} aria-label={`${user.favorites} favourites`}><Heart size={15} aria-hidden="true" />{user.favorites}</span>
                  <span title={`${user.savedPlans} plans`} aria-label={`${user.savedPlans} plans`}><Bookmark size={15} aria-hidden="true" />{user.savedPlans}</span>
                  <span title={`${user.pastTrips} trips`} aria-label={`${user.pastTrips} trips`}><Plane size={15} aria-hidden="true" />{user.pastTrips}</span>
                </div>
                <time className={styles.joined} dateTime={user.createdAt}>{joinedDate.format(new Date(user.createdAt))}</time>
                <div className={styles.actions}>
                  <button type="button" title="Edit user" aria-label={`Edit ${user.name}`} onClick={() => editUser(user)}>
                    <Pencil size={16} aria-hidden="true" />
                  </button>
                  {user.id !== currentUserId && (
                    <button type="button" title="Delete user" aria-label={`Delete ${user.name}`} onClick={() => {
                      setError("");
                      setEditor({ kind: "delete", user });
                    }}>
                      <Trash2 size={16} aria-hidden="true" />
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        ) : <p className={styles.empty}>No users match this search.</p>}

        {matching.length > 0 && <div className={styles.pagination}>
          <p>Showing {start + 1}–{start + visible.length} of {matching.length}</p>
          {pages > 1 && <div className={styles.actions}>
            <button type="button" aria-label="Previous page" disabled={currentPage <= 1} onClick={() => setPage(currentPage - 1)}>
              <ChevronLeft size={17} aria-hidden="true" />
            </button>
            <button type="button" aria-label="Next page" disabled={currentPage >= pages} onClick={() => setPage(currentPage + 1)}>
              <ChevronRight size={17} aria-hidden="true" />
            </button>
          </div>}
        </div>}
      </div>

      {editor && (
        <dialog ref={dialog} className="admin-dialog" aria-labelledby={titleId} onCancel={(event) => {
          event.preventDefault();
          if (!busy) setEditor(undefined);
        }}>
          <div className="admin-dialog-header">
            <div><h2 id={titleId}>{title}</h2>{editor.user && <p>{editor.user.email}</p>}</div>
            <button type="button" className="admin-dialog-close" aria-label="Close editor" disabled={busy} onClick={() => setEditor(undefined)}>
              <X size={19} aria-hidden="true" />
            </button>
          </div>
          <form className={styles.editor} onSubmit={submit}>
            <div className="admin-dialog-body">
              {deleting ? (
                <p>Delete <strong>{editor.user?.name}</strong> and their favourites, saved plans and trip history?</p>
              ) : (
                <fieldset className={styles.fields} disabled={busy}>
                  <label>Full name<input className="admin-field" value={form.name} minLength={2} maxLength={120} autoComplete="off" required onChange={(event) => setForm({ ...form, name: event.target.value })} /></label>
                  <label>Email<input className="admin-field" type="email" value={form.email} maxLength={254} autoComplete="off" required onChange={(event) => setForm({ ...form, email: event.target.value, packageEmailOptIn: false })} /></label>
                  <label>Phone<input className="admin-field" type="tel" maxLength={32} value={form.phone} autoComplete="off" onChange={(event) => setForm({ ...form, phone: event.target.value })} /></label>
                  {ownAccount ? <p className={styles.selfRole}><Shield size={17} aria-hidden="true" /> Your role is Superadmin</p> : (
                    <AdminSelect label="Role" options={roleOptions} value={form.role} onChange={(value) => setForm({ ...form, role: value as UserRole })} />
                  )}
                  <label className={styles.password}>
                    {editor.user ? "New password (optional)" : "Password"}
                    <span className={styles.passwordInput}>
                      <input className="admin-field" type={showPassword ? "text" : "password"} value={form.password} minLength={8} maxLength={72} required={!editor.user} autoComplete="new-password" onChange={(event) => setForm({ ...form, password: event.target.value })} />
                      <button type="button" aria-label={showPassword ? "Hide password" : "Show password"} onClick={() => setShowPassword(!showPassword)}>
                        {showPassword ? <EyeOff size={17} aria-hidden="true" /> : <Eye size={17} aria-hidden="true" />}
                      </button>
                    </span>
                  </label>
                  {!ownAccount && <label className={styles.checkbox}>
                    <input type="checkbox" checked={form.active} onChange={(event) => setForm({ ...form, active: event.target.checked })} />
                    Account active
                  </label>}
                  <label className={styles.checkbox}>
                    <input type="checkbox" checked={form.packageEmailOptIn} onChange={(event) => setForm({ ...form, packageEmailOptIn: event.target.checked })} />
                    <span>Package email updates <small>Enable for users who have opted in.</small></span>
                  </label>
                </fieldset>
              )}
            </div>
            {error && <p role="alert" className="px-4 py-2 text-sm text-red-700">{error}</p>}
            <div className="admin-dialog-footer">
              <Button variant="outline" disabled={busy} onClick={() => setEditor(undefined)}>Cancel</Button>
              <Button type="submit" disabled={busy} className={deleting ? "bg-red-700 hover:bg-red-800" : undefined}>
                {busy ? "Saving…" : deleting ? "Delete user" : editor.user ? "Save changes" : "Create user"}
              </Button>
            </div>
          </form>
        </dialog>
      )}
    </section>
  );
}
