"use client";

import React from "react";

interface Props extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
}

export default function PrimaryButton({ children, className = "", ...props }: Props) {
  return (
    <button
      className={`btn-primary ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
