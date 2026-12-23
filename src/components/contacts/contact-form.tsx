"use client";

import { FormEvent, useId, useState } from "react";

import { Select } from "@/components/ui/select";

type ContactFormErrors = {
  name: string;
  nameShort: string;
  email: string;
  emailInvalid: string;
  topic: string;
  message: string;
  messageShort: string;
};

type ContactFormLabels = {
  title: string;
  name: string;
  email: string;
  topic: string;
  topics: string[];
  message: string;
  send: string;
  ready: string;
  errors: ContactFormErrors;
};

type ContactFormProps = {
  to: string;
  labels: ContactFormLabels;
};

type FieldErrors = Partial<Record<"name" | "email" | "topic" | "message", string>>;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function ContactForm({ to, labels }: ContactFormProps) {
  const formId = useId();
  const [sent, setSent] = useState(false);
  const [topic, setTopic] = useState(labels.topics[0] ?? "");
  const [errors, setErrors] = useState<FieldErrors>({});

  function validate(form: HTMLFormElement) {
    const data = new FormData(form);
    const name = String(data.get("name") ?? "").trim();
    const email = String(data.get("email") ?? "").trim();
    const message = String(data.get("message") ?? "").trim();
    const next: FieldErrors = {};

    if (!name) next.name = labels.errors.name;
    else if (name.length < 2) next.name = labels.errors.nameShort;

    if (!email) next.email = labels.errors.email;
    else if (!EMAIL_PATTERN.test(email)) next.email = labels.errors.emailInvalid;

    if (!topic || !labels.topics.includes(topic)) next.topic = labels.errors.topic;

    if (!message) next.message = labels.errors.message;
    else if (message.length < 10) next.message = labels.errors.messageShort;

    return { name, email, message, next };
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const result = validate(event.currentTarget);
    setErrors(result.next);
    setSent(false);

    if (Object.keys(result.next).length > 0) {
      const firstKey = (["name", "email", "topic", "message"] as const).find(
        (key) => result.next[key],
      );
      if (firstKey) document.getElementById(`${formId}-${firstKey}`)?.focus();
      return;
    }

    const body = [
      `${labels.name}: ${result.name}`,
      `${labels.email}: ${result.email}`,
      `${labels.topic}: ${topic}`,
      "",
      result.message,
    ].join("\n");

    window.location.href = `mailto:${to}?subject=${encodeURIComponent(topic)}&body=${encodeURIComponent(body)}`;
    setSent(true);
  }

  return (
    <form className="form" onSubmit={onSubmit} noValidate>
      <h2>{labels.title}</h2>
      <div className="field">
        <label htmlFor={`${formId}-name`}>{labels.name}</label>
        <input
          id={`${formId}-name`}
          name="name"
          autoComplete="name"
          maxLength={80}
          aria-required="true"
          aria-invalid={errors.name ? "true" : undefined}
          aria-describedby={errors.name ? `${formId}-name-error` : undefined}
        />
        {errors.name ? (
          <p className="field-error" id={`${formId}-name-error`}>
            {errors.name}
          </p>
        ) : null}
      </div>
      <div className="field">
        <label htmlFor={`${formId}-email`}>{labels.email}</label>
        <input
          id={`${formId}-email`}
          type="email"
          name="email"
          autoComplete="email"
          inputMode="email"
          spellCheck={false}
          maxLength={120}
          aria-required="true"
          aria-invalid={errors.email ? "true" : undefined}
          aria-describedby={errors.email ? `${formId}-email-error` : undefined}
        />
        {errors.email ? (
          <p className="field-error" id={`${formId}-email-error`}>
            {errors.email}
          </p>
        ) : null}
      </div>
      <div className="field">
        <Select
          id={`${formId}-topic`}
          label={labels.topic}
          name="topic"
          value={topic}
          options={labels.topics.map((item) => ({ value: item, label: item }))}
          required
          invalid={Boolean(errors.topic)}
          describedBy={errors.topic ? `${formId}-topic-error` : undefined}
          onChange={(value) => {
            setTopic(value);
            setErrors((current) => ({ ...current, topic: undefined }));
          }}
        />
        {errors.topic ? (
          <p className="field-error" id={`${formId}-topic-error`}>
            {errors.topic}
          </p>
        ) : null}
      </div>
      <div className="field">
        <label htmlFor={`${formId}-message`}>{labels.message}</label>
        <textarea
          id={`${formId}-message`}
          name="message"
          rows={5}
          maxLength={2000}
          aria-required="true"
          aria-invalid={errors.message ? "true" : undefined}
          aria-describedby={
            errors.message ? `${formId}-message-error` : undefined
          }
        />
        {errors.message ? (
          <p className="field-error" id={`${formId}-message-error`}>
            {errors.message}
          </p>
        ) : null}
      </div>
      <button className="btn" type="submit">
        {labels.send}
      </button>
      {sent ? (
        <p className="muted" role="status">
          {labels.ready}
        </p>
      ) : null}
    </form>
  );
}
