// src/components/auth/PasswordInput.js
"use client";

import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import AuthInput from "./AuthInput";

export default function PasswordInput(props) {
  const [visible, setVisible] = useState(false);
  return (
    <AuthInput
      {...props}
      type={visible ? "text" : "password"}
      trailing={
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? "Hide password" : "Show password"}
          aria-pressed={visible}
          className="grid size-10 place-items-center rounded-lg text-mute hover:text-ink"
        >
          {visible ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
        </button>
      }
    />
  );
}