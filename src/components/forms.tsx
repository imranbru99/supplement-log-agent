"use client";

import { useActionState } from "react";
import { updateProfile, changePassword } from "@/server/account-actions";
import { savePost, saveUser } from "@/server/admin-actions";
import { login, register } from "@/server/auth-actions";
import { saveBottle } from "@/server/bottle-actions";
import { sendMessage } from "@/server/contact-actions";
import type { FormState } from "@/lib/types";

const initial: FormState = { error: "" };

function Alert({ error }: { error: string }) {
  if (!error) return null;
  return (
    <p className="note-bad" role="alert">
      {error}
    </p>
  );
}

export function LoginForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState(login, initial);
  return (
    <form className="fields" action={action}>
      <Alert error={state.error} />
      <input type="hidden" name="next" value={next} />
      <label>
        Email
        <input name="email" type="email" autoComplete="username" required />
      </label>
      <label>
        Password
        <input name="password" type="password" autoComplete="current-password" required minLength={8} />
      </label>
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Checking…" : "Sign in"}
      </button>
    </form>
  );
}

export function RegisterForm() {
  const [state, action, pending] = useActionState(register, initial);
  return (
    <form className="fields" action={action}>
      <Alert error={state.error} />
      <label>
        Name
        <input name="name" required minLength={2} maxLength={80} />
      </label>
      <label>
        Email
        <input name="email" type="email" autoComplete="email" required />
      </label>
      <label>
        Password
        <input name="password" type="password" autoComplete="new-password" required minLength={8} maxLength={72} />
      </label>
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Opening…" : "Open a shelf"}
      </button>
    </form>
  );
}

export function ContactForm({ name, email }: { name: string; email: string }) {
  const [state, action, pending] = useActionState(sendMessage, initial);
  return (
    <form className="fields" action={action}>
      <Alert error={state.error} />
      <label>
        Name
        <input name="name" defaultValue={name} required />
      </label>
      <label>
        Email
        <input name="email" type="email" defaultValue={email} required />
      </label>
      <label>
        Subject
        <input name="subject" required minLength={3} />
      </label>
      <label>
        Message
        <textarea name="message" required minLength={10} />
      </label>
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Sending…" : "Send message"}
      </button>
    </form>
  );
}

export function ProfileForm({ name, phone, address }: { name: string; phone: string; address: string }) {
  const [state, action, pending] = useActionState(updateProfile, initial);
  return (
    <form className="fields" action={action}>
      <Alert error={state.error} />
      <label>
        Name
        <input name="name" defaultValue={name} required minLength={2} />
      </label>
      <label>
        Phone
        <input name="phone" defaultValue={phone} />
      </label>
      <label>
        Address
        <input name="address" defaultValue={address} />
      </label>
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Saving…" : "Save profile"}
      </button>
    </form>
  );
}

export function PasswordForm() {
  const [state, action, pending] = useActionState(changePassword, initial);
  return (
    <form className="fields" action={action}>
      <Alert error={state.error} />
      <label>
        Current password
        <input name="current" type="password" autoComplete="current-password" required />
      </label>
      <label>
        New password
        <input name="next" type="password" autoComplete="new-password" required minLength={8} maxLength={72} />
      </label>
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Saving…" : "Change password"}
      </button>
    </form>
  );
}

type BottleShape = {
  id: string;
  name: string;
  place: string;
  note: string;
  active: boolean;
  userId: string;
};

export function BottleForm({
  bottle,
  people,
  office,
}: {
  bottle?: BottleShape | null;
  people: { id: string; name: string; email: string }[];
  office?: boolean;
}) {
  const [state, action, pending] = useActionState(saveBottle, initial);
  return (
    <form className="fields" action={action}>
      <Alert error={state.error} />
      {bottle ? <input type="hidden" name="id" value={bottle.id} /> : null}
      {office ? <input type="hidden" name="office" value="1" /> : null}
      {people.length > 0 ? (
        <label>
          Person
          <select name="userId" defaultValue={bottle?.userId || people[0]?.id}>
            {people.map((person) => (
              <option key={person.id} value={person.id}>
                {person.name} · {person.email}
              </option>
            ))}
          </select>
        </label>
      ) : null}
      <label>
        Name on the bottle
        <input name="name" defaultValue={bottle?.name || ""} required minLength={2} maxLength={80} />
      </label>
      <label>
        Where you keep it
        <input name="place" defaultValue={bottle?.place || ""} maxLength={80} placeholder="Kitchen cupboard" />
      </label>
      <label>
        Note for you
        <textarea name="note" defaultValue={bottle?.note || ""} maxLength={400} placeholder="A reminder of which container this is. Not an amount." />
      </label>
      <label className="checks">
        <span>
          <input type="checkbox" name="active" defaultChecked={bottle ? bottle.active : true} /> Still on the shelf
        </span>
      </label>
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Saving…" : bottle ? "Save bottle" : "Add name"}
      </button>
    </form>
  );
}

export function UserForm({
  user,
  roles,
}: {
  user?: {
    id: string;
    name: string;
    email: string;
    phone: string;
    address: string;
    roleId: string;
    active: boolean;
    notifyOnDay: boolean;
  } | null;
  roles: { id: string; name: string }[];
}) {
  const [state, action, pending] = useActionState(saveUser, initial);
  return (
    <form className="fields" action={action}>
      <Alert error={state.error} />
      {user ? <input type="hidden" name="id" value={user.id} /> : null}
      <label>
        Name
        <input name="name" defaultValue={user?.name || ""} required />
      </label>
      <label>
        Email
        <input name="email" type="email" defaultValue={user?.email || ""} required />
      </label>
      <label>
        Phone
        <input name="phone" defaultValue={user?.phone || ""} />
      </label>
      <label>
        Address
        <input name="address" defaultValue={user?.address || ""} />
      </label>
      <label>
        Role
        <select name="roleId" defaultValue={user?.roleId || roles[0]?.id}>
          {roles.map((role) => (
            <option key={role.id} value={role.id}>
              {role.name}
            </option>
          ))}
        </select>
      </label>
      <label>
        Password {user ? "(leave blank to keep the current one)" : ""}
        <input name="password" type="password" autoComplete="new-password" minLength={user ? undefined : 8} />
      </label>
      <label className="checks">
        <span>
          <input type="checkbox" name="active" defaultChecked={user ? user.active : true} /> Active
        </span>
      </label>
      <label className="checks">
        <span>
          <input type="checkbox" name="notifyOnDay" defaultChecked={user ? user.notifyOnDay : true} /> Notice when a day is closed
        </span>
      </label>
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Saving…" : "Save account"}
      </button>
    </form>
  );
}

export function PostForm({
  post,
}: {
  post?: {
    id: string;
    title: string;
    slug: string;
    excerpt: string;
    content: string;
    authorName: string;
    published: boolean;
  } | null;
}) {
  const [state, action, pending] = useActionState(savePost, initial);
  return (
    <form className="fields" action={action}>
      <Alert error={state.error} />
      {post ? <input type="hidden" name="id" value={post.id} /> : null}
      <label>
        Title
        <input name="title" defaultValue={post?.title || ""} required />
      </label>
      <label>
        Slug
        <input name="slug" defaultValue={post?.slug || ""} />
      </label>
      <label>
        Excerpt
        <textarea name="excerpt" defaultValue={post?.excerpt || ""} required />
      </label>
      <label>
        Body
        <textarea name="content" defaultValue={post?.content || ""} required style={{ minHeight: "14rem" }} />
      </label>
      <label>
        Author
        <input name="authorName" defaultValue={post?.authorName || ""} />
      </label>
      <label className="checks">
        <span>
          <input type="checkbox" name="published" defaultChecked={post ? post.published : true} /> Published
        </span>
      </label>
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Saving…" : "Save post"}
      </button>
    </form>
  );
}
