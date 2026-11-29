"use client";
import Link from "next/link";
import { useStore } from "./StoreProvider";

const icons = {
  truck: <path d="M1 5h12v9H1zM13 8h4l3 3v3h-7zM5.5 17a1.8 1.8 0 100-3.6 1.8 1.8 0 000 3.6zm10.5 0a1.8 1.8 0 100-3.6 1.8 1.8 0 000 3.6z" />,
  lock: <path d="M5 10V7a5 5 0 0110 0v3h1.5v10h-13V10H5zm2 0h6V7a3 3 0 00-6 0v3z" />,
  return: <path d="M12 5V1L6 6l6 5V7c3.3 0 6 2.7 6 6s-2.7 6-6 6-6-2.7-6-6H4c0 4.4 3.6 8 8 8s8-3.6 8-8-3.6-8-8-8z" />,
  headset: <path d="M12 2a9 9 0 00-9 9v6a3 3 0 003 3h2v-8H5v-1a7 7 0 0114 0v1h-3v8h2v-1h1a3 3 0 003-3v-5a9 9 0 00-9-9z" />,
  door: <path d="M6 2h12v20h-2V4H8v18H6V2zm4 9h2v2h-2v-2z" />,
  sofa: <path d="M4 8a2 2 0 012-2h12a2 2 0 012 2v3a3 3 0 00-2 3v1H6v-1a3 3 0 00-2-3V8zM3 13a2 2 0 012 2v2h14v-2a2 2 0 014 0v3a2 2 0 01-2 2H3a2 2 0 01-2-2v-3a2 2 0 012-2z" />,
  chef: <path d="M6 22h12v-2H6v2zm1-4h10l-1-7H8l-1 7zM12 2a6 6 0 016 6h1.5A2.5 2.5 0 0122 10.5 2.5 2.5 0 0119.5 13H19l-1-1H6l-1 1h-.5A2.5 2.5 0 012 10.5 2.5 2.5 0 014.5 8H6a6 6 0 016-6z" />,
  shirt: <path d="M8 3l4 2 4-2 4 3-2 4-2-1v13H8V9L6 10 4 6l4-3z" />,
  ruler: <path d="M3 17L17 3l4 4L7 21H3v-4zm4-.8L9.8 14 8 12.2l-2.2 2.2 1.2 1.8zM12 9l1.8 1.8L16 8.6 14.2 7 12 9z" />,
  "pencil-ruler": <path d="M3 21l5-1L21 7l-4-4L4 16l-1 5zm13-15l2 2M2 4V2h4v2H2zm0 4V6h4v2H2z" />,
  check: <path d="M9 16.2L4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4L9 16.2z" />,
};

export function Icon({ name, className = "w-5 h-5", fill = "currentColor" }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill={fill} aria-hidden="true">
      {icons[name] || icons.check}
    </svg>
  );
}
