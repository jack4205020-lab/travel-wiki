"use client";

type DeleteButtonProps = {
  message?: string;
  label?: string;
};

export default function DeleteButton({
  message = "確定要刪除嗎？",
  label = "刪除",
}: DeleteButtonProps) {
  return (
    <button
      type="submit"
      onClick={(event) => {
        const confirmed = window.confirm(message);

        if (!confirmed) {
          event.preventDefault();
        }
      }}
      className="text-sm font-medium text-red-600 hover:text-red-800"
    >
      {label}
    </button>
  );
}
