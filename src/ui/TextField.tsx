import React from "react";

type TextFieldProps = React.InputHTMLAttributes<HTMLInputElement> & {
    label?: string;
};

const TextField: React.FC<TextFieldProps> = ({label, className = "", id, ...rest}) => {
    const fieldId = id || rest.name;
    return (
        <label className="flex w-full flex-col gap-1.5 text-left text-sm font-medium text-ink" htmlFor={fieldId}>
            {label && <span>{label}</span>}
            <input
                id={fieldId}
                className={`w-full rounded-md border border-line bg-paper px-3 py-2.5 text-base text-ink outline-none ring-info placeholder:text-muted focus:ring-2 ${className}`}
                {...rest}
            />
        </label>
    );
};

export default TextField;
