"use client";
import { ChangeEvent, FocusEvent } from "react";

const MaterialInput = ({
  id,
  name,
  type,
  label,
  value,
  autoComplete,
  error,
  isRequired,
  whenChange,
  whenBlur,
}: {
  id: string;
  name: string;
  type: string;
  label: string;
  value: string;
  autoComplete?: string;
  error: string;
  isRequired?: boolean;
  whenChange: (e: ChangeEvent<HTMLInputElement>) => void;
  whenBlur: (e: FocusEvent<HTMLInputElement>) => void;
}) => {
  return (
    <div>
      <div className="material-textfield w-full text-postDark dark:text-postLight">
        <input
          placeholder=""
          type={type}
          className="w-full text-postDark dark:text-postLight border-medium rounded-md border-postLight dark:border-postBorderDark"
          id={id}
          name={name}
          onChange={(e) => whenChange(e)}
          onBlur={(e) => whenBlur(e)}
          value={value}
          autoComplete={autoComplete}
          required={isRequired}
        />
        <label className="absolute left-2 top-3 transition-all duration-200 text-gray-600 dark:text-postLight">
          {label}
          {isRequired && <span className="text-postRed ml-1">*</span>}
        </label>
      </div>
      <p className="text-sm ml-2 my-2 text-postRed">{error}</p>
    </div>
  );
};

export default MaterialInput;
