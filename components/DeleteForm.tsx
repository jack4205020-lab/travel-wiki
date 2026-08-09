"use client";

import { useRef } from "react";

type DeleteFormProps = {
  action: (formData: FormData) => void | Promise<void>;
  id: string | number;
  extraFields?: Record<string, string | number>;
  message: string;
  label?: string;
};

export default function DeleteForm({
  action,
  id,
  extraFields = {},
  message,
  label = "刪除",
}: DeleteFormProps) {
  const formRef = useRef<HTMLFormElement>(null);

  return (
    <form
      ref={formRef}
      action={action}
      onSubmit={(event) => {
        const confirmed = window.confirm(message);

        if (!confirmed) {
          event.preventDefault();
        }
      }}
    >
      <input
        type="hidden"
        name="id"
        value={id}
      />

      {Object.entries(extraFields).map(([name, value]) => (
        <input
          key={name}
          type="hidden"
          name={name}
          value={value}
        />
      ))}

      <button
        type="submit"
        className="text-sm font-medium text-red-600 hover:text-red-800"
      >
        {label}
      </button>
    </form>
  );
}
