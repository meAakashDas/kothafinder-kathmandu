import { useState } from "react";
import Input from "./Input.jsx";

export function PasswordInput(props) {
  const [visible, setVisible] = useState(false);

  return (
    <Input
      {...props}
      type={visible ? "text" : "password"}
      rightElement={
        <button
          type="button"
          onClick={() => setVisible((prev) => !prev)}
          aria-label={visible ? "Hide password" : "Show password"}
          aria-pressed={visible}
          className="px-2 py-1 text-xs font-medium text-ink-secondary hover:text-ink rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/35 cursor-pointer"
        >
          {visible ? "Hide" : "Show"}
        </button>
      }
    />
  );
}

export default PasswordInput;
